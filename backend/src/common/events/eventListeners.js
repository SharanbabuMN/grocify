import eventBus, { EVENTS } from './eventBus.js';
import { prisma } from '../../config/database.js';
import * as ledgerRepo from '../../modules/ledger/repository/ledger.repository.js';
import * as collectionRepo from '../../modules/collections/repository/collection.repository.js';

/**
 * Register all cross-module event listeners here to prevent circular dependencies.
 */
export const registerEventListeners = () => {
  // Clear any existing listeners to prevent duplication during nodemon reloads
  eventBus.removeAllListeners();

  // 1. Customer Created -> Create Ledger Account & Log Event
  eventBus.on(EVENTS.CUSTOMER_CREATED, async ({ customer, userId, ipAddress, userAgent }) => {
    try {
      await prisma.$transaction(async (tx) => {
        const account = await ledgerRepo.createAccount({
          customerId: customer.id,
          storeId: customer.storeId,
          accountType: 'CREDIT',
          balance: 0,
          currency: 'INR',
          status: 'ACTIVE'
        }, tx);
        
        await tx.auditLog.create({
          data: {
            userId,
            action: 'ACCOUNT_CREATED',
            entityName: 'Account',
            entityId: account.id,
            ipAddress,
            userAgent
          }
        });

        // Log Customer Event
        const user = await tx.user.findUnique({ where: { id: userId } });
        await tx.customerEvent.create({
          data: {
            customerId: customer.id,
            type: 'CREATION',
            title: 'Customer Onboarded',
            description: `Customer was created in the system by ${user?.name || 'Staff'}.`
          }
        });
      });
      console.log(`[Event Bus] Ledger Account & Event created for Customer ${customer.id}`);
    } catch (error) {
      console.error(`[Event Bus] Failed to process CUSTOMER_CREATED event for customer ${customer.id}:`, error);
    }
  });

  // 2. Credit Sale Approved -> Create Collection Schedule & Log Event
  eventBus.on(EVENTS.CREDIT_SALE_APPROVED, async ({ sale }) => {
    try {
      const customer = await prisma.customer.findUnique({
        where: { id: sale.customerId },
        include: { trustLevel: true }
      });

      if (!customer || !customer.trustLevel) return;

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + customer.trustLevel.paymentDeadlineDays);

      await prisma.$transaction(async (tx) => {
        await collectionRepo.createSchedule({
          customerId: sale.customerId,
          saleId: sale.id,
          dueDate,
          nextReminderAt: dueDate,
          status: 'ACTIVE'
        }, tx);

        const user = await tx.user.findUnique({ where: { id: sale.createdBy } });
        
        // Check if there was an override log
        const override = await tx.overrideLog.findFirst({
          where: { saleId: sale.id }
        });

        await tx.customerEvent.create({
          data: {
            customerId: sale.customerId,
            type: 'CREDIT_SALE',
            title: override ? 'Credit Sale Approved (Override)' : 'Credit Invoice Approved',
            description: `Invoice #${sale.invoiceNumber} approved for ₹${Number(sale.total).toFixed(2)}${override ? ' via owner override' : ''} by ${user?.name || 'Staff'}.`
          }
        });
      });
      console.log(`[Event Bus] Collection Schedule & Event created for sale ${sale.id}`);
    } catch (error) {
      console.error('[Event Bus] Error processing CREDIT_SALE_APPROVED event', error);
    }
  });

  // 3. Payment Completed -> Log Event
  eventBus.on(EVENTS.PAYMENT_COMPLETED, async ({ payment }) => {
    try {
      const user = await prisma.user.findUnique({ where: { id: payment.receivedBy } });
      await prisma.customerEvent.create({
        data: {
          customerId: payment.customerId,
          type: 'PAYMENT',
          title: 'Payment Received',
          description: `Payment receipt #${payment.paymentNumber} of ₹${Number(payment.amount).toFixed(2)} received via ${payment.paymentMethod} by ${user?.name || 'Staff'}.`
        }
      });
      console.log(`[Event Bus] Customer event logged for payment ${payment.id}`);
    } catch (error) {
      console.error('[Event Bus] Error processing PAYMENT_COMPLETED event', error);
    }
  });

  // 4. Payment Refunded -> Log Event
  eventBus.on(EVENTS.PAYMENT_REFUNDED, async ({ payment }) => {
    try {
      await prisma.customerEvent.create({
        data: {
          customerId: payment.customerId,
          type: 'PAYMENT',
          title: 'Payment Refunded',
          description: `Payment receipt #${payment.paymentNumber} of ₹${Number(payment.amount).toFixed(2)} was refunded.`
        }
      });
      console.log(`[Event Bus] Customer event logged for refunded payment ${payment.id}`);
    } catch (error) {
      console.error('[Event Bus] Error processing PAYMENT_REFUNDED event', error);
    }
  });

  // 5. Customer Status Changed -> Log Event
  eventBus.on(EVENTS.CUSTOMER_STATUS_CHANGED, async ({ customer, userId }) => {
    try {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      await prisma.customerEvent.create({
        data: {
          customerId: customer.id,
          type: 'STATUS_CHANGE',
          title: 'Status Updated',
          description: `Customer status changed to ${customer.status} by ${user?.name || 'Staff'}.`
        }
      });
      console.log(`[Event Bus] Customer event logged for status change: ${customer.id}`);
    } catch (error) {
      console.error('[Event Bus] Error processing CUSTOMER_STATUS_CHANGED event', error);
    }
  });

  // 6. Reminder Generated -> Log Event
  eventBus.on('REMINDER_GENERATED', async ({ reminder }) => {
    try {
      const schedule = await prisma.collectionSchedule.findUnique({ where: { id: reminder.scheduleId } });
      if (!schedule) return;

      await prisma.customerEvent.create({
        data: {
          customerId: schedule.customerId,
          type: 'REMINDER',
          title: `${reminder.channel} Reminder Generated`,
          description: `System generated reminder notification with attempt #${reminder.attempt}.`
        }
      });
      console.log(`[Event Bus] Customer event logged for reminder generation: ${reminder.id}`);
    } catch (error) {
      console.error('[Event Bus] Error processing REMINDER_GENERATED event', error);
    }
  });

  console.log('[Event Bus] All Event Listeners Registered Successfully');
};
