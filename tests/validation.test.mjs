import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { isValidEmail, isValidIsoDate, createActionCooldown } from '../src/lib/validation.js';

describe('isValidEmail', () => {
  test('accepts normal emails', () => {
    assert.equal(isValidEmail('user@example.com'), true);
    assert.equal(isValidEmail('  USER@Example.COM '), true);
  });

  test('rejects empty and malformed emails', () => {
    assert.equal(isValidEmail(''), false);
    assert.equal(isValidEmail(null), false);
    assert.equal(isValidEmail('bad-email'), false);
    assert.equal(isValidEmail('a@b'), false);
    assert.equal(isValidEmail('a b@c.com'), false);
  });

  test('rejects emails longer than 254 characters', () => {
    assert.equal(isValidEmail(`${'a'.repeat(250)}@b.com`), false);
  });
});

describe('isValidIsoDate', () => {
  test('accepts real calendar dates', () => {
    assert.equal(isValidIsoDate('2026-12-17'), true);
    assert.equal(isValidIsoDate('2024-02-29'), true);
  });

  test('rejects impossible or malformed dates', () => {
    assert.equal(isValidIsoDate('2025-02-29'), false);
    assert.equal(isValidIsoDate('2026-13-01'), false);
    assert.equal(isValidIsoDate('17-12-2026'), false);
    assert.equal(isValidIsoDate(''), false);
  });
});

describe('createActionCooldown', () => {
  test('blocks repeated triggers inside the window, then allows again', async () => {
    const canRun = createActionCooldown(40);
    assert.equal(canRun(), true);
    assert.equal(canRun(), false);
    await new Promise((resolve) => setTimeout(resolve, 60));
    assert.equal(canRun(), true);
  });

  test('defaults to a 2000ms window', () => {
    const canRun = createActionCooldown();
    assert.equal(canRun(), true);
    assert.equal(canRun(), false);
  });
});
