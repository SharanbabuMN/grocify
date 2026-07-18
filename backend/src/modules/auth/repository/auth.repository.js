import { prisma } from '../../../config/database.js';

export const findUserByEmail = async (email) => {
  return prisma.user.findUnique({
    where: { email },
    include: {
      role: {
        include: {
          rolePermissions: {
            include: { permission: true }
          }
        }
      }
    }
  });
};

export const findUserById = async (id) => {
  return prisma.user.findUnique({
    where: { id },
    include: {
      role: {
        include: {
          rolePermissions: {
            include: { permission: true }
          }
        }
      }
    }
  });
};

export const updateFailedLogins = async (userId, attempts, lockUntil = null, tx = prisma) => {
  return tx.user.update({
    where: { id: userId },
    data: {
      failedLoginAttempts: attempts,
      lockedUntil: lockUntil,
    }
  });
};

export const resetFailedLogins = async (userId, ipAddress, userAgent, tx = prisma) => {
  return tx.user.update({
    where: { id: userId },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLogin: new Date(),
      lastLoginIp: ipAddress,
      lastUserAgent: userAgent,
    }
  });
};

export const updatePassword = async (userId, passwordHash, tx = prisma) => {
  return tx.user.update({
    where: { id: userId },
    data: { passwordHash }
  });
};

export const saveRefreshToken = async (data, tx = prisma) => {
  return tx.refreshToken.create({ data });
};

export const findRefreshToken = async (tokenHash, tx = prisma) => {
  return tx.refreshToken.findFirst({
    where: {
      tokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() }
    }
  });
};

export const revokeRefreshToken = async (tokenHash, tx = prisma) => {
  return tx.refreshToken.updateMany({
    where: { tokenHash },
    data: { revokedAt: new Date() }
  });
};

export const savePasswordResetToken = async (data, tx = prisma) => {
  return tx.passwordResetToken.create({ data });
};

export const findPasswordResetToken = async (tokenHash, tx = prisma) => {
  return tx.passwordResetToken.findFirst({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: { gt: new Date() }
    }
  });
};

export const markPasswordResetTokenUsed = async (tokenId, tx = prisma) => {
  return tx.passwordResetToken.update({
    where: { id: tokenId },
    data: { usedAt: new Date() }
  });
};

export const logAudit = async (data, tx = prisma) => {
  return tx.auditLog.create({ data });
};
