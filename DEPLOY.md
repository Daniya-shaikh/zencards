# Deploying Zencards for free

Zencards runs as **one web service**: the Express server also hands out the built website, so the site and the API share one address. The database is a separate free PostgreSQL on Neon. Both have free plans that need no credit card.

## 1. Put the code on GitHub

Push the `task-04` branch (see the last section).

## 2. Create the database on Neon

1. Go to https://neon.com and sign up (you can use your GitHub account).
2. Create a project called `zencards`.
3. On the project page, click **Connect**, and copy the connection string. It starts with `postgresql://` and has your password in it. Keep it private.

Neon's free database goes to sleep after 5 minutes without use and wakes up by itself when the server asks for data. You do not need to do anything.

## 3. Create the web service on Render

1. Go to https://render.com and sign up with GitHub.
2. Click **New**, then **Web Service**, then pick your `zencards` repository.
3. Fill in the form:
   - **Branch:** `task-04`
   - **Root Directory:** leave empty
   - **Runtime:** Node
   - **Build Command:**
     `npm install --include=dev --prefix web && npm run build --prefix web && npm install --include=dev --prefix server && npm run build --prefix server`
   - **Start Command:** `npm start --prefix server`
   - **Instance Type:** Free
4. Under **Environment Variables**, add:
   - `DATABASE_URL` = the connection string from Neon
   - `NODE_ENV` = `production`
   - `NODE_VERSION` = `22`
5. Click **Create Web Service** and wait for the build (a few minutes). When it says "Your service is live", the address at the top (like `https://zencards-xxxx.onrender.com`) is your public link.

The server creates the database tables itself on its first start.

## 4. Check that it works

Open your link, click **Log in**, create an account, add a card, log out, log back in. The card should still be there.

## Good to know about the free plans

- A free Render service goes to sleep after 15 minutes without visitors, and the next visit takes about a minute to wake it up. Tell anyone who opens your link that the first load can be slow.
- Do not use Render's own free PostgreSQL for this. It is deleted after 30 days. Neon's free plan has no time limit.
- If the server can not connect to the database, and the Neon string ends with `&channel_binding=require`, try removing that part.
- Never paste your database string into the code or commit it. It lives only in Render's environment variables.
