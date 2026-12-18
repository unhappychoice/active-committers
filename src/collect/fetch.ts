import { StopRun, hasTime } from '../budget.js';
import { fetchWeeks, type WeekRequest, type WeekResults } from '../github/contributions.js';

export type Fetcher = (requests: WeekRequest[], now: Date) => Promise<WeekResults>;

export const fetchAdaptive = (
  requests: WeekRequest[],
  now: Date,
  fetcher: Fetcher = fetchWeeks,
): Promise<WeekResults> =>
  fetcher(requests, now).catch((error: unknown) => {
    if (error instanceof StopRun) throw error;
    if (!hasTime()) throw new StopRun('out of time while retrying a failed batch');
    return splitAndFetch(requests, now, fetcher, error);
  });

const splitAndFetch = (requests: WeekRequest[], now: Date, fetcher: Fetcher, error: unknown): Promise<WeekResults> => {
  if (requests.length > 1) return fetchHalves(halves(requests), now, fetcher);
  const [only] = requests;
  if (only.weeks.length > 1) return fetchHalves(halves(only.weeks).map((weeks) => [{ ...only, weeks }]), now, fetcher);
  console.warn(`skipping ${only.login} ${only.weeks[0]}: ${error instanceof Error ? error.message : error}`);
  return Promise.resolve(new Map());
};

const fetchHalves = async (parts: WeekRequest[][], now: Date, fetcher: Fetcher): Promise<WeekResults> => {
  const first = await fetchAdaptive(parts[0], now, fetcher);
  const second = await fetchAdaptive(parts[1], now, fetcher);
  return merge(first, second);
};

const merge = (a: WeekResults, b: WeekResults): WeekResults =>
  new Map(
    [...new Set([...a.keys(), ...b.keys()])].map((key) => {
      const [x, y] = [a.get(key), b.get(key)];
      return [key, x === null || y === null ? null : { ...x, ...y }];
    }),
  );

const halves = <T>(items: T[]): [T[], T[]] => {
  const middle = Math.ceil(items.length / 2);
  return [items.slice(0, middle), items.slice(middle)];
};
