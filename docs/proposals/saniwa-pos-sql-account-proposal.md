# Saniwa Sanitaryware POS Proposal

## Purpose

Build a custom web-based POS system for a sanitaryware showroom that connects to the official SQL Account Malaysia REST API through a secure Node.js backend.

The first version focuses on two workflows:

1. Scan a barcode or QR code from a phone or tablet camera, then fetch live item details from SQL Account.
2. Create a checkout flow that applies automated membership discounts before posting a completed sales invoice to SQL Account.

No coding should begin until this proposal is reviewed and approved.

## Target Architecture

```text
+-----------------------------------+
|       Frontend (React/Vite)       |
|  - Mobile/iPad showroom POS UI    |
|  - Camera barcode/QR scanning     |
|  - Cart and checkout screens      |
+-----------------------------------+
                 |
                 v
+-----------------------------------+
|      Backend (Node.js/Express)    |
|  - Session validation             |
|  - SQL Account API proxy          |
|  - AWS SigV4 signing              |
|  - Member discount calculation    |
|  - Invoice payload formatting     |
+-----------------------------------+
                 |
                 v
+-----------------------------------+
|     SQL Account REST Web API      |
|  - /api/StockItem                 |
|  - /api/SalesInvoice              |
|  - Updates stock and ledger data  |
+-----------------------------------+
```

## Frontend Scope

The frontend will be built with React and Vite.

### Main Screens

1. **Login Screen**
   - Staff login.
   - Session stored through secure backend cookie.
   - Prevents direct POS use without authentication.

2. **Scan and Fetch Screen**
   - Uses smartphone or tablet camera.
   - Scans barcode or QR code containing an Item Code.
   - Sends the scanned Item Code to the backend.
   - Displays live item information from SQL Account, including:
     - Item Code
     - Description
     - Price
     - Stock or availability fields, if returned by the API
   - Allows adding the item to cart.

3. **Cart Screen**
   - Shows scanned items.
   - Supports quantity changes.
   - Supports item removal.
   - Shows subtotal before discount.

4. **Customer and Checkout Screen**
   - Search or select customer profile.
   - Shows whether customer qualifies as a member.
   - Applies flat 30% member discount when eligible.
   - Shows:
     - Subtotal
     - Member discount
     - Final total
   - Submits completed transaction through backend.

### Frontend Design Direction

The UI should be mobile-first and showroom-friendly:

- Optimized for iPad and phone use.
- Large touch targets.
- Fast scanning workflow.
- Clear price and discount display.
- Quiet, professional visual style suitable for retail operations.
- Avoid marketing-page layout; the first screen should be the actual POS experience.

## Backend Scope

The backend will be built with Node.js and Express.

### Main Responsibilities

1. Validate staff sessions.
2. Store SQL Account API credentials securely in environment variables.
3. Sign outgoing SQL Account API requests using AWS Signature Version 4.
4. Fetch live item data from `/api/StockItem`.
5. Evaluate membership eligibility.
6. Recalculate cart totals server-side.
7. Apply 30% discount for qualifying members.
8. Format and POST completed invoice payloads to `/api/SalesInvoice`.
9. Log invoice attempts and API responses for troubleshooting.

### Proposed Backend Routes

```text
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me

GET  /api/items/:itemCode
GET  /api/customers/search?q=

POST /api/cart/quote
POST /api/sales-invoices
```

### Route Details

#### `GET /api/items/:itemCode`

Looks up an item from SQL Account.

Backend behavior:

- Validate session.
- Sanitize Item Code.
- Send signed request to SQL Account `/api/StockItem`.
- Return normalized item data to frontend.

#### `GET /api/customers/search?q=`

Searches customer records.

Backend behavior:

- Validate session.
- Search SQL Account customer data if API support is available.
- Optionally cross-check local member database by phone number.
- Return customer profile and membership status.

#### `POST /api/cart/quote`

Calculates cart totals before invoice creation.

Backend behavior:

- Validate session.
- Re-fetch or verify item prices server-side.
- Check selected customer membership.
- Apply 30% discount if eligible.
- Return trusted totals to frontend.

#### `POST /api/sales-invoices`

Creates the completed sales invoice in SQL Account.

Backend behavior:

- Validate session.
- Recalculate cart totals server-side.
- Apply membership discount if eligible.
- Format SQL Account `/api/SalesInvoice` payload.
- Send signed POST request to SQL Account.
- Store audit log.
- Return success or failure response to frontend.

## Membership Logic

A customer qualifies as a member if either condition is true:

1. Their SQL Account customer profile contains a custom field or group matching `Member`.
2. Their phone number exists in the local member database.

When qualified:

- Apply a flat 30% discount to the cart total.
- The backend performs the discount calculation.
- The frontend only displays the backend-calculated totals.
- The final invoice payload should include the correct discounted amount according to SQL Account API requirements.

## Local Database Proposal

The local database stores app-specific data that should not live only in the browser.

Recommended MVP option: SQLite.

SQLite is suitable if the first deployment is a single showroom or a small number of local POS devices.

Possible tables:

```text
users
sessions
members
invoice_audit_logs
```

### `members`

Stores member phone numbers.

Example fields:

```text
id
phone
name
created_at
updated_at
```

### `invoice_audit_logs`

Stores invoice submission attempts.

Example fields:

```text
id
staff_user_id
customer_code
customer_phone
subtotal
discount_amount
final_total
sql_account_invoice_id
status
error_message
created_at
```

If the showroom needs multiple counters, remote access, or stronger reporting later, PostgreSQL can replace SQLite.

## SQL Account Integration

The backend will act as the only system that communicates directly with SQL Account.

Planned SQL Account endpoints:

```text
GET  /api/StockItem
POST /api/SalesInvoice
```

The exact request parameters and payload shape must follow the official SQL Account REST API documentation from E Stream Software.

## AWS SigV4 Signing

The backend will implement AWS Signature Version 4 signing for SQL Account requests as required by E Stream Software.

Planned environment variables:

```text
SQL_ACCOUNT_BASE_URL=
SQL_ACCOUNT_ACCESS_KEY=
SQL_ACCOUNT_SECRET_KEY=
SQL_ACCOUNT_REGION=
SQL_ACCOUNT_SERVICE=
SQL_ACCOUNT_COMPANY_CODE=
```

The implementation will:

- Build canonical requests.
- Hash payloads.
- Create signed headers.
- Attach authorization headers.
- Keep secret keys out of frontend code.

If SQL Account provides a specific region, service name, header requirement, or sample signing code, those details should override generic AWS SigV4 defaults.

## Security Plan

The MVP backend should include:

- Environment-based secret management.
- HTTP-only session cookies.
- Password hashing for staff login.
- Request body validation.
- Server-side price verification.
- Server-side discount calculation.
- Audit logging for invoice submission.
- Basic rate limiting on login and invoice endpoints.

## Proposed Tech Stack

### Frontend

```text
React
Vite
TypeScript
Tailwind CSS
html5-qrcode or ZXing barcode scanner library
```

### Backend

```text
Node.js
Express
TypeScript
Zod
SQLite
bcrypt
cookie-session or express-session
AWS SigV4 signing helper
```

## Implementation Phases

### Phase 1: Project Scaffold

- Create frontend and backend folders.
- Configure TypeScript.
- Configure environment files.
- Add shared development scripts.

### Phase 2: Backend Foundation

- Express server.
- Auth/session middleware.
- SQLite schema.
- SQL Account API client.
- AWS SigV4 signing module.

### Phase 3: Scan and Fetch

- Camera scanner UI.
- Item lookup backend route.
- SQL Account `/api/StockItem` integration.
- Add-to-cart flow.

### Phase 4: Checkout and Membership Logic

- Customer search/select UI.
- Local member phone lookup.
- SQL Account custom field/group member detection.
- Server-side quote calculation.
- 30% discount logic.

### Phase 5: Sales Invoice Posting

- Build `/api/SalesInvoice` payload.
- Submit signed invoice request.
- Store audit log.
- Show success/failure receipt screen.

### Phase 6: Polish and Testing

- Mobile and iPad UI polish.
- Input validation tests.
- Discount calculation tests.
- Mock SQL Account API tests.
- Error handling for offline/API failure cases.

## Open Questions Before Coding

1. Should the local member database use SQLite for MVP, or PostgreSQL from the start?
2. Should the 30% discount be applied before tax, after tax, or according to a specific SQL Account invoice discount field?
3. Can you provide the official SQL Account REST API documentation or sample requests for `/api/StockItem` and `/api/SalesInvoice`?
4. Does the barcode contain only the Item Code, or can it contain extra text that needs parsing?
5. Should staff users be managed locally in this POS app, or should they map to SQL Account users?

## Approval Needed

Please approve this proposal before implementation starts.

After approval, the first coding step will be Phase 1: project scaffold for the React frontend and Express backend.
