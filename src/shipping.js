// Shipping cost in cents for an order.
const RATES = { DE: 490, AT: 690, CH: 1290, NL: 590, BE: 590, FR: 690, IT: 790 };
const FREE_SHIPPING_FROM = 5000;
// Parcels heavier than HEAVY_FROM_KG pay a flat HEAVY_SURCHARGE (cents) on top of the base rate.
const HEAVY_FROM_KG = 10;
const HEAVY_SURCHARGE = 400;
// Express delivery adds a flat EXPRESS_SURCHARGE (cents) and is never free, even above FREE_SHIPPING_FROM.
const EXPRESS_SURCHARGE = 650;
// Bulky parcels (longer than 120 cm) add a flat BULKY_SURCHARGE (cents) that always applies, even above FREE_SHIPPING_FROM.
const BULKY_SURCHARGE = 900;

// Readable form of a bad value for error messages; never throws.
function describe(value) {
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return `${JSON.stringify(value)} (string)`;
  if (value === null || value === undefined) return String(value);
  return `(${typeof value})`;
}

export function shippingCost({ country, subtotal, weightKg = 0, express = false, bulky = false }) {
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
  if (typeof express !== "boolean") {
    throw new Error(`Invalid express: ${describe(express)} (must be true or false)`);
  }
  if (typeof bulky !== "boolean") {
    throw new Error(`Invalid bulky: ${describe(bulky)} (must be true or false)`);
  }
  const extra = (express ? EXPRESS_SURCHARGE : 0) + (bulky ? BULKY_SURCHARGE : 0);
  if (subtotal >= FREE_SHIPPING_FROM) return extra;
  const heavy = weightKg > HEAVY_FROM_KG ? HEAVY_SURCHARGE : 0;
  return base + heavy + extra;
}
