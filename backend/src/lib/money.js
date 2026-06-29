export const toCents = (value) => {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) {
    throw new Error(`Invalid money value: ${value}`);
  }
  return Math.round(numeric * 100);
};

export const fromCents = (cents) => Number((cents / 100).toFixed(2));

export const formatMyr = (value) =>
  new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR"
  }).format(value);
