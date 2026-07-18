import * as userRepo from '../repository/user.repository.js';
import { hashPassword } from '../../../utils/password.js';
import { prisma } from '../../../config/database.js';

const verifyStaffTarget = async (targetId) => {
  const target = await userRepo.findUserById(targetId);
  if (!target || target.deletedAt) {
    throw { status: 404, message: 'User not found.' };
  }
  if (target.role.name !== 'STAFF') {
    throw { status: 403, message: 'Action only permitted on STAFF users.' };
  }
  return target;
};

export const getUsers = async () => {
  return userRepo.findManyUsers();
};

export const createUserStaff = async (data, performerId, ipAddress, userAgent) => {
  const { name, email, phone, password } = data;

  const existing = await userRepo.findUserByEmail(email);
  if (existing) {
    throw { status: 400, message: 'Email address already registered.' };
  }

  const staffRole = await userRepo.findRoleByName('STAFF');
  if (!staffRole) {
    throw { status: 500, message: 'STAFF role not configured in database.' };
  }

  const passwordHash = await hashPassword(password);

  const newUser = await prisma.$transaction(async (tx) => {
    const user = await userRepo.createUser({
      name,
      email,
      phone,
      passwordHash,
      roleId: staffRole.id,
      status: 'ACTIVE'
    }, tx);

    await userRepo.logAudit({
      userId: performerId,
      action: 'STAFF_CREATED',
      entityName: 'User',
      entityId: user.id,
      newValue: { name, email, phone, role: 'STAFF' },
      ipAddress,
      userAgent
    }, tx);

    return user;
  });

  const { passwordHash: _, ...safeUser } = newUser;
  return safeUser;
};

export const updateUserStaff = async (id, data, performerId, ipAddress, userAgent) => {
  const target = await verifyStaffTarget(id);
  const { name, email, phone } = data;

  if (email && email !== target.email) {
    const existing = await userRepo.findUserByEmail(email);
    if (existing) {
      throw { status: 400, message: 'Email address already in use.' };
    }
  }

  const updatedUser = await prisma.$transaction(async (tx) => {
    const user = await userRepo.updateUser(id, { name, email, phone }, tx);

    await userRepo.logAudit({
      userId: performerId,
      action: 'STAFF_UPDATED',
      entityName: 'User',
      entityId: id,
      oldValue: { name: target.name, email: target.email, phone: target.phone },
      newValue: { name, email, phone },
      ipAddress,
      userAgent
    }, tx);

    return user;
  });

  const { passwordHash: _, ...safeUser } = updatedUser;
  return safeUser;
};

export const updateUserStatus = async (id, status, performerId, ipAddress, userAgent) => {
  const target = await verifyStaffTarget(id);

  const updatedUser = await prisma.$transaction(async (tx) => {
    const user = await userRepo.updateUser(id, { status }, tx);

    await userRepo.logAudit({
      userId: performerId,
      action: status === 'ACTIVE' ? 'STAFF_ACTIVATED' : 'STAFF_DEACTIVATED',
      entityName: 'User',
      entityId: id,
      oldValue: { status: target.status },
      newValue: { status },
      ipAddress,
      userAgent
    }, tx);

    return user;
  });

  const { passwordHash: _, ...safeUser } = updatedUser;
  return safeUser;
};

export const resetUserPassword = async (id, password, performerId, ipAddress, userAgent) => {
  await verifyStaffTarget(id);

  const passwordHash = await hashPassword(password);

  await prisma.$transaction(async (tx) => {
    await userRepo.updateUser(id, { passwordHash }, tx);

    await userRepo.logAudit({
      userId: performerId,
      action: 'STAFF_PASSWORD_RESET',
      entityName: 'User',
      entityId: id,
      ipAddress,
      userAgent
    }, tx);
  });

  return { success: true, message: 'Password reset successfully.' };
};
