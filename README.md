# Zencards

A shared task board for small teams (a mini Trello). Cards live in columns (To do, Doing, Done), and everything is stored in PostgreSQL so changes survive a restart.

- `landing/` — the first landing page (plain HTML and CSS)
- `server/` — Express + TypeScript API with a PostgreSQL database
- `web/` — React + TypeScript website with the landing page and the working board

## How to run it

You need Node.js and PostgreSQL.

1. **Database.** Create an empty PostgreSQL database called `zencards`.
2. **API.** In `server/`, copy `.env.example` to `.env`, put your database password in it, then run `npm install` and `npm run dev`. It starts on http://localhost:3000 and creates the tables itself.
3. **Website.** In a second terminal, in `web/`, run `npm install` and `npm run dev`. Open http://localhost:5173 and click "Open your real board".

More detail is in `server/README.md` and `web/README.md`.

## Decisions I made

- **Schema.** One `cards` table with constraints in the database itself (required title, allowed columns, length limits). See `server/db/schema.sql`.
- **Validation in two places.** The API rejects bad input with a 400 and a list of problems, and the database has its own constraints as a second layer.
- **Parameterized SQL.** Queries use `$1, $2` placeholders so input can not change a query.
- **Dev proxy.** Vite forwards `/api` to the server, so no CORS setup is needed while developing.
- **Not built yet.** Users, login, boards and real-time updates come in later tasks.
