import { Request, Response, NextFunction } from 'express';
import * as postService from './post.service';

export async function createHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const post = await postService.create(req.user!.userId, req.body);
    res.status(201).json(post);
  } catch (err) { next(err); }
}

export async function listHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { creatorId } = req.query as { creatorId?: string };
    if (!creatorId) {
      // Return empty list if no creatorId provided
      return res.json([]);
    }
    const posts = await postService.listForCreator(creatorId, req.user?.userId);
    res.json(posts);
  } catch (err) { next(err); }
}

export async function getContentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const post = await postService.getContent(req.params.id, req.user?.userId);
    res.json(post);
  } catch (err) { next(err); }
}

export async function updateHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const post = await postService.update(req.params.id, req.user!.userId, req.body);
    res.json(post);
  } catch (err) { next(err); }
}

export async function deleteHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await postService.deletePost(req.params.id, req.user!.userId);
    res.status(204).send();
  } catch (err) { next(err); }
}
