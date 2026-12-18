import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { graphql } from './client.js';

const realFetch = globalThis.fetch;
const respond = (body: unknown): void => {
  globalThis.fetch = (() => Promise.resolve(new Response(JSON.stringify(body)))) as typeof fetch;
};

beforeEach(() => {
  process.env.GITHUB_TOKEN = 'test';
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

test('returns null for users that do not exist', async () => {
  respond({ data: { u0: null, u1: { login: 'b' } }, errors: [{ type: 'NOT_FOUND', path: ['u0'] }] });
  assert.deepEqual(await graphql('{}'), { u0: null, u1: { login: 'b' } });
});

test('rejects partial data when a field failed for another reason', { timeout: 20_000 }, async () => {
  respond({ data: { u0: null, u1: { login: 'b' } }, errors: [{ message: 'Something went wrong', path: ['u0'] }] });
  await assert.rejects(graphql('{}'), /Something went wrong/);
});
