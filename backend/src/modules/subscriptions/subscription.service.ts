import { v4 as uuidv4 } from 'uuid';
import { SubscriptionModel } from '../../models/Subscription';
import { SubscriptionTierModel } from '../../models/SubscriptionTier';
import { TransactionModel } from '../../models/Transaction';
import { NotificationModel } from '../../models/Notification';
import { UserModel } from '../../models/User';
import { CreatorProfileModel } from '../../models/CreatorProfile';

const IS_DEV = !process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === '';

function throwBusiness(message: string, statusCode: number, code: string): never {
  const err: any = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  throw err;
}

export async function createTier(creatorProfileId: string, dto: {
  name: string; description?: string; monthlyPrice: number;
  currency: 'EUR' | 'USD' | 'GBP'; benefits: string[]; sortOrder?: number;
}) {
  const count = await SubscriptionTierModel.count({ where: { creatorId: creatorProfileId } });
  if (count >= 5) throwBusiness('Maximum 5 subscription tiers allowed', 400, 'MAX_TIERS_REACHED');

  const tier = await SubscriptionTierModel.create({
    id: uuidv4(),
    creatorId: creatorProfileId,
    name: dto.name,
    description: dto.description,
    monthlyPrice: dto.monthlyPrice,
    currency: dto.currency,
    benefits: dto.benefits,
    stripePriceId: IS_DEV ? `sim_price_${uuidv4()}` : undefined,
    sortOrder: dto.sortOrder ?? 0,
  });

  return tier;
}

export async function listTiers(creatorProfileId: string) {
  return SubscriptionTierModel.findAll({
    where: { creatorId: creatorProfileId },
    order: [['sortOrder', 'ASC']],
  });
}

export async function subscribe(supporterId: string, tierId: string) {
  const tier = await SubscriptionTierModel.findByPk(tierId);
  if (!tier) throwBusiness('Subscription tier not found', 404, 'NOT_FOUND');

  const user = await UserModel.findByPk(supporterId);
  if (!user) throwBusiness('User not found', 404, 'NOT_FOUND');

  // Check for existing active subscription to this tier
  const existing = await SubscriptionModel.findOne({
    where: { supporterId, tierId, status: 'active' },
  });
  if (existing) throwBusiness('Already subscribed to this tier', 409, 'ALREADY_SUBSCRIBED');

  if (IS_DEV) {
    // Simulation mode — create subscription immediately
    const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const subscription = await SubscriptionModel.create({
      id: uuidv4(),
      supporterId,
      tierId,
      stripeSubscriptionId: `sim_sub_${uuidv4()}`,
      status: 'active',
      currentPeriodEnd: periodEnd,
    });

    // Create transaction record
    await TransactionModel.create({
      id: uuidv4(),
      userId: supporterId,
      type: 'subscription',
      amount: Number(tier.monthlyPrice),
      platformFee: parseFloat((Number(tier.monthlyPrice) * 0.05).toFixed(2)),
      currency: tier.currency,
      stripeEventId: `sim_sub_event_${uuidv4()}`,
      status: 'completed',
    });

    // Notify creator
    const profile = await CreatorProfileModel.findByPk(tier.creatorId);
    if (profile) {
      const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
      await NotificationModel.create({
        id: uuidv4(),
        userId: profile.userId,
        type: 'subscription',
        title: `Nouvel abonné au palier "${tier.name}" ⭐`,
        body: `${user.email.split('@')[0]} s'est abonné à "${tier.name}" pour ${tier.monthlyPrice} ${tier.currency}/mois`,
        read: false,
        metadata: { tierId, supporterId, amount: tier.monthlyPrice },
        expiresAt,
      });
    }

    return { subscription, tier, simulated: true };
  }

  // Production: Stripe
  const Stripe = require('stripe');
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' });
  if (!tier.stripePriceId) throwBusiness('Tier has no Stripe price configured', 400, 'NO_STRIPE_PRICE');

  const existingCustomers = await stripe.customers.list({ email: user.email, limit: 1 });
  const stripeCustomerId = existingCustomers.data.length > 0
    ? existingCustomers.data[0].id
    : (await stripe.customers.create({ email: user.email, metadata: { userId: supporterId } })).id;

  const stripeSub = await stripe.subscriptions.create({
    customer: stripeCustomerId,
    items: [{ price: tier.stripePriceId }],
    metadata: { supporterId, tierId },
    payment_behavior: 'default_incomplete',
    expand: ['latest_invoice.payment_intent'],
  });

  const subscription = await SubscriptionModel.create({
    id: uuidv4(),
    supporterId,
    tierId,
    stripeSubscriptionId: stripeSub.id,
    status: 'active',
    currentPeriodEnd: new Date((stripeSub as any).current_period_end * 1000),
  });

  return { subscription, tier, simulated: false };
}

export async function cancel(subscriptionId: string, supporterId: string) {
  const subscription = await SubscriptionModel.findOne({ where: { id: subscriptionId, supporterId } });
  if (!subscription) throwBusiness('Subscription not found', 404, 'NOT_FOUND');

  if (!IS_DEV && subscription.stripeSubscriptionId && !subscription.stripeSubscriptionId.startsWith('sim_')) {
    const Stripe = require('stripe');
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' });
    await stripe.subscriptions.update(subscription.stripeSubscriptionId, { cancel_at_period_end: true });
  }

  await subscription.update({ status: 'cancelled', cancelledAt: new Date() });
  return subscription;
}

export async function listMySubscriptions(supporterId: string) {
  return SubscriptionModel.findAll({
    where: { supporterId, status: 'active' },
    include: [{ model: SubscriptionTierModel, as: 'tier' }],
    order: [['createdAt', 'DESC']],
  });
}

export async function handleStripeWebhook(rawBody: Buffer, signature: string) {
  if (IS_DEV) return { received: true };
  return { received: true };
}
