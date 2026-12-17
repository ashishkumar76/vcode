# VCode

VCode is a full-stack coding practice platform. Users pick a problem, write a solution in **C++, Java, Python or JavaScript** in the Monaco editor, run it on custom input, and submit it to be judged against every test case (including hidden ones) through an isolated **Judge0 CE** sandbox. Results, statistics, discussions and an admin console are backed by **PostgreSQL** through **Prisma 7.8**.

- **Frontend:** React 19, Vite 8, React Router 7, Axios, Monaco Editor (bundled locally), plain CSS with design tokens, light and dark themes
- **Backend:** Node.js (ES modules), Express 5, Prisma 7.8 with `@prisma/adapter-pg`, PostgreSQL, Zod, bcryptjs, JWT in HttpOnly cookies, Helmet, express-rate-limit
- **Code execution:** Judge0 CE only. User code is never executed by the API process.

---

## Contents

1. [Features](#features)
2. [Architecture](#architecture)
3. [Project structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Backend setup](#backend-setup)
6. [Database setup (new or existing)](#database-setup)
7. [Judge0 configuration](#judge0-configuration)
8. [Frontend setup](#frontend-setup)
9. [Development commands](#development-commands)
10. [Testing](#testing)
11. [API reference](#api-reference)
12. [Deployment](#deployment)
13. [Security notes](#security-notes)

---

## Features

**For users**
- Problem list with search, difficulty / topic / tag filters, solved-status filter, sorting and server-side pagination
- Coding workspace: problem statement with input/output format, examples, sample test cases, constraints and hints; resizable split view on desktop and a Problem / Code / Result switcher on phones
- **Run code** on the cases in the Testcase tab (the problem's sample cases, which you can edit, plus up to 6 custom cases). Sample cases are checked against their expected output, with per-case results (input, output, expected, stderr, runtime). Runs are not saved as submissions and never affect statistics.
- Full-featured editor: autocomplete for C++, Java, Python and JavaScript (keywords, common library names, members after `.`, your own identifiers, snippets such as `fori`/`main`), bracket auto-closing and colouring, Ctrl+/ comments, Ctrl+F find/replace, folding, multi-cursor, F1 command palette; settings for font size, tab size, word wrap, relative line numbers and autocomplete; reset to starter code; maximize; status bar with line/column.
- **Submit solution**: judged against every test case. Shows the verdict (Accepted, Wrong Answer, Compilation Error, Runtime Error, Time Limit Exceeded, Memory Limit Exceeded, Internal Error), passed/total, per-test status, max runtime, peak memory, submission ID and diagnostics. Sample tests show input, expected output and your output; hidden tests only show pass/fail.
- Drafts saved per problem and language in the browser; keyboard shortcuts (Ctrl/Cmd+Enter to run, Ctrl/Cmd+Shift+Enter to submit); resizable problem/editor and editor/console panels
- Submission history with verdict filter and a detail page with the source code
- Profile: solved problems (unique problem IDs), acceptance rate, solved by difficulty, languages used, a one-year activity calendar and current/longest streak, all computed from the database
- Discussions: list, search, filter by problem, create, reply, delete own posts
- Light and dark themes, keyboard accessible, reduced-motion support

**For administrators**
- Dashboard: users, problems, judged submissions, accepted, acceptance rate, code runs, discussions, verdict distribution, difficulty distribution, submissions by language, recent submissions
- User management: search, filter by role/status, paginate, activate/deactivate (self-deactivation and deactivating admins are blocked)
- Problem management: create, edit, delete (protected when judged submissions exist), difficulty, topic, tags, description, examples, constraints, hints, per-problem time and memory limits
- Test-case management: add, edit, delete (protected when used by past submissions), sample vs hidden, ordering

---

## Architecture

```
Browser (React SPA)
   │  HTTPS + HttpOnly cookie (withCredentials)
   ▼
Express API  ── routes → middleware (auth, role, Zod validation, rate limits)
   │                 → controllers (HTTP only)
   │                 → services (business logic)
   ├──► PostgreSQL (Prisma 7 + adapter-pg)
   └──► Judge0 CE (only from services/judge0Service.js; credentials stay server-side)
```

**Judging flow**
1. `POST /api/submissions/submit` creates a `Submission` (`kind = SUBMIT`) plus one `SubmissionTestResult` per test case and sends each test case to Judge0 (base64, per-problem CPU and memory limits, network disabled).
2. The client polls `GET /api/submissions/:id/judge-status`. Each poll asks Judge0 only about unfinished test cases and stores results.
3. Output is compared by VCode: line endings are normalised and trailing whitespace on each line and trailing blank lines are ignored. Leading and inner whitespace is significant.
4. Verdict: if any test has a compilation error the submission is a compilation error; otherwise the first failing test (by order) decides; **Accepted only when every configured test case passes.**
5. Final verdicts are cached. Stale executions are marked `INTERNAL_ERROR` after a timeout.

`POST /api/submissions/run` creates a `kind = RUN` record with custom stdin and is polled through `GET /api/submissions/:id/status`.

---

## Project structure

```
VCode/
├── README.md
├── IMPLEMENTATION-REPORT.md
├── backend/
│   ├── app.js                 Express app (middleware + routes)
│   ├── server.js              Startup, env check, graceful shutdown
│   ├── prisma.config.ts       Prisma 7 config (schema, migrations, seed)
│   ├── config/env.js          Typed environment configuration
│   ├── lib/prisma.js          Prisma client with @prisma/adapter-pg
│   ├── controllers/           HTTP request/response handling
│   ├── services/              Business logic (judge0Service is the only Judge0 client)
│   ├── routes/                Endpoint definitions
│   ├── middleware/            authenticate, authorize, validate, rate limiters, errors
│   ├── validators/            Zod schemas
│   ├── utils/                 ApiError, JWT, cookies, passwords, output comparison
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/        All original migrations + 20261216090000_platform_upgrade
│   │   ├── seed.js            Idempotent, non-destructive seed
│   │   └── seed-data/problems.js
│   ├── scripts/               promoteAdmin.js, seedTwoSumTestCases.js
│   ├── tests/unit/            node:test unit tests
│   ├── tests/integration/     End-to-end API tests
│   └── .env.example
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── vercel.json / public/_redirects   SPA fallbacks for hosting
    ├── .env.example
    └── src/
        ├── main.jsx, App.jsx  Providers and lazy-loaded routes
        ├── styles/            tokens.css, base.css, ui.css
        ├── context/           AuthContext, ThemeContext
        ├── services/          Axios client + one module per API area
        ├── hooks/             useAsync, useDebouncedValue, useMediaQuery, useDocumentTitle
        ├── utils/             formatting, errors, polling
        ├── components/        ui/, layout/, home/, problems/, workspace/, profile/, admin/
        └── pages/             Home, Problems, ProblemWorkspace, Submissions, Profile, Discuss, auth, admin/
```

---

## Prerequisites

- **Node.js 20.19+** (22 LTS recommended) and npm
- **PostgreSQL 14+**
- A **Judge0 CE** endpoint (self-hosted, RapidAPI, or the public instance)

---

## Backend setup

```bash
cd backend
cp .env.example .env        # then edit DATABASE_URL, JWT_SECRET, JUDGE0_* values
npm install                 # also runs `prisma generate` (creates backend/generated/prisma)
```

Generate a strong JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then set up the database (next section) and start the API:

```bash
npm run dev                 # nodemon, http://localhost:5000
```

Check it is up: `curl http://localhost:5000/api/health`.

---

## Database setup

> **Back up first if you have data:** `pg_dump "$DATABASE_URL" > vcode-backup.sql`

### A. Brand-new database

1. Create an empty database, for example `createdb vcode` (or through your provider's dashboard).
2. Point `DATABASE_URL` at it.
3. Apply every migration in order, then seed:

```bash
npx prisma migrate deploy   # creates all tables from the migration history
npx prisma db seed          # adds 13 problems with verified test cases
```

`migrate deploy` only applies committed migration files; it never generates new ones and never resets data, so it is the right command for both a fresh database and production. Use `npx prisma migrate dev` only when you change `schema.prisma` during development.

### B. Upgrading your existing VCode database

Your existing data (users, problems, submissions, test cases) is preserved. Run:

```bash
npx prisma migrate status   # should list 20261216090000_platform_upgrade as pending
npx prisma migrate deploy   # applies only the new migration
npx prisma db seed          # safe: never overwrites edited problems
```

What the new migration `20261216090000_platform_upgrade` does (nothing is dropped):

| Change | Effect on existing data |
|---|---|
| Adds `SubmissionKind` enum and `Submission.kind` (`RUN` / `SUBMIT`, default `SUBMIT`) | Existing rows that have **no** `SubmissionTestResult` rows (old "Run Code" executions and old "saved only" submissions) are back-filled as `RUN`, so they stop counting as solved problems or accepted submissions. Judged submissions stay `SUBMIT`. |
| Adds `Problem.timeLimitMs` (default 2000) and `Problem.memoryLimitKb` (default 128000) | Existing problems get the same limits the old code used. |
| Creates `Discussion` and `DiscussionReply` tables | New, empty tables. |
| Adds indexes on Problem and Submission | No data change. |

What `npx prisma db seed` does on an existing database:
- Creates seed problems only if no problem with the same slug or title exists, so **Two Sum is never duplicated**.
- For the four original problems (Two Sum, Add Two Numbers, Merge K Sorted Lists, Valid Parentheses): if the description is still exactly the original seed text, it is updated to document the stdin/stdout format; test cases are added only if the problem has none.
- **Fixes the incorrect hidden Two Sum test case** from the original `seedTwoSumTestCases.js`: input `5 / 1 8 12 3 7 / 10` expected `1 3`, but the correct answer is `3 4` (3 + 7 = 10). It only changes that exact row. Past submissions keep their recorded verdicts.

### Creating an administrator

Public signup always creates a `USER`. Promote an existing account from the server:

```bash
npm run make-admin -- you@example.com
```

---

## Judge0 configuration

All Judge0 access is in `backend/services/judge0Service.js` and is configured with environment variables:

| Variable | Purpose |
|---|---|
| `JUDGE0_BASE_URL` | e.g. `https://ce.judge0.com`, your self-hosted URL, or the RapidAPI host URL |
| `JUDGE0_AUTH_TOKEN` | Sent as `X-Auth-Token` (self-hosted Judge0 with authentication enabled) |
| `JUDGE0_RAPIDAPI_KEY`, `JUDGE0_RAPIDAPI_HOST` | Sent as `X-RapidAPI-Key` / `X-RapidAPI-Host` when using RapidAPI |
| `JUDGE0_CPP_ID`, `JUDGE0_JAVA_ID`, `JUDGE0_PYTHON_ID`, `JUDGE0_JAVASCRIPT_ID` | Language IDs (defaults 105, 91, 109, 102, unchanged from the original project) |
| `JUDGE0_TIMEOUT_MS` | HTTP timeout for Judge0 calls (default 15000) |
| `MAX_TEST_CASES_PER_PROBLEM` | Upper bound per problem (default 10, as before) |

Language IDs differ between Judge0 versions. Check yours with:

```bash
curl "$JUDGE0_BASE_URL/languages"
```

Notes:
- Java solutions must declare `public class Main` (Judge0 compiles `Main.java`). The starter code does this.
- Requests use `base64_encoded=true`, so output with non-UTF-8 bytes no longer breaks results.
- Public Judge0 instances may be rate-limited. For regular use, self-host Judge0 CE (Docker) or use a paid plan.

---

## Frontend setup

```bash
cd frontend
cp .env.example .env        # VITE_API_BASE_URL=http://localhost:5000/api
npm install
npm run dev                 # http://localhost:5173
```

The backend's `CORS_ORIGINS` must include the frontend origin (default `http://localhost:5173`).

---

## Development commands

| Where | Command | What it does |
|---|---|---|
| backend | `npm run dev` | API with auto-reload |
| backend | `npm start` | API without reload (production) |
| backend | `npx prisma generate` | Regenerate the Prisma client into `generated/prisma` |
| backend | `npx prisma validate` | Validate `schema.prisma` |
| backend | `npx prisma migrate deploy` | Apply pending migrations |
| backend | `npx prisma migrate status` | Show applied / pending migrations |
| backend | `npx prisma db seed` | Non-destructive seed |
| backend | `npm run make-admin -- <email>` | Promote an account to ADMIN |
| backend | `npm test` | Unit tests |
| backend | `npm run test:integration` | End-to-end API tests (see below) |
| frontend | `npm run dev` | Vite dev server |
| frontend | `npm run build` | Production build into `dist/` |
| frontend | `npm run preview` | Serve the production build locally |
| frontend | `npm run lint` | ESLint |

---

## Testing

**Unit tests** (no database or Judge0 needed): output comparison, Judge0 status mapping, verdict aggregation, hidden-data stripping, streak calculation.

```bash
cd backend && npm test
```

**Integration tests** exercise the real API, database and Judge0: signup/login/logout, cookies, authorization, problem listing, Run and Submit in all four languages, Wrong Answer, Compilation Error, Runtime Error, Time Limit Exceeded, history, IDOR checks, profile statistics, admin user/problem/test-case management, discussions and error handling.

```bash
# Use a disposable test database: the suite creates users and data.
cd backend
DATABASE_URL=postgresql://.../vcode_test npx prisma migrate deploy
DATABASE_URL=postgresql://.../vcode_test npx prisma db seed
DATABASE_URL=postgresql://.../vcode_test RATE_LIMIT_ENABLED=false npm run dev     # terminal 1
DATABASE_URL=postgresql://.../vcode_test API_URL=http://localhost:5000/api npm run test:integration   # terminal 2
```

---

## API reference

All responses are JSON: `{ "success": true, ... }` or `{ "success": false, "status": <code>, "message": "...", "details"?: [...] }`.

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/health` | public | API and database health |
| GET | `/api/stats` | public | Real platform statistics |
| POST | `/api/auth/signup` | public, rate-limited | Create a USER account |
| POST | `/api/auth/login` | public, rate-limited | Sets the HttpOnly session cookie |
| POST | `/api/auth/logout` | public | Clears the cookie |
| GET | `/api/auth/me` | user | Current user |
| GET | `/api/problems` | public (session optional) | `search, difficulty, topic, tag, status, sort (id, title, difficulty, newest, popular), order, page, limit` |
| GET | `/api/problems/meta` | public | Topics, tags, difficulty counts |
| GET | `/api/problems/:slug` | public (session optional) | Problem with sample (non-hidden) test cases only |
| POST / PUT / DELETE | `/api/problems[/:id]` | admin | Create / update / delete problem |
| GET / POST | `/api/problems/:problemId/test-cases` | admin | List (incl. hidden) / create |
| PUT / DELETE | `/api/problems/:problemId/test-cases/:testCaseId` | admin | Update / delete |
| POST | `/api/submissions/run` | user, rate-limited | Run with custom stdin (`kind = RUN`) |
| POST | `/api/submissions/run-batch` | user, rate-limited | Run on up to 6 inputs at once (the Testcase console); one `RUN` record per input |
| GET | `/api/submissions/:id/status` | owner | Poll a run |
| POST | `/api/submissions/submit` | user, rate-limited | Judge against all test cases |
| GET | `/api/submissions/:id/judge-status` | owner | Poll a judged submission |
| GET | `/api/submissions` | user | Own history: `problemId, status, page, limit` |
| GET | `/api/submissions/:id` | owner | Detail with source code |
| GET | `/api/profile/me` | user | Profile statistics and activity |
| GET | `/api/discussions` | public | `search, problemId, page, limit` |
| GET | `/api/discussions/:id` | public | Discussion with replies |
| POST | `/api/discussions` | user | Create |
| POST | `/api/discussions/:id/replies` | user | Reply |
| DELETE | `/api/discussions/:id`, `/api/discussions/replies/:replyId` | author or admin | Delete |
| GET | `/api/admin/dashboard` | admin | Dashboard data |
| GET | `/api/admin/users` | admin | `search, role, status, page, limit` |
| PATCH | `/api/admin/users/:id/status` | admin | `{ "isActive": boolean }` |
| GET | `/api/admin/problems`, `/api/admin/problems/:id` | admin | Problem list with counts / single problem |

The original `POST /api/submissions` endpoint ("saved, execution not implemented") was removed so there is one clear Submit action.

---

## Deployment

### Backend (Render, Railway, Fly.io, a VPS, ...)

- **Build command:** `npm install` (runs `prisma generate`)
- **Start command:** `npx prisma migrate deploy && npm start`
- **Environment:** everything in `backend/.env.example`, with `NODE_ENV=production`, a 32+ character `JWT_SECRET`, `DATABASE_URL` from your managed PostgreSQL, `CORS_ORIGINS=https://your-frontend.example`, and the Judge0 variables.
- Behind a proxy or load balancer `TRUST_PROXY` defaults to `true` in production so secure cookies and rate limiting see the real client.
- Run the seed once after the first deploy (`npx prisma db seed`) and promote your admin (`npm run make-admin -- you@example.com`).

### Frontend (Vercel, Netlify, Cloudflare Pages, ...)

- **Build:** `npm install && npm run build`, **output:** `dist`
- **Environment:** `VITE_API_BASE_URL=https://api.your-domain.example/api` (read at build time)
- SPA routing fallbacks are included (`vercel.json`, `public/_redirects`).

### Cookies across domains

- **Recommended:** serve both apps under one site, e.g. `app.example.com` and `api.example.com`. Keep `COOKIE_SAME_SITE=lax`; this works in all browsers.
- **Different sites** (e.g. `*.vercel.app` frontend and `*.onrender.com` API): set `COOKIE_SAME_SITE=none` (VCode then forces `Secure`, so HTTPS is required). Browsers that block third-party cookies (Safari by default, and others depending on settings) may refuse such cookies, so a shared parent domain is the reliable option.

---

## Security notes

- JWTs live only in an HttpOnly, SameSite cookie. Nothing auth-related is stored in `localStorage` (only the theme, language choice and code drafts).
- Passwords are hashed with bcrypt (12 rounds); login runs bcrypt even for unknown emails and checks account status only after the password, so responses don't reveal which emails exist.
- Signup ignores any `role` field; admins are created only with `npm run make-admin`.
- Deactivated accounts are rejected at login and on every authenticated request.
- All bodies, params and queries are validated with Zod. Submissions and runs are always scoped to the session user (no IDOR).
- Hidden test-case input, expected output, stdout and stderr are never returned to users; submission-level stderr is only taken from visible test cases.
- Helmet security headers, strict CORS allow-list, JSON body limit, rate limits on auth, execution and discussion posting, centralized error handling that hides internal errors in production.
- Judge0 credentials are read from environment variables on the server only.
