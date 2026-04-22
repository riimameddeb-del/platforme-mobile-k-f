import { Router } from 'express';
import { sequelize } from '../../config/database';
import { redisClient } from '../../config/redis';

export const healthRouter = Router();

healthRouter.get('/', async (req, res) => {
  const status: Record<string, string> = {};

  try {
    await sequelize.authenticate();
    status.postgres = 'ok';
  } catch {
    status.postgres = 'error';
  }

  try {
    await redisClient.ping();
    status.redis = 'ok';
  } catch {
    status.redis = 'error';
  }

  // RabbitMQ check via channel existence
  try {
    const { getChannel } = await import('../../config/rabbitmq');
    getChannel();
    status.rabbitmq = 'ok';
  } catch {
    status.rabbitmq = 'error';
  }

  const allOk = Object.values(status).every((s) => s === 'ok');
  res.status(allOk ? 200 : 503).json({
    status: allOk ? 'ok' : 'degraded',
    services: status,
  });
});
