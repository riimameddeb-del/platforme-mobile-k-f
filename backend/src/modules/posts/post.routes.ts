import { Router } from 'express';
import { authenticate, optionalAuthenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createPostSchema, updatePostSchema } from './post.schema';
import * as controller from './post.controller';

export const postRouter = Router();

postRouter.get('/', optionalAuthenticate, controller.listHandler);
postRouter.post('/', authenticate, authorize(['creator']), validate(createPostSchema), controller.createHandler);
postRouter.get('/:id/content', optionalAuthenticate, controller.getContentHandler);
postRouter.put('/:id', authenticate, authorize(['creator']), validate(updatePostSchema), controller.updateHandler);
postRouter.delete('/:id', authenticate, authorize(['creator']), controller.deleteHandler);
