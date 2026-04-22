import { Request, Response, NextFunction } from 'express';
import * as donationService from './donation.service';

export async function createIntentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { creatorSlug, amount, currency, message } = req.body;
    if (!creatorSlug) {
      const e: any = new Error('creatorSlug is required');
      e.statusCode = 400; e.code = 'MISSING_FIELD';
      return next(e);
    }
    const result = await donationService.createIntent(
      req.user!.userId, creatorSlug, amount, currency || 'EUR', message
    );
    res.status(201).json(result);
  } catch (err) { next(err); }
}

export async function stripeWebhookHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const signature = req.headers['stripe-signature'] as string;
    if (!signature) {
      const e: any = new Error('Missing stripe-signature header');
      e.statusCode = 400;
      e.code = 'MISSING_SIGNATURE';
      return next(e);
    }
    const result = await donationService.handleStripeWebhook(req.body as Buffer, signature);
    res.json(result);
  } catch (err) { next(err); }
}

export async function paypalWebhookHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await donationService.handlePaypalWebhook(req.body);
    res.json(result);
  } catch (err) { next(err); }
}

export async function getDonationHistoryHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const donations = await donationService.getDonationHistory(req.user!.userId, req.user!.role);
    res.json(donations);
  } catch (err) { next(err); }
}
