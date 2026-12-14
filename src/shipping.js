// Shipping cost in cents for an order.
const RATES = { DE: 490, AT: 690, CH: 1290 };
const FREE_SHIPPING_FROM = 5000;

export function shippingCost({ country, subtotal, weightKg = 0 }) {
  const base = RATES[country];
  if (base === undefined) throw new Error(`No shipping to ${country}`);
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    throw new Error(
      `Invalid subtotal: ${String(subtotal)} (must be a non-negative finite number of cents)`
    );
  }
  if (subtotal >= FREE_SHIPPING_FROM) return 0;
  const heavy = weightKg > 10 ? Math.ceil(weightKg - 10) * 100 : 0;
  return base + heavy;
}
