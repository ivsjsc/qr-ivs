# Phase 3B Frontend OWNER Browser Smoke Report

## Summary

- Date/time: 2026-05-25 08:22:21 +07:00
- Frontend commit: 97b73f4bee0651b9df81ed92e171cebdd647f60e
- Production API base URL: https://api.acfmart.vn/v1
- Local smoke URL: http://localhost:3000/console
- Login account email: nmi.triet@gmail.com
- Endpoint tested: GET https://api.acfmart.vn/v1/admin/qr/dashboard
- HTTP status: 200
- Authorization header existed: yes
- Recommendation: GO for QRVerified frontend deployment

## Local Smoke Method

- OWNER logged in with real Firebase browser login.
- The browser obtained the Firebase ID token in memory via `currentUser.getIdToken()`.
- Direct browser call from localhost was blocked by production CORS, so a temporary local-only smoke bridge was used.
- Smoke bridge used: YES, bound to `127.0.0.1:3765`.
- The bridge called the production endpoint with Firebase Bearer auth and returned only sanitized status, response summary, and whether Authorization existed.
- The temporary DEV OWNER smoke panel and localhost bridge URL were removed from frontend source before production build.

## CORS Finding From Localhost

Direct browser requests from `http://localhost:3000` to `https://api.acfmart.vn/v1/admin/qr/dashboard` were blocked by production CORS:

- Browser finding: no `Access-Control-Allow-Origin` header for localhost.
- Interpretation: local browser CORS block only; not evidence of OWNER/RBAC failure.
- Production backend CORS was not changed.
- Cloud Run environment was not changed.
- localhost was not added to production `FRONTEND_ORIGINS`.

## Result

- Endpoint tested: GET https://api.acfmart.vn/v1/admin/qr/dashboard
- HTTP status: 200
- Response body summary: JSON object returned with dashboard fields `totalEnterprises`, `totalQrCodesIssued`, `totalVerifications`, `suspiciousAlerts`, `alertDeltaPercent`, `enterpriseStatus`. Values shown: `totalEnterprises` 0, `totalQrCodesIssued` 0, `totalVerifications` 11, `suspiciousAlerts` 0, `alertDeltaPercent` 0, `enterpriseStatus` array(2).
- Authorization header existed: yes

## Safety Checks

- Token printed: NO
- Token written to disk: NO
- Production backend changed: NO
- Cloud Run changed: NO
- Backend migration run: NO
- Insecure auth headers used: NO
- Frontend production bundle contains localhost bridge endpoint: NO

## Decision

OWNER smoke PASS. The production API accepts the real OWNER Firebase ID token for `GET /v1/admin/qr/dashboard` and returns 200.

Recommendation: GO for QRVerified frontend deployment.

Remaining pending item: SELLER token smoke not run because no production seller identity is available.
