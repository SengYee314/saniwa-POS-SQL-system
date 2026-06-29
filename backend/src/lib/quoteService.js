import { calculateQuote } from "./cartCalculator.js";

export const buildQuote = async ({ cartItems, customer, store, sqlAccountClient }) => {
  const db = await store.read();
  const catalogItems = await Promise.all(
    cartItems.map((item) => sqlAccountClient.getStockItem(item.itemCode))
  );

  return calculateQuote({
    cartItems,
    catalogItems,
    customer,
    members: db.members
  });
};
