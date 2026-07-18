import * as customerRepo from '../repository/customer.repository.js';
import { prisma } from '../../../config/database.js';
import eventBus, { EVENTS } from '../../../common/events/eventBus.js';

const getSingleStoreId = async () => {
  const store = await prisma.store.findFirst({ where: { isActive: true } });
  if (!store) throw { status: 500, message: 'No active store found.' };
  return store.id;
};

export const createCustomer = async (data, userId, ipAddress, userAgent) => {
  const storeId = await getSingleStoreId();

  // Validate Trust Level
  const trustLevel = await prisma.trustLevel.findUnique({
    where: { id: data.trustLevelId, isActive: true, deletedAt: null }
  });
  if (!trustLevel) {
    throw { status: 400, message: 'Invalid or inactive Trust Level.' };
  }

  // Check unique phone within store
  const existingCustomer = await customerRepo.findByPhone(storeId, data.phone);
  if (existingCustomer) {
    throw { status: 400, message: 'Phone number already exists for a customer in this store.' };
  }

  // Generate Code & Create (Atomically)
  const customer = await prisma.$transaction(async (tx) => {
    const customerCode = await customerRepo.generateCustomerCode(storeId);
    
    const newCustomer = await customerRepo.createCustomer({
      ...data,
      storeId,
      customerCode,
      status: 'ACTIVE'
    }, tx);

    await customerRepo.logAudit({
      userId,
      action: 'CUSTOMER_CREATED',
      entityName: 'Customer',
      entityId: newCustomer.id,
      newValue: newCustomer,
      ipAddress,
      userAgent
    }, tx);

    return newCustomer;
  });

  eventBus.emit(EVENTS.CUSTOMER_CREATED, { customer, userId, ipAddress, userAgent });
  return customer;
};

export const updateCustomer = async (id, data, userId, ipAddress, userAgent) => {
  const storeId = await getSingleStoreId();
  
  const existing = await customerRepo.findById(id);
  if (!existing || existing.deletedAt || existing.storeId !== storeId) {
    throw { status: 404, message: 'Customer not found.' };
  }

  if (data.phone && data.phone !== existing.phone) {
    const phoneExists = await customerRepo.findByPhone(storeId, data.phone);
    if (phoneExists) {
      throw { status: 400, message: 'Phone number already in use.' };
    }
  }

  if (data.trustLevelId && data.trustLevelId !== existing.trustLevelId) {
    const trustLevel = await prisma.trustLevel.findUnique({
      where: { id: data.trustLevelId, isActive: true, deletedAt: null }
    });
    if (!trustLevel) throw { status: 400, message: 'Invalid or inactive Trust Level.' };
  }

  const updated = await prisma.$transaction(async (tx) => {
    const cust = await customerRepo.updateCustomer(id, data, tx);
    
    await customerRepo.logAudit({
      userId,
      action: 'CUSTOMER_UPDATED',
      entityName: 'Customer',
      entityId: id,
      oldValue: existing,
      newValue: cust,
      ipAddress,
      userAgent
    }, tx);
    
    return cust;
  });

  eventBus.emit(EVENTS.CUSTOMER_UPDATED, { customer: updated, userId, ipAddress, userAgent });
  return updated;
};

export const updateStatus = async (id, status, userId, ipAddress, userAgent) => {
  const storeId = await getSingleStoreId();
  
  const existing = await customerRepo.findById(id);
  if (!existing || existing.deletedAt || existing.storeId !== storeId) {
    throw { status: 404, message: 'Customer not found.' };
  }

  const updated = await prisma.$transaction(async (tx) => {
    const cust = await customerRepo.updateCustomer(id, { status }, tx);
    
    await customerRepo.logAudit({
      userId,
      action: 'CUSTOMER_STATUS_CHANGED',
      entityName: 'Customer',
      entityId: id,
      oldValue: { status: existing.status },
      newValue: { status },
      ipAddress,
      userAgent
    }, tx);
    
    return cust;
  });

  eventBus.emit(EVENTS.CUSTOMER_STATUS_CHANGED, { customer: updated, userId, ipAddress, userAgent });
  return updated;
};

export const deleteCustomer = async (id, userId, ipAddress, userAgent) => {
  const storeId = await getSingleStoreId();
  
  const existing = await customerRepo.findById(id);
  if (!existing || existing.deletedAt || existing.storeId !== storeId) {
    throw { status: 404, message: 'Customer not found.' };
  }

  if (existing.account && Number(existing.account.balance) > 0) {
    throw { status: 409, message: 'Cannot delete customer with an outstanding balance.' };
  }

  await prisma.$transaction(async (tx) => {
    await customerRepo.updateCustomer(id, { 
      status: 'DELETED', 
      deletedAt: new Date(), 
      deletedBy: userId 
    }, tx);
    
    await customerRepo.logAudit({
      userId,
      action: 'CUSTOMER_DELETED',
      entityName: 'Customer',
      entityId: id,
      ipAddress,
      userAgent
    }, tx);
  });

  eventBus.emit(EVENTS.CUSTOMER_DELETED, { id, userId, ipAddress, userAgent });
};

export const getCustomers = async (filters) => {
  const storeId = await getSingleStoreId();
  return customerRepo.searchCustomers(storeId, filters);
};

export const getCustomerById = async (id) => {
  const storeId = await getSingleStoreId();
  const customer = await customerRepo.findById(id);
  
  if (!customer || customer.deletedAt || customer.storeId !== storeId) {
    throw { status: 404, message: 'Customer not found.' };
  }
  
  return customer;
};
