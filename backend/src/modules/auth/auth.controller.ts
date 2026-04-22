import { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service';
import { UserModel } from '../../models/User';

const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PRODUCTION,
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/api/auth/refresh',
};

export async function registerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password, role, name } = req.body;
    const result = await authService.register(email, password, role, name);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const { accessToken, refreshToken } = await authService.login(email, password);

    // Fetch user data to include in response
    const user = await UserModel.findOne({
      where: { email },
      attributes: { exclude: ['passwordHash', 'verificationToken'] },
    });

    const isNativeClient = req.headers['x-client-type'] === 'native';

    if (isNativeClient) {
      res.json({ accessToken, refreshToken, user });
    } else {
      res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
      res.json({ accessToken, user });
    }
  } catch (err) {
    next(err);
  }
}

export async function refreshHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const isNativeClient = req.headers['x-client-type'] === 'native';
    const token = isNativeClient ? req.body.refreshToken : req.cookies?.refreshToken;
    const userId = req.body.userId || (req.query.userId as string);

    if (!token || !userId) {
      const err: any = new Error('Refresh token required');
      err.statusCode = 401;
      throw err;
    }

    const { accessToken, refreshToken } = await authService.refresh(userId, token);

    if (isNativeClient) {
      res.json({ accessToken, refreshToken });
    } else {
      res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
      res.json({ accessToken });
    }
  } catch (err) {
    next(err);
  }
}

export async function logoutHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const isNativeClient = req.headers['x-client-type'] === 'native';
    const token = isNativeClient ? req.body.refreshToken : req.cookies?.refreshToken;
    const userId = (req as any).user?.userId;

    if (token && userId) await authService.logout(userId, token);

    if (!isNativeClient) res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function verifyEmailHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.verifyEmail(req.query.token as string);
    res.json({ message: 'Email verified successfully' });
  } catch (err) {
    next(err);
  }
}

export async function getMeHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.userId;
    const user = await UserModel.findByPk(userId, {
      attributes: { exclude: ['passwordHash', 'verificationToken'] },
    });
    if (!user) {
      const err: any = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function exportDataHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.userId;
    const data = await authService.exportUserData(userId);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

export async function deleteAccountHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.userId;
    await authService.deleteUserAccount(userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
