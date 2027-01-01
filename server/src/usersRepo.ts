import { getPool } from './db';
import type { AuthUser } from './types';

export interface UserWithHash extends AuthUser {
  passwordHash: string;
}

// Returns the new user, or null if that email already has an account.
export async function createUser(email: string, name: string, passwordHash: string): Promise<AuthUser | null> {
  try {
    const { rows } = await getPool().query(
      'INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) RETURNING id, email, name',
      [email, name, passwordHash],
    );
    return rows[0] as AuthUser;
  } catch (err) {
    if ((err as { code?: string }).code === '23505') return null; // unique violation
    throw err;
  }
}

export async function findUserByEmail(email: string): Promise<UserWithHash | undefined> {
  const { rows } = await getPool().query(
    'SELECT id, email, name, password_hash FROM users WHERE lower(email) = $1',
    [email.toLowerCase()],
  );
  const row = rows[0];
  return row ? { id: row.id, email: row.email, name: row.name, passwordHash: row.password_hash } : undefined;
}
