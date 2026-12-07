import assert from 'node:assert/strict';
import test from 'node:test';
import { createTestCheckout, quote } from './simulator.mjs';

const sample = { order: 'test-1', buyer: 'buyer', seller: 'seller', gross: 10_000n, acceptedFee: 50n };
const start = () => createTestCheckout([['buyer', 20_000n], ['seller', 0n], ['treasury', 0n]], 'treasury', 50n);
const balances = (checkout) => ['buyer', 'seller', 'treasury'].map(checkout.balanceOf);

test('0.5% of the order is included in the buyer total and credited to the treasury', () => {
  const checkout = start();
  assert.deepEqual(checkout.quote(sample.gross), { gross: 10_000n, fee: 50n, sellerReceives: 9_950n, bps: 50n });
  checkout.settle(sample);
  assert.deepEqual(balances(checkout), [10_000n, 9_950n, 50n]);
  assert.equal(balances(checkout).reduce((a, b) => a + b), 20_000n);
});

test('retry returns the original receipt without charging again', () => {
  const checkout = start();
  const receipt = checkout.settle(sample);
  assert.equal(checkout.settle({ ...sample }), receipt);
  assert.deepEqual(balances(checkout), [10_000n, 9_950n, 50n]);
});

test('reusing an order ID with changed terms fails without changes', () => {
  const checkout = start();
  checkout.settle(sample);
  assert.throws(() => checkout.settle({ ...sample, gross: 12_000n, acceptedFee: 60n }), /conflict/);
  assert.deepEqual(balances(checkout), [10_000n, 9_950n, 50n]);
});

test('insufficient balance or fee mismatch never partially settles', () => {
  const checkout = start();
  assert.throws(() => checkout.settle({ ...sample, gross: 25_000n, acceptedFee: 125n }), /insufficient/);
  assert.throws(() => checkout.settle({ ...sample, acceptedFee: 49n }), /does not match/);
  assert.deepEqual(balances(checkout), [20_000n, 0n, 0n]);
  assert.doesNotThrow(() => checkout.settle(sample));
});

test('rounding is deterministic down to the smallest unit, with no hidden minimum', () => {
  assert.equal(quote(199n, 50n).fee, 0n);
  assert.equal(quote(200n, 50n).fee, 1n);
  assert.equal(quote(9_007_199_254_740_993n, 50n).fee, 45_035_996_273_704n);
});

test('rejects invalid amounts, rates, unknown accounts and overlapping roles', () => {
  const checkout = start();
  assert.throws(() => quote(10, 50n), /bigint/);
  assert.throws(() => quote(0n, 50n), /terms/);
  assert.throws(() => quote(100n, 10_000n), /terms/);
  for (const seller of ['buyer', 'treasury', 'unknown']) {
    assert.throws(() => checkout.settle({ ...sample, seller }), /accounts/);
  }
  assert.deepEqual(balances(checkout), [20_000n, 0n, 0n]);
});
