import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { UserModel } from '../../models/User';
import { redisClient } from '../../config/redis';
import { getChannel } from '../../config/rabbitmq';
import { JwtPayload, AuthTokens } from './auth.types';

const BCRYPT_ROUNDS = 12;
const JWT_EXPIRY = '1h';
const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const VERIFICATION_EXPIRY_HOURS = 24;

function generateAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: JWT_EXPIRY });
}

function generateRefreshToken(): string {
  return crypto.randomBytes(64).toString('hex');
}

async function storeRefreshToken(userId: string, token: string): Promise<void> {
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  await redisClient.setex(`refresh:${userId}:${hash}`, REFRESH_TTL_SECONDS, '1');
}

async function validateRefreshToken(userId: string, token: string): Promise<boolean> {
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const exists = await redisClient.get(`refresh:${userId}:${hash}`);
  return exists === '1';
}

async function invalidateRefreshToken(userId: string, token: string): Promise<void> {
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  await redisClient.del(`refresh:${userId}:${hash}`);
}

export async function register(
  email: string,
  password: string,
  role: 'supporter' | 'creator' = 'supporter',
  name?: string,
) {
  const existing = await UserModel.findOne({ where: { email } });
  if (existing) {
    const err: any = new Error('Email already registered');
    err.statusCode = 409;
    err.code = 'EMAIL_EXISTS';
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const verificationToken = crypto.randomBytes(32).toString('hex');
  const verificationExpiry = new Date(Date.now() + VERIFICATION_EXPIRY_HOURS * 3600 * 1000);

  // In development, auto-verify email so users can login immediately
  const isDev = process.env.NODE_ENV !== 'production';

  const user = await UserModel.create({
    id: uuidv4(),
    email,
    passwordHash,
    role,
    emailVerified: isDev ? true : false,
    verificationToken: isDev ? undefined : verificationToken,
    verificationExpiry: isDev ? undefined : verificationExpiry,
  });

  if (!isDev) {
    // Enqueue verification email only in production
    try {
      const channel = getChannel();
      if (channel) {
        channel.sendToQueue(
          'notifications',
          Buffer.from(JSON.stringify({
            type: 'email_verification',
            userId: user.id,
            email,
            token: verificationToken,
          })),
          { persistent: true },
        );
      }
    } catch (e) {
      console.warn('Could not enqueue verification email:', e);
    }
  }

  return { message: 'Registration successful. Please verify your email.' };
}

export async function login(email: string, password: string): Promise<AuthTokens> {
  const user = await UserModel.findOne({ where: { email } });
  if (!user || !user.passwordHash) {
    const err: any = new Error('Invalid credentials');
    err.statusCode = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err: any = new Error('Invalid credentials');
    err.statusCode = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  if (!user.emailVerified) {
    const err: any = new Error('Please verify your email before logging in');
    err.statusCode = 403;
    err.code = 'EMAIL_NOT_VERIFIED';
    throw err;
  }

  if (user.suspended) {
    const err: any = new Error('Account suspended');
    err.statusCode = 403;
    err.code = 'ACCOUNT_SUSPENDED';
    throw err;
  }

  const payload: JwtPayload = { userId: user.id, role: user.role, email: user.email };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken();
  await storeRefreshToken(user.id, refreshToken);

  return { accessToken, refreshToken };
}

export async function refresh(userId: string, token: string): Promise<AuthTokens> {
  const valid = await validateRefreshToken(userId, token);
  if (!valid) {
    const err: any = new Error('Invalid or expired refresh token');
    err.statusCode = 401;
    err.code = 'INVALID_REFRESH_TOKEN';
    throw err;
  }

  const user = await UserModel.findByPk(userId);
  if (!user || user.suspended) {
    const err: any = new Error('User not found or suspended');
    err.statusCode = 401;
    err.code = 'UNAUTHORIZED';
    throw err;
  }

  // Rotate: invalidate old, issue new
  await invalidateRefreshToken(userId, token);
  const payload: JwtPayload = { userId: user.id, role: user.role, email: user.email };
  const accessToken = generateAccessToken(payload);
  const newRefreshToken = generateRefreshToken();
  await storeRefreshToken(userId, newRefreshToken);

  return { accessToken, refreshToken: newRefreshToken };
}

export async function logout(userId: string, token: string): Promise<void> {
  await invalidateRefreshToken(userId, token);
}

export async function verifyEmail(token: string): Promise<void> {
  const user = await UserModel.findOne({ where: { verificationToken: token } });
  if (!user) {
    const err: any = new Error('Invalid verification token');
    err.statusCode = 400;
    err.code = 'INVALID_TOKEN';
    throw err;
  }
  if (user.verificationExpiry && user.verificationExpiry < new Date()) {
    const err: any = new Error('Verification token expired');
    err.statusCode = 400;
    err.code = 'TOKEN_EXPIRED';
    throw err;
  }
  await user.update({ emailVerified: true, verificationToken: undefined, verificationExpiry: undefined });
}

export async function invalidateAllUserTokens(userId: string): Promise<void> {
  // Scan and delete all refresh tokens for a user (used by admin suspend)
  const keys = await redisClient.keys(`refresh:${userId}:*`);
  if (keys.length > 0) await redisClient.del(...keys);
}

export async function exportUserData(userId: string) {
  const user = await UserModel.findByPk(userId, {
    attributes: { exclude: ['passwordHash', 'verificationToken'] },
  });
  return user;
}

export async function deleteUserAccount(userId: string): Promise<void> {
  const user = await UserModel.findByPk(userId);
  if (!user) return;
  // Anonymize: clear PII, keep record for transaction integrity
  await user.update({
    email: `deleted_${userId}@deleted.local`,
    passwordHash: undefined,
    verificationToken: undefined,
    oauthId: undefined,
  });
  await user.destroy(); // soft delete (paranoid)
  await invalidateAllUserTokens(userId);
}
