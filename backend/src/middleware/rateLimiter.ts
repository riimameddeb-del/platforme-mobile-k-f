import rateLimit from 'express-rate-limit';
import { redisClient } from '../config/redis';

// Simple Redis-backed store for rate limiting
class RedisStore {
  prefix: string;

  constructor(prefix: string) {
    this.prefix = prefix;
  }

  async increment(key: string): Promise<{ totalHits: number; resetTime: Date }> {
    try {
      const redisKey = `${this.prefix}${key}`;
      const hits = await redisClient.incr(redisKey);
      if (hits === 1) await redisClient.expire(redisKey, 900); // 15 min
      const ttl = await redisClient.ttl(redisKey);
      return { totalHits: hits, resetTime: new Date(Date.now() + ttl * 1000) };
    } catch {
      // Redis unavailable — allow request
      return { totalHits: 1, resetTime: new Date(Date.now() + 900_000) };
    }
  }

  async decrement(key: string): Promise<void> {
    try {
      await redisClient.decr(`${this.prefix}${key}`);
    } catch { /* ignore */ }
  }

  async resetKey(key: string): Promise<void> {
    try {
      await redisClient.del(`${this.prefix}${key}`);
    } catch { /* ignore */ }
  }
}

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore('ratelimit:login:') as any,
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many login attempts. Try again in 15 minutes.',
    },
  },
});

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests.' } },
});
