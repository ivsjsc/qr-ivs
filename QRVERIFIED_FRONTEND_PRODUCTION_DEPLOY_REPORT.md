# QRVerified Frontend Production Deploy Report

## Final Status

- Final status: PARTIAL
- Reason: QRVerified frontend deploy and public smoke checks passed. OWNER authenticated post-deploy browser smoke was not rerun because no production OWNER password/session was available in this environment, and no Firebase token was read, printed, or extracted from browser storage.
- Date/time: 2026-05-25 08:28:07 +07:00

## Deployment

- Deployed commit: 97b73f4bee0651b9df81ed92e171cebdd647f60e
- Firebase project: ecommerce-acf
- Hosting site/target: qrverifiedbyivs
- Custom domain: https://qr.acfmart.vn
- Domain mapping confirmed: `qr.acfmart.vn` CNAME to `qrverifiedbyivs.web.app`
- Deploy scope: Firebase Hosting only
- Production API base: https://api.acfmart.vn/v1
- Backend changed: NO
- Cloud Run changed: NO
- Migration run: NO
- ACFMart frontend deployed: NO
- Tokens printed: NO

## Build Gate

- `npm run lint`: PASS
- `npm run build`: PASS with production env `VITE_API_BASE_URL=https://api.acfmart.vn/v1`
- Tests: NOT RUN; no frontend test script exists in `package.json`
- Production bundle check: PASS; no `127.0.0.1:3765`, `owner-smoke`, `VITE_OWNER_SMOKE`, or double `/v1/v1` found in `dist`
- Vite warning: built JS chunk is larger than 500 kB; warning only, not a build failure

## Deployed URL Checks

- https://qr.acfmart.vn/: PASS; HTTP 200, SPA root served, landing rendered with public verification content
- https://qr.acfmart.vn/verify/not-a-known-token: PASS; HTTP 200, verify page rendered without login and displayed INVALID/suspicious safe result
- https://qr.acfmart.vn/console: PASS for unauthenticated protection; HTTP 200 SPA served and browser render showed login screen

## API And CORS Checks

- Public verify API `GET https://api.acfmart.vn/v1/verify/not-a-known-token`: PASS; HTTP 200 with `result: INVALID`
- Admin dashboard without token `GET https://api.acfmart.vn/v1/admin/qr/dashboard`: PASS; HTTP 401, not 404
- Production CORS preflight from `https://qr.acfmart.vn` to `/v1/admin/qr/dashboard`: PASS; HTTP 204 with `Access-Control-Allow-Origin: https://qr.acfmart.vn` and allowed `authorization,content-type`

## OWNER Console Smoke

- Pre-deploy OWNER browser smoke: PASS; `GET https://api.acfmart.vn/v1/admin/qr/dashboard` returned HTTP 200 with Authorization header present.
- Post-deploy OWNER login as `nmi.triet@gmail.com`: NOT RUN in this environment because no password/session was available.
- Post-deploy expected result remains consistent with checks: console is protected, production CORS allows `https://qr.acfmart.vn`, and the same backend OWNER token smoke already passed before deploy.
- Token printed: NO
- Token written to disk: NO

## Logout Check

- Logout flow after OWNER login: NOT RUN because post-deploy OWNER login was not run.
- Unauthenticated `/console` protection was verified with a clean browser profile and rendered the login screen.

## Remaining Risks

- SELLER token smoke pending because no production seller identity is available.
- OWNER post-deploy authenticated browser smoke still needs a real production login session to close the final gap.
- ACFMart frontend auth is not fixed yet.
- ACFMart frontend was not deployed in this task.
