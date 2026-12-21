# shipping-calc

Shipping cost calculator for a small web shop.

    npm test

## Shipping zones

| Country | Base price |
| ------- | ---------- |
| DE      | 4.90 EUR   |
| AT      | 6.90 EUR   |
| CH      | 12.90 EUR  |
| NL      | 5.90 EUR   |
| BE      | 5.90 EUR   |
| FR      | 6.90 EUR   |
| IT      | 7.90 EUR   |

Orders to any other country are rejected.

## Bulky parcels

Parcels longer than 120 cm are bulky: pass `bulky: true`. They pay 9.00 EUR on top.
The bulky surcharge always applies, also on orders that qualify for free shipping.
