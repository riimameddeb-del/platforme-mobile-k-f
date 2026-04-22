import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { createCommissionSchema, transitionStatusSchema, addMessageSchema } from './commission.schema';
import * as controller from './commission.controller';

export const commissionRouter = Router();

commissionRouter.post('/', authenticate, validate(createCommissionSchema), controller.createHandler);
commissionRouter.get('/', authenticate, controller.listHandler);
commissionRouter.get('/:id', authenticate, controller.getByIdHandler);
commissionRouter.patch('/:id/status', authenticate, validate(transitionStatusSchema), controller.transitionHandler);
commissionRouter.post('/:id/messages', authenticate, validate(addMessageSchema), controller.addMessageHandler);
