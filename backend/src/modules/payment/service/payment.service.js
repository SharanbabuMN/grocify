import { prisma } from '../../../config/database.js';
import * as paymentRepo from '../repository/payment.repository.js';
import { getAccountById, applyLedgerTransaction } from '../../ledger/repository/ledger.repository.js';
import eventBus, { EVENTS } from '../../../common/events/eventBus.js';

export const createManualPayment = async (data, user, ipAddress, userAgent) => {
  const { customerId, amount, paymentMethod, paymentReference, remarks } = data;

  return await prisma.$transaction(async (tx) => {
    const customer = await tx.customer.findUnique({
      where: { id: customerId },
      include: { account: true }
    });

    if (!customer || customer.status !== 'ACTIVE') {
      throw { status: 400, message: 'Invalid or inactive customer.' };
    }
    if (!customer.account || customer.account.status !== 'ACTIVE') {
      throw { status: 400, message: 'Customer financial account is inactive or missing.' };
    }

    const account = await getAccountById(customer.account.id, tx);
    const balanceBefore = parseFloat(account.balance);

    if (amount > balanceBefore) {
      throw { status: 400, message: `Payment amount (${amount}) exceeds outstanding balance (${balanceBefore}).` };
    }

    const paymentNumber = await paymentRepo.generatePaymentNumber(customer.storeId, tx);
    const balanceAfter = balanceBefore - amount; // Payment reduces debt

    const ledgerData = {
      customerId: customer.id,
      storeId: customer.storeId,
      transactionType: 'PAYMENT',
      amount,
      balanceBefore,
      balanceAfter,
      referenceType: 'PAYMENT',
      referenceId: '', // Update later
      description: `Payment Received: ${paymentNumber} via ${paymentMethod}`,
      performedBy: user.id
    };

    const { ledgerEntry } = await applyLedgerTransaction(account.id, ledgerData, balanceAfter, account.updatedAt, tx);

    const payment = await paymentRepo.createPayment({
      paymentNumber,
      customerId: customer.id,
      accountId: account.id,
      storeId: customer.storeId,
      paymentMethod,
      paymentStatus: 'SUCCESS',
      amount,
      paymentReference,
      remarks,
      receivedBy: user.id,
      receivedAt: new Date()
    }, tx);

    await tx.ledgerEntry.update({
      where: { id: ledgerEntry.id },
      data: { referenceId: payment.id }
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'PAYMENT_RECEIVED',
        entityName: 'Payment',
        entityId: payment.id,
        oldValue: { balance: balanceBefore },
        newValue: { balance: balanceAfter, amount },
        ipAddress,
        userAgent
      }
    });

    eventBus.emit(EVENTS.PAYMENT_COMPLETED, { payment });

    return payment;
  });
};

export const getPayments = async (queryOptions) => {
  return await paymentRepo.getPayments(queryOptions);
};

export const getPaymentById = async (id) => {
  const payment = await paymentRepo.getPaymentById(id);
  if (!payment) throw { status: 404, message: 'Payment not found.' };
  
  const ledgerEntry = await prisma.ledgerEntry.findFirst({
    where: { referenceType: 'PAYMENT', referenceId: id }
  });

  return { payment, ledgerEntry };
};

export const refundPayment = async (id, user, reason, ipAddress, userAgent) => {
  return await prisma.$transaction(async (tx) => {
    if (user.role.name !== 'OWNER') {
      throw { status: 403, message: 'Only an OWNER can refund a payment.' };
    }

    const payment = await paymentRepo.getPaymentById(id, tx);
    if (!payment) throw { status: 404, message: 'Payment not found.' };
    if (payment.paymentStatus !== 'SUCCESS') {
      throw { status: 400, message: `Payment is in ${payment.paymentStatus} state and cannot be refunded.` };
    }

    const account = await getAccountById(payment.accountId, tx);
    const balanceBefore = parseFloat(account.balance);
    const balanceAfter = balanceBefore + parseFloat(payment.amount); // Refund increases debt back

    const ledgerData = {
      customerId: payment.customerId,
      storeId: payment.storeId,
      transactionType: 'REVERSAL', // Technically a refund of payment
      amount: payment.amount,
      balanceBefore,
      balanceAfter,
      referenceType: 'PAYMENT_REFUND',
      referenceId: payment.id,
      description: `Refund of Payment ${payment.paymentNumber}: ${reason}`,
      performedBy: user.id
    };

    const { ledgerEntry } = await applyLedgerTransaction(account.id, ledgerData, balanceAfter, account.updatedAt, tx);

    const updatedPayment = await paymentRepo.updatePaymentStatus(payment.id, 'REFUNDED', tx);

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'PAYMENT_REFUNDED',
        entityName: 'Payment',
        entityId: payment.id,
        newValue: { reason, ledgerEntryId: ledgerEntry.id },
        ipAddress,
        userAgent
      }
    });

    eventBus.emit(EVENTS.PAYMENT_REFUNDED, { payment: updatedPayment });

    return updatedPayment;
  });
};

export const generatePaypalLink = async (customerId, amount, user) => {
  return await prisma.$transaction(async (tx) => {
    const customer = await tx.customer.findUnique({
      where: { id: customerId },
      include: { account: true }
    });

    if (!customer || customer.status !== 'ACTIVE') throw { status: 400, message: 'Invalid customer.' };

    const paymentNumber = await paymentRepo.generatePaymentNumber(customer.storeId, tx);
    
    const payment = await paymentRepo.createPayment({
      paymentNumber,
      customerId: customer.id,
      accountId: customer.account.id,
      storeId: customer.storeId,
      paymentMethod: 'PAYPAL',
      paymentStatus: 'PENDING',
      amount,
      createdBy: user?.id
    }, tx);

    // Mock PayPal API call
    const paypalOrderId = `PAYID-${Math.random().toString(36).substring(7).toUpperCase()}`;
    const approvalUrl = `https://www.sandbox.paypal.com/checkoutnow?token=${paypalOrderId}`;

    const link = await paymentRepo.createPaymentLink({
      customerId: customer.id,
      paymentId: payment.id,
      paypalOrderId,
      paypalApprovalUrl: approvalUrl,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 2) // 2 hours
    }, tx);

    // Not defined in global EVENTS yet, but can be emitted anyway
    // eventBus.emit('PAYMENT_LINK_CREATED', { link });

    return { paymentUrl: approvalUrl, paymentNumber, expiresAt: link.expiresAt };
  });
};
