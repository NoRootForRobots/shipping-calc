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
