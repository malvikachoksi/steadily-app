import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import { HttpError } from '../common/errors/http-error.js';
import { env } from '../config/env.js';
import { ensureHistory } from '../modules/activities/activities.service.js';
import { UserModel, type UserDoc } from '../modules/users/user.model.js';

declare global {
  namespace Express {
    interface Request {
      user?: UserDoc;
    }
  }
}

type TokenPayload = { sub: string; v: number };

export function signToken(user: UserDoc) {
  return jwt.sign({ sub: user.id, v: user.tokenVersion } satisfies TokenPayload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new HttpError(401, 'Not signed in');
  let payload: TokenPayload;
  try {
    payload = jwt.verify(header.slice(7), env.jwtSecret) as TokenPayload;
  } catch {
    throw new HttpError(401, 'Session expired, please sign in again');
  }
  const user = await UserModel.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.v) throw new HttpError(401, 'Session expired, please sign in again');
  await ensureHistory(user);
  req.user = user;
  next();
}

export function currentUser(req: Request) {
  if (!req.user) throw new HttpError(401, 'Not signed in');
  return req.user;
}
