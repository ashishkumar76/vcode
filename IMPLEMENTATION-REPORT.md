# VCode: Implementation Report

This report covers what was analysed, what was built or changed, how it was verified, and what is still limited. The uploaded `vcode2-full-project.zip` was treated as the source of truth.

---

## 1. Findings from the original project

Bugs and security problems found before any change was made:

| # | Problem | Impact | Fix |
|---|---|---|---|
| 1 | **Run Code was stored as a normal submission.** A custom run that exited cleanly got Judge0 status 3, which mapped to `ACCEPTED`. | A plain "Run" on any problem counted as a **solved problem** and an accepted submission in the profile, the admin dashboard and the history. | New `Submission.kind` (`RUN`/`SUBMIT`). Runs are excluded everywhere. The migration reclassifies old runs. |
| 2 | **Hidden Two Sum test #4 had the wrong expected output.** Input `[1,8,12,3,7]`, target 10, expected `1 3`; correct answer `3 4`. | Every correct Two Sum solution received **Wrong Answer**. | The seed (and the kept `seedTwoSumTestCases.js`) corrects exactly that row. Confirmed with a reference solution. |
| 3 | Submission-level `stderr` was taken from the first test case with stderr, **including hidden ones**. | A program that echoes its input to stderr could reveal hidden inputs. | Only visible test cases contribute diagnostics; hidden results carry status, runtime and memory only. |
| 4 | Login checked `isActive` before the password. | Anyone could learn that an email exists and is deactivated. | Password checked first, constant-time path for unknown emails. |
| 5 | The error middleware returned raw `err.message` for 500s. | Internal Prisma or other error details leaked to clients. | Centralized handler maps known errors (Zod, Prisma P2002/P2003/P2025, bad JSON, payload too large, CORS) and hides unknown ones. |
| 6 | Deleting a problem with submissions threw a raw foreign-key error (500). | Confusing admin experience. | Returns 409 with an explanation; problems with only custom runs can still be deleted. |
| 7 | `axios` was missing from `frontend/package.json` (only in a stray root `package.json`). | A clean frontend install could fail to build. | Added to frontend dependencies; root package files removed. |
| 8 | Homepage statistics were hardcoded ("1500+ problems", "50K+ users", "25+ contests"). | Fabricated numbers. | New `GET /api/stats` endpoint; homepage shows real counts. |
| 9 | Navbar linked to `/contest`, which had no route. | Dead link to a 404. | Removed. |
| 10 | Discuss page was a placeholder (`<h1>Discuss Page</h1>`). | Non-functional section. | Full discussion feature (models, API, UI). |
| 11 | `POST /api/submissions` saved code with the message "execution is not implemented yet", next to the real Submit. | Confusing duplicate action. | Removed; one Run and one Submit. |
| 12 | Unused fake editor components (`CodeEditor`, `EditorToolbar`, `OutputPanel` printing "Run button clicked!" in a red-bordered box), unused `backend/data/problems.js` (CommonJS), empty `config/` and `models/` folders, empty CSS files, a 680-line global `responsive.css`. | Dead code. | Removed. |
| 13 | `prisma/seed.js` imported data from `../../frontend/src/data/problems.js` and overwrote problems by title. | Backend depended on frontend files; re-seeding overwrote admin edits. | Seed data moved into the backend; seed is non-destructive. |
| 14 | The problem list loaded every problem with full descriptions; the workspace fetched **all** of a user's submissions and filtered them in the browser. | Does not scale. | Server-side pagination, filtering, sorting and a `problemId` filter on history. |
| 15 | Hardcoded `PORT = 5000`; production cookie used `SameSite=Lax` only; single CORS origin. | Hard to deploy, cross-site login breaks. | `PORT`, `CORS_ORIGINS`, `COOKIE_SAME_SITE`, `COOKIE_SECURE`, `COOKIE_DOMAIN`, `TRUST_PROXY`. |
| 16 | Judge0 requests used `base64_encoded=false`. | Non-UTF-8 program output makes Judge0 reject the result. | Switched to base64 for both requests and responses. |
| 17 | `dotenv` was imported but not declared; `generated/prisma` was committed. | Fragile installs. | `dotenv` declared; `generated/` git-ignored and created by `prisma generate` on `npm install`. |
| 18 | Responsive problems: page-level tables widened the document, fixed widths, filters overflowing. | Horizontal scrolling on phones. | Rebuilt every layout; verified at 10 widths (section 5). |

---

## 2. Features completed

**Backend**
- Layered architecture: `routes → middleware → controllers → services → Prisma`, `validators/` (Zod) for bodies, params and queries, a typed `config/env.js`, a consistent `{ success, ... }` response shape.
- Authentication preserved (HttpOnly JWT cookie, bcryptjs, `/auth/me`), plus: login timing protection, status check after password, cookie cleared when a session becomes invalid, rate limiting on signup/login.
- Judge0 integration kept in one service (`services/judge0Service.js`) with the original environment variables and language IDs; added base64 transport, per-problem time/memory limits, memory-limit detection, optional RapidAPI headers, network errors handled without failing queued runs, stale-execution timeouts.
- Judging: per-test result rows, VCode-side output comparison (documented rule), deterministic verdict aggregation, **Accepted only if every configured test passes**, final verdicts cached so finished submissions never hit Judge0 again, max runtime and peak memory.
- Problems: search, difficulty/topic/tag filters, solved/attempted/to-do filter for the signed-in user, sorting (id, title, difficulty, newest, popular), pagination, filter metadata, per-problem acceptance rate, sample test cases in the public response (hidden cases never).
- Submissions: own history with pagination and verdict/problem filters, passed/total counts, detail with source code, strict ownership checks.
- Profile: unique solved problems, acceptance rate, solved vs total by difficulty, languages, 365-day activity (UTC days) and current/longest streak, recent submissions, solved list.
- Admin: dashboard (users, active users, problems, judged submissions, accepted, acceptance rate, runs, discussions, verdict/difficulty/language distributions, recent submissions), user search/filter/pagination/activation with self- and admin-protection, admin problem list with test-case and submission counts, single-problem endpoint for editing.
- Test cases: limit per problem enforced at creation, order conflicts handled, used test cases protected from deletion, `usedBySubmissions` flag.
- Discussions: list, search, filter by problem, detail with replies, create, reply, delete by author or admin.
- Public platform stats endpoint, health check with a database probe, Helmet, CORS allow-list, graceful shutdown.
- `npm run make-admin -- <email>` to create administrators.

**Frontend** (complete redesign, original visual identity)
- Design system: IBM Plex Sans / IBM Plex Mono (bundled via Fontsource), light theme by default with a dark theme, semantic tokens, consistent buttons, forms, badges, tables, alerts, empty/loading/error states.
- Home: hero with an animated example judge run (static content, plays once, respects reduced motion), real statistics, features, popular problems (by real activity), how it works, call to action, footer.
- Navigation: active states, account menu, admin link for admins, hamburger menu below 900px that closes on route change, Escape (focus returns to the toggle) and backdrop click; skip link.
- Problems page: URL-synced filters (shareable links), debounced search, table that becomes cards on phones, pagination, counts and clear-filters.
- Workspace: resizable split view (pointer and keyboard), Description / My submissions tabs, Monaco bundled locally with matching light/dark themes, per-problem and per-language drafts, reset to starter, Ctrl/Cmd+Enter to run and Ctrl/Cmd+Shift+Enter to submit, custom input with one-click sample inputs, Run result and Submission panels clearly separated, per-test chips with hidden-test locks, failing-test diff, polling with back-off and cleanup on unmount; phone layout with Problem / Code / Result switcher that jumps to results automatically.
- Submissions history and submission detail (with source code), profile with activity calendar, discussions list/detail/new post, admin overview/users/problems/problem editor/test cases with confirmation dialogs.
- Route-level code splitting (`React.lazy`), error boundary per route, document titles, accessible labels, `aria` states, visible focus, reduced-motion support.

---

## 3. Files

**Created (backend):** `app.js`, `config/env.js`, `controllers/adminController.js`, `controllers/discussionController.js`, `controllers/statsController.js`, `middleware/rateLimiters.js`, `routes/discussionRoutes.js`, `routes/statsRoutes.js`, `services/discussionService.js`, `services/statsService.js`, `validators/*` (common, auth, problem, submission, testCase, admin, discussion), `utils/outputCompare.js`, `utils/pagination.js`, `utils/statuses.js`, `prisma/migrations/20261216090000_platform_upgrade/migration.sql`, `prisma/seed-data/problems.js`, `scripts/promoteAdmin.js`, `tests/unit/judging.test.js`, `tests/integration/api.test.mjs`, `.env.example`.

**Modified (backend):** `server.js`, `package.json`, `package-lock.json`, `prisma.config.ts` (`process.env` instead of `env()` so `prisma generate` works without `DATABASE_URL`), `prisma/schema.prisma`, `prisma/seed.js`, `.gitignore`, `scripts/seedTwoSumTestCases.js`, every file in `middleware/`, `utils/`, `routes/`, `services/`, and `controllers/authController.js`, `problemController.js`, `problemTestCaseController.js`, `profileController.js`, `submissionController.js`. `lib/prisma.js` is functionally unchanged.

**Removed (backend):** `controllers/adminDashboardController.js`, `adminUserController.js`, `executionController.js`, `submissionJudgeController.js` (merged into `adminController.js` and `submissionController.js`), `validations/` (renamed to `validators/`), `data/problems.js`, empty `config/` and `models/` folders, the committed `generated/` client.

**Frontend:** `src/` was rebuilt. Kept and updated: `index.html`, `vite.config.js` (React Compiler setup preserved), `eslint.config.js`, `package.json`, `package-lock.json`, `public/favicon.svg`, `.gitignore`, and the logic of `context/AuthContext.jsx` and `services/apiClient.js` (same cookie-based session and `vcode:session-expired` event). Every old component and page was replaced (see `src/` tree in the README). Added `.env.example`, `vercel.json`, `public/_redirects`. Removed the unused assets, the hardcoded `src/data/problems.js`, `RESPONSIVE-UPDATE-NOTES.md`, the default Vite `README.md`, and the root-level `package.json` / `package-lock.json`.

---

## 4. Database changes

- All nine original migrations are **unchanged** (verified byte for byte).
- One new, additive migration, `20261216090000_platform_upgrade`:
  - `SubmissionKind` enum and `Submission.kind` (default `SUBMIT`), with a back-fill that marks rows without test results as `RUN`.
  - `Problem.timeLimitMs` (default 2000) and `Problem.memoryLimitKb` (default 128000), the same values the old code hardcoded.
  - `Discussion` and `DiscussionReply` tables with foreign keys (replies cascade with their discussion; a deleted problem sets `problemId` to NULL).
  - Indexes: `Problem(difficulty)`, `Problem(topic)`, `Submission(userId, kind, createdAt)`, `Submission(userId, problemId, kind, status)`, and discussion indexes.
  - No column, table or row is dropped. The only data update is the `kind` back-fill.
- Seed: 13 problems (the 4 originals plus 9 new). Every expected output was generated by a reference solution, and every problem was then judged **Accepted** through the API by a solution in one of the four languages. The seed never duplicates Two Sum and never overwrites edited problems.

---

## 5. Tests actually performed

Environment: Node 22.23, PostgreSQL 16.15 (local), Google Chrome (headless, via Playwright).

**Backend**
- `npm install`: succeeded. `npx prisma validate`: schema valid. `npx prisma generate`: client generated (see limitation L2 about the engine download).
- Migrations, **fresh database**: all 10 migration SQL files applied in order to an empty database without errors.
- Migrations, **existing data**: recreated the original project's state (original migrations, original seed, original Two Sum test cases, users, an accepted custom run, a failed run, a saved-only submission and a judged submission), then applied the new migration. Every row was preserved; the three non-judged rows became `RUN`, the judged one stayed `SUBMIT`. On this data the original statistics logic reports 4 submissions and 1 solved problem; the new code reports 1 submission and 0 solved, which is correct.
- Seed: ran twice on the fresh database (13 created, then 13 kept: idempotent) and once on the existing-data database (Two Sum kept, hidden case fixed from `1 3` to `3 4`, formats documented, 9 new problems created, no duplicates).
- `npm test`: **6/6 unit tests pass.**
- `npm run test:integration` against the running API: **13/13 pass**, covering signup (role injection ignored, validation, duplicates), login/logout and the HttpOnly cookie, protected and admin-only endpoints, problem listing/filters/pagination/meta/detail with no hidden data, Run in C++, Java, Python and JavaScript, **Accepted in all four languages** (the C++ solution is the exact sample from the brief), Wrong Answer, Compilation Error, Runtime Error, Time Limit Exceeded, hidden-result stripping, history (runs excluded), IDOR (another user gets 404 on detail, judge-status and run status), profile statistics (four accepted submissions on one problem count as one solved), admin user management (self- and admin-protection, a deactivated user's live session is rejected and they cannot log in), problem create/update/delete protection, test-case CRUD and protection, discussions and ownership, stats, invalid JSON, unknown routes, unsupported language, unknown problem.
- Every one of the 12 non-Two-Sum seed problems was judged Accepted through the API by a reference solution (C++, Java, Python or JavaScript).
- CORS: an allowed origin gets credentials headers, an unknown origin gets 403. Helmet headers present.

**Frontend**
- `npm install`, `npm run build` (succeeds; all routes code-split; Monaco is a separate lazy chunk), `npm run lint` (**0 errors, 0 warnings**). Imports are verified by the build.
- **Responsive:** 17 pages (public, signed-in user and admin) checked at **320, 375, 390, 430, 600, 768, 900, 1024, 1280 and 1440 px**: 170 combinations, **0 with horizontal page overflow** (wide tables scroll inside their own container). Two real issues found this way were fixed: tables widening the admin pages through a hidden absolutely-positioned header label, and `1fr` grid tracks growing to fit their content.
- **Browser flows** (Chrome, against the real API): logged-out workspace disables Run/Submit and shows a login prompt; login; typing a solution into Monaco; Run (output `0 1`); Submit → Accepted 5/5; switching language and submitting with Ctrl+Shift+Enter → Wrong Answer with a per-test diff; draft and language persist after reload; per-problem history tab; phone layout runs code and switches to the Result view automatically; hamburger menu opens, closes on Escape with focus returned to the toggle, and closes on navigation; the skip link is the first tab stop and focus outlines are visible.
- Screenshots were reviewed for the home page (1280/375), problems (375), workspace (desktop, phone, dark theme), results, profile, admin overview and the mobile menu. Fixes made after review: aligned the hero and stats with the page grid, made the passed-tests bar green with a red track on failure, full-width mobile menu rows and a working backdrop, singular "1 active day".
- A real bug was found and fixed during these tests: the Monaco keyboard shortcut could run an older copy of the Submit handler and report an empty editor.

---

## 5b. Changes after the first local run (Windows 11)

Found while running the project on the owner's machine, then fixed and re-tested here:

- **Vite dev server crashed on problem pages** ("Failed to parse source for import analysis"). Cause: Vite's dev pre-bundler packed Monaco into one 4.7 MB file and its import scanner ran out of WebAssembly memory. Fix: `optimizeDeps.exclude: ["monaco-editor"]` in `vite.config.js` (dev only). The production build was never affected.
- **Backspace/Delete not working in the editor** on the owner's Windows setup. Fix: `editContext: false`, so Monaco uses its classic textarea input instead of the experimental native EditContext API. Fonts are also re-measured after the web font loads so the cursor stays aligned.
- **Editor brought up to a LeetCode-style feature set:** Monaco previously loaded only its core (`editor.api`), so autocomplete, comment toggling, find/replace, folding, bracket matching, multi-cursor and the context menu were missing. Now `editor.all` plus the command palette are loaded, with per-language completions and snippets, an editor settings menu, reset confirmation, maximize, a status bar, and a resizable editor/console divider.
- **Testcase console:** Run now executes the code on all sample cases (editable, plus custom cases) through the new `POST /api/submissions/run-batch` endpoint and compares the outputs with the expected outputs.
- `express-rate-limit` named import (removes a deprecation warning).
- Verified after these changes: `npm test` (6/6), integration suite (14/14, including the new batch-run test), lint, production build, editor features in Chrome on both the dev server and the production build, and the 170-combination responsive check (0 overflow).

## 6. Remaining limitations (please read)

- **L1. Real Judge0 was not reachable from the build environment** (the network blocks `ce.judge0.com`). All execution tests ran against a local test double that implements the same Judge0 HTTP API (base64, tokens, async polling, status IDs) using real g++, javac, python3 and node. It is not included in the ZIP because it uses `child_process`. The language IDs (105/91/109/102) are unchanged from your working setup but were not re-checked against a live instance. Run `curl $JUDGE0_BASE_URL/languages` and the integration suite against your Judge0 once.
- **L2. `npx prisma migrate deploy` itself was not run.** The Prisma CLI could not download its schema-engine binary in the build environment. `prisma validate` and `prisma generate` ran, and the migration SQL was applied with `psql` to both a fresh and an existing-data PostgreSQL 16 database, then the full test suite ran on top. Run `npx prisma migrate status` and `npx prisma migrate deploy` locally (after a `pg_dump` backup). The new migration was written by hand to match `schema.prisma`; if `npx prisma migrate dev` ever reports drift, tell Prisma to create a follow-up migration rather than resetting.
- **L3.** Memory Limit Exceeded is inferred: Judge0 reports memory exhaustion as a runtime signal, so a crash at 95% of the limit or more is shown as MLE.
- **L4.** Browser testing used headless Chrome only; Safari, Firefox and physical devices were not tested. Very small widths were checked for overflow, not for every visual detail.
- **L5.** Rate limiting is in memory (per process). Use a shared store such as Redis if you run several API instances.
- **L6.** Discussions: no editing, voting, markdown rendering or notifications. Posts are plain text.
- **L7.** The activity calendar and streaks use UTC calendar days.
- **L8.** Monaco is bundled locally (about 3.6 MB, 0.9 MB gzipped), loaded only when a problem page opens.
- **L9.** `RUN` rows are kept in the database (for admin run counts) with no automatic cleanup.
- **L10.** No email verification, password reset or OAuth; administrators are created with `npm run make-admin`.
- **L11.** The integration suite creates test users and data, so run it against a disposable database.
