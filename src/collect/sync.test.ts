import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { WeekRequest, WeekResults } from '../github/contributions.js';
import type { Store, UserRecord } from '../types.js';
import { windowWeeks } from '../weeks.js';
import { isResyncDay, pack, sync, workPlan } from './sync.js';

const now = new Date('2026-12-16T10:00:00Z');
const window = windowWeeks(now, 52);

const user = (login: string, weeks: string[], refreshedOn: string | null = null): UserRecord => ({
  login,
  name: null,
  avatarUrl: '',
  followers: 0,
  refreshedOn,
  weeks: Object.fromEntries(weeks.map((week) => [week, [0, 0, 0]])),
});

const storeOf = (users: UserRecord[]): Store => ({
  users: new Map(users.map((u) => [u.login.toLowerCase(), u])),
  locations: {},
});

test('pack fills batches up to the week limit', () => {
  const requests = [3, 3, 3, 5].map((n, i) => ({ login: `u${i}`, weeks: Array.from({ length: n }, (_, j) => `w${j}`) }));
  assert.deepEqual(pack(requests, 6).map((batch) => batch.map((r) => r.login)), [['u0', 'u1'], ['u2'], ['u3']]);
});

test('workPlan asks a new user for every week in the window', () => {
  const [request] = workPlan(storeOf([user('new', [])]), now);
  assert.equal(request.weeks.length, 52);
});

test('workPlan asks a synced user only for the latest two weeks once a day', () => {
  assert.deepEqual(workPlan(storeOf([user('known', window, '2026-12-15')]), now)[0].weeks, window.slice(0, 2));
  assert.deepEqual(workPlan(storeOf([user('done', window, '2026-12-16')]), now), []);
});

test('workPlan puts small requests first', () => {
  const plan = workPlan(storeOf([user('new', []), user('known', window, '2026-12-15')]), now);
  assert.deepEqual(plan.map((r) => r.login), ['known', 'new']);
});

test('sync stores fetched weeks and removes users GitHub no longer returns', async () => {
  const store = storeOf([user('kept', window, '2026-12-15'), user('gone', window, '2026-12-15')]);
  const fetcher = (requests: WeekRequest[]): Promise<WeekResults> =>
    Promise.resolve(new Map(requests.map((r) => [r.login, r.login === 'gone' ? null : { [window[0]]: [7, 8, 9] }])));
  await sync(store, now, fetcher);
  assert.deepEqual([...store.users.keys()], ['kept']);
  assert.deepEqual(store.users.get('kept')?.weeks[window[0]], [7, 8, 9]);
  assert.equal(store.users.get('kept')?.refreshedOn, '2026-12-16');
});

test('isResyncDay picks exactly one day in every 28 for each user', () => {
  const days = Array.from({ length: 28 }, (_, i) => new Date(now.getTime() + i * 86_400_000));
  ['octocat', 'unhappychoice', 'matz'].forEach((login) =>
    assert.equal(days.filter((day) => isResyncDay(login, day)).length, 1),
  );
});

test('workPlan asks for the whole window on a user\'s resync day', () => {
  const day = Array.from({ length: 28 }, (_, i) => new Date(now.getTime() + i * 86_400_000))
    .find((d) => isResyncDay('known', d)) ?? now;
  const days = windowWeeks(day, 52);
  assert.equal(workPlan(storeOf([user('known', days, '2000-01-01')]), day)[0].weeks.length, 52);
});
