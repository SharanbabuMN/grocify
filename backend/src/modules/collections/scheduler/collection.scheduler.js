import cron from 'node-cron';
import { prisma } from '../../../config/database.js';
import * as collectionRepo from '../repository/collection.repository.js';
import * as policyRepo from '../repository/collection-policy.repository.js';
import { generatePaypalLink } from '../../payment/service/payment.service.js';
import eventBus from '../../../common/events/eventBus.js';

export const runDailyScheduler = async () => {
  console.log('[Scheduler] Running Collection Scheduler...');
  try {
    const schedules = await collectionRepo.getActiveSchedules();
    const now = new Date();

    for (const schedule of schedules) {
      if (!schedule.nextReminderAt || schedule.nextReminderAt > now) continue;

      // Ensure customer has outstanding balance
      const account = await prisma.account.findUnique({ where: { id: schedule.customer.accountId } });
      if (!account || Number(account.balance) <= 0) {
        await collectionRepo.updateSchedule(schedule.id, { status: 'PAID', completedAt: new Date() });
        continue;
      }

      await processReminderForSchedule(schedule, Number(account.balance));
    }
  } catch (error) {
    console.error('[Scheduler] Error running collection scheduler', error);
  }
};

export const processReminderForSchedule = async (schedule, outstandingBalance) => {
  return await prisma.$transaction(async (tx) => {
    const policies = await policyRepo.getActivePolicies(schedule.customer.storeId, tx);
    if (!policies.length) return; // No policies active

    // Select policy to use (simplistic: take the first active one, or could match based on days)
    const policy = policies[0]; 

    const paymentLinkData = await generatePaypalLink(schedule.customerId, outstandingBalance, null);
    
    const message = `Hello ${schedule.customer.name},\nYour outstanding amount is ₹${outstandingBalance.toFixed(2)}.\nDue Date: ${schedule.dueDate.toLocaleDateString()}\nPlease pay using the following secure link:\n${paymentLinkData.paymentUrl}\nThank you.`;

    const reminder = await collectionRepo.createReminder({
      scheduleId: schedule.id,
      channel: policy.channel,
      status: 'QUEUED',
      message
    }, tx);

    const notification = await collectionRepo.createNotificationQueue({
      customerId: schedule.customerId,
      type: 'REMINDER',
      recipient: schedule.customer.phone || schedule.customer.email || '',
      payload: { reminderId: reminder.id, message, channel: policy.channel },
      scheduledAt: new Date()
    }, tx);

    await collectionRepo.updateReminder(reminder.id, { notificationId: notification.id }, tx);

    // Update Schedule
    const nextReminder = new Date();
    nextReminder.setDate(nextReminder.getDate() + 1); // Simplistic daily reminder

    const reminderCount = await tx.reminder.count({ where: { scheduleId: schedule.id } });
    
    let nextStatus = schedule.status;
    if (reminderCount >= policy.maximumRetries) {
      nextStatus = 'OVERDUE';
      eventBus.emit('ACCOUNT_OVERDUE', { schedule });
    }

    await collectionRepo.updateSchedule(schedule.id, {
      lastReminderAt: new Date(),
      nextReminderAt: nextStatus === 'OVERDUE' ? null : nextReminder,
      status: nextStatus
    }, tx);

    eventBus.emit('REMINDER_GENERATED', { reminder });
  });
};

export const initializeScheduler = () => {
  // Run every morning at 08:00
  cron.schedule('0 8 * * *', () => {
    runDailyScheduler();
  });
  console.log('[Scheduler] Collection Scheduler Initialized');
};
