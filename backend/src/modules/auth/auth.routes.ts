import bcrypt from 'bcryptjs';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';

import { HttpError } from '../../common/errors/http-error.js';
import { isValidTimeZone } from '../../common/utils/date.js';
import { parse } from '../../common/validation/index.js';
import { currentUser, requireAuth, signToken } from '../../middleware/auth.js';
import { UserModel } from '../users/user.model.js';
import { usernameSchema } from '../users/users.validation.js';

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.email().max(200),
  password: z.string().min(8).max(128),
  username: usernameSchema.optional(),
  timezone: z.string().refine(isValidTimeZone, 'Unknown timezone').optional(),
  currency: z.string().length(3).toUpperCase().optional(),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false });

export const authRouter = Router();

authRouter.post('/register', limiter, async (req, res) => {
  const { password, ...input } = parse(registerSchema, req.body);
  const user = await UserModel.create({ ...input, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: signToken(user), user });
});

authRouter.post('/login', limiter, async (req, res) => {
  const { email, password } = parse(loginSchema, req.body);
  const user = await UserModel.findOne({ email: email.toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Wrong email or password');
  }
  res.json({ token: signToken(user), user });
});

// Tokens are stateless, so logging out revokes every session of this user
authRouter.post('/logout', requireAuth, async (req, res) => {
  const user = currentUser(req);
  user.tokenVersion += 1;
  await user.save();
  res.status(204).end();
});

authRouter.post('/change-password', limiter, requireAuth, async (req, res) => {
  const user = currentUser(req);
  const { currentPassword, newPassword } = parse(changePasswordSchema, req.body);
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'Current password is wrong');
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.tokenVersion += 1;
  await user.save();
  res.json({ token: signToken(user) });
});
