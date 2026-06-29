# Live SQL Account Connection Notes

The current app runs in mock mode by default. Mock mode proves the POS flow without writing to the real SQL Account database.

To connect the actual SQL Account REST API later, update `backend/.env`:

```env
SQL_ACCOUNT_MOCK=false
SQL_ACCOUNT_BASE_URL=
SQL_ACCOUNT_ACCESS_KEY=
SQL_ACCOUNT_SECRET_KEY=
SQL_ACCOUNT_REGION=ap-southeast-1
SQL_ACCOUNT_SERVICE=execute-api
SQL_ACCOUNT_COMPANY_CODE=
SQL_ACCOUNT_STOCKITEM_ENDPOINT=/api/StockItem
SQL_ACCOUNT_CUSTOMER_ENDPOINT=/api/Customer
SQL_ACCOUNT_SALESINVOICE_ENDPOINT=/api/SalesInvoice
SQL_ACCOUNT_STOCKITEM_QUERY_PARAM=ItemCode
SQL_ACCOUNT_CUSTOMER_QUERY_PARAM=q
SQL_ACCOUNT_INVOICE_URL_TEMPLATE=
```

## What Happens In Live Mode

When `SQL_ACCOUNT_MOCK=false`, the backend will:

1. Receive requests from the React POS.
2. Validate the staff session.
3. Re-fetch item prices from SQL Account.
4. Recalculate the member discount on the backend.
5. Format the `/api/SalesInvoice` payload.
6. Sign the request using AWS SigV4.
7. POST the invoice to SQL Account.

If the SQL Account REST API accepts the invoice, SQL Account is the system that updates the stock, ledger, and Firebird database. The POS app should not write directly to Firebird.

## Details To Confirm Before Live Posting

Confirm these from the official E Stream Software SQL Account REST API documentation or sample requests:

- Exact `/api/StockItem` query parameter names.
- Exact `/api/SalesInvoice` payload field names.
- Whether discounts should be line-level, document-level, or both.
- Whether tax fields are required.
- Whether company code is sent as a header, query parameter, or body field.
- The exact AWS SigV4 `region`, `service`, and required headers.
- Whether the API returns `DocNo`, `DocKey`, or another invoice identifier.
- Whether there is a browser URL pattern for opening an invoice in SQL Account.

## Invoice URL Template

If SQL Account has a browser invoice URL, set:

```env
SQL_ACCOUNT_INVOICE_URL_TEMPLATE=https://example.com/invoices/{invoiceId}
```

The backend will replace `{invoiceId}` or `{docNo}` with the returned invoice number.

If SQL Account does not expose a browser invoice URL, the POS can still show the posted invoice receipt and payload locally.

## Safe Live-Test Plan

Before using the live showroom company file:

1. Use a test company/database if SQL Account provides one.
2. Test one low-risk stock item.
3. Confirm item price fetch matches SQL Account.
4. Post one test invoice.
5. Confirm SQL Account created the invoice.
6. Confirm stock quantity changed correctly.
7. Confirm the 30% discount is represented exactly how accounting expects.
8. Only then point the POS at the real showroom company.
