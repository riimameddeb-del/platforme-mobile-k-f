import { Expo, ExpoPushMessage } from 'expo-server-sdk';
import webpush from 'web-push';

const expo = new Expo();

webpush.setVapidDetails(
  `mailto:${process.env.VAPID_EMAIL || 'admin@kofi.local'}`,
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!,
);

export async function sendNativePush(token: string, title: string, body: string, data?: object): Promise<boolean> {
  if (!Expo.isExpoPushToken(token)) {
    console.warn(`Invalid Expo push token: ${token}`);
    return false;
  }

  const message: ExpoPushMessage = { to: token, title, body, data: data as any };
  const chunks = expo.chunkPushNotifications([message]);

  for (const chunk of chunks) {
    const receipts = await expo.sendPushNotificationsAsync(chunk);
    for (const receipt of receipts) {
      if (receipt.status === 'error') {
        console.error('Expo push error:', receipt.message);
        if (receipt.details?.error === 'DeviceNotRegistered') return false; // token invalid
      }
    }
  }
  return true;
}

export async function sendWebPush(vapidSubscription: object, title: string, body: string): Promise<boolean> {
  try {
    await webpush.sendNotification(
      vapidSubscription as any,
      JSON.stringify({ title, body }),
    );
    return true;
  } catch (err: any) {
    if (err.statusCode === 410) return false; // subscription expired
    console.error('Web push error:', err.message);
    return false;
  }
}
