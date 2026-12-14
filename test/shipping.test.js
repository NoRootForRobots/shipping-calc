import { test } from "node:test";
import assert from "node:assert/strict";
import { shippingCost } from "../src/shipping.js";

test("standard parcel inside Germany", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 2000 }), 490);
});

test("free shipping starts at exactly 50 euros", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 5000 }), 0);
});

test("heavy parcels over 10 kg add a flat 4 euro surcharge", () => {
  assert.equal(shippingCost({ country: "AT", subtotal: 1000, weightKg: 12.5 }), 1090);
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

test("a parcel of exactly 10 kg pays no heavy surcharge", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 1000, weightKg: 10 }), 490);
  assert.equal(shippingCost({ country: "DE", subtotal: 1000, weightKg: 0 }), 490);
});

test("a parcel just over 10 kg pays the full 4 euro surcharge", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 1000, weightKg: 10.1 }), 890);
});

test("the heavy surcharge is flat and applies in every country", () => {
  const expected = { DE: 890, AT: 1090, CH: 1690 };
  for (const [country, price] of Object.entries(expected)) {
    for (const weightKg of [11, 12.5, 30]) {
      assert.equal(
        shippingCost({ country, subtotal: 1000, weightKg }),
        price,
        `${country} at ${weightKg} kg`
      );
    }
  }
});

test("free shipping waives the heavy surcharge", () => {
  for (const country of ["DE", "AT", "CH"]) {
    assert.equal(shippingCost({ country, subtotal: 5000, weightKg: 25 }), 0);
    assert.equal(shippingCost({ country, subtotal: 9000, weightKg: 25 }), 0);
  }
});

test("negative weight is rejected", () => {
  assert.throws(
    () => shippingCost({ country: "DE", subtotal: 1000, weightKg: -1 }),
    (err) => err instanceof Error && !(err instanceof TypeError) && /weight/i.test(err.message) && err.message.includes("-1")
  );
});

test("non-finite weight is rejected", () => {
  for (const weightKg of [NaN, Infinity, -Infinity]) {
    assert.throws(
      () => shippingCost({ country: "DE", subtotal: 1000, weightKg }),
      (err) => err instanceof Error && /weight/i.test(err.message) && err.message.includes(String(weightKg)),
      `expected weightKg ${weightKg} to throw`
    );
  }
});

test("non-number weights are rejected with a clear error", () => {
  assert.throws(
    () => shippingCost({ country: "DE", subtotal: 1000, weightKg: "12" }),
    { name: "Error", message: /Invalid weightKg: "12" \(string\)/ }
  );
  for (const weightKg of [null, {}, 10n]) {
    assert.throws(
      () => shippingCost({ country: "DE", subtotal: 1000, weightKg }),
      (err) => err instanceof Error && !(err instanceof TypeError) && /Invalid weightKg/.test(err.message)
    );
  }
});

test("invalid weight is reported even when shipping would be free", () => {
  assert.throws(() => shippingCost({ country: "DE", subtotal: 6000, weightKg: -1 }), /Invalid weightKg: -1/);
});

test("subtotal errors are reported before weight errors", () => {
  assert.throws(() => shippingCost({ country: "US", subtotal: -1, weightKg: -1 }), /No shipping to US/);
  assert.throws(() => shippingCost({ country: "DE", subtotal: -1, weightKg: -1 }), /Invalid subtotal: -1/);
});
