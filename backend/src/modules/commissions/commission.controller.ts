import { Request, Response, NextFunction } from 'express';
import * as commissionService from './commission.service';
import { CommissionStatus } from './commission.types';

export async function createHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const commission = await commissionService.create(req.user!.userId, req.body);
    res.status(201).json(commission);
  } catch (err) { next(err); }
}

export async function listHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const commissions = await commissionService.listForCreator(req.user!.userId);
    res.json(commissions);
  } catch (err: any) {
    // If no creator profile yet, return empty list instead of 404
    if (err.statusCode === 404 || err.code === 'NOT_FOUND') {
      return res.json([]);
    }
    next(err);
  }
}

export async function getByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const commission = await commissionService.getById(req.params.id, req.user!.userId);
    res.json(commission);
  } catch (err) { next(err); }
}

export async function transitionHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const commission = await commissionService.transition(
      req.params.id,
      req.user!.userId,
      req.body.status as CommissionStatus,
    );
    res.json(commission);
  } catch (err) { next(err); }
}

export async function addMessageHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const message = await commissionService.addMessage(
      req.params.id,
      req.user!.userId,
      req.body.content,
      req.body.fileS3Key,
    );
    res.status(201).json(message);
  } catch (err) { next(err); }
}
