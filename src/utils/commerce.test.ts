import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_PRODUCTS } from '../shared/catalog';
import {
  addItemToCart,
  calculateCartTotals,
  computeSavingsPercent,
  filterAndSortProducts,
  formatGBP,
  updateCartQuantity,
} from './commerce';

test('catalog contains all 12 canonical formulations across 3 categories', () => {
  assert.equal(SEED_PRODUCTS.length, 12);
  assert.equal(SEED_PRODUCTS.filter((p) => p.category === 'hair-care').length, 5);
  assert.equal(SEED_PRODUCTS.filter((p) => p.category === 'face-care').length, 3);
  assert.equal(SEED_PRODUCTS.filter((p) => p.category === 'body-wellness').length, 4);
});

test('savings percentage matches authentic storefront discounts', () => {
  assert.equal(computeSavingsPercent(24, 28), 14);
  assert.equal(computeSavingsPercent(22, 26), 15);
  assert.equal(computeSavingsPercent(28, 34), 18);
  assert.equal(computeSavingsPercent(32, 38), 16);
  assert.equal(computeSavingsPercent(18, 22), 18);
  assert.equal(computeSavingsPercent(20, 24), 17);
  assert.equal(computeSavingsPercent(26, 30), 13);
});

test('cart totals unlock free UK shipping at £40 and calculate UK VAT accurately', () => {
  const shampoo = SEED_PRODUCTS[0]; // £24 (£28 orig)
  const salt = SEED_PRODUCTS.find((p) => p.slug === 'bathing-salt-240g')!; // £18 (£22 orig)

  const belowThreshold = addItemToCart([], shampoo, 1);
  const t1 = calculateCartTotals(belowThreshold);
  assert.equal(t1.subtotal, 24);
  assert.equal(t1.discountSavings, 4);
  assert.equal(t1.qualifiesForFreeShipping, false);
  assert.equal(t1.amountToFreeShipping, 16);
  assert.equal(t1.shippingCost, 4.5);
  assert.equal(t1.total, 28.5);
  assert.equal(t1.vatIncluded, 4.75);

  const aboveThreshold = addItemToCart(belowThreshold, salt, 1);
  const t2 = calculateCartTotals(aboveThreshold);
  assert.equal(t2.itemCount, 2);
  assert.equal(t2.subtotal, 42);
  assert.equal(t2.discountSavings, 8);
  assert.equal(t2.qualifiesForFreeShipping, true);
  assert.equal(t2.shippingCost, 0);
  assert.equal(t2.total, 42);
  assert.equal(t2.freeShippingProgress, 100);
  assert.equal(formatGBP(t2.total), '£42.00');

  const expressTotals = calculateCartTotals(aboveThreshold, 'express');
  assert.equal(expressTotals.shippingCost, 7.95);
  assert.equal(expressTotals.total, 49.95);
});

test('filterAndSortProducts filters by category, search query, max price, and sort', () => {
  const hair = filterAndSortProducts(SEED_PRODUCTS, { category: 'hair-care' });
  assert.equal(hair.length, 5);

  const lavender = filterAndSortProducts(SEED_PRODUCTS, { query: 'lavender' });
  assert.equal(lavender.length, 1);
  assert.equal(lavender[0].slug, 'bathing-salt-240g');

  const under22 = filterAndSortProducts(SEED_PRODUCTS, { maxPrice: 22, sort: 'price-asc' });
  assert.equal(under22[0].price, 18);
  assert.ok(under22.every((p) => p.price <= 22));
});

test('updateCartQuantity updates and removes items when zeroed', () => {
  const shampoo = SEED_PRODUCTS[0];
  let cart = addItemToCart([], shampoo, 2);
  assert.equal(cart[0].quantity, 2);
  cart = updateCartQuantity(cart, shampoo.id, 3);
  assert.equal(cart[0].quantity, 3);
  cart = updateCartQuantity(cart, shampoo.id, 0);
  assert.equal(cart.length, 0);
});
