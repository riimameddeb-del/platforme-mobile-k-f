import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { uploadMiddleware } from '../../middleware/upload';
import { uploadHandler, getSignedUrlHandler } from './file.controller';

export const fileRouter = Router();

fileRouter.post('/upload', authenticate, uploadMiddleware.single('file'), uploadHandler);
fileRouter.get('/signed-url/:key(*)', authenticate, getSignedUrlHandler);
