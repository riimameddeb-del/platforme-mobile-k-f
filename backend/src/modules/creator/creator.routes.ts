import { Router } from 'express';
import { authenticate, optionalAuthenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { uploadMiddleware } from '../../middleware/upload';
import { updateProfileSchema, createGoalSchema, searchCreatorsSchema } from './creator.schema';
import * as controller from './creator.controller';

export const creatorRouter = Router();

creatorRouter.get('/sitemap.xml', controller.sitemapHandler);
creatorRouter.get('/', validate(searchCreatorsSchema), controller.searchCreatorsHandler);
creatorRouter.get('/:slug', optionalAuthenticate, controller.getBySlugHandler);
creatorRouter.put('/me/profile', authenticate, authorize(['creator']), validate(updateProfileSchema), controller.updateProfileHandler);
creatorRouter.post('/me/avatar', authenticate, authorize(['creator']), uploadMiddleware.single('avatar'), controller.uploadAvatarHandler);
creatorRouter.post('/me/banner', authenticate, authorize(['creator']), uploadMiddleware.single('banner'), controller.uploadBannerHandler);
creatorRouter.post('/me/goals', authenticate, authorize(['creator']), validate(createGoalSchema), controller.createGoalHandler);
creatorRouter.get('/:slug/goals', controller.getGoalsHandler);
