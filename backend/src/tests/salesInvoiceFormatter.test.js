import assert from "node:assert/strict";
import test from "node:test";
import { formatSalesInvoicePayload } from "../lib/salesInvoiceFormatter.js";

test("formats SQL Account sales invoice payload with member discount fields", () => {
  const payload = formatSalesInvoicePayload({
    quote: {
      membership: { isMember: true, source: "local-phone" },
      lines: [
        {
          itemCode: "TAP-88",
          description: "Matte Black Basin Mixer Tap",
          quantity: 1,
          unitPrice: 318,
          lineSubtotal: 318
        }
      ],
      subtotal: 318,
      discountAmount: 95.4,
      total: 222.6
    },
    customer: { code: "C-1001", name: "Tan Mei Ling", phone: "+60123456789" },
    staffUser: { username: "admin" },
    companyCode: "SANIWA"
  });

  assert.equal(payload.CompanyCode, "SANIWA");
  assert.equal(payload.CustomerCode, "C-1001");
  assert.equal(payload.Details[0].Discount, "30%");
  assert.equal(payload.DiscountAmount, 95.4);
  assert.equal(payload.Total, 222.6);
  assert.equal(payload.UDF_POSMemberSource, "local-phone");
});
