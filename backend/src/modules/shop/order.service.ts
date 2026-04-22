import { v4 as uuidv4 } from 'uuid';
import { OrderModel } from '../../models/Order';
import { ProductModel } from '../../models/Product';
import { TransactionModel } from '../../models/Transaction';
import { NotificationModel } from '../../models/Notification';
import { CreatorProfileModel } from '../../models/CreatorProfile';
import * as productService from './product.service';

const IS_DEV = !process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === '';

function throwBusiness(message: string, statusCode: number, code: string): never {
  const err: any = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  throw err;
}

// ─── Simulated purchase (dev mode) ──────────────────────────────────────────
async function createSimulatedOrder(
  supporterId: string,
  productId: string,
  finalPrice: number,
  currency: string,
) {
  const transaction = await TransactionModel.create({
    id: uuidv4(),
    userId: supporterId,
    type: 'order',
    amount: finalPrice,
    platformFee: parseFloat((finalPrice * 0.05).toFixed(2)),
    currency,
    stripeEventId: `sim_order_${uuidv4()}`,
    status: 'completed',
  });

  const order = await OrderModel.create({
    id: uuidv4(),
    supporterId,
    productId,
    transactionId: transaction.id,
    amount: finalPrice,
    currency,
  });

  // Decrement stock
  await productService.decrementStock(productId);

  // Notify creator
  const product = await ProductModel.findByPk(productId);
  if (product) {
    const profile = await CreatorProfileModel.findByPk(product.creatorId);
    if (profile) {
      const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
      await NotificationModel.create({
        id: uuidv4(),
        userId: profile.userId,
        type: 'order',
        title: `Nouvelle commande : ${product.title} 📦`,
        body: `Quelqu'un a acheté "${product.title}" pour ${finalPrice} ${currency}`,
        read: false,
        metadata: { productId, amount: finalPrice, currency },
        expiresAt,
      });
    }
  }

  return { success: true, orderId: order.id, amount: finalPrice, currency };
}

// ─── Public API ──────────────────────────────────────────────────────────────

export async function create(
  supporterId: string,
  productId: string,
  discountCode?: string,
  shippingAddress?: Record<string, unknown>,
) {
  const product = await ProductModel.findByPk(productId);
  if (!product) throwBusiness('Produit introuvable', 404, 'NOT_FOUND');
  if (!product!.available) throwBusiness('Ce produit n\'est plus disponible', 400, 'PRODUCT_UNAVAILABLE');

  let finalPrice = Number(product!.price);
  if (discountCode) {
    try { finalPrice = productService.applyDiscount(product!, discountCode); } catch { /* ignore */ }
  }

  if (IS_DEV) {
    return createSimulatedOrder(supporterId, productId, finalPrice, product!.currency);
  }

  // Production: Stripe
  const Stripe = require('stripe');
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' });
  const intent = await stripe.paymentIntents.create({
    amount: Math.round(finalPrice * 100),
    currency: product!.currency.toLowerCase(),
    metadata: { supporterId, productId, discountCode: discountCode ?? '' },
  });
  return { clientSecret: intent.client_secret, amount: finalPrice, currency: product!.currency };
}

export async function listOrders(supporterId: string) {
  return OrderModel.findAll({
    where: { supporterId },
    order: [['createdAt', 'DESC']],
    include: [{ model: ProductModel, as: 'product' }],
  });
}

export async function getSignedDownloadUrl(orderId: string, supporterId: string) {
  const order = await OrderModel.findOne({ where: { id: orderId, supporterId } });
  if (!order) throwBusiness('Commande introuvable', 404, 'NOT_FOUND');
  const product = await ProductModel.findByPk(order!.productId);
  if (!product || product.type !== 'digital') throwBusiness('Produit non numérique', 400, 'NOT_DIGITAL');
  // In dev, return a placeholder URL
  return { downloadUrl: `https://example.com/download/${orderId}`, expiresIn: 900 };
}
