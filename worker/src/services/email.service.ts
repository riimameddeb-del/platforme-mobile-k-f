import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || 'noreply@kofi.local';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(payload: EmailPayload): Promise<void> {
  try {
    await sgMail.send({ from: FROM_EMAIL, ...payload });
    console.log(`Email sent to ${payload.to}`);
  } catch (err: any) {
    console.error('SendGrid error:', err?.response?.body || err.message);
    throw err;
  }
}

export function buildEmailTemplate(type: string, data: Record<string, any>): EmailPayload | null {
  switch (type) {
    case 'email_verification':
      return {
        to: data.email,
        subject: 'Verify your Ko-Fi account',
        html: `<h1>Welcome!</h1><p>Click <a href="${process.env.FRONTEND_ORIGIN}/auth/verify-email?token=${data.token}">here</a> to verify your email.</p>`,
      };
    case 'donation':
    case 'donation_confirmation':
      return {
        to: data.email,
        subject: 'Donation confirmed',
        html: `<h1>Thank you!</h1><p>Your donation of ${data.amount} ${data.currency} was received.</p>`,
      };
    case 'order_confirmation':
      return {
        to: data.email,
        subject: 'Order confirmed',
        html: `<h1>Order confirmed!</h1><p>Your order has been confirmed.${data.downloadUrl ? ` <a href="${data.downloadUrl}">Download your file</a>` : ''}</p>`,
      };
    case 'payment_failure':
      return {
        to: data.email,
        subject: 'Payment failed',
        html: `<h1>Payment failed</h1><p>Your subscription payment failed. Please update your payment method.</p>`,
      };
    case 'withdrawal_processed':
      return {
        to: data.email,
        subject: 'Withdrawal processed',
        html: `<h1>Withdrawal approved</h1><p>Your withdrawal of ${data.amount} EUR is being processed.</p>`,
      };
    default:
      return null;
  }
}
