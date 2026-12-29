# QRVerified by IVS — QR Verification Platform

[Explore IVS projects](PORTFOLIO.md) · [Verification client tests](packages/qr-verification-client/test/verify.test.js)

A scan starts with a customer asking whether a label can be trusted. Review the client tests to see how verification responses are handled. A readable code alone does not establish product authenticity.

**QRVerified by IVS** is a QR verification and product trust platform developed by **IVS JSC — Integrate Vision Synergy**.

The application supports public product verification, QR scan workflows, admin console access, dashboard metrics, and integration with the IVS Trust Platform API.

This repository is published as a public technical portfolio to demonstrate IVS JSC’s engineering direction for product verification, trusted commerce, and operational trust infrastructure.

---

## Product Positioning

QRVerified by IVS is designed as a verification layer for trusted commerce workflows.

The product direction focuses on:

- Public QR verification
- Product and seller trust display
- QR scan result handling
- Suspicious or invalid QR result display
- Admin dashboard for verification operations
- Integration with ACFMart.vn and IVS Trust Platform

---

## Public URLs

| Environment | URL |
|---|---|
| Primary domain | https://qr.acfmart.vn |
| Firebase hosting | https://qrverifiedbyivs.web.app |

---

## Core Features

### Public Verification

- Public landing page for QR verification
- Manual public code entry
- Camera-based QR scan flow
- `/verify/:token` verification route
- Product, seller, serial, scan-count and status display
- Safe handling for invalid, revoked, suspicious or unavailable QR records

### Admin Console

- `/console` protected admin area
- Firebase-authenticated access
- OWNER / ADMIN role gate
- Dashboard data loaded from IVS Trust Platform API
- Enterprise / seller listing
- Verification activity charts
- Suspicious alert summary
- JSON export workflow

### Trust Workflow

- Product verification result states
- Seller verification indicators
- Scan-count visibility
- Suspicious activity messaging
- ACFMart / IVS Trust Platform integration direction

---

## Main Routes

| Route | Purpose |
|---|---|
| `/` | Public verification landing page |
| `/scan` | Public landing page with camera scanner opened |
| `/verify/:token` | Public QR verification result page |
| `/console/*` | Protected QRVerified Console |
| `/login` | Console login flow |

---

## Architecture

| Layer | Implementation / Direction |
|---|---|
| Frontend | Vite, React, TypeScript |
| Routing | React Router |
| UI | Tailwind CSS, Lucide React, motion-ready UI |
| QR | `qrcode.react`, `html5-qrcode` |
| Data | Firebase SDK, IVS Trust Platform API client |
| Charts | Recharts |
| Auth | Firebase Authentication + role-based console gate |
| Deployment | Firebase Hosting |

---

## Technology Stack

- React
- TypeScript
- Vite
- Firebase SDK
- React Router
- Tailwind CSS
- Lucide React
- Recharts
- qrcode.react
- html5-qrcode
- Express-ready tooling

---

## Getting Started

### Prerequisites

- Node.js
- npm
- Firebase project/configuration for authenticated console workflows
- IVS Trust Platform API endpoint for production-like verification workflows

### 1. Clone the repository

```bash
git clone https://github.com/ivsjsc/qr-ivs.git
cd qr-ivs
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run development server

```bash
npm run dev
```

### 4. Build for production

```bash
npm run build
```

### 5. Preview production build

```bash
npm run preview
```

### 6. Type-check / lint

```bash
npm run lint
```

---

## Environment Configuration

Create local environment files as required by the application.

Common configuration areas:

- Public API base URL
- Firebase client configuration
- Optional AI or support-service configuration, where enabled

Do not commit production configuration, service credentials, private operational files, or customer data.

---

## Production Notes

The production deployment direction is Firebase Hosting with the public domain `qr.acfmart.vn` and API integration through the IVS Trust Platform API.

The public verification flow is designed to remain accessible without login, while the console is restricted to authenticated OWNER / ADMIN users.

---

## Repository Structure

```txt
qr-ivs/
├── src/
│   ├── components/       # Public landing, verification, console and UI components
│   ├── hooks/            # Auth/user data hooks
│   ├── lib/              # API and Firebase integration
│   ├── App.tsx           # Protected console app shell
│   └── main.tsx          # Public and console route registration
├── firebase.json         # Firebase Hosting configuration
├── package.json          # Scripts and dependencies
└── README.md
```

---

## Related Repository

- **ACFMart.vn:** https://github.com/ivsjsc/acfmart.vn

---

## Maintainer

**IVS JSC — Integrate Vision Synergy**  
Product and technical direction: **Nguyễn Minh Triết**

---

## Copyright

Copyright © IVS JSC. All rights reserved.

This repository is shared for portfolio, demonstration, and technical reference purposes only.
