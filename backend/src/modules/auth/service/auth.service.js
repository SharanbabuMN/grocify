import crypto from 'crypto';
import * as authRepo from '../repository/auth.repository.js';
import { toUserResponse } from '../mapper/auth.mapper.js';
import { hashPassword, comparePassword } from '../../../utils/password.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../../utils/jwt.js';
import { prisma } from '../../../config/database.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 30 * 60 * 1000; // 30 minutes

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const generateRandomToken = () => crypto.randomBytes(32).toString('hex');

export const login = async ({ email, password, userAgent, ipAddress }) => {
  const user = await authRepo.findUserByEmail(email);

  if (!user || user.deletedAt) {
    throw { status: 401, message: 'Invalid email or password.' };
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw { status: 423, message: 'Account locked. Try again later.' };
  }

  const isMatch = await comparePassword(password, user.passwordHash);

  if (!isMatch) {
    const attempts = user.failedLoginAttempts + 1;
    let lockUntil = null;
    if (attempts >= MAX_FAILED_ATTEMPTS) {
      lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
    }
    
    await prisma.$transaction(async (tx) => {
      await authRepo.updateFailedLogins(user.id, attempts, lockUntil, tx);
      await authRepo.logAudit({
        userId: user.id,
        action: 'LOGIN_FAILED',
        entityName: 'User',
        entityId: user.id,
        ipAddress,
        userAgent
      }, tx);
    });

    throw { status: 401, message: 'Invalid email or password.' };
  }

  // Success
  const safeUser = toUserResponse(user);
  const payload = {
    userId: user.id,
    role: user.role.name,
    permissions: safeUser.permissions
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRandomToken(); // plain token given to user
  const refreshTokenHash = hashToken(refreshToken); // stored in DB

  await prisma.$transaction(async (tx) => {
    await authRepo.resetFailedLogins(user.id, ipAddress, userAgent, tx);
    
    await authRepo.saveRefreshToken({
      userId: user.id,
      tokenHash: refreshTokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      userAgent,
      ipAddress
    }, tx);

    await authRepo.logAudit({
      userId: user.id,
      action: 'LOGIN_SUCCESS',
      entityName: 'User',
      entityId: user.id,
      ipAddress,
      userAgent
    }, tx);
  });

  return { user: safeUser, accessToken, refreshToken };
};

export const logout = async ({ refreshToken, userId, ipAddress, userAgent }) => {
  await prisma.$transaction(async (tx) => {
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await authRepo.revokeRefreshToken(tokenHash, tx);
    }
    
    await authRepo.logAudit({
      userId,
      action: 'LOGOUT',
      entityName: 'User',
      entityId: userId,
      ipAddress,
      userAgent
    }, tx);
  });
};

export const refresh = async ({ refreshToken, userAgent, ipAddress }) => {
  if (!refreshToken) throw { status: 401, message: 'Unauthorized' };

  const tokenHash = hashToken(refreshToken);
  const tokenRecord = await authRepo.findRefreshToken(tokenHash);

  if (!tokenRecord) {
    throw { status: 401, message: 'Invalid refresh token.' };
  }

  const user = await authRepo.findUserById(tokenRecord.userId);
  if (!user || user.status !== 'ACTIVE' || user.deletedAt) {
    throw { status: 401, message: 'User inactive.' };
  }

  const safeUser = toUserResponse(user);
  const payload = {
    userId: user.id,
    role: user.role.name,
    permissions: safeUser.permissions
  };

  const newAccessToken = generateAccessToken(payload);
  const newRefreshToken = generateRandomToken();
  const newRefreshTokenHash = hashToken(newRefreshToken);

  await prisma.$transaction(async (tx) => {
    // Revoke old token
    await authRepo.revokeRefreshToken(tokenHash, tx);

    // Save new token
    await authRepo.saveRefreshToken({
      userId: user.id,
      tokenHash: newRefreshTokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      userAgent,
      ipAddress
    }, tx);

    await authRepo.logAudit({
      userId: user.id,
      action: 'TOKEN_REFRESH',
      entityName: 'User',
      entityId: user.id,
      ipAddress,
      userAgent
    }, tx);
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const changePassword = async ({ userId, currentPassword, newPassword, ipAddress, userAgent }) => {
  const user = await authRepo.findUserById(userId);
  if (!user) throw { status: 404, message: 'User not found' };

  const isMatch = await comparePassword(currentPassword, user.passwordHash);
  if (!isMatch) throw { status: 401, message: 'Invalid current password' };

  const hashedNew = await hashPassword(newPassword);
  await authRepo.updatePassword(userId, hashedNew);

  await authRepo.logAudit({
    userId,
    action: 'PASSWORD_CHANGE',
    entityName: 'User',
    entityId: userId,
    ipAddress,
    userAgent
  });
};

export const requestPasswordReset = async ({ email }) => {
  const user = await authRepo.findUserByEmail(email);
  if (!user || user.deletedAt) return null; // Silently return

  const resetToken = generateRandomToken();
  const tokenHash = hashToken(resetToken);

  await authRepo.savePasswordResetToken({
    userId: user.id,
    tokenHash,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 mins
  });

  return resetToken;
};

export const resetPassword = async ({ token, newPassword, ipAddress, userAgent }) => {
  const tokenHash = hashToken(token);
  const resetRecord = await authRepo.findPasswordResetToken(tokenHash);

  if (!resetRecord) {
    throw { status: 400, message: 'Invalid or expired reset token' };
  }

  const hashedNew = await hashPassword(newPassword);
  await authRepo.updatePassword(resetRecord.userId, hashedNew);
  await authRepo.markPasswordResetTokenUsed(resetRecord.id);

  await authRepo.logAudit({
    userId: resetRecord.userId,
    action: 'PASSWORD_RESET',
    entityName: 'User',
    entityId: resetRecord.userId,
    ipAddress,
    userAgent
  });
};
