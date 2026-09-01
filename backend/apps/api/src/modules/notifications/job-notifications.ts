import { NotificationChannel, NotificationType } from '@kaamsetu/types';
import { logger } from '../../config/index.js';
import { notificationService } from './notification.service.js';

/**
 * Tells someone about a change to a job. The change itself has already been saved,
 * so a failure here is logged and never reaches the caller.
 */
export function notifyAboutJob(
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
  data: { jobId: string; offerId?: string }
): void {
  notificationService
    .sendNotification({ userId, type, channel: NotificationChannel.IN_APP, title, body, data })
    .catch((err: unknown) => {
      logger.warn(
        { err: err instanceof Error ? err.message : String(err), jobId: data.jobId, type },
        'Could not create a job notification'
      );
    });
}
