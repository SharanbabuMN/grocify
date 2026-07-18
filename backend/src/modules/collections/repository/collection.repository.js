import { prisma } from '../../../config/database.js';

export const createSchedule = async (data, tx = prisma) => {
  return await tx.collectionSchedule.create({ data });
};

export const updateSchedule = async (id, data, tx = prisma) => {
  return await tx.collectionSchedule.update({
    where: { id },
    data
  });
};

export const getScheduleById = async (id, tx = prisma) => {
  return await tx.collectionSchedule.findUnique({
    where: { id },
    include: {
      customer: { include: { trustLevel: true, account: true } },
      sale: true,
      reminders: { orderBy: { createdAt: 'desc' } }
    }
  });
};

export const getSchedules = async (queryOptions, tx = prisma) => {
  const { skip = 0, take = 50, where = {}, orderBy = { dueDate: 'asc' } } = queryOptions;
  
  const [data, total] = await Promise.all([
    tx.collectionSchedule.findMany({
      skip,
      take,
      where,
      orderBy,
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        sale: { select: { invoiceNumber: true, total: true } }
      }
    }),
    tx.collectionSchedule.count({ where })
  ]);
  
  return { data, total };
};

export const getActiveSchedules = async (tx = prisma) => {
  return await tx.collectionSchedule.findMany({
    where: { 
      status: { in: ['ACTIVE', 'OVERDUE'] }
    },
    include: {
      customer: { include: { trustLevel: true, account: true } },
      sale: true
    }
  });
};

export const createReminder = async (data, tx = prisma) => {
  return await tx.reminder.create({ data });
};

export const updateReminder = async (id, data, tx = prisma) => {
  return await tx.reminder.update({
    where: { id },
    data
  });
};

export const createNotificationQueue = async (data, tx = prisma) => {
  return await tx.notificationQueue.create({ data });
};

export const getPendingNotifications = async (limit = 50, tx = prisma) => {
  return await tx.notificationQueue.findMany({
    where: {
      status: 'PENDING',
      scheduledAt: { lte: new Date() }
    },
    take: limit,
    orderBy: { priority: 'desc' }
  });
};

export const updateNotificationQueue = async (id, data, tx = prisma) => {
  return await tx.notificationQueue.update({
    where: { id },
    data
  });
};
