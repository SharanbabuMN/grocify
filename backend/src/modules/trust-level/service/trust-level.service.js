import * as trustLevelRepo from '../repository/trust-level.repository.js';
import { prisma } from '../../../config/database.js';
import { logAudit } from '../../auth/repository/auth.repository.js';

export const getAllTrustLevels = async ({ page = 1, limit = 10, search, status, sortBy = 'createdAt', sortOrder = 'desc' }) => {
  const skip = (page - 1) * limit;
  const take = parseInt(limit);

  const where = { deletedAt: null };
  if (search) {
    where.name = { contains: search, mode: 'insensitive' };
  }
  if (status !== undefined) {
    where.isActive = status === 'active';
  }

  const orderBy = { [sortBy]: sortOrder };

  const { items, total } = await trustLevelRepo.findMany({ skip, take, where, orderBy });

  return {
    items,
    pagination: {
      page: parseInt(page),
      limit: take,
      total,
      totalPages: Math.ceil(total / take),
    }
  };
};

export const getTrustLevelById = async (id) => {
  const trustLevel = await trustLevelRepo.findById(id);
  if (!trustLevel) {
    throw { status: 404, message: 'Trust Level not found' };
  }
  return trustLevel;
};

export const createTrustLevel = async (data, userContext) => {
  const existing = await trustLevelRepo.findByName(data.name);
  if (existing) {
    throw { status: 409, message: 'Trust Level with this name already exists' };
  }

  let created;
  await prisma.$transaction(async (tx) => {
    created = await trustLevelRepo.create(data, tx);
    
    await logAudit({
      userId: userContext.userId,
      action: 'TRUSTLEVEL_CREATED',
      entityName: 'TrustLevel',
      entityId: created.id,
      ipAddress: userContext.ipAddress,
      userAgent: userContext.userAgent,
    }, tx);
  });

  return created;
};

export const updateTrustLevel = async (id, data, userContext) => {
  const trustLevel = await trustLevelRepo.findById(id);
  if (!trustLevel) {
    throw { status: 404, message: 'Trust Level not found' };
  }

  if (data.name && data.name.toLowerCase() !== trustLevel.name.toLowerCase()) {
    const existing = await trustLevelRepo.findByName(data.name);
    if (existing && existing.id !== id) {
      throw { status: 409, message: 'Trust Level with this name already exists' };
    }
  }

  // Cross-validation if only one field is provided
  const newCreditLimit = data.creditLimit !== undefined ? data.creditLimit : Number(trustLevel.creditLimit);
  const newBufferAmount = data.bufferAmount !== undefined ? data.bufferAmount : Number(trustLevel.bufferAmount);

  if (newBufferAmount > newCreditLimit) {
    throw { status: 400, message: 'Buffer amount cannot exceed credit limit' };
  }

  let updated;
  await prisma.$transaction(async (tx) => {
    updated = await trustLevelRepo.update(id, data, tx);
    
    await logAudit({
      userId: userContext.userId,
      action: 'TRUSTLEVEL_UPDATED',
      entityName: 'TrustLevel',
      entityId: updated.id,
      ipAddress: userContext.ipAddress,
      userAgent: userContext.userAgent,
    }, tx);
  });

  return updated;
};

export const updateStatus = async (id, isActive, userContext) => {
  const trustLevel = await trustLevelRepo.findById(id);
  if (!trustLevel) {
    throw { status: 404, message: 'Trust Level not found' };
  }

  let updated;
  await prisma.$transaction(async (tx) => {
    updated = await trustLevelRepo.update(id, { isActive }, tx);
    
    await logAudit({
      userId: userContext.userId,
      action: isActive ? 'TRUSTLEVEL_ACTIVATED' : 'TRUSTLEVEL_DEACTIVATED',
      entityName: 'TrustLevel',
      entityId: updated.id,
      ipAddress: userContext.ipAddress,
      userAgent: userContext.userAgent,
    }, tx);
  });

  return updated;
};

export const deleteTrustLevel = async (id, userContext) => {
  const trustLevel = await trustLevelRepo.findById(id);
  if (!trustLevel) {
    throw { status: 404, message: 'Trust Level not found' };
  }

  if (trustLevel._count.customers > 0) {
    throw { status: 409, message: 'Cannot delete Trust Level. Active customers are currently assigned.' };
  }

  await prisma.$transaction(async (tx) => {
    await trustLevelRepo.softDelete(id, userContext.userId, tx);
    
    await logAudit({
      userId: userContext.userId,
      action: 'TRUSTLEVEL_DELETED',
      entityName: 'TrustLevel',
      entityId: id,
      ipAddress: userContext.ipAddress,
      userAgent: userContext.userAgent,
    }, tx);
  });
};
