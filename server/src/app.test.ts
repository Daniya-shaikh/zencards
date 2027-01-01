import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import 'dotenv/config';

// The tests empty the tables, so they only run against a SEPARATE test database.
const testDb = process.env.TEST_DATABASE_URL;
const skip = testDb ? false : 'Set TEST_DATABASE_URL in .env to run the tests.';

let server: Server;
let base = '';
let closePool: () => Promise<void> = async () => {};
let query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> = async () => ({ rows: [] });

before(async () => {
  if (!testDb) return;
  process.env.DATABASE_URL = testDb;
  const db = await import('./db');
  const { createApp } = await import('./app');
  closePool = db.closePool;
  query = (sql, params) => db.getPool().query(sql, params);
  await db.applySchema();
  await db.getPool().query('TRUNCATE users RESTART IDENTITY CASCADE');
  await new Promise<void>((resolve) => {
    server = createApp({ limitAttempts: false }).listen(0, resolve);
  });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  server?.close();
  await closePool();
});

// A tiny "browser": it remembers the session cookie between requests.
function browser() {
  let cookie = '';
  return async (method: string, path: string, body?: unknown) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    for (const line of res.headers.getSetCookie()) {
      const [pair] = line.split(';');
      const [name, value] = pair.split('=');
      cookie = value === '' ? '' : `${name}=${value}`;
    }
    return res;
  };
}

const PASSWORD = 'a long enough password';

test('register, log out, log in and out again', { skip }, async () => {
  const a = browser();
  const registered = await a('POST', '/api/auth/register', { email: 'Ada@Example.com', name: 'Ada', password: PASSWORD });
  assert.equal(registered.status, 201);
  const body = await registered.json();
  assert.deepEqual(body.user, { id: 1, email: 'ada@example.com', name: 'Ada' }); // email is lower-cased, no hash in the answer
  assert.match(registered.headers.get('set-cookie') ?? '', /HttpOnly/i);

  assert.equal((await (await a('GET', '/api/auth/me')).json()).user.email, 'ada@example.com');
  assert.equal((await a('POST', '/api/auth/logout')).status, 204);
  assert.equal((await (await a('GET', '/api/auth/me')).json()).user, null);

  assert.equal((await a('POST', '/api/auth/login', { email: 'ada@example.com', password: 'wrong password!!' })).status, 401);
  assert.equal((await a('POST', '/api/auth/login', { email: 'nobody@example.com', password: PASSWORD })).status, 401);
  assert.equal((await a('POST', '/api/auth/login', { email: 'ADA@example.com', password: PASSWORD })).status, 200);
  assert.equal((await (await a('GET', '/api/auth/me')).json()).user.name, 'Ada');
});

test('passwords are stored as Argon2 hashes, never as text', { skip }, async () => {
  const { rows } = await query('SELECT password_hash FROM users WHERE email = $1', ['ada@example.com']);
  const stored = String(rows[0].password_hash);
  assert.ok(stored.startsWith('$argon2id$'));
  assert.ok(!stored.includes(PASSWORD));
});

test('bad sign-ups are rejected', { skip }, async () => {
  const a = browser();
  assert.equal((await a('POST', '/api/auth/register', { email: 'not-an-email', password: PASSWORD })).status, 400);
  assert.equal((await a('POST', '/api/auth/register', { email: 'x@example.com', password: 'short' })).status, 400);
  assert.equal((await a('POST', '/api/auth/register', {})).status, 400);
  assert.equal((await a('POST', '/api/auth/register', { email: 'ADA@example.com', password: PASSWORD })).status, 409); // same email, different case
});

test('cards need a login', { skip }, async () => {
  const nobody = browser();
  assert.equal((await nobody('GET', '/api/cards')).status, 401);
  assert.equal((await nobody('POST', '/api/cards', { title: 'x' })).status, 401);
  assert.equal((await nobody('DELETE', '/api/cards/1')).status, 401);
});

test('people can only see and change their own cards', { skip }, async () => {
  const ada = browser();
  await ada('POST', '/api/auth/login', { email: 'ada@example.com', password: PASSWORD });
  const bob = browser();
  assert.equal((await bob('POST', '/api/auth/register', { email: 'bob@example.com', name: 'Bob', password: PASSWORD })).status, 201);

  const made = await ada('POST', '/api/cards', { title: 'Ada private card' });
  assert.equal(made.status, 201);
  const card = await made.json();

  // Bob can not see it, change it or delete it. He just gets 404, as if it did not exist.
  assert.deepEqual(await (await bob('GET', '/api/cards')).json(), []);
  assert.equal((await bob('GET', `/api/cards/${card.id}`)).status, 404);
  assert.equal((await bob('PUT', `/api/cards/${card.id}`, { title: 'hacked' })).status, 404);
  assert.equal((await bob('DELETE', `/api/cards/${card.id}`)).status, 404);

  // Ada's card is untouched.
  const still = await (await ada('GET', `/api/cards/${card.id}`)).json();
  assert.equal(still.title, 'Ada private card');
  assert.equal((await ada('GET', '/api/cards')).status, 200);
});

test('cards: create, read, update, delete, missing and bad input', { skip }, async () => {
  const me = browser();
  await me('POST', '/api/auth/login', { email: 'bob@example.com', password: PASSWORD });

  const created = await me('POST', '/api/cards', { title: '  Write report  ', important: true });
  assert.equal(created.status, 201);
  const card = await created.json();
  assert.equal(card.title, 'Write report');
  assert.equal(created.headers.get('location'), `/cards/${card.id}`);

  const updated = await me('PUT', `/api/cards/${card.id}`, { title: 'Write final report', column: 'doing' });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).important, false); // PUT replaces the whole card

  assert.equal((await me('DELETE', `/api/cards/${card.id}`)).status, 204);
  assert.equal((await me('GET', `/api/cards/${card.id}`)).status, 404);
  assert.equal((await me('GET', '/api/cards/999')).status, 404);
  assert.equal((await me('GET', '/api/cards/abc')).status, 400);
  assert.equal((await me('POST', '/api/cards', {})).status, 400);
  assert.equal((await me('POST', '/api/cards', { title: 'ok', column: 'later' })).status, 400);
});

test('deleting a user deletes their cards and sessions', { skip }, async () => {
  await query("DELETE FROM users WHERE email = 'bob@example.com'");
  assert.equal((await query("SELECT 1 FROM cards WHERE user_id = 2")).rows.length, 0);
  assert.equal((await query("SELECT 1 FROM sessions WHERE user_id = 2")).rows.length, 0);
});
