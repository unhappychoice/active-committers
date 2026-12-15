import { CONCURRENCY, REFRESH_WEEKS, WINDOWS_PER_QUERY, WINDOW_WEEKS } from '../config.js';
import { StopRun, hasTime } from '../budget.js';
import type { WeekRequest, WeekResults } from '../github/contributions.js';
import type { Counts, Store, UserRecord } from '../types.js';
import { today, windowWeeks } from '../weeks.js';
import { fetchAdaptive } from './fetch.js';

export const sync = async (store: Store, now: Date): Promise<number> => {
  const batches = pack(workPlan(store, now), WINDOWS_PER_QUERY);
  const queue = { entries: batches.entries(), stopped: false, total: batches.length };
  console.log(`syncing ${batches.length} batches with ${CONCURRENCY} workers`);
  const done = await Promise.all(Array.from({ length: CONCURRENCY }, () => work(store, queue, now)));
  return done.reduce((sum, count) => sum + count, 0);
};

type Queue = { entries: IterableIterator<[number, WeekRequest[]]>; stopped: boolean; total: number };

const work = async (store: Store, queue: Queue, now: Date): Promise<number> => {
  const next = queue.entries.next();
  if (next.done || queue.stopped || !hasTime()) return 0;
  const [i, batch] = next.value;
  const synced = await syncBatch(store, batch, now, `${i + 1}/${queue.total}`).then(
    () => true,
    (error: unknown) => {
      if (!(error instanceof StopRun)) throw error;
      queue.stopped = true;
      console.log(error.message);
      return false;
    },
  );
  return synced ? 1 + (await work(store, queue, now)) : 0;
};

export const workPlan = (store: Store, now: Date): WeekRequest[] => {
  const window = windowWeeks(now, WINDOW_WEEKS);
  const recent = window.slice(0, REFRESH_WEEKS);
  return [...store.users.values()]
    .map((user) => ({ login: user.login, weeks: neededWeeks(user, window, recent, now) }))
    .filter((request) => request.weeks.length > 0)
    .sort((a, b) => a.weeks.length - b.weeks.length);
};

export const prune = (store: Store, now: Date): void => {
  const window = new Set(windowWeeks(now, WINDOW_WEEKS));
  store.users.forEach((user, key) => store.users.set(key, { ...user, weeks: weeksWithin(user.weeks, window) }));
};

const neededWeeks = (user: UserRecord, window: string[], recent: string[], now: Date): string[] => [
  ...new Set([...(user.refreshedOn === today(now) ? [] : recent), ...window.filter((week) => !(week in user.weeks))]),
];

const weeksWithin = (weeks: Record<string, Counts>, window: Set<string>): Record<string, Counts> =>
  Object.fromEntries(Object.entries(weeks).filter(([week]) => window.has(week)));

const syncBatch = async (store: Store, batch: WeekRequest[], now: Date, progress: string): Promise<void> => {
  apply(store, await fetchAdaptive(batch, now), now);
  console.log(`synced batch ${progress} (${batch.length} users)`);
};

const apply = (store: Store, results: WeekResults, now: Date): void =>
  results.forEach((weeks, key) => {
    const user = store.users.get(key);
    if (!user) return;
    if (weeks === null) return void store.users.delete(key);
    store.users.set(key, { ...user, weeks: { ...user.weeks, ...weeks }, refreshedOn: today(now) });
  });

const pack = (requests: WeekRequest[], limit: number): WeekRequest[][] =>
  requests.reduce<WeekRequest[][]>((batches, request) => {
    const last = batches.at(-1);
    const size = last?.reduce((sum, r) => sum + r.weeks.length, 0) ?? Infinity;
    if (last && size + request.weeks.length <= limit) last.push(request);
    else batches.push([request]);
    return batches;
  }, []);
