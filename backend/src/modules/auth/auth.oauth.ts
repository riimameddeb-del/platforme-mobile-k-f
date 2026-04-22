import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { UserModel } from '../../models/User';
import { redisClient } from '../../config/redis';
import jwt from 'jsonwebtoken';
import { JwtPayload } from './auth.types';

export async function googleCallbackHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { code } = req.query;
    const profile = await exchangeGoogleCode(code as string);

    let user = await UserModel.findOne({ where: { oauthProvider: 'google', oauthId: profile.id } });
    if (!user) {
      user = await UserModel.create({
        id: uuidv4(),
        email: profile.email,
        role: 'supporter',
        emailVerified: true,
        oauthProvider: 'google',
        oauthId: profile.id,
      });
    }

    const payload: JwtPayload = { userId: user.id, role: user.role, email: user.email };
    const accessToken = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '1h' });
    const refreshToken = crypto.randomBytes(64).toString('hex');
    const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await redisClient.setex(`refresh:${user.id}:${hash}`, 7 * 24 * 3600, '1');

    // Redirect to frontend with tokens
    const frontendUrl = process.env.FRONTEND_ORIGIN || 'http://localhost:8081';
    res.redirect(`${frontendUrl}/auth/callback?accessToken=${accessToken}&refreshToken=${refreshToken}`);
  } catch (err) {
    next(err);
  }
}

export async function githubCallbackHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { code } = req.query;
    const profile = await exchangeGithubCode(code as string);

    let user = await UserModel.findOne({ where: { oauthProvider: 'github', oauthId: String(profile.id) } });
    if (!user) {
      user = await UserModel.create({
        id: uuidv4(),
        email: profile.email || `github_${profile.id}@oauth.local`,
        role: 'supporter',
        emailVerified: true,
        oauthProvider: 'github',
        oauthId: String(profile.id),
      });
    }

    const payload: JwtPayload = { userId: user.id, role: user.role, email: user.email };
    const accessToken = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '1h' });
    const refreshToken = crypto.randomBytes(64).toString('hex');
    const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await redisClient.setex(`refresh:${user.id}:${hash}`, 7 * 24 * 3600, '1');

    const frontendUrl = process.env.FRONTEND_ORIGIN || 'http://localhost:8081';
    res.redirect(`${frontendUrl}/auth/callback?accessToken=${accessToken}&refreshToken=${refreshToken}`);
  } catch (err) {
    next(err);
  }
}

async function exchangeGoogleCode(code: string): Promise<{ id: string; email: string }> {
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: `${process.env.BACKEND_URL}/api/auth/oauth/google/callback`,
      grant_type: 'authorization_code',
    }),
  });
  const tokens = (await tokenRes.json()) as any;
  const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });
  return profileRes.json() as Promise<{ id: string; email: string }>;
}

async function exchangeGithubCode(code: string): Promise<{ id: number; email: string }> {
  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });
  const tokens = (await tokenRes.json()) as any;
  const profileRes = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });
  return profileRes.json() as Promise<{ id: number; email: string }>;
}
