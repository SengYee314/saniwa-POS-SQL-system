import assert from "node:assert/strict";
import test from "node:test";
import { calculateQuote } from "../lib/cartCalculator.js";

const catalogItems = [
  { itemCode: "TAP-88", description: "Matte Black Basin Mixer Tap", price: 318 },
  { itemCode: "WC-203", description: "Rimless Close Coupled WC Suite", price: 688 }
];

test("calculates a non-member quote without discount", () => {
  const quote = calculateQuote({
    cartItems: [{ itemCode: "TAP-88", quantity: 2 }],
    catalogItems,
    customer: { code: "CASH", name: "Walk-in Customer" },
    members: []
  });

  assert.equal(quote.subtotal, 636);
  assert.equal(quote.discountAmount, 0);
  assert.equal(quote.total, 636);
  assert.equal(quote.membership.isMember, false);
});

test("applies flat 30 percent discount for local phone members", () => {
  const quote = calculateQuote({
    cartItems: [
      { itemCode: "tap-88", quantity: 1 },
      { itemCode: "WC-203", quantity: 1 }
    ],
    catalogItems,
    customer: { code: "C-1001", phone: "+60123456789" },
    members: [{ phone: "+60123456789" }]
  });

  assert.equal(quote.subtotal, 1006);
  assert.equal(quote.discountRate, 0.3);
  assert.equal(quote.discountAmount, 301.8);
  assert.equal(quote.total, 704.2);
  assert.equal(quote.membership.source, "local-phone");
});

test("applies member discount for SQL Account profile group", () => {
  const quote = calculateQuote({
    cartItems: [{ itemCode: "WC-203", quantity: 1 }],
    catalogItems,
    customer: { code: "C-1002", group: "Member" },
    members: []
  });

  assert.equal(quote.discountAmount, 206.4);
  assert.equal(quote.total, 481.6);
  assert.equal(quote.membership.source, "sql-account-profile");
});
