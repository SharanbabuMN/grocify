import cron from 'node-cron';
import { prisma } from '../../../config/database.js';
import * as collectionRepo from '../repository/collection.repository.js';
import eventBus from '../../../common/events/eventBus.js';

export const processNotifications = async () => {
  try {
    const notifications = await collectionRepo.getPendingNotifications(50);
    
    for (const notification of notifications) {
      await processSingleNotification(notification);
    }
  } catch (error) {
    console.error('[Worker] Error processing notifications', error);
  }
};

const processSingleNotification = async (notification) => {
  const { id, payload, retryCount, customerId } = notification;
  
  try {
    // Mark as PROCESSING
    await collectionRepo.updateNotificationQueue(id, { status: 'PROCESSING' });
    
    // Simulate sending SMS / WhatsApp / Email
    const success = Math.random() > 0.1; // 90% success rate for simulation

    if (!success) {
      throw new Error('Simulated Provider Failure');
    }

    // Success
    await collectionRepo.updateNotificationQueue(id, { status: 'SENT' });
    
    if (payload.reminderId) {
      await collectionRepo.updateReminder(payload.reminderId, {
        status: 'SENT',
        sentAt: new Date(),
        providerResponse: { messageId: `msg_${Date.now()}`, status: 'delivered' }
      });
      eventBus.emit('REMINDER_SENT', { reminderId: payload.reminderId });
    }

  } catch (error) {
    // Failed
    const maxRetries = 3;
    const newRetryCount = retryCount + 1;
    
    if (newRetryCount >= maxRetries) {
      await collectionRepo.updateNotificationQueue(id, { status: 'FAILED', retryCount: newRetryCount });
      if (payload.reminderId) {
        await collectionRepo.updateReminder(payload.reminderId, {
          status: 'FAILED',
          providerResponse: { error: error.message }
        });
        eventBus.emit('REMINDER_FAILED', { reminderId: payload.reminderId });
      }
    } else {
      // Exponential Backoff (1m, 5m, 30m roughly)
      const nextDelayMinutes = [1, 5, 30][retryCount] || 60;
      const nextRun = new Date();
      nextRun.setMinutes(nextRun.getMinutes() + nextDelayMinutes);
      
      await collectionRepo.updateNotificationQueue(id, {
        status: 'PENDING',
        retryCount: newRetryCount,
        scheduledAt: nextRun
      });
    }
  }
};

export const initializeNotificationWorker = () => {
  // Run every minute
  cron.schedule('* * * * *', () => {
    processNotifications();
  });
  console.log('[Worker] Notification Worker Initialized');
};
