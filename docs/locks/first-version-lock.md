# First Version Lock

Locked at: 2026-06-29 10:14:25 +08

## Scope Locked

This first version is locked as a working mock-mode POS implementation.

Included:

- React/Vite mobile POS frontend.
- Node.js/Express backend.
- Session-based staff login.
- Mock SQL Account `/api/StockItem` lookup.
- Mock SQL Account customer search.
- Local phone-based member database.
- SQL Account profile/group member detection.
- Server-side 30% member discount calculation.
- Mock `/api/SalesInvoice` posting.
- AWS SigV4 request signer for live SQL Account mode.
- Audit log entry creation for invoice posting attempts.

## Verification Passed

Backend tests:

```text
npm test
11 tests passed
0 tests failed
```

Frontend production build:

```text
npm run build
Vite build completed successfully
```

Backend HTTP smoke test in mock mode:

```text
GET  /health
POST /api/auth/login
GET  /api/items/TAP-88
GET  /api/customers/search?q=Tan
POST /api/cart/quote
POST /api/sales-invoices
```

Smoke test result:

```text
Item lookup returned TAP-88 at RM318.
Customer Tan Mei Ling was detected as member by local phone.
Quote subtotal: RM1006.00
Member discount: RM301.80
Final total: RM704.20
Mock invoice posted: MOCK-SI-1782699255952
```

## Known Notes

- SQL Account live API payloads still need confirmation against E Stream Software's official `/api/StockItem` and `/api/SalesInvoice` documentation.
- Mock mode is enabled by default through `SQL_ACCOUNT_MOCK=true`.
- Vite reported a non-blocking bundle size warning because the scanner dependency increases the main JS bundle.

## Lock Decision

This version is locked because the implemented mock-mode app passed automated tests, production build, and protected HTTP smoke testing.
