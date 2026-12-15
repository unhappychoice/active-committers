import { REFRESH_WEEKS, WINDOWS_PER_QUERY, WINDOW_WEEKS } from "../config.js";
import { hasTime } from "../budget.js";
import type { WeekRequest, WeekResults } from "../github/contributions.js";
import type { Store } from "../types.js";
import { today, windowWeeks } from "../weeks.js";
import { fetchAdaptive } from "./fetch.js";

export const sync = (store: Store, now: Date): Promise<number> => {
  const batches = pack(workPlan(store, now), WINDOWS_PER_QUERY);
  console.log(`syncing ${batches.length} batches`);
  return batches.reduce(
    (chain, batch, i) =>
      chain.then((done) => (hasTime() ? syncBatch(store, batch, now, `${i + 1}/${batches.length}`).then(() => done + 1) : done)),
    Promise.resolve(0),
  );
};

export const workPlan = (store: Store, now: Date): WeekRequest[] => {
  const window = windowWeeks(now, WINDOW_WEEKS);
  const recent = window.slice(0, REFRESH_WEEKS);
  return [...store.users.values()]
    .map((user) => ({
      login: user.login,
      weeks: [...new Set([...(user.refreshedOn === today(now) ? [] : recent), ...window.filter((week) => !(week in user.weeks))])],
    }))
    .filter((request) => request.weeks.length > 0)
    .sort((a, b) => a.weeks.length - b.weeks.length);
};

export const prune = (store: Store, now: Date): void => {
  const window = new Set(windowWeeks(now, WINDOW_WEEKS));
  store.users.forEach((user, key) =>
    store.users.set(key, { ...user, weeks: Object.fromEntries(Object.entries(user.weeks).filter(([week]) => window.has(week))) }),
  );
};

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
