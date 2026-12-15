import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { WeekRequest, WeekResults } from '../github/contributions.js';
import { StopRun } from '../budget.js';
import { fetchAdaptive, type Fetcher } from './fetch.js';

const now = new Date('2026-12-16T10:00:00Z');

const answer = (requests: WeekRequest[]): WeekResults =>
  new Map(requests.map(({ login, weeks }) => [login, Object.fromEntries(weeks.map((week) => [week, [1, 1, 1]]))]));

const failingFor = (bad: (request: WeekRequest) => boolean, calls: WeekRequest[][] = []): Fetcher =>
  (requests) => {
    calls.push(requests);
    return requests.some(bad) ? Promise.reject(new Error('timeout')) : Promise.resolve(answer(requests));
  };

test('returns the results of a successful batch as is', async () => {
  const calls: WeekRequest[][] = [];
  const results = await fetchAdaptive([{ login: 'a', weeks: ['w1'] }], now, failingFor(() => false, calls));
  assert.equal(calls.length, 1);
  assert.deepEqual(results.get('a'), { w1: [1, 1, 1] });
});

test('splits a failing batch by user and keeps the users that succeed', async () => {
  const requests = ['a', 'b', 'heavy', 'c'].map((login) => ({ login, weeks: ['w1'] }));
  const results = await fetchAdaptive(requests, now, failingFor((r) => r.login === 'heavy'));
  assert.deepEqual([...results.keys()].sort(), ['a', 'b', 'c']);
});

test('splits a failing user by week and skips only the failing week', async () => {
  const fetcher = failingFor((r) => r.weeks.includes('bad'));
  const results = await fetchAdaptive([{ login: 'a', weeks: ['w1', 'bad', 'w3', 'w4'] }], now, fetcher);
  assert.deepEqual(Object.keys(results.get('a') ?? {}).sort(), ['w1', 'w3', 'w4']);
});

test('keeps a user GitHub no longer returns as null after a split', async () => {
  const fetcher: Fetcher = (requests) =>
    requests.length > 1
      ? Promise.reject(new Error('timeout'))
      : Promise.resolve(new Map([[requests[0].login, requests[0].login === 'gone' ? null : { w1: [1, 1, 1] }]]));
  const results = await fetchAdaptive([{ login: 'gone', weeks: ['w1'] }, { login: 'a', weeks: ['w1'] }], now, fetcher);
  assert.equal(results.get('gone'), null);
  assert.deepEqual(results.get('a'), { w1: [1, 1, 1] });
});

test('stops at once when the run has to stop', async () => {
  const fetcher: Fetcher = () => Promise.reject(new StopRun('rate limit used up'));
  await assert.rejects(fetchAdaptive([{ login: 'a', weeks: ['w1', 'w2'] }], now, fetcher), StopRun);
});
