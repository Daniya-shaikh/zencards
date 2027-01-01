# Zencards API

A REST API built with Node.js, Express and TypeScript. It stores cards (the tasks on a Zencards board) in a **PostgreSQL** database, so they survive a restart.

## Set up the database (once)

1. Install PostgreSQL from https://www.postgresql.org/download/ and remember the password you choose for the `postgres` user.
2. Create an empty database called `zencards`. In pgAdmin right-click Databases > Create > Database, or in "SQL Shell (psql)" run `CREATE DATABASE zencards;`
3. In the `server` folder, copy `.env.example` to `.env` and put your password in `DATABASE_URL`.

The server creates the tables itself the first time it starts, using `db/schema.sql`.

## Run it

```
npm install
npm run dev
```

It starts on http://localhost:3000. To run the compiled version, use `npm run build` and then `npm start`.

## Routes

| Method | Path | What it does | Success | Errors |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | Create an account and log in | 201 | 400 invalid, 409 email taken |
| POST | `/api/auth/login` | Log in | 200 | 400 invalid, 401 wrong email or password |
| POST | `/api/auth/logout` | Log out | 204 | |
| GET | `/api/auth/me` | Who is logged in (`user` is null if nobody) | 200 | |
| GET | `/api/cards` | List **your** cards | 200 | 401 not logged in |
| GET | `/api/cards/:id` | Get one of your cards | 200 | 400 bad id, 401, 404 not found |
| POST | `/api/cards` | Create a card | 201 | 400 invalid, 401 |
| PUT | `/api/cards/:id` | Replace a card | 200 | 400, 401, 404 |
| DELETE | `/api/cards/:id` | Delete a card | 204 | 400, 401, 404 |

All card routes need you to be logged in (the session cookie). Someone else's card answers 404, exactly like a card that does not exist.

Every response is JSON. Errors look like `{ "error": "Card 99 not found." }`, and validation errors add a `details` list.

## Schema

Three tables (see `db/schema.sql`): `users` (email, name, Argon2 password hash), `sessions` (hashed session tokens with an expiry) and `cards`, described here. Deleting a user deletes their sessions and cards.

The `cards` table:

| Column | Type | Rules |
| --- | --- | --- |
| `id` | integer | primary key, handed out by the database |
| `user_id` | integer | the owner, required, points to `users` |
| `title` | varchar(200) | required, not empty or only spaces |
| `description` | text | defaults to empty, at most 2000 characters |
| `status` | text | `todo`, `doing` or `done` (sent as `column` in the API) |
| `important` | boolean | defaults to false |
| `due_date` | timestamptz | optional |
| `created_at`, `updated_at` | timestamptz | set by the database |

## Validation

Input is checked twice. The API checks every request body before it goes near the database (`src/validation.ts`) and answers 400 with a list of problems. The database then has its own rules (NOT NULL and CHECK constraints) as a second layer, so bad data can not get in even if someone skips the API. All SQL uses `$1, $2` placeholders, never string concatenation, so input can not change the meaning of a query.

## Tests

The tests empty the cards table, so they need their **own** database. Create one called `zencards_test`, set `TEST_DATABASE_URL` in `.env`, then run:

```
npm test
```

Without `TEST_DATABASE_URL` the tests are skipped, so your real data is never touched.
