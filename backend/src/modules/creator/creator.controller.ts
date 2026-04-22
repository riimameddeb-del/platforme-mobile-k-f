import { Request, Response, NextFunction } from 'express';
import * as creatorService from './creator.service';

export async function getBySlugHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await creatorService.getBySlug(req.params.slug, req.user?.userId);
    res.json(profile);
  } catch (err) { next(err); }
}

export async function updateProfileHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await creatorService.getCreatorProfileByUserId(req.user!.userId);
    if (!profile) { const e: any = new Error('Creator profile not found'); e.statusCode = 404; throw e; }
    const updated = await creatorService.updateProfile(profile.id, req.body);
    res.json(updated);
  } catch (err) { next(err); }
}

export async function uploadAvatarHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) { const e: any = new Error('No file uploaded'); e.statusCode = 400; throw e; }
    const profile = await creatorService.getCreatorProfileByUserId(req.user!.userId);
    if (!profile) { const e: any = new Error('Creator profile not found'); e.statusCode = 404; throw e; }
    const result = await creatorService.uploadAvatar(profile.id, req.file);
    res.json(result);
  } catch (err) { next(err); }
}

export async function uploadBannerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) { const e: any = new Error('No file uploaded'); e.statusCode = 400; throw e; }
    const profile = await creatorService.getCreatorProfileByUserId(req.user!.userId);
    if (!profile) { const e: any = new Error('Creator profile not found'); e.statusCode = 404; throw e; }
    const result = await creatorService.uploadBanner(profile.id, req.file);
    res.json(result);
  } catch (err) { next(err); }
}

export async function createGoalHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await creatorService.getCreatorProfileByUserId(req.user!.userId);
    if (!profile) { const e: any = new Error('Creator profile not found'); e.statusCode = 404; throw e; }
    const goal = await creatorService.createGoal(profile.id, req.body);
    res.status(201).json(goal);
  } catch (err) { next(err); }
}

export async function getGoalsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const goals = await creatorService.getGoalsBySlug(req.params.slug);
    res.json(goals);
  } catch (err) { next(err); }
}

export async function searchCreatorsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { q, page, limit } = req.query as any;
    const result = await creatorService.searchCreators(q || '', Number(page) || 1, Number(limit) || 20);
    res.json(result);
  } catch (err) { next(err); }
}

export async function sitemapHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const xml = await creatorService.generateSitemap();
    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) { next(err); }
}
