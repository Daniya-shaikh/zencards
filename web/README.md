# Zencards web

The Zencards website, built with React, TypeScript and Vite. It has the landing page, sign-up and login pages (`#/register`, `#/login`) and a board page (`#/board`) that reads and writes your cards through the API. The board is only shown to logged-in people.

## Run it

The API must be running first (see the server README), then:

```
cd web
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). On the landing page, click "Open your real board".

In development, Vite passes requests for `/api/...` to the Express server on port 3000 (see `vite.config.ts`), so the browser only talks to one address and the login cookie just works. When deployed, the Express server hands out the built files from `web/dist`.

## Folder layout

- `src/api.ts` — the only place that talks to the server
- `src/auth.tsx` — who is logged in, shared with every page
- `src/pages/AuthPage.tsx` — the sign-up and login form
- `src/pages/BoardPage.tsx` — the board: list, add, edit, move, star and delete cards
- `src/components` — landing page parts and the card form
- `src/theme.ts` — brand colors (same values as the CSS variables in `styles.css`)
