import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import 'dotenv/config';

// The tests empty the cards table, so they only run against a SEPARATE test database.
const testDb = process.env.TEST_DATABASE_URL;
const skip = testDb ? false : 'Set TEST_DATABASE_URL in .env to run the tests.';

let server: Server;
let base = '';
let closePool: () => Promise<void> = async () => {};

before(async () => {
  if (!testDb) return;
  process.env.DATABASE_URL = testDb;
  const db = await import('./db');
  const { createApp } = await import('./app');
  closePool = db.closePool;
  await db.applySchema();
  await db.getPool().query('TRUNCATE cards RESTART IDENTITY');
  await new Promise<void>((resolve) => {
    server = createApp().listen(0, resolve);
  });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  server?.close();
  await closePool();
});

const json = (method: string, path: string, body?: unknown) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

test('full create, read, update, delete flow', { skip }, async () => {
  const created = await json('POST', '/cards', { title: '  Write report  ', important: true });
  assert.equal(created.status, 201);
  const card = await created.json();
  assert.equal(card.title, 'Write report');
  assert.equal(card.column, 'todo');
  assert.equal(created.headers.get('location'), `/cards/${card.id}`);
  assert.equal(card.id, 1); // the database hands out the id

  const one = await json('GET', `/cards/${card.id}`);
  assert.equal(one.status, 200);

  const list = await (await json('GET', '/cards')).json();
  assert.equal(list.length, 1);

  const updated = await json('PUT', `/cards/${card.id}`, { title: 'Write final report', column: 'doing' });
  assert.equal(updated.status, 200);
  const after = await updated.json();
  assert.equal(after.column, 'doing');
  assert.equal(after.important, false); // PUT replaces the whole card
  assert.equal(after.createdAt, card.createdAt);

  assert.equal((await json('DELETE', `/cards/${card.id}`)).status, 204);
  assert.equal((await json('GET', `/cards/${card.id}`)).status, 404);
});

test('missing records answer 404', { skip }, async () => {
  assert.equal((await json('GET', '/cards/999')).status, 404);
  assert.equal((await json('PUT', '/cards/999', { title: 'x' })).status, 404);
  assert.equal((await json('DELETE', '/cards/999')).status, 404);
  assert.equal((await json('GET', '/nothing-here')).status, 404);
});

test('bad input answers 400', { skip }, async () => {
  assert.equal((await json('GET', '/cards/abc')).status, 400);
  assert.equal((await json('GET', '/cards/99999999999')).status, 400);
  assert.equal((await json('POST', '/cards', {})).status, 400);
  assert.equal((await json('POST', '/cards', { title: 'ok', column: 'later' })).status, 400);
  assert.equal((await json('POST', '/cards', { title: 'ok', dueDate: 'not a date' })).status, 400);
  const broken = await fetch(base + '/cards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"title": ',
  });
  assert.equal(broken.status, 400);
});
