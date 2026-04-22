import { Request, Response, NextFunction } from 'express';
import * as adminService from './admin.service';

export async function listUsersHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, role, status } = req.query as any;
    const result = await adminService.listUsers(Number(page) || 1, Number(limit) || 20, role, status);
    res.json(result);
  } catch (err) { next(err); }
}

export async function suspendUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await adminService.suspendUser(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function reactivateUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await adminService.reactivateUser(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function removePostHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await adminService.removePost(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function removeProductHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await adminService.removeProduct(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function listWithdrawalsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit } = req.query as any;
    const result = await adminService.listPendingWithdrawals(Number(page) || 1, Number(limit) || 20);
    res.json(result);
  } catch (err) { next(err); }
}

export async function processWithdrawalHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { action } = req.body;
    await adminService.processWithdrawal(req.params.id, action);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function getPlatformStatsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await adminService.getPlatformStats();
    res.json(stats);
  } catch (err) { next(err); }
}

export async function exportTransactionsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { startDate, endDate } = req.query as any;
    const csv = await adminService.exportTransactionsCsv(startDate, endDate);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="transactions-${startDate}-${endDate}.csv"`);
    res.send(csv);
  } catch (err) { next(err); }
}
