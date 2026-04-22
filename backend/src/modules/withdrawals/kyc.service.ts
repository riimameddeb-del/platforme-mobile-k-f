import Stripe from 'stripe';
import { v4 as uuidv4 } from 'uuid';
import { KYCVerificationModel } from '../../models/KYCVerification';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' });

export async function initiate(creatorUserId: string) {
  const session = await stripe.identity.verificationSessions.create({
    type: 'document',
    metadata: { userId: creatorUserId },
  });

  await KYCVerificationModel.upsert({
    id: uuidv4(),
    creatorId: creatorUserId,
    stripeVerificationSessionId: session.id,
    status: 'pending',
  });

  return { url: session.url, sessionId: session.id };
}

export async function handleWebhook(rawBody: Buffer, signature: string) {
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_IDENTITY_WEBHOOK_SECRET!);
  } catch {
    const err: any = new Error('Invalid Stripe Identity webhook signature');
    err.statusCode = 400;
    throw err;
  }

  if (event.type === 'identity.verification_session.verified') {
    const session = event.data.object as Stripe.Identity.VerificationSession;
    await KYCVerificationModel.update(
      { status: 'approved', verifiedAt: new Date() },
      { where: { stripeVerificationSessionId: session.id } },
    );
  } else if (event.type === 'identity.verification_session.requires_input') {
    const session = event.data.object as Stripe.Identity.VerificationSession;
    await KYCVerificationModel.update(
      { status: 'rejected', rejectionReason: 'Verification failed or requires additional input' },
      { where: { stripeVerificationSessionId: session.id } },
    );
  }

  return { received: true };
}

export async function getStatus(creatorUserId: string) {
  return KYCVerificationModel.findOne({ where: { creatorId: creatorUserId } });
}
