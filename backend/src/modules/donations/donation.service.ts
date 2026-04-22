import { v4 as uuidv4 } from 'uuid';
import { DonationModel } from '../../models/Donation';
import { TransactionModel } from '../../models/Transaction';
import { NotificationModel } from '../../models/Notification';
import { CreatorProfileModel } from '../../models/CreatorProfile';
import { UserModel } from '../../models/User';

const IS_DEV = !process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === '';

function throwBusiness(message: string, statusCode: number, code: string): never {
  const err: any = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  throw err;
}

// ─── Stripe (production) ────────────────────────────────────────────────────
async function createStripeIntent(amount: number, currency: string, metadata: Record<string, string>) {
  const Stripe = require('stripe');
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' });
  const intent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency: currency.toLowerCase(),
    metadata,
  });
  return { clientSecret: intent.client_secret, paymentIntentId: intent.id };
}

// ─── Simulation (development) ────────────────────────────────────────────────
async function createSimulatedPayment(
  supporterId: string,
  creatorProfileId: string,
  amount: number,
  currency: string,
  message?: string,
) {
  const fakeEventId = `sim_${uuidv4()}`;
  const fakeIntentId = `pi_sim_${uuidv4()}`;

  const transaction = await TransactionModel.create({
    id: uuidv4(),
    userId: supporterId,
    type: 'donation',
    amount,
    platformFee: parseFloat((amount * 0.05).toFixed(2)),
    currency,
    stripeEventId: fakeEventId,
    status: 'completed',
  });

  await DonationModel.create({
    id: uuidv4(),
    supporterId,
    creatorId: creatorProfileId,
    transactionId: transaction.id,
    amount,
    currency,
    stripePaymentIntentId: fakeIntentId,
    provider: 'stripe',
  });

  // Create notification for creator
  const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  const supporter = await UserModel.findByPk(supporterId, { attributes: ['email'] });
  const supporterName = supporter?.email?.split('@')[0] || 'Anonyme';

  // Find creator user from profile
  const profile = await CreatorProfileModel.findByPk(creatorProfileId, { attributes: ['userId'] });
  if (profile) {
    await NotificationModel.create({
      id: uuidv4(),
      userId: profile.userId,
      type: 'donation',
      title: `Nouveau don de ${supporterName} ☕`,
      body: `${supporterName} vous a offert ${amount} ${currency}${message ? ` avec le message : "${message}"` : ''}`,
      read: false,
      metadata: { amount, currency, supporterId, message: message || '' },
      expiresAt,
    });
  }

  return { success: true, amount, currency, message, transactionId: transaction.id };
}

// ─── Public API ──────────────────────────────────────────────────────────────

export async function createIntent(
  supporterId: string,
  creatorSlug: string,
  amount: number,
  currency: string,
  message?: string,
) {
  if (amount < 1 || amount > 1000) {
    throwBusiness('Le montant doit être entre 1 et 1000', 400, 'INVALID_AMOUNT');
  }

  // Resolve creator profile from slug
  const profile = await CreatorProfileModel.findOne({ where: { slug: creatorSlug } });
  if (!profile) throwBusiness('Créateur introuvable', 404, 'NOT_FOUND');

  if (IS_DEV) {
    // In dev: simulate payment immediately (no Stripe needed)
    const result = await createSimulatedPayment(supporterId, profile!.id, amount, currency, message);
    return { simulated: true, ...result };
  }

  // Production: create Stripe PaymentIntent
  const { clientSecret, paymentIntentId } = await createStripeIntent(amount, currency, {
    supporterId,
    creatorId: profile!.id,
    message: message ?? '',
  });

  return { clientSecret, paymentIntentId, simulated: false };
}

export async function confirmSimulatedPayment(
  supporterId: string,
  creatorSlug: string,
  amount: number,
  currency: string,
  message?: string,
) {
  const profile = await CreatorProfileModel.findOne({ where: { slug: creatorSlug } });
  if (!profile) throwBusiness('Créateur introuvable', 404, 'NOT_FOUND');
  return createSimulatedPayment(supporterId, profile!.id, amount, currency, message);
}

export async function getDonationHistory(userId: string, role: string) {
  if (role === 'creator') {
    const profile = await CreatorProfileModel.findOne({ where: { userId } });
    if (!profile) return [];
    return DonationModel.findAll({
      where: { creatorId: profile.id },
      order: [['createdAt', 'DESC']],
      limit: 50,
    });
  }
  return DonationModel.findAll({
    where: { supporterId: userId },
    order: [['createdAt', 'DESC']],
    limit: 50,
  });
}

export async function handleStripeWebhook(rawBody: Buffer, signature: string) {
  if (IS_DEV) return { received: true };
  const Stripe = require('stripe');
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' });
  let event: any;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    throwBusiness('Invalid webhook signature', 400, 'INVALID_SIGNATURE');
  }
  const existing = await TransactionModel.findOne({ where: { stripeEventId: event.id } });
  if (existing) return { received: true };
  return { received: true };
}

export async function handlePaypalWebhook(body: any) {
  return { received: true };
}
