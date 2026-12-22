# Zencards API

A small REST API built with Node.js, Express and TypeScript. It manages one resource, **cards** (the tasks on a Zencards board). Cards are kept in memory, so they reset when the server restarts. A database comes in a later task.

## Run it

```
npm install
npm run dev
```

The server starts on http://localhost:3000 (set the `PORT` environment variable to change it). To build and run the compiled version, use `npm run build` and then `npm start`.

## Routes

| Method | Path | What it does | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/cards` | List all cards | 200 | |
| GET | `/cards/:id` | Get one card | 200 | 400 bad id, 404 not found |
| POST | `/cards` | Create a card | 201 (with a `Location` header) | 400 invalid body |
| PUT | `/cards/:id` | Replace a card | 200 | 400 bad id or body, 404 not found |
| DELETE | `/cards/:id` | Delete a card | 204 (no body) | 400 bad id, 404 not found |

Every response is JSON. Errors look like `{ "error": "Card 99 not found." }`, and validation errors add a `details` list.

### Card fields

Only `title` is required.

| Field | Type | Default |
| --- | --- | --- |
| `title` | string, 1 to 200 characters | required |
| `description` | string, up to 2000 characters | `""` |
| `column` | `"todo"`, `"doing"` or `"done"` | `"todo"` |
| `important` | true or false | `false` |
| `dueDate` | date string like `"2026-12-24"`, or null | `null` |

The server also adds `id`, `createdAt` and `updatedAt`. PUT replaces the whole card, so any field you leave out goes back to its default.

## Try it

With Postman, send the requests above with a JSON body and the header `Content-Type: application/json`.

With PowerShell:

```
Invoke-RestMethod -Method Post -Uri http://localhost:3000/cards -ContentType "application/json" -Body '{"title":"Write report","dueDate":"2026-12-24"}'
Invoke-RestMethod http://localhost:3000/cards
Invoke-RestMethod -Method Put -Uri http://localhost:3000/cards/1 -ContentType "application/json" -Body '{"title":"Write final report","column":"doing"}'
Invoke-RestMethod -Method Delete -Uri http://localhost:3000/cards/1
```

With curl (use `curl.exe` in PowerShell, and put the JSON in a file called `card.json` so quoting is not a problem):

```
curl.exe -i -X POST http://localhost:3000/cards -H "Content-Type: application/json" -d "@card.json"
curl.exe -i http://localhost:3000/cards/99
```

The second command shows the 404 for a card that does not exist.

## Tests

```
npm test
```

This starts the app on a random port and checks the full create, read, update and delete flow, the 404 answers for missing cards, and the 400 answers for bad input.
