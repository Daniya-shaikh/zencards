import { createHash, randomBytes } from 'node:crypto';
import type { CookieOptions } from 'express';
import { getPool } from './db';
import type { AuthUser } from './types';

export const COOKIE_NAME = 'zc_session';
const SESSION_DAYS = 7;

// The database stores only this hash. The real token lives in the browser's cookie.
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export function cookieOptions(): CookieOptions {
  return {
    httpOnly: true, // JavaScript on the page can not read the cookie
    sameSite: 'lax', // not sent along with requests started by other websites
    secure: process.env.NODE_ENV === 'production', // https only when deployed
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  };
}

export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString('base64url'); // 256 random bits
  const pool = getPool();
  await pool.query('DELETE FROM sessions WHERE expires_at < now()'); // tidy up old sessions
  await pool.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, now() + make_interval(days => $3))`,
    [hashToken(token), userId, SESSION_DAYS],
  );
  return token;
}

export async function userForToken(token: string): Promise<AuthUser | undefined> {
  const { rows } = await getPool().query(
    `SELECT u.id, u.email, u.name
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  );
  return rows[0] as AuthUser | undefined;
}

export async function deleteSession(token: string): Promise<void> {
  await getPool().query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(token)]);
}
