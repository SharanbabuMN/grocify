import * as policyRepo from '../repository/collection-policy.repository.js';
import { prisma } from '../../../config/database.js';

export const createPolicy = async (storeId, data, user, ipAddress, userAgent) => {
  return await prisma.$transaction(async (tx) => {
    const policy = await policyRepo.createPolicy({ ...data, storeId }, tx);
    
    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'COLLECTION_POLICY_CREATED',
        entityName: 'CollectionPolicy',
        entityId: policy.id,
        newValue: data,
        ipAddress,
        userAgent
      }
    });

    return policy;
  });
};

export const updatePolicy = async (id, data, user, ipAddress, userAgent) => {
  return await prisma.$transaction(async (tx) => {
    const oldPolicy = await policyRepo.getPolicyById(id, tx);
    if (!oldPolicy) throw { status: 404, message: 'Policy not found' };

    const policy = await policyRepo.updatePolicy(id, data, tx);
    
    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'COLLECTION_POLICY_UPDATED',
        entityName: 'CollectionPolicy',
        entityId: policy.id,
        oldValue: oldPolicy,
        newValue: policy,
        ipAddress,
        userAgent
      }
    });

    return policy;
  });
};

export const getPolicies = async (storeId) => {
  return await policyRepo.getPolicies(storeId);
};

export const togglePolicyStatus = async (id, isActive, user, ipAddress, userAgent) => {
  return await updatePolicy(id, { isActive }, user, ipAddress, userAgent);
};
