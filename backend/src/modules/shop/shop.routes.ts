import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { uploadMiddleware } from '../../middleware/upload';
import { createProductSchema, updateProductSchema, createOrderSchema } from './shop.schema';
import * as controller from './shop.controller';

export const productRouter = Router();
export const orderRouter = Router();

// Product routes
productRouter.get('/', controller.listProductsHandler);
productRouter.get('/:id', controller.getProductHandler);
productRouter.get(
  '/:id/download',
  authenticate,
  controller.downloadProductHandler,
);
productRouter.post(
  '/',
  authenticate,
  authorize(['creator']),
  uploadMiddleware.array('files', 10),
  validate(createProductSchema),
  controller.createProductHandler,
);
productRouter.put(
  '/:id',
  authenticate,
  authorize(['creator']),
  validate(updateProductSchema),
  controller.updateProductHandler,
);
productRouter.delete(
  '/:id',
  authenticate,
  authorize(['creator']),
  controller.deleteProductHandler,
);

// Order routes
orderRouter.get('/me', authenticate, controller.listOrdersHandler);
orderRouter.get('/:id/download', authenticate, controller.getOrderDownloadHandler);
orderRouter.post(
  '/',
  authenticate,
  authorize(['supporter']),
  validate(createOrderSchema),
  controller.createOrderHandler,
);
orderRouter.post('/webhook/stripe', controller.orderWebhookHandler);
