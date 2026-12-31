import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import 'dotenv/config';
import { Pool } from 'pg';

let pool: Pool | undefined;

// The pool is created on first use, so DATABASE_URL is read at that moment.
export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
    }
    pool = new Pool({ connectionString });
  }
  return pool;
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}

// Creates the tables if they do not exist yet.
export async function applySchema(): Promise<void> {
  const sql = readFileSync(join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  await getPool().query(sql);
}
