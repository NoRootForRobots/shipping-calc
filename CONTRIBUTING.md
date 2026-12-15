# Contributing to shipping-calc

## Setup

You need Node.js (a current LTS release); the tests use Node's built-in
test runner (`node --test`), so nothing else is required.

Install dependencies:

    npm install

The project currently has no dependencies, so this step installs nothing,
but run it anyway in case dependencies are added later.

## Running the tests

    npm test

Run the tests before you open a pull request and make sure they pass.

## Submitting changes

- Every change goes through a pull request against `main`; do not push to
  `main` directly.
- A pull request is merged only when all of its checks are green (passing).
