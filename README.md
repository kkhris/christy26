# Christal Lyu Portfolio

Portfolio site for Christal Lyu, built with React and Vite.

## Overview

This repository contains the source for a personal portfolio featuring selected product and design case studies, an About page, and supporting navigation for web publishing.

The IBM case-study page uses the shared project layout and includes isolated
interactive prototypes.

## Tech Stack

- React
- Vite
- React Router
- Vercel Functions and static hosting

## Main Routes

- `/` - Home
- `/about` - About
- `/projects/ibm/` - Password-protected IBM Decision Intelligence case study
- `/projects/wildlight/` - Wildlight case study
- `/projects/blue-guardian/` - Blue Guardian case study
- `/projects/nus-iss/` - NUS-ISS case study

## Local Development

```sh
npm install
npm run dev:local
```

Open `http://localhost:4181/projects/ibm/` and enter `preview` at the password
screen. Keep the terminal running while editing `src/pages/projects/Ibm.jsx`.
Save the file to see changes in the browser through Vite's live updates. CSS
changes work the same way. Press Ctrl+C in the terminal to stop the preview.

This command uses a disposable local database and local test credentials. It
does not need Vercel environment variables or connect to the production database.
Restarting the preview clears its test sessions. It listens on localhost only;
running it does not publish or deploy the site.

`npm run dev` starts Vite without the local session API, which is sufficient for
the homepage but cannot log into protected case pages on its own.

## Production Build

```sh
npm run build
```

## Deployment

The site is hosted on Vercel. `vercel.json` uses `npm run build:vercel`.

The homepage, its preview images and resume link are public. IBM, Wildlight,
Blue Guardian and NUS-ISS require the shared portfolio password. The build moves
case pages, their JavaScript and other non-public assets into `.private-site/`,
which is bundled into `api/gateway.js` instead of the public static directory.

The IBM project card opens `/projects/ibm/` in development and production.
IBM uses the same password protection as Wildlight, Blue Guardian and NUS-ISS.
Its prerendered HTML, case module, styles and prototypes are included in the
private build. Every build runs `scripts/check-production-build.mjs` to verify
that all four cases remain private and the IBM card opens the case study.
`.vercelignore` excludes local notes from deployment uploads.

Set up session storage before deploying this version:

1. Connect a Neon Postgres database through Vercel Marketplace. Use the primary
   read/write endpoint for `DATABASE_URL`, with separate databases or branches for
   Preview and Production. Never use a read replica for authorization.
2. Run `scripts/session-schema.sql` in each database's SQL editor with an admin
   connection. The runtime database role needs SELECT, INSERT and UPDATE on
   `portfolio_sessions`, not schema administration privileges.
3. Configure these server-only environment variables in each environment:
   - `DATABASE_URL`: the primary database connection string.
   - `PORTFOLIO_PASSWORD_HASH`: scrypt `salt:hash` (16-byte salt, 64-byte hash, hex).
   - `PORTFOLIO_SESSION_SECRET`: a random secret of at least 32 characters.

None of these values belongs in source code, a `VITE_` variable, or the public
build. A missing or unavailable session database blocks access to private files;
there is no in-memory, browser-storage, or old-token fallback.

Successful unlocks set `__Host-portfolio-session`, a Secure, HttpOnly, SameSite=Lax
cookie with Path=/, no Domain, and no Max-Age or Expires. The cookie contains only
a random 256-bit session ID; the database stores its SHA-256 hash. No password or
authentication token is stored in localStorage or sessionStorage. New tabs in the
same browser profile share the cookie. Old signed bearer tokens and the legacy
seven-day cookie are not accepted; the old cookie is cleared at login/logout.

The gateway verifies the database row before every private HTML, JavaScript,
stylesheet or asset response and sends `private, no-store`. Sessions expire after
30 minutes without activity or 8 hours after login, whichever comes first.
`GET /api/session` and asset requests do not extend either deadline. Foreground
page visits and trusted pointer, keyboard or scroll activity report to
`POST /api/activity`, at most once per minute per tab. Background checks cannot
keep a session alive, and activity cannot revive an expired or revoked session.
The frontend rechecks on focus, page restoration and the reported expiry time.

`POST /api/logout` revokes the database row before expiring the cookie. If the
store fails, logout reports failure rather than pretending revocation succeeded.
Logout and activity require same-origin JSON requests. Other tabs lose server
access immediately after revocation commits; already loaded content may remain
until a focus/expiry check. Downloads, screenshots and in-flight responses cannot
be recalled. Cross-tab notifications and expiry warnings are not included.
The page layout does not add a Sign out button or authentication toolbar; the
logout endpoint and revocation support remain available.

After a successful password response, the client preloads the requested private
case module while keeping the existing password form visible, then uses a React
route transition and the unchanged case reveal animation. It does not reload the
whole document or repeat the just-completed login check. The in-memory rendering
hint contains no credential and expires with the server-reported deadlines;
private asset requests are still independently validated by the gateway. Legacy
worker retirement runs independently of session initialization.

Homepage cards and case-footer links use client navigation in the same tab.
After authentication, the other case modules are fetched in the background;
images and videos are loaded only when their case mounts. A pending case keeps
the current route and sidebar visible until it is ready, then plays the existing
reveal animation. Modifier-clicks and new tabs retain normal anchor behavior.
Every private module request still passes gateway authorization. Run
`npm run check:navigation` for deferred-loading, auth-gating, click-race and
stale-deployment recovery checks.

For administrative revocation, use the provider's SQL editor:

```sql
-- Revoke every session. To revoke one, add a condition on session_id_hash.
UPDATE portfolio_sessions
SET revoked_at = (EXTRACT(EPOCH FROM clock_timestamp()) * 1000)::BIGINT
WHERE revoked_at IS NULL;
```

Changing the password hash or session secret also invalidates all existing
sessions on deployments using the new configuration. Expired rows are always
rejected even before cleanup; scheduled database cleanup is not configured.

The old `/portfolio-session-sw.js` URL remains available as a retirement worker.
It replaces an installed worker, claims its clients, and unregisters, with no
fetch handler or response caching. New visitors do not register a worker. The
frontend also clears the two legacy sessionStorage auth keys, without touching
scroll storage or unrelated workers. Authentication does not require workers or
Web Storage to be available.

Browser session restore can restore the session cookie after a restart; browser
closure is not a reliable logout event. Server deadlines still apply. Private
browsing is separate from normal browsing, but private windows may share their
own session. Duplicate tabs intentionally share login. Blocking first-party
cookies prevents login.

Before release, verify Chrome, Safari and Firefox, private browsing, restored
pages, and an upgrade from the installed legacy worker. Confirm the existing
Vercel firewall limit of 10 POST requests per minute per IP still covers unlock
and direct gateway requests. This repository does not provision that firewall
rule or the database automatically.

After building, run `npm run check:auth` (or
`node scripts/check-password-protection.mjs`). Checks use an isolated in-memory
PostgreSQL engine (PGlite), temporary credentials and an injected server clock;
they never connect to or mutate your live database. They execute the actual
schema and authorization SQL, including timeout boundaries, non-renewing checks,
revocation, rotation, cookie flags, private-file isolation and storage failure.
Production handlers do not expose a clock override or test bypass. External Neon
connectivity, Vercel routing/firewall behavior and browser cookies need deployment
verification; passing local checks does not establish those results.

Local in-app browser checks cover login, refresh, new-tab session sharing, case
navigation, logout blocking another tab, and replacing/unregistering the legacy
worker. Production browser results and remaining gaps are recorded in
[DEPLOYMENT-VERIFICATION.md](DEPLOYMENT-VERIFICATION.md).

Deployment preparation on 2026-11-06 upgraded Vite to 8.3.6, the React plugin to
6.2.1 and React Router to 7.18.5. Transitive build dependencies were updated or
removed; the complete npm audit reports zero vulnerabilities. Node.js must be
20.19+ on the 20.x line, or 22.12+; the linked Vercel project uses Node.js 26.x.
The prerender entry imports StaticRouter from the React Router 7 public export.
Protected routes mount on the client after validation instead of hydrating the
server's case markup against an initially empty session guard.

Read-only checks of the currently deployed `https://christal.works` version
confirmed public homepage access, redirects from all three case routes to the
unlock page, and HTTP 401/no-store for case JavaScript and private images,
including direct gateway access. A 12-request empty-body POST check confirmed
that requests 11 and 12 were rate-limited with HTTP 429 across both unlock and
gateway URLs while the homepage remained accessible. The active firewall rule
is 10 POST requests per minute per IP.

Production storage was provisioned on 2026-11-06: Neon resource
`christal-portfolio-sessions-production`, Free plan (`free_v3`), region `pdx1`,
Neon project `plain-union-58788483`. The native integration added DATABASE_URL
and its related connection settings only to Production; Preview has no database
connection. Built-in Neon Auth and Realtime were disabled. The existing PORTFOLIO
password hash and session secret were not replaced.

`scripts/session-schema.sql` was applied to the new writable primary database.
External checks executed the real session-manager SQL through the Production
connection: session creation, hashed IDs at rest, cross-manager validation,
30-minute idle and 8-hour absolute boundaries with an injected test clock,
revocation and rejection of attempts to revive expired/revoked sessions. Three
isolated test rows and the temporary credential file were removed afterward.
No production password or database connection value was printed.

The database-backed application was deployed and promoted on 2026-11-06 as
`dpl_HetAmP3tESxYkL3m3bp9HwAuoS6F`. Both `christal.works` and
`christal-portfolio.vercel.app` point to this release. Production HTTP checks
passed for cookie flags, login/logout, revoked-cookie replay, server-enforced
idle/absolute expiry, all 84 deployed private-file HEAD requests, direct gateway
protection, and the 10-POST-per-minute firewall rule. Native Chrome, Safari and
Firefox tests covered normal/private login and logout, refresh, new tabs and
closed-tab restoration. Full browser-restart/session restoration and a production
upgrade from an installed old worker remain untested. See the verification report
for precise scope, evidence and known warnings.

Deploy with `vercel deploy --prod` from the linked project. Automatic GitHub
deployment integration is not connected. The legacy GitHub Pages workflow is
manual only; it cannot serve the protected case pages or verification API.
