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
| GET | `/cards` | List all cards | 200 | |
| GET | `/cards/:id` | Get one card | 200 | 400 bad id, 404 not found |
| POST | `/cards` | Create a card | 201 | 400 invalid body |
| PUT | `/cards/:id` | Replace a card | 200 | 400 bad id or body, 404 not found |
| DELETE | `/cards/:id` | Delete a card | 204 | 400 bad id, 404 not found |

Every response is JSON. Errors look like `{ "error": "Card 99 not found." }`, and validation errors add a `details` list.

## Schema

One table, `cards` (see `db/schema.sql`):

| Column | Type | Rules |
| --- | --- | --- |
| `id` | integer | primary key, handed out by the database |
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
