import { Router } from 'express';
import express from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { donationIntentSchema } from './donation.schema';
import * as controller from './donation.controller';

export const donationRouter = Router();

// Stripe webhook needs raw body for signature verification
donationRouter.post(
  '/webhook/stripe',
  express.raw({ type: 'application/json' }),
  controller.stripeWebhookHandler,
);

// PayPal webhook - no auth required
donationRouter.post('/webhook/paypal', controller.paypalWebhookHandler);

// Authenticated routes
donationRouter.post(
  '/intent',
  authenticate,
  authorize(['supporter']),
  validate(donationIntentSchema),
  controller.createIntentHandler,
);

donationRouter.get('/history', authenticate, controller.getDonationHistoryHandler);
