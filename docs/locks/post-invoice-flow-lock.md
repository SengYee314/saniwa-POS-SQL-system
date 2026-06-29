# Post-Invoice Flow Lock

Locked at: 2026-06-29 10:48:48 +08

## Scope Locked

This update completes the post-invoice flow after a successful SalesInvoice post.

Included:

- Invoice posted confirmation panel.
- Receipt summary with line items, subtotal, member discount, and final total.
- `Print receipt` action.
- `Start new sale` action.
- `View invoice payload` action.
- `Open SQL Account invoice` action.
- Mock-mode SQL Account invoice window fallback.
- Backend-normalized `invoiceId`, `invoiceUrl`, and `mode` response fields.
- Live SQL Account connection notes.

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
POST /api/auth/login
POST /api/sales-invoices
```

Smoke test result:

```text
Invoice ID: MOCK-SI-1782701319919
Mode: mock
Subtotal: RM1006.00
Member discount: RM301.80
Final total: RM704.20
Payload returned to frontend: yes
Invoice URL field returned to frontend: yes
```

## Known Notes

- In mock mode, `Open SQL Account invoice` opens a local mock invoice window.
- In live mode, `Open SQL Account invoice` will use `invoiceUrl` from SQL Account or `SQL_ACCOUNT_INVOICE_URL_TEMPLATE`.
- The exact live `/api/SalesInvoice` field mapping still needs official SQL Account API confirmation.

## Lock Decision

This update is locked because tests, production build, and the updated protected invoice HTTP flow passed.
