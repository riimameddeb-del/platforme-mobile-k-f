import { Request, Response, NextFunction } from 'express';
import * as notifService from './notification.service';

export async function listHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit } = req.query as any;
    const result = await notifService.list(req.user!.userId, Number(page) || 1, Number(limit) || 20);
    res.json(result);
  } catch (err) { next(err); }
}

export async function markAllReadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await notifService.markAllRead(req.user!.userId);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function updatePreferencesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { notifEmail, notifPush } = req.body;
    await notifService.updatePreferences(req.user!.userId, notifEmail, notifPush);
    res.json({ message: 'Preferences updated' });
  } catch (err) { next(err); }
}

export async function registerPushHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { platform, token, vapidSubscription } = req.body;
    await notifService.registerPushSubscription(req.user!.userId, platform, token, vapidSubscription);
    res.status(201).json({ message: 'Push subscription registered' });
  } catch (err) { next(err); }
}
