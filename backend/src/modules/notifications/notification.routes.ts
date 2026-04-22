import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import * as controller from './notification.controller';

export const notificationRouter = Router();

notificationRouter.get('/', authenticate, controller.listHandler);
notificationRouter.patch('/read-all', authenticate, controller.markAllReadHandler);
notificationRouter.put('/preferences', authenticate, controller.updatePreferencesHandler);
notificationRouter.post('/push-subscription', authenticate, controller.registerPushHandler);
