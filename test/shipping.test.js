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

test("express below the threshold adds 6.50 euros to the base rate", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 1000, express: true }), 1140);
  assert.equal(shippingCost({ country: "AT", subtotal: 4999, express: true }), 1340);
  assert.equal(shippingCost({ country: "CH", subtotal: 0, express: true }), 1940);
});

test("express is never free: exactly 6.50 euros at and above the threshold", () => {
  for (const country of ["DE", "AT", "CH"]) {
    assert.equal(shippingCost({ country, subtotal: 5000, express: true }), 650);
    assert.equal(shippingCost({ country, subtotal: 9000, express: true }), 650);
  }
});

test("express and heavy surcharges add up below the threshold", () => {
  assert.equal(shippingCost({ country: "AT", subtotal: 1000, weightKg: 12.5, express: true }), 1740);
  assert.equal(shippingCost({ country: "DE", subtotal: 1000, weightKg: 10, express: true }), 1140);
});

test("express above the threshold waives the heavy surcharge", () => {
  for (const country of ["DE", "AT", "CH"]) {
    assert.equal(shippingCost({ country, subtotal: 5000, weightKg: 25, express: true }), 650);
    assert.equal(shippingCost({ country, subtotal: 9000, weightKg: 25, express: true }), 650);
  }
});

test("prices without express are unchanged", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 2000 }), 490);
  assert.equal(shippingCost({ country: "DE", subtotal: 5000 }), 0);
  assert.equal(shippingCost({ country: "AT", subtotal: 1000, weightKg: 12.5 }), 1090);
  assert.equal(shippingCost({ country: "DE", subtotal: 9000, weightKg: 25 }), 0);
  assert.equal(shippingCost({ country: "DE", subtotal: 2000, express: undefined }), 490);
});

test("express false gives the same prices as no express", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 2000, express: false }), 490);
  assert.equal(shippingCost({ country: "DE", subtotal: 5000, express: false }), 0);
  assert.equal(shippingCost({ country: "AT", subtotal: 1000, weightKg: 12.5, express: false }), 1090);
  assert.equal(shippingCost({ country: "CH", subtotal: 9000, weightKg: 25, express: false }), 0);
});

test("non-boolean express is rejected with a clear error", () => {
  assert.throws(
    () => shippingCost({ country: "DE", subtotal: 1000, express: "yes" }),
    { name: "Error", message: /Invalid express: "yes" \(string\)/ }
  );
  for (const subtotal of [1000, 6000]) {
    for (const [express, shown] of [[1, "1"], [0, "0"], [null, "null"], [{}, "(object)"], ["true", '"true" (string)']]) {
      assert.throws(
        () => shippingCost({ country: "DE", subtotal, express }),
        (err) => err instanceof Error && !(err instanceof TypeError) && /express/.test(err.message) && err.message.includes(shown),
        `expected express ${String(express)} to throw at subtotal ${subtotal}`
      );
    }
  }
});

test("express errors are reported after country, subtotal and weight errors", () => {
  assert.throws(() => shippingCost({ country: "US", subtotal: -1, weightKg: -1, express: "yes" }), /No shipping to US/);
  assert.throws(() => shippingCost({ country: "DE", subtotal: -1, weightKg: -1, express: "yes" }), /Invalid subtotal: -1/);
  assert.throws(() => shippingCost({ country: "DE", subtotal: 1000, weightKg: -1, express: "yes" }), /Invalid weightKg: -1/);
});

test("standard parcel to NL", () => {
  assert.equal(shippingCost({ country: "NL", subtotal: 2000 }), 590);
});
test("standard parcel to BE", () => {
  assert.equal(shippingCost({ country: "BE", subtotal: 2000 }), 590);
});

test("heavy parcels to NL and BE add the flat 4 euro surcharge", () => {
  assert.equal(shippingCost({ country: "NL", subtotal: 1000, weightKg: 12.5 }), 990);
  assert.equal(shippingCost({ country: "BE", subtotal: 1000, weightKg: 12.5 }), 990);
});

test("standard parcel to FR", () => {
  assert.equal(shippingCost({ country: "FR", subtotal: 2000 }), 690);
});
test("standard parcel to IT", () => {
  assert.equal(shippingCost({ country: "IT", subtotal: 2000 }), 790);
});

test("heavy parcels to FR and IT add the flat 4 euro surcharge", () => {
  assert.equal(shippingCost({ country: "FR", subtotal: 1000, weightKg: 12.5 }), 1090);
  assert.equal(shippingCost({ country: "IT", subtotal: 1000, weightKg: 12.5 }), 1190);
});

test("bulky parcels add a flat 9 euro surcharge", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 2000, bulky: true }), 1390);
});

test("the bulky surcharge applies in every country below the threshold", () => {
  assert.equal(shippingCost({ country: "AT", subtotal: 4999, bulky: true }), 1590);
  assert.equal(shippingCost({ country: "CH", subtotal: 0, bulky: true }), 2190);
});

test("bulky is never free: exactly 9 euros at and above the threshold", () => {
  for (const country of ["DE", "AT", "CH"]) {
    assert.equal(shippingCost({ country, subtotal: 5000, bulky: true }), 900);
    assert.equal(shippingCost({ country, subtotal: 9000, bulky: true }), 900);
    assert.equal(shippingCost({ country, subtotal: 9000, weightKg: 25, bulky: true }), 900);
  }
});

test("bulky, express and heavy surcharges add up", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 1000, weightKg: 12.5, bulky: true }), 1790);
  assert.equal(shippingCost({ country: "DE", subtotal: 1000, weightKg: 12.5, express: true, bulky: true }), 2440);
  assert.equal(shippingCost({ country: "CH", subtotal: 5000, express: true, bulky: true }), 1550);
  assert.equal(shippingCost({ country: "CH", subtotal: 9000, weightKg: 25, express: true, bulky: true }), 1550);
});

test("bulky false or missing gives the same prices as before", () => {
  assert.equal(shippingCost({ country: "DE", subtotal: 2000, bulky: false }), 490);
  assert.equal(shippingCost({ country: "DE", subtotal: 2000, bulky: undefined }), 490);
  assert.equal(shippingCost({ country: "DE", subtotal: 5000, bulky: false }), 0);
  assert.equal(shippingCost({ country: "AT", subtotal: 1000, weightKg: 12.5, express: true, bulky: false }), 1740);
});

test("non-boolean bulky is rejected with a clear error", () => {
  assert.throws(
    () => shippingCost({ country: "DE", subtotal: 1000, bulky: "false" }),
    { name: "Error", message: /Invalid bulky: "false" \(string\)/ }
  );
  for (const subtotal of [1000, 6000]) {
    for (const [bulky, shown] of [[1, "1"], [0, "0"], [null, "null"], [{}, "(object)"], ["yes", '"yes" (string)']]) {
      assert.throws(
        () => shippingCost({ country: "DE", subtotal, bulky }),
        (err) => err instanceof Error && !(err instanceof TypeError) && /bulky/.test(err.message) && err.message.includes(shown),
        `expected bulky ${String(bulky)} to throw at subtotal ${subtotal}`
      );
    }
  }
});

test("bulky errors are reported after the other input errors", () => {
  assert.throws(() => shippingCost({ country: "DE", subtotal: 1000, weightKg: -1, bulky: "yes" }), /Invalid weightKg: -1/);
  assert.throws(() => shippingCost({ country: "DE", subtotal: 1000, express: "yes", bulky: "yes" }), /Invalid express/);
});
