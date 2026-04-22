import { Request, Response, NextFunction } from 'express';
import * as subscriptionService from './subscription.service';
import { CreatorProfileModel } from '../../models/CreatorProfile';

async function getCreatorProfile(userId: string) {
  const profile = await CreatorProfileModel.findOne({ where: { userId } });
  if (!profile) {
    const e: any = new Error('Creator profile not found');
    e.statusCode = 404;
    e.code = 'NOT_FOUND';
    throw e;
  }
  return profile;
}

// Tier handlers
export async function createTierHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await getCreatorProfile(req.user!.userId);
    const tier = await subscriptionService.createTier(profile.id, req.body);
    res.status(201).json(tier);
  } catch (err) { next(err); }
}

export async function listTiersHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const creatorSlug = (req.query.creatorSlug || req.query.creatorId) as string | undefined;
    if (!creatorSlug) return res.json([]);
    // Resolve slug to profile ID if needed
    const isUuid = creatorSlug && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(creatorSlug);
    let profileId = creatorSlug;
    if (!isUuid) {
      const { CreatorProfileModel } = require('../../models/CreatorProfile');
      const profile = await CreatorProfileModel.findOne({ where: { slug: creatorSlug } });
      if (!profile) return res.json([]);
      profileId = profile.id;
    }
    const tiers = await subscriptionService.listTiers(profileId);
    res.json(tiers);
  } catch (err) { next(err); }
}

// Subscription handlers
export async function subscribeHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { tierId } = req.body;
    const subscription = await subscriptionService.subscribe(req.user!.userId, tierId);
    res.status(201).json(subscription);
  } catch (err) { next(err); }
}

export async function cancelSubscriptionHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const subscription = await subscriptionService.cancel(req.params.id, req.user!.userId);
    res.json(subscription);
  } catch (err) { next(err); }
}

export async function listMySubscriptionsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const subscriptions = await subscriptionService.listMySubscriptions(req.user!.userId);
    res.json(subscriptions);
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
    const result = await subscriptionService.handleStripeWebhook(req.body as Buffer, signature);
    res.json(result);
  } catch (err) { next(err); }
}
