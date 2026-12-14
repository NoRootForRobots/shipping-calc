import { test } from "node:test";
import assert from "node:assert/strict";
import { shippingCost } from "../src/shipping.js";

test("standard parcel inside Germany", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 2000 }), 490);
});

test("free shipping starts at exactly 50 euros", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 5000 }), 0);
});

test("heavy parcels cost one euro per extra kilogram", () => {
  assert.equal(shippingCost({ country: "AT", subtotal: 1000, weightKg: 12.5 }), 990);
});

test("unknown countries are rejected", () => {
  assert.throws(() => shippingCost({ country: "US", subtotal: 1000 }), /No shipping/);
});

test("unknown country error names the country", () => {
  assert.throws(
    () => shippingCost({ country: "US", subtotal: 1000 }),
    { name: "Error", message: "No shipping to US" }
  );
});

test("negative subtotal is rejected", () => {
  assert.throws(
    () => shippingCost({ country: "DE", subtotal: -100 }),
    (err) => err instanceof Error && /subtotal/i.test(err.message) && err.message.includes("-100")
  );
});

test("non-finite subtotal is rejected", () => {
  for (const subtotal of [NaN, Infinity, -Infinity]) {
    assert.throws(
      () => shippingCost({ country: "DE", subtotal }),
      (err) => err instanceof Error && /subtotal/i.test(err.message) && err.message.includes(String(subtotal)),
      `expected subtotal ${subtotal} to throw`
    );
  }
});

test("unknown country is reported before an invalid subtotal", () => {
  assert.throws(() => shippingCost({ country: "US", subtotal: -1 }), /No shipping to US/);
});

test("zero and just-below-threshold subtotals still pay the normal rate", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 0 }), 490);
  assert.equal(shippingCost({ country: "DE", subtotal: 4999 }), 490);
});

test("inherited object keys are not shipping countries", () => {
  for (const country of ["constructor", "toString", "__proto__", "valueOf", "hasOwnProperty"]) {
    assert.throws(
      () => shippingCost({ country, subtotal: 6000 }),
      { name: "Error", message: `No shipping to ${country}` }
    );
  }
});

test("non-number subtotals are rejected with a clear error", () => {
  assert.throws(
    () => shippingCost({ country: "DE", subtotal: "1000" }),
    { name: "Error", message: /Invalid subtotal: "1000" \(string\)/ }
  );
  for (const subtotal of [undefined, null, Object.create(null), {}, [], 10n]) {
    assert.throws(
      () => shippingCost({ country: "DE", subtotal }),
      (err) => err instanceof Error && !(err instanceof TypeError) && /Invalid subtotal/.test(err.message)
    );
  }
});

test("non-string countries get the clear unknown-country error", () => {
  for (const country of [undefined, Symbol("DE"), Object.create(null)]) {
    assert.throws(
      () => shippingCost({ country, subtotal: 1000 }),
      (err) => err instanceof Error && !(err instanceof TypeError) && /^No shipping to /.test(err.message)
    );
  }
});
