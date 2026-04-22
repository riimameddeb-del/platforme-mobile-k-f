import { Request, Response, NextFunction } from 'express';
import { fileService } from './file.service';

export async function uploadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      const err: any = new Error('No file provided');
      err.statusCode = 400;
      throw err;
    }
    const prefix = (req.query.prefix as string) || `uploads/${req.user?.userId}`;
    const key = await fileService.upload(req.file, prefix);
    res.status(201).json({ key });
  } catch (err) { next(err); }
}

export async function getSignedUrlHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const key = decodeURIComponent(req.params.key);
    const url = await fileService.getSignedUrl(key);
    res.json({ url, expiresIn: 900 });
  } catch (err) { next(err); }
}
