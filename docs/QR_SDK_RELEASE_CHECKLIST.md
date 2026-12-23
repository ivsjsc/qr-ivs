# QR Verification SDK — Release Checklist

This checklist governs progression from the review preview to a supported public SDK.

## Ownership and licensing

- [ ] Confirm IVS owns or has redistribution rights for every file included in the SDK.
- [ ] Review third-party code, generated assets, trademarks, and dependencies.
- [ ] Select and approve a license; do not assume MIT or Apache-2.0.
- [ ] Add license and copyright notices only after approval.
- [ ] Confirm the npm package name and publishing organization.

## API contract

- [ ] API owner confirms `GET /v1/verify/{token}` is a supported public endpoint.
- [ ] Confirm response schema and whether `{ data: ... }` envelope is guaranteed.
- [ ] Confirm error response shape and status-code semantics.
- [ ] Confirm CORS, rate limits, abuse controls, availability, and API versioning.
- [ ] Confirm public fields are safe to disclose to any unauthenticated caller.

## Security

- [ ] Verify no credentials, signing secrets, private keys, service-account files, or customer data are included.
- [ ] Confirm SDK sends no Authorization header and does not store tokens.
- [ ] Confirm generation, signing, revocation, and administrative operations remain server-side.
- [ ] Resolve the legacy frontend `VITE_QR_HMAC_SECRET` finding separately.
- [ ] Review dependency and supply-chain risks.

## Engineering quality

- [ ] Unit tests pass on supported Node.js versions.
- [ ] Type declarations match runtime behavior.
- [ ] Test success, invalid token, revoked/expired/suspicious results, HTTP errors, malformed JSON, and network failures.
- [ ] Add CI for tests and package checks.
- [ ] Add changelog, semantic versioning, and support policy.
- [ ] Verify examples against a non-production test endpoint.

## Publication approval

- [ ] Owner reviews the pull request.
- [ ] API owner signs off on the public contract.
- [ ] Security reviewer signs off on the SDK boundary.
- [ ] License is approved and merged.
- [ ] Separate explicit approval is given for the first package publication.

Until all required checks are complete, keep the package marked as a preview and do not publish it to a registry.
