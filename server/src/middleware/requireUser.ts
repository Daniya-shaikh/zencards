import type { NextFunction, Request, Response } from 'express';
import { COOKIE_NAME, userForToken } from '../sessions';
import type { AuthUser } from '../types';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

// Reads the session cookie. If it belongs to a logged-in user, puts that user on the request.
export async function loadUser(req: Request): Promise<AuthUser | undefined> {
  const token: unknown = req.cookies?.[COOKIE_NAME];
  return typeof token === 'string' && token !== '' ? userForToken(token) : undefined;
}

// Put this in front of any route that needs a logged-in user.
export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const user = await loadUser(req);
  if (!user) return res.status(401).json({ error: 'Please log in.' });
  req.user = user;
  return next();
}
