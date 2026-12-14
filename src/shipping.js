// Shipping cost in cents for an order.
const RATES = { DE: 490, AT: 690, CH: 1290 };
const FREE_SHIPPING_FROM = 5000;
// Parcels heavier than HEAVY_FROM_KG pay a flat HEAVY_SURCHARGE (cents) on top of the base rate.
const HEAVY_FROM_KG = 10;
const HEAVY_SURCHARGE = 400;

// Readable form of a bad value for error messages; never throws.
function describe(value) {
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return `${JSON.stringify(value)} (string)`;
  if (value === null || value === undefined) return String(value);
  return `(${typeof value})`;
}

export function shippingCost({ country, subtotal, weightKg = 0 }) {
  if (typeof country !== "string" || !Object.hasOwn(RATES, country)) {
    throw new Error(`No shipping to ${typeof country === "string" ? country : describe(country)}`);
  }
  const base = RATES[country];
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    throw new Error(
      `Invalid subtotal: ${describe(subtotal)} (must be a non-negative finite number of cents)`
    );
  }
  if (!Number.isFinite(weightKg) || weightKg < 0) {
    throw new Error(
      `Invalid weightKg: ${describe(weightKg)} (must be a non-negative finite number of kilograms)`
    );
  }
  if (subtotal >= FREE_SHIPPING_FROM) return 0;
  const heavy = weightKg > HEAVY_FROM_KG ? HEAVY_SURCHARGE : 0;
  return base + heavy;
}
