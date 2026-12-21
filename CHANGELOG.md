# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Shipping to the Netherlands (NL) and Belgium (BE).
- Shipping to France (FR) and Italy (IT).
- Optional `bulky` flag: flat 9.00 EUR surcharge that always applies, also on
  orders with free shipping.
- Shipping cost calculator `shippingCost({ country, subtotal, weightKg })` in
  `src/shipping.js`, returning the shipping cost in cents for orders to
  Germany (DE), Austria (AT) and Switzerland (CH), with free shipping above a
  50 € subtotal and a surcharge per started kilogram over 10 kg.
- `Invalid subtotal: … (must be a non-negative finite number of cents)` error
  for subtotals that are not a non-negative finite number (#2).

### Fixed

- Free shipping now also applies to a subtotal of exactly 50 € (#1).
- Negative, non-finite (`NaN`, `Infinity`), missing or non-number subtotals
  are rejected with a clear error instead of producing a wrong price or free
  shipping (#2).
- Inherited object keys (such as `toString`, `constructor` or `__proto__`) and
  non-string values are no longer accepted as countries; they are rejected
  with a `No shipping to …` error (#2).
- Error messages describe bad values safely (e.g. `"1000" (string)`), so
  values such as Symbols give the clear error instead of a `TypeError` (#2).
