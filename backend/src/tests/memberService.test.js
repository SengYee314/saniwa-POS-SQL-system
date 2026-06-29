import assert from "node:assert/strict";
import test from "node:test";
import { customerHasMemberFlag, findMemberByPhone, getMembershipStatus, normalizePhone } from "../lib/memberService.js";

test("normalizes Malaysian phone numbers for member lookup", () => {
  assert.equal(normalizePhone("+60 12-345 6789"), "60123456789");
  assert.equal(normalizePhone("012 345 6789"), "0123456789");
});

test("matches members by saved phone number", () => {
  const member = findMemberByPhone([{ phone: "+60123456789", name: "Tan" }], "60 12 345 6789");
  assert.equal(member.name, "Tan");
});

test("detects SQL Account profile member fields", () => {
  assert.equal(customerHasMemberFlag({ group: "Member" }), true);
  assert.equal(customerHasMemberFlag({ customFields: { loyaltyTier: "Member" } }), true);
  assert.equal(customerHasMemberFlag({ active: true, group: "Retail" }), false);
});

test("returns membership source priority", () => {
  const status = getMembershipStatus({
    customer: { phone: "+60123456789", group: "Member" },
    members: [{ phone: "+60123456789" }]
  });

  assert.equal(status.isMember, true);
  assert.equal(status.source, "local-phone");
});
