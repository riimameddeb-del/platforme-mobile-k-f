import 'dotenv/config';
import { sequelize } from './config/database';
import { redisClient } from './config/redis';
import { connectRabbitMQ } from './config/rabbitmq';
import { initModels } from './models';
import { startNotificationConsumer } from './consumers/notification.consumer';
import { startPostPublishedConsumer } from './consumers/postPublished.consumer';
import { startCleanupConsumer } from './consumers/cleanup.consumer';
import { startScheduler } from './consumers/scheduler.consumer';

async function start() {
  await sequelize.authenticate();
  console.log('Worker: PostgreSQL connected');

  await redisClient.ping();
  console.log('Worker: Redis connected');

  initModels();

  const channel = await connectRabbitMQ();

  await startNotificationConsumer(channel);
  await startPostPublishedConsumer(channel);
  await startCleanupConsumer(channel);
  startScheduler();

  console.log('Worker service running');
}

start().catch((err) => {
  console.error('Worker startup error:', err);
  process.exit(1);
});
