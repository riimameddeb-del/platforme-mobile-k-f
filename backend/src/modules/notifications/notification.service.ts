import { v4 as uuidv4 } from 'uuid';
import { NotificationModel } from '../../models/Notification';
import { PushSubscriptionModel } from '../../models/PushSubscription';
import { UserModel } from '../../models/User';
import { getChannel } from '../../config/rabbitmq';
import { redisClient } from '../../config/redis';

const NOTIF_EXPIRY_DAYS = 90;
const PREFS_CACHE_TTL = 3600;

export async function create(userId: string, type: string, title: string, body: string, metadata: Record<string, unknown> = {}) {
  const expiresAt = new Date(Date.now() + NOTIF_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

  const notification = await NotificationModel.create({
    id: uuidv4(),
    userId,
    type: type as any,
    title,
    body,
    read: false,
    metadata,
    expiresAt,
  });

  const channel = getChannel();
  channel.sendToQueue('notifications', Buffer.from(JSON.stringify({
    notificationId: notification.id,
    userId,
    type,
    title,
    body,
    metadata,
  })), { persistent: true });

  return notification;
}

export async function list(userId: string, page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  const { count, rows } = await NotificationModel.findAndCountAll({
    where: { userId },
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });
  return { notifications: rows, total: count, page, limit };
}

export async function markAllRead(userId: string) {
  await NotificationModel.update({ read: true }, { where: { userId, read: false } });
}

export async function updatePreferences(userId: string, notifEmail: boolean, notifPush: boolean) {
  await UserModel.update({ notifEmail, notifPush }, { where: { id: userId } });
  await redisClient.setex(`notif:prefs:${userId}`, PREFS_CACHE_TTL, JSON.stringify({ notifEmail, notifPush }));
}

export async function getPreferences(userId: string) {
  const cached = await redisClient.get(`notif:prefs:${userId}`);
  if (cached) return JSON.parse(cached);

  const user = await UserModel.findByPk(userId, { attributes: ['notifEmail', 'notifPush'] });
  if (!user) return { notifEmail: true, notifPush: true };

  const prefs = { notifEmail: user.notifEmail, notifPush: user.notifPush };
  await redisClient.setex(`notif:prefs:${userId}`, PREFS_CACHE_TTL, JSON.stringify(prefs));
  return prefs;
}

export async function registerPushSubscription(
  userId: string,
  platform: 'native' | 'web',
  token?: string,
  vapidSubscription?: Record<string, unknown>,
) {
  await PushSubscriptionModel.upsert({
    id: uuidv4(),
    userId,
    platform,
    token: token ?? undefined,
    vapidSubscription: vapidSubscription ?? undefined,
  });
}

export async function unregisterPushSubscription(userId: string, platform: 'native' | 'web') {
  await PushSubscriptionModel.destroy({ where: { userId, platform } });
}
