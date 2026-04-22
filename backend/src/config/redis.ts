import Redis from 'ioredis';

export const redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  retryStrategy: (times) => {
    if (times > 3) return null; // Stop retrying after 3 attempts
    return Math.min(times * 500, 2000);
  },
});

redisClient.on('error', (err) => {
  // Only log once, not on every retry
  if ((redisClient as any)._errorLogged) return;
  (redisClient as any)._errorLogged = true;
  console.warn('⚠️  Redis unavailable:', err.message);
});

redisClient.on('connect', () => {
  (redisClient as any)._errorLogged = false;
});
