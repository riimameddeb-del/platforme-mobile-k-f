import { Request, Response, NextFunction } from 'express';
import * as withdrawalService from './withdrawal.service';
import * as kycService from './kyc.service';

export async function createWithdrawalHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { amount, iban } = req.body;
    const withdrawal = await withdrawalService.create(req.user!.userId, amount, iban);
    res.status(201).json(withdrawal);
  } catch (err) { next(err); }
}

export async function listWithdrawalsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const withdrawals = await withdrawalService.list(req.user!.userId);
    res.json(withdrawals);
  } catch (err) { next(err); }
}

export async function getBalanceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const balance = await withdrawalService.getBalance(req.user!.userId);
    res.json({ balance });
  } catch (err) { next(err); }
}

export async function initiateKycHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await kycService.initiate(req.user!.userId);
    res.json(result);
  } catch (err) { next(err); }
}

export async function kycStatusHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const status = await kycService.getStatus(req.user!.userId);
    res.json(status);
  } catch (err) { next(err); }
}

export async function kycWebhookHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const sig = req.headers['stripe-signature'] as string;
    const result = await kycService.handleWebhook(req.body as Buffer, sig);
    res.json(result);
  } catch (err) { next(err); }
}
