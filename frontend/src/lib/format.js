export const money = (value) =>
  new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR"
  }).format(Number(value || 0));

export const extractItemCode = (rawValue) => {
  const value = String(rawValue || "").trim();
  if (!value) return "";

  try {
    const url = new URL(value);
    return (
      url.searchParams.get("ItemCode") ||
      url.searchParams.get("itemCode") ||
      url.searchParams.get("code") ||
      url.pathname.split("/").filter(Boolean).at(-1) ||
      value
    ).trim();
  } catch {
    return value;
  }
};
