import { fromCents, toCents } from "./money.js";
import { getMembershipStatus } from "./memberService.js";

export const MEMBER_DISCOUNT_RATE = 0.3;

const normalizeQuantity = (quantity) => {
  const parsed = Number(quantity);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error("Cart item quantity must be greater than zero.");
  }
  return parsed;
};

export const calculateQuote = ({ cartItems, catalogItems, customer, members }) => {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new Error("Cart is empty.");
  }

  const catalog = new Map(
    catalogItems.map((item) => [String(item.itemCode).trim().toUpperCase(), item])
  );

  const lines = cartItems.map((cartItem) => {
    const itemCode = String(cartItem.itemCode || "").trim().toUpperCase();
    const catalogItem = catalog.get(itemCode);

    if (!itemCode || !catalogItem) {
      throw new Error(`Item not found for quote: ${itemCode || "unknown"}`);
    }

    const quantity = normalizeQuantity(cartItem.quantity);
    const unitPriceCents = toCents(catalogItem.price);
    const lineSubtotalCents = Math.round(unitPriceCents * quantity);

    return {
      itemCode,
      description: catalogItem.description,
      quantity,
      unitPrice: fromCents(unitPriceCents),
      lineSubtotal: fromCents(lineSubtotalCents)
    };
  });

  const subtotalCents = lines.reduce((sum, line) => sum + toCents(line.lineSubtotal), 0);
  const membership = getMembershipStatus({ customer, members });
  const discountRate = membership.isMember ? MEMBER_DISCOUNT_RATE : 0;
  const discountCents = Math.round(subtotalCents * discountRate);
  const totalCents = subtotalCents - discountCents;

  return {
    currency: "MYR",
    membership,
    discountRate,
    lines,
    subtotal: fromCents(subtotalCents),
    discountAmount: fromCents(discountCents),
    total: fromCents(totalCents)
  };
};
