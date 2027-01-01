# Zencards

A shared task board for small teams (a mini Trello). People sign up, log in, and keep their own cards in columns (To do, Doing, Done). Everything is stored in PostgreSQL.

**Live site:** PUT-YOUR-RENDER-LINK-HERE (the first load can take about a minute, because the free plan puts the server to sleep when nobody is using it)

- `landing/` the first landing page (plain HTML and CSS)
- `server/` Express + TypeScript API with PostgreSQL, login and sessions
- `web/` React + TypeScript website: landing page, sign-up, login and the board

## Run it on your computer

You need Node.js and PostgreSQL.

1. **Database.** Create an empty PostgreSQL database called `zencards`.
2. **API.** In `server/`, copy `.env.example` to `.env`, put your database password in it, then run `npm install` and `npm run dev`. It starts on http://localhost:3000 and creates the tables itself.
3. **Website.** In a second terminal, in `web/`, run `npm install` and `npm run dev`. Open http://localhost:5173, click **Log in**, and create an account.

To put it online for free, see `DEPLOY.md`.

## How login and privacy work

- **Passwords** are hashed with Argon2id (a random salt is added to each one). The plain password is never stored or logged.
- **Sessions.** After logging in, the browser gets a random token in a cookie that JavaScript can not read (`HttpOnly`), that is only sent over https when deployed (`Secure`), and that is not sent along with requests started from other websites (`SameSite=Lax`). The database keeps only a hash of the token, so logging out really ends the session on the server, and a leaked database can not be used to log in.
- **Each person only sees their own cards.** Every card has a `user_id`, and every query filters on it. Asking for someone else's card gives the same 404 as a card that does not exist.
- **Checks on all input.** The API validates every request before it touches the database, and the database has its own constraints as a second layer. All SQL uses `$1, $2` placeholders, so input can not change a query.
- **Other protections:** login attempts are rate limited, a wrong email and a wrong password give the same answer and take about the same time, and security headers (including a Content Security Policy) are set with `helmet`.

## Tests

`npm test` in `server/` runs 7 automated tests against a separate test database: sign-up and login, hashed passwords, bad input, cards needing a login, and one person not being able to read, change or delete another person's cards.

## Decisions and limits

- The website and the API are served from one address, so cookies just work and no CORS setup is needed.
- Not built: email confirmation, password reset, and real-time updates between people. Those would come next.
