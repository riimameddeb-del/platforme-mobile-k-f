import { Channel, ConsumeMessage } from 'amqplib';
import { UserModel } from '../models/User';
import { NotificationModel } from '../models/Notification';
import { PushSubscriptionModel } from '../models/PushSubscription';
import { redisClient } from '../config/redis';
import { sendEmail, buildEmailTemplate } from '../services/email.service';
import { sendNativePush, sendWebPush } from '../services/push.service';
import { v4 as uuidv4 } from 'uuid';

export async function startNotificationConsumer(channel: Channel): Promise<void> {
  console.log('Notification consumer started');

  channel.consume('notifications', async (msg: ConsumeMessage | null) => {
    if (!msg) return;

    try {
      const payload = JSON.parse(msg.content.toString());
      const { userId, type, title, body, metadata = {} } = payload;

      // Get user preferences (check Redis cache first)
      let prefs = { notifEmail: true, notifPush: true };
      const cached = await redisClient.get(`notif:prefs:${userId}`);
      if (cached) {
        prefs = JSON.parse(cached);
      } else {
        const user = await UserModel.findByPk(userId, { attributes: ['notifEmail', 'notifPush', 'email'] });
        if (user) prefs = { notifEmail: user.notifEmail, notifPush: user.notifPush };
      }

      // Save notification record if not already saved
      if (payload.notificationId) {
        await NotificationModel.update({ read: false }, { where: { id: payload.notificationId } });
      } else {
        const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
        await NotificationModel.create({
          id: uuidv4(),
          userId,
          type: type as any,
          title,
          body,
          read: false,
          metadata,
          expiresAt,
        });
      }

      // Send email if enabled
      if (prefs.notifEmail && type !== 'email_verification') {
        const user = await UserModel.findByPk(userId, { attributes: ['email'] });
        if (user) {
          const emailPayload = buildEmailTemplate(type, { ...metadata, email: user.email, title, body });
          if (emailPayload) {
            try {
              await sendEmail(emailPayload);
            } catch {
              console.error(`Failed to send email for notification type: ${type}`);
              // No retry for email — log and continue
            }
          }
        }
      }

      // Send push notification if enabled
      if (prefs.notifPush) {
        const pushSubs = await PushSubscriptionModel.findAll({ where: { userId } });
        for (const sub of pushSubs) {
          if (sub.platform === 'native' && sub.token) {
            const valid = await sendNativePush(sub.token, title, body, metadata);
            if (!valid) await sub.destroy(); // remove invalid token
          } else if (sub.platform === 'web' && sub.vapidSubscription) {
            const valid = await sendWebPush(sub.vapidSubscription, title, body);
            if (!valid) await sub.destroy(); // remove expired subscription
          }
        }
      }

      channel.ack(msg);
    } catch (err) {
      console.error('Notification consumer error:', err);
      // Nack with requeue=false after processing failure (goes to DLQ after x-death)
      const deathCount = (msg.properties.headers?.['x-death']?.[0]?.count || 0) as number;
      if (deathCount >= 3) {
        channel.nack(msg, false, false); // send to DLQ
      } else {
        channel.nack(msg, false, true); // requeue
      }
    }
  });
}
