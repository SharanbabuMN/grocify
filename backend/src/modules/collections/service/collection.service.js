import * as collectionRepo from '../repository/collection.repository.js';
import { runDailyScheduler, processReminderForSchedule } from '../scheduler/collection.scheduler.js';
import { prisma } from '../../../config/database.js';

export const getCollections = async (queryOptions) => {
  return await collectionRepo.getSchedules(queryOptions);
};

export const getCollectionById = async (id) => {
  const schedule = await collectionRepo.getScheduleById(id);
  if (!schedule) throw { status: 404, message: 'Collection schedule not found' };
  return schedule;
};

export const runSchedulerManually = async () => {
  await runDailyScheduler();
  return { success: true, message: 'Scheduler triggered manually' };
};

export const triggerManualReminder = async (id, user, ipAddress, userAgent) => {
  const schedule = await collectionRepo.getScheduleById(id);
  if (!schedule) throw { status: 404, message: 'Collection schedule not found' };

  const account = await prisma.account.findUnique({ where: { id: schedule.customer.accountId } });
  if (!account || Number(account.balance) <= 0) {
    throw { status: 400, message: 'Customer has no outstanding balance' };
  }

  await processReminderForSchedule(schedule, Number(account.balance));

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'MANUAL_REMINDER_TRIGGERED',
      entityName: 'CollectionSchedule',
      entityId: schedule.id,
      ipAddress,
      userAgent
    }
  });

  return { success: true, message: 'Manual reminder sent' };
};
