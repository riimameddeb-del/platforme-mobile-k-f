import { Request, Response, NextFunction } from 'express';
import * as productService from './product.service';
import * as orderService from './order.service';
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

// Product handlers
export async function listProductsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    // Accept creatorSlug (new) or creatorId (legacy)
    const creatorSlug = (req.query.creatorSlug || req.query.creatorId) as string | undefined;
    const products = await productService.list(creatorSlug);
    res.json(products);
  } catch (err) { next(err); }
}

export async function createProductHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await getCreatorProfile(req.user!.userId);
    const files = (req.files as Express.Multer.File[]) || [];
    const product = await productService.create(profile.id, req.body, files);
    res.status(201).json(product);
  } catch (err) { next(err); }
}

export async function updateProductHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await getCreatorProfile(req.user!.userId);
    const product = await productService.update(req.params.id, profile.id, req.body);
    res.json(product);
  } catch (err) { next(err); }
}

export async function deleteProductHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await getCreatorProfile(req.user!.userId);
    await productService.deleteProduct(req.params.id, profile.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function getProductHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await productService.getById(req.params.id);
    res.json(product);
  } catch (err) { next(err); }
}

export async function downloadProductHandler(req: Request, res: Response, next: NextFunction) {
  try {
    // Find the order for this supporter and product
    const orders = await orderService.listOrders(req.user!.userId);
    const order = orders.find((o) => (o as any).productId === req.params.id);
    if (!order) {
      const e: any = new Error('No order found for this product');
      e.statusCode = 404;
      return next(e);
    }
    const result = await orderService.getSignedDownloadUrl(order.id, req.user!.userId);
    res.json(result);
  } catch (err) { next(err); }
}

// Order handlers
export async function createOrderHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { productId, discountCode, shippingAddress } = req.body;
    const result = await orderService.create(req.user!.userId, productId, discountCode, shippingAddress);
    res.status(201).json(result);
  } catch (err) { next(err); }
}

export async function listOrdersHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const orders = await orderService.listOrders(req.user!.userId);
    res.json(orders);
  } catch (err) { next(err); }
}

export async function getOrderDownloadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await orderService.getSignedDownloadUrl(req.params.id, req.user!.userId);
    res.json(result);
  } catch (err) { next(err); }
}

export async function orderWebhookHandler(req: Request, res: Response, next: NextFunction) {
  // Webhook handled by Stripe in production; no-op in dev
  res.json({ received: true });
}
