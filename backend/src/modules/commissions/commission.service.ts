import { v4 as uuidv4 } from 'uuid';
import { CommissionModel } from '../../models/Commission';
import { CommissionMessageModel } from '../../models/CommissionMessage';
import { CreatorProfileModel } from '../../models/CreatorProfile';
import { getChannel } from '../../config/rabbitmq';
import { CommissionStatus, isValidTransition } from './commission.types';

export { isValidTransition } from './commission.types';

function throwBusiness(message: string, statusCode: number, code: string): never {
  const err: any = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  throw err;
}

export async function create(supporterId: string, dto: {
  creatorId: string;
  description: string;
  price?: number;
  currency: string;
  deadline?: string;
  paymentRequired: boolean;
}) {
  const profile = await CreatorProfileModel.findOne({ where: { userId: dto.creatorId } });
  if (!profile) throwBusiness('Creator not found', 404, 'NOT_FOUND');
  if (!profile.commissionsEnabled) throwBusiness('This creator is not accepting commissions', 400, 'COMMISSIONS_DISABLED');

  const commission = await CommissionModel.create({
    id: uuidv4(),
    supporterId,
    creatorId: profile.id,
    description: dto.description,
    price: dto.price,
    currency: dto.currency as any,
    status: 'pending',
    paymentRequired: dto.paymentRequired,
    deadline: dto.deadline ? new Date(dto.deadline) : undefined,
    fileS3Keys: [],
  });

  const channel = getChannel();
  channel.sendToQueue('notifications', Buffer.from(JSON.stringify({
    type: 'commission',
    userId: dto.creatorId,
    title: 'New commission request',
    body: `You have a new commission request`,
    metadata: { commissionId: commission.id },
  })), { persistent: true });

  return commission;
}

export async function transition(commissionId: string, actorId: string, newStatus: CommissionStatus) {
  const commission = await CommissionModel.findByPk(commissionId);
  if (!commission) throwBusiness('Commission not found', 404, 'NOT_FOUND');

  const currentStatus = commission.status as CommissionStatus;
  if (!isValidTransition(currentStatus, newStatus)) {
    throwBusiness(
      `Invalid status transition from '${currentStatus}' to '${newStatus}'`,
      400,
      'INVALID_TRANSITION',
    );
  }

  await commission.update({ status: newStatus });

  const channel = getChannel();

  if (newStatus === 'delivered') {
    channel.sendToQueue('notifications', Buffer.from(JSON.stringify({
      type: 'commission',
      userId: commission.supporterId,
      title: 'Commission delivered',
      body: 'Your commission has been delivered. Please review and approve.',
      metadata: { commissionId },
    })), { persistent: true });
  }

  if (newStatus === 'rejected') {
    channel.sendToQueue('notifications', Buffer.from(JSON.stringify({
      type: 'commission',
      userId: commission.supporterId,
      title: 'Commission rejected',
      body: 'Your commission request was rejected.',
      metadata: { commissionId },
    })), { persistent: true });
  }

  return commission;
}

export async function addMessage(commissionId: string, senderId: string, content: string, fileS3Key?: string) {
  const commission = await CommissionModel.findByPk(commissionId);
  if (!commission) throwBusiness('Commission not found', 404, 'NOT_FOUND');

  const profile = await CreatorProfileModel.findOne({ where: { id: commission.creatorId } });
  const isParticipant = commission.supporterId === senderId || profile?.userId === senderId;
  if (!isParticipant) throwBusiness('Access denied', 403, 'FORBIDDEN');

  const message = await CommissionMessageModel.create({
    id: uuidv4(),
    commissionId,
    senderId,
    content,
    fileS3Key,
  });

  return message;
}

export async function listForCreator(creatorUserId: string) {
  const profile = await CreatorProfileModel.findOne({ where: { userId: creatorUserId } });
  if (!profile) throwBusiness('Creator profile not found', 404, 'NOT_FOUND');

  return CommissionModel.findAll({
    where: { creatorId: profile.id },
    include: [{ model: CommissionMessageModel, as: 'messages' }],
    order: [['createdAt', 'DESC']],
  });
}

export async function getById(commissionId: string, userId: string) {
  const commission = await CommissionModel.findByPk(commissionId, {
    include: [{ model: CommissionMessageModel, as: 'messages' }],
  });
  if (!commission) throwBusiness('Commission not found', 404, 'NOT_FOUND');

  const profile = await CreatorProfileModel.findOne({ where: { id: commission.creatorId } });
  const isParticipant = commission.supporterId === userId || profile?.userId === userId;
  if (!isParticipant) throwBusiness('Access denied', 403, 'FORBIDDEN');

  return commission;
}
