# IVS QR Verification Client

A small, read-only JavaScript client for the public QR verification endpoint used by QRVerified by IVS.

This package is intentionally limited to public verification. It does not issue QR codes, sign tokens, revoke codes, access seller/admin endpoints, connect to Firebase, or write to application data.

## Status

**Preview — not ready for public package publication.**

The package is introduced through a review-only pull request. The repository does not currently contain an approved open-source license. Do not publish, redistribute, or treat this preview as an open-source release until IVS confirms code ownership and adds an approved license.

## Requirements

- Node.js 18 or newer
- A reachable IVS-compatible public verification API

## Install for local evaluation

From the repository root:

```bash
npm --prefix packages/qr-verification-client test
```

Package publication and external installation are not enabled in this preview.

## Usage

```js
import { createQrVerificationClient } from './src/index.js';

const qr = createQrVerificationClient({
  baseUrl: 'https://api.example.com/v1',
});

const result = await qr.verify('PUBLIC_QR_TOKEN');

switch (result.result) {
  case 'GENUINE':
    console.log('The API reports a genuine product.');
    break;
  case 'SUSPECT':
  case 'INVALID':
  case 'VOIDED':
  case 'EXPIRED':
    console.log('The API did not confirm this code as genuine.');
    break;
}
```

Use the API base URL supplied by the IVS backend owner. The example host is illustrative.

## Public response contract

The current QRVerified web client calls:

`GET {API_BASE_URL}/verify/{token}`

The response is expected to contain:

- `result`: `GENUINE`, `SUSPECT`, `INVALID`, `VOIDED`, or `EXPIRED`
- optional `productSummary`: `name`, `brand`, `skuCode`, `batchCode`, `publicRef`
- optional `sellerSummary`: `displayName`, `verified`, `publicRef`
- optional `warningMessage` and `supportAction`

The client accepts either the response object directly or the same object wrapped in a `data` property. This contract is based on the existing QRVerified frontend adapter and must be confirmed with the API owner before a stable release.

## Security boundaries

- The client makes unauthenticated GET requests only.
- It does not accept API keys, Firebase credentials, signing secrets, or admin tokens.
- A successful API response is the backend's verification result; it is not a cryptographic proof that can be independently validated by this client.
- Never put HMAC keys, private keys, service-account credentials, or other secrets in browser-exposed `VITE_*` variables.
- QR generation and signing must remain server-side. This package deliberately does not implement them.

## Development

```bash
npm test
```

Tests use Node's built-in test runner and mocked fetch responses. They do not contact production services.

## Compatibility

The API contract, endpoint stability, rate limits, CORS policy, error format, and versioning policy still require confirmation from the IVS Trust Platform / ACFMart API owner.

## License

No open-source license has been granted yet. All rights remain with their respective owners. Do not redistribute this preview.
