import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/authenticate';
import { loginRateLimiter } from '../../middleware/rateLimiter';
import { registerSchema, loginSchema, refreshSchema, verifyEmailSchema } from './auth.schema';
import * as controller from './auth.controller';
import { googleCallbackHandler, githubCallbackHandler } from './auth.oauth';

export const authRouter = Router();

authRouter.post('/register', validate(registerSchema), controller.registerHandler);
authRouter.post('/login', loginRateLimiter, validate(loginSchema), controller.loginHandler);
authRouter.post('/refresh', validate(refreshSchema), controller.refreshHandler);
authRouter.post('/logout', authenticate, controller.logoutHandler);
authRouter.get('/verify-email', validate(verifyEmailSchema), controller.verifyEmailHandler);
authRouter.get('/me/export', authenticate, controller.exportDataHandler);
authRouter.delete('/me', authenticate, controller.deleteAccountHandler);
authRouter.get('/me', authenticate, controller.getMeHandler);

// OAuth2 routes
authRouter.get('/oauth/google', (req, res) => {
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${process.env.BACKEND_URL}/api/auth/oauth/google/callback&response_type=code&scope=email profile`;
  res.redirect(url);
});
authRouter.get('/oauth/google/callback', googleCallbackHandler);
authRouter.get('/oauth/github', (req, res) => {
  const url = `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&scope=user:email`;
  res.redirect(url);
});
authRouter.get('/oauth/github/callback', githubCallbackHandler);
