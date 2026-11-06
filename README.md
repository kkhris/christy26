# Christal Lyu Portfolio

Portfolio site for Christal Lyu, built with React and Vite.

## Overview

This repository contains the source for a personal portfolio featuring selected product and design case studies, an About page, and supporting navigation for web publishing.

The IBM case study is linked in the live site and is still in progress.

## Tech Stack

- React
- Vite
- React Router
- Vercel Functions and static hosting

## Main Routes

- `/` - Home
- `/about` - About
- `/projects/wildlight/` - Wildlight case study
- `/projects/blue-guardian/` - Blue Guardian case study
- `/projects/nus-iss/` - NUS-ISS case study

## Local Development

```sh
npm install
npm run dev
```

## Production Build

```sh
npm run build
```

## Deployment

The site is hosted on Vercel. `vercel.json` uses `npm run build:vercel`.

The homepage, its preview images, resume link and IBM link are public. Wildlight,
Blue Guardian and NUS-ISS require the shared portfolio password. The build moves
case pages, their JavaScript and other non-public assets into `.private-site/`,
which is bundled into `api/gateway.js` instead of the public static directory.

Configure these runtime secrets in both Preview and Production:

- `PORTFOLIO_PASSWORD_HASH`: scrypt hash in `salt:hash` format (16-byte salt,
  64-byte hash, hex encoded; Node's default scrypt parameters).
- `PORTFOLIO_SESSION_SECRET`: a random secret of at least 32 characters.

Neither value belongs in source code or any `VITE_` variable. Successful unlocks
create a signed, secure, HttpOnly cookie lasting seven days. Changing either
secret invalidates existing sessions. Redeploy after changing secrets.

The Vercel firewall limits POST requests to 10 per minute per IP, covering both
the friendly unlock URL and direct requests to the gateway. Keep this rule enabled.

After building, run `node scripts/check-password-protection.mjs` to check password
verification, session integrity and expiry, private-file access and redirects.
The check uses temporary test credentials only.

Deploy with `vercel deploy --prod` from the linked project. Automatic GitHub
deployment integration is not connected. The legacy GitHub Pages workflow is
manual only; it cannot serve the protected case pages or verification API.
