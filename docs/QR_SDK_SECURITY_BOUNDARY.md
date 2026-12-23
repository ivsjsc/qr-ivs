# QR SDK Pilot — Security Boundary

**Status:** Review draft  
**Scope:** Public, read-only QR verification client  
**Repository:** `ivsjsc/qr-ivs`

## Verified in the current frontend

The current frontend adapter in `src/lib/acfmartApi.ts`:

- Calls `GET /verify/{token}` through its public-fetch path without Firebase authorization headers.
- Expects a result value of `GENUINE`, `SUSPECT`, `INVALID`, `VOIDED`, or `EXPIRED`.
- Reads optional product and seller summaries, warning text, and support action.
- Maps the backend response into a UI-specific result model.

The SDK preview uses only this public read path. It does not reuse the seller/admin API client.

## Explicitly excluded

The pilot must not expose or implement:

- QR issuance, batch creation, activation, revocation, or printing.
- HMAC signing, token generation, or secret management.
- Direct Firestore reads or writes.
- Firebase Admin SDK or service-account credentials.
- Seller, enterprise, or administrator endpoints.
- Scan-history, location, IP-address, or customer-data exports.

## Security finding requiring backend-owner review

The existing legacy module `src/utils/qrGenerator.js` reads `VITE_QR_HMAC_SECRET` from frontend build-time configuration and computes a SHA-256 digest using the value. Any secret injected into a browser bundle must be treated as public. This module must not be copied into an SDK or used as a security boundary.

Before any generation/signing SDK is considered, IVS must:

1. Confirm whether this legacy module is still reachable or used.
2. Move signing to a trusted server-side component if the flow remains required.
3. Define canonical payload serialization and a standard MAC/signature scheme.
4. Add server-side verification, key rotation, replay controls, and negative tests.
5. Confirm Firestore write authorization and issuance ownership rules.

This pilot does not change or deploy the legacy module.

## Configuration finding

The current `.env.production` contains the public API base URL `https://api.acfmart.vn/v1`. It is an endpoint, not a credential.

The existing `.env.example` includes a placeholder named `VITE_ACFMART_API_KEY`. Because Vite exposes `VITE_*` values to browser code, that variable must never contain a real secret. The pilot SDK does not use it.

## Release blockers

- IVS approval of code ownership and third-party provenance.
- An approved repository/package license.
- API-owner confirmation of endpoint stability, response schema, rate limits, CORS, and error behavior.
- Automated tests and review of the SDK package.
- A decision on package registry and namespace.
