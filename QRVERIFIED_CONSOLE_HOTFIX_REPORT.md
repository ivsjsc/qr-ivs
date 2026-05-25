# QRVerified Console Hotfix Report

## Summary

- Date/time: 2026-05-25 11:26:09 +07:00
- Production site: https://qr.acfmart.vn
- Production API base: https://api.acfmart.vn/v1
- Firebase project: ecommerce-acf
- Hosting site/target: qrverifiedbyivs
- Git HEAD at deploy: 97b73f4bee0651b9df81ed92e171cebdd647f60e
- Deployed source includes hotfix changes in the files listed below.
- Final status: GO.

## Root Cause

QRVerified `/console` reused user bootstrap logic that fetched seller/vendor context for `admin`, `owner`, and `moderator` roles. That caused an OWNER/ADMIN console session to call:

- `GET https://api.acfmart.vn/v1/sellers/me`

That endpoint belongs to the ACFMart seller portal, not the QRVerified OWNER/ADMIN console. Production returned 404, and unsafe assumptions around admin response arrays could also lead to `Cannot read properties of undefined (reading 'length')`.

## Files Changed

- `src/hooks/useUserData.ts`
- `src/lib/acfmartApi.ts`
- `src/components/AdminDashboard.tsx`
- `QRVERIFIED_CONSOLE_HOTFIX_REPORT.md`

## Seller Dependency Removal

- `/v1/sellers/me` was removed from QRVerified OWNER/ADMIN console bootstrap.
- `useUserData` no longer imports `acfmartApi` and no longer calls `getVendorProfile()`.
- Seller API methods remain in the shared API module for seller-specific components, but they are not called by `/console` admin startup.

## Role Gate

- Firebase login remains required.
- `/console/*` remains gated to `owner` and `admin` roles.
- Role source is Firestore user document field `users/{uid}.role`, with Firebase custom claim `role` as fallback.
- If role cannot be resolved, it defaults to `customer`, which is denied access to OWNER/ADMIN console.
- No `x-user-id`, `x-admin-role`, or `x-seller-id` headers were added.
- Firebase ID tokens are still sent only as standard `Authorization: Bearer <Firebase ID token>` for admin API calls.

## Safe Defaults And Error Handling

- Admin dashboard response is mapped through safe defaults:
  - Missing numbers default to `0`.
  - Missing `alertDeltaPercent` defaults to `null`.
  - Missing `monthlyActivity` defaults to `[]`.
  - Missing `enterpriseStatus` defaults to `[]`.
- Admin enterprises response is mapped through safe pagination:
  - Missing `items` defaults to `[]`.
  - Missing `total` defaults to `items.length`.
  - Missing enterprise counters default to `0`.
  - Missing status defaults to `UNKNOWN`.
- Enterprises endpoint failure no longer prevents the dashboard from rendering if `/admin/qr/dashboard` succeeds.
- Table/chart rendering no longer calls `.length` or `.toLocaleString()` on possibly undefined values.
- Errors render a clear connection/permission state or warning banner instead of white-screening.

## Chart Warning Fix

- Minor Recharts warning observed after OWNER smoke: `The width(-1) and height(-1) of chart should be greater than 0`.
- `AdminDashboard` now wraps Recharts in `ChartFrame`, which waits until the chart parent has positive width/height before mounting `ResponsiveContainer`.
- If chart data is empty or the container is not ready, the UI shows `Không có dữ liệu biểu đồ` instead of rendering an invalid chart container.
- No backend APIs, auth behavior, or data mocking were changed.

## Build Gate

- `npm run lint`: PASS
- `npm run build`: PASS with `VITE_API_BASE_URL=https://api.acfmart.vn/v1`
- Production bundle safety:
  - No localhost smoke bridge: PASS
  - No `owner-smoke` / `VITE_OWNER_SMOKE`: PASS
  - No double `/v1/v1`: PASS
  - `/sellers/me` not referenced by `/console` bootstrap files: PASS
- Latest deployed bundle: `index-Dw9dLeR0.js`
- Vite chunk-size warning remains; not a build failure.

## Deploy Result

- Deploy command scope: Firebase Hosting only
- Hosting deploy: PASS, including chart-warning guard update
- Files deployed: 5 files from `dist`
- Backend changed: NO
- Cloud Run changed: NO
- Migration run: NO
- ACFMart frontend deployed: NO
- Tokens printed: NO
- Tokens written to disk: NO

## Production Smoke Results

- `https://qr.acfmart.vn/`: PASS, HTTP 200, landing rendered.
- `https://qr.acfmart.vn/verify/not-a-known-token`: PASS, HTTP 200, public verify rendered INVALID/suspicious result without login.
- `https://qr.acfmart.vn/console` unauthenticated: PASS, HTTP 200 SPA served and browser render showed login screen.
- Public verify API `GET /v1/verify/not-a-known-token`: PASS, HTTP 200 with `result: INVALID`.
- Admin dashboard without token `GET /v1/admin/qr/dashboard`: PASS, HTTP 401, not 404.
- Production CORS preflight from `https://qr.acfmart.vn` to `/v1/admin/qr/dashboard`: PASS, HTTP 204 with `Access-Control-Allow-Origin: https://qr.acfmart.vn`.
- Served production HTML references hotfix bundle `index-Dw9dLeR0.js`: PASS.

## OWNER Authenticated Smoke

- Status: PASS
- Account: `nmi.triet@gmail.com`
- Console rendered: YES
- Dashboard rendered: YES
- No blank screen: YES
- `/v1/sellers/me` during admin bootstrap: NO
- Uncaught QRVerified TypeError: NO
- QRVerified app crash: NO
- Authorization token printed: NO
- Production backend changed: NO
- Cloud Run changed: NO
- Browser extension `background.js` errors were present but unrelated to QRVerified.
- Network status: visual dashboard render confirms authenticated console path worked, but exact Network status for `GET /v1/admin/qr/dashboard` was not captured.

## Remaining Risks

- SELLER token smoke remains pending because no production seller identity is available.
- Shared seller portal methods still exist in the QRVerified bundle because the repo contains seller components; they are no longer invoked by admin console bootstrap.
- Exact authenticated Network status for `GET /v1/admin/qr/dashboard` was not captured during OWNER smoke; visual dashboard render confirms the authenticated console path worked.
- ACFMart frontend auth is not fixed yet.
- ACFMart frontend was not deployed in this task.
