// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, isServerRejection } from './apiClient.ts';

test('a 4xx rejection by the application is surfaced, not swallowed', () => {
  for (const status of [400, 401, 403, 404, 409, 422]) {
    assert.equal(isServerRejection(new ApiError(status, 'nope')), true, `status ${status}`);
  }
});

test('a 5xx falls back to the local store', () => {
  // 500 is a crashed backend, 502/503/504 a proxy with nothing listening
  // upstream. Both are treated as "the request never really landed".
  for (const status of [500, 502, 503, 504]) {
    assert.equal(isServerRejection(new ApiError(status, 'gateway')), false, `status ${status}`);
  }
  // fetch() itself failing never produces an ApiError
  assert.equal(isServerRejection(new TypeError('Failed to fetch')), false);
  assert.equal(isServerRejection(undefined), false);
});
