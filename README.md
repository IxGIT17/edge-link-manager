# Edge Link Manager

An ultra-fast, edge-native link manager. Save, pin and full-text-search your links with
sub-10ms queries powered by **SQLite FTS5** on **Turso (libSQL)**, running on the
**Vercel Edge Runtime**.

Built with **Nuxt 3 · Vue 3 · TypeScript · Pinia · VueUse · TailwindCSS · Zod**.

![Edge Link Manager](./image_0.png)

---

## Features

- ⚡ **Edge runtime** — Nitro `vercel-edge` preset, Web-API only, tiny cold starts.
- 🔎 **FTS5 search-as-you-type** — 150ms debounce, request cancellation, partial words,
  quoted phrases, ranked with `bm25()`.
- 📌 **Pinned + recently accessed** panels with optimistic updates and rollback.
- 📊 **Live telemetry** — latency, DB health, region, search speed, storage, edge reads.
- 🔑 **Write-protected** — anyone can view & search, but adding/editing/deleting/pinning
  requires a shared admin passcode (`APP_PASSWORD`), enforced server-side via a signed cookie.
- 🌓 **Dark theme by default** with a light toggle (persisted).
- 🔐 **Secure** — Zod validation, URL allowlisting, parameterized SQL, CSP + security headers,
  in-memory rate limiting on writes.
- ✅ **Typed end-to-end**, ESLint + Prettier, Vitest unit tests.

---

## Prerequisites

- Node.js **≥ 20**
- A **Turso** database (free tier is fine) — <https://turso.tech>
- The [Turso CLI](https://docs.turso.tech/cli/introduction) (optional, for creating the DB)

---

## 1. Install

```bash
npm install
```

## 2. Get your Turso credentials (required)

The app needs a **Turso (libSQL)** database. Turso has a generous free tier. You need two
values: a **database URL** (`TURSO_DATABASE_URL`) and an **auth token** (`TURSO_AUTH_TOKEN`).
Get them either from the web dashboard (easiest) or the CLI.

### Option A — Turso web dashboard (no CLI needed)

1. Go to **<https://turso.tech/>** and click **Sign up** (GitHub/Google login works). It's free.
2. In the dashboard, open **Databases → Create Database**.
   - Give it a name, e.g. `edge-link-manager`, pick the region closest to you, and create it.
3. Open the database. On its **overview page** you'll find the connection URL — it looks like
   `libsql://edge-link-manager-<your-org>.turso.io`. **Copy it → this is `TURSO_DATABASE_URL`.**
4. Still on the database page, go to **Tokens** (or "Create Token" / "Connect"), generate a new
   token, and **copy it → this is `TURSO_AUTH_TOKEN`.** (You only see it once — copy it now.)

### Option B — Turso CLI

Install the CLI (see <https://docs.turso.tech/cli/introduction>), then:

```bash
turso auth login                              # opens the browser to sign in

turso db create edge-link-manager             # create the database
turso db show edge-link-manager --url         # prints TURSO_DATABASE_URL
turso db tokens create edge-link-manager      # prints TURSO_AUTH_TOKEN
```

### Put the credentials in `.env`

Copy the template and paste your two values in:

```bash
cp .env.example .env
```

Then edit `.env` so it looks like this (use **your** real URL and token):

```dotenv
# Turso / libSQL connection
TURSO_DATABASE_URL="libsql://edge-link-manager-yourname.turso.io"
TURSO_AUTH_TOKEN="eyJhbGciOiJFZERTQ...your-long-token...AAg"

# Admin passcode that gates all writes (add / edit / delete / pin)
APP_PASSWORD="choose-a-strong-secret"
```

> ⚠️ **Quote the values** and paste them exactly — no extra `URL=` prefix, no spaces around
> `=`. The `.env` file is git-ignored, so your secrets are never committed.

> **`APP_PASSWORD`** is the admin passcode that unlocks all write actions. Viewing and
> searching are public; adding/editing/deleting/pinning require this passcode. Pick any strong
> string (e.g. run `openssl rand -base64 24`). Set the **same** value locally and in Vercel.

## 3. Initialize schema + seed data

```bash
npm run db:init     # creates links table, FTS5 index, triggers, indexes (idempotent)
npm run db:seed     # inserts 30+ realistic sample links
# or, to wipe and rebuild:  npm run db:reset
```

## 4. Run

```bash
npm run dev         # http://localhost:3000
```

---

## Scripts

| Script              | Description                                        |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Start the dev server                               |
| `npm run build`     | Production build (Vercel Edge preset)              |
| `npm run preview`   | Preview the production build                        |
| `npm run typecheck` | Strict TypeScript check (`nuxi typecheck`)         |
| `npm run lint`      | ESLint                                             |
| `npm run lint:fix`  | ESLint with autofix                                |
| `npm run format`    | Prettier                                           |
| `npm run test`      | Vitest unit tests                                  |
| `npm run db:init`   | Create/migrate the schema (idempotent)             |
| `npm run db:seed`   | Seed sample data                                   |
| `npm run db:reset`  | Drop + recreate + seed                             |

---

## API

| Method | Route                        | Description                         |
| ------ | ---------------------------- | ----------------------------------- |
| GET    | `/api/links`                 | Recent + pinned panels              |
| GET    | `/api/search?q=`             | FTS5 ranked search                  |
| POST   | `/api/links`                 | Create a link                       |
| PUT    | `/api/links/:id`             | Update a link                       |
| DELETE | `/api/links/:id`             | Delete a link                       |
| PATCH  | `/api/links/:id/pin`         | Set pinned state                    |
| PATCH  | `/api/links/:id/access`      | Record an access (recency)          |
| GET    | `/api/status`                | Live telemetry (header + footer)    |
| POST   | `/api/auth/login`            | Exchange `APP_PASSWORD` for a session cookie |
| POST   | `/api/auth/logout`           | Clear the session                   |
| GET    | `/api/auth/status`           | Whether the request can write       |

All inputs are validated with Zod; all responses use a uniform `{ data }` / `{ error }` envelope.
Write endpoints (`POST/PUT/DELETE/PATCH .../pin`) require a valid session and return **401**
otherwise. `PATCH .../access` (recording a click) stays public.

---

## Deploy to Vercel

1. Push this repo to GitHub.
2. In **Vercel → Add New → Project**, import the repo (framework is autodetected as Nuxt).
3. In the project's **Settings → Environment Variables**, add the same three values from your
   `.env` (Production, and Preview if you want previews to work):

   | Name                 | Value                                             |
   | -------------------- | ------------------------------------------------- |
   | `TURSO_DATABASE_URL` | your `libsql://…turso.io` URL                      |
   | `TURSO_AUTH_TOKEN`   | your Turso token                                   |
   | `APP_PASSWORD`       | your admin passcode                                |

4. **Seed the production database once** (locally, pointing at the prod Turso DB — same
   credentials as above in your `.env`):

   ```bash
   npm run db:init
   npm run db:seed
   ```

5. Deploy — either click **Deploy** in Vercel, or from the CLI:

   ```bash
   vercel deploy --prod
   ```

> The database URL/token are the same for local and production unless you create a separate
> Turso DB for prod. If you do, seed that one instead.

---

## Architecture

```
components/    UI (AppHeader, SearchBar, ResourcePanel, LinkRow, StatsBar, ...)
composables/   useLinks, useSearch (debounce+abort), useLatency
stores/        Pinia links store (optimistic updates, revalidation, offline)
server/api/    Edge endpoints (links CRUD, search, status)
server/utils/  libSQL client, schema, repository, rate limiting, responses
server/middleware/  security headers + CSP
utils/         Zod validators, URL/FTS sanitizers, formatters
scripts/       init-db, seed (standalone, run via tsx)
tests/         Vitest unit tests
```

## Security notes

- URLs are protocol-allowlisted (`http`/`https`) — `javascript:`/`data:` are rejected.
- All SQL uses parameterized statements (no string interpolation).
- Vue escapes all interpolated output; no `v-html` is used on user data.
- CSP and secure headers are applied via server middleware and `vercel.json`.

## License

MIT
