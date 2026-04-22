import { Router } from 'express';
import express from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createTierSchema, subscribeSchema } from './subscription.schema';
import * as controller from './subscription.controller';

export const subscriptionRouter = Router();
export const tierRouter = Router();

// Subscription webhook (raw body for Stripe signature)
subscriptionRouter.post(
  '/webhook/stripe',
  express.raw({ type: 'application/json' }),
  controller.stripeWebhookHandler,
);

// Subscription routes
subscriptionRouter.get('/me', authenticate, controller.listMySubscriptionsHandler);
subscriptionRouter.post(
  '/',
  authenticate,
  authorize(['supporter']),
  validate(subscribeSchema),
  controller.subscribeHandler,
);
subscriptionRouter.delete('/:id', authenticate, controller.cancelSubscriptionHandler);

// Tier routes
tierRouter.get('/', controller.listTiersHandler);
tierRouter.post(
  '/',
  authenticate,
  authorize(['creator']),
  validate(createTierSchema),
  controller.createTierHandler,
);
