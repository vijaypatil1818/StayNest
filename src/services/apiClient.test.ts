// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, isServerRejection } from './apiClient.ts';

test('a rejection by the application is surfaced, not swallowed', () => {
  for (const status of [400, 401, 403, 404, 409, 422, 500]) {
    assert.equal(isServerRejection(new ApiError(status, 'nope')), true, `status ${status}`);
  }
});

test('an unreachable backend falls back to the local store', () => {
  // Vite dev proxy / load balancer responses when nothing is listening upstream
  for (const status of [502, 503, 504]) {
    assert.equal(isServerRejection(new ApiError(status, 'gateway')), false, `status ${status}`);
  }
  // fetch() itself failing never produces an ApiError
  assert.equal(isServerRejection(new TypeError('Failed to fetch')), false);
  assert.equal(isServerRejection(undefined), false);
});
