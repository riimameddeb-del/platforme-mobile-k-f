import http from 'http';
import app from './app';
import { sequelize } from './config/database';
import { redisClient } from './config/redis';
import { connectRabbitMQ } from './config/rabbitmq';
import { initSocket } from './config/socket';
import { initModels } from './models';

const PORT = process.env.PORT || 3000;

async function start() {
  // PostgreSQL — required
  await sequelize.authenticate();
  console.log('✅ PostgreSQL connected');

  // Initialize all Sequelize models and associations
  initModels();

  // Redis — optional in dev
  try {
    await redisClient.ping();
    console.log('✅ Redis connected');
  } catch (err) {
    console.warn('⚠️  Redis unavailable — rate limiting and token refresh will use fallback');
  }

  // RabbitMQ — optional in dev
  try {
    await connectRabbitMQ();
    console.log('✅ RabbitMQ connected');
  } catch (err) {
    console.warn('⚠️  RabbitMQ unavailable — email notifications disabled');
  }

  const httpServer = http.createServer(app);
  initSocket(httpServer);

  httpServer.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});
