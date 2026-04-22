import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { WithdrawalModel } from '../../models/Withdrawal';
import { KYCVerificationModel } from '../../models/KYCVerification';
import { TransactionModel } from '../../models/Transaction';
import { getChannel } from '../../config/rabbitmq';
import { Op } from 'sequelize';

const PLATFORM_FEE_PERCENT = parseFloat(process.env.PLATFORM_FEE_PERCENT || '5');
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default-32-char-key-change-me!!';
const MIN_WITHDRAWAL = 20;

function encryptIban(iban: string): string {
  const key = Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32));
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  const encrypted = Buffer.concat([cipher.update(iban, 'utf8'), cipher.final()]);
  return `${iv.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptIban(encrypted: string): string {
  const [ivHex, dataHex] = encrypted.split(':');
  const key = Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32));
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  const decrypted = Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]);
  return decrypted.toString('utf8');
}

async function getAvailableBalance(creatorUserId: string): Promise<number> {
  const transactions = await TransactionModel.findAll({
    where: { userId: creatorUserId, type: { [Op.in]: ['donation', 'order', 'subscription', 'commission'] }, status: 'completed' },
  });
  const totalEarnings = transactions.reduce((sum, t) => sum + Number(t.amount) - Number(t.platformFee), 0);

  const pendingWithdrawals = await WithdrawalModel.findAll({
    where: { creatorId: creatorUserId, status: { [Op.in]: ['pending', 'approved', 'processing'] } },
  });
  const pendingTotal = pendingWithdrawals.reduce((sum, w) => sum + Number(w.amount), 0);

  return Math.max(0, totalEarnings - pendingTotal);
}

export async function create(creatorUserId: string, amount: number, iban: string) {
  if (amount < MIN_WITHDRAWAL) {
    const err: any = new Error(`Minimum withdrawal amount is ${MIN_WITHDRAWAL}€`);
    err.statusCode = 400;
    err.code = 'BELOW_MINIMUM';
    throw err;
  }

  const kyc = await KYCVerificationModel.findOne({ where: { creatorId: creatorUserId } });
  if (!kyc || kyc.status !== 'approved') {
    const err: any = new Error('KYC verification required before withdrawing funds');
    err.statusCode = 403;
    err.code = 'KYC_REQUIRED';
    throw err;
  }

  const balance = await getAvailableBalance(creatorUserId);
  if (amount > balance) {
    const err: any = new Error(`Insufficient balance. Available: ${balance}`);
    err.statusCode = 422;
    err.code = 'INSUFFICIENT_BALANCE';
    throw err;
  }

  const platformFee = (amount * PLATFORM_FEE_PERCENT) / 100;
  const ibanEncrypted = encryptIban(iban);

  const withdrawal = await WithdrawalModel.create({
    id: uuidv4(),
    creatorId: creatorUserId,
    amount,
    platformFee,
    currency: 'EUR',
    ibanEncrypted,
    status: 'pending',
  });

  return withdrawal;
}

export async function approve(withdrawalId: string) {
  const withdrawal = await WithdrawalModel.findByPk(withdrawalId);
  if (!withdrawal) {
    const err: any = new Error('Withdrawal not found');
    err.statusCode = 404;
    throw err;
  }

  await withdrawal.update({ status: 'processing' });

  const channel = getChannel();
  channel.sendToQueue('notifications', Buffer.from(JSON.stringify({
    type: 'withdrawal_processed',
    userId: withdrawal.creatorId,
    title: 'Withdrawal approved',
    body: `Your withdrawal of ${withdrawal.amount} EUR has been approved and is being processed.`,
    metadata: { withdrawalId },
  })), { persistent: true });

  return withdrawal;
}

export async function list(creatorUserId: string) {
  return WithdrawalModel.findAll({
    where: { creatorId: creatorUserId },
    order: [['createdAt', 'DESC']],
  });
}

export async function getBalance(creatorUserId: string) {
  return getAvailableBalance(creatorUserId);
}
