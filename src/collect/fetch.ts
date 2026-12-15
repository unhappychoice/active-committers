import { BudgetExceeded } from "../budget.js";
import { fetchWeeks, type WeekRequest, type WeekResults } from "../github/contributions.js";

export const fetchAdaptive = (requests: WeekRequest[], now: Date): Promise<WeekResults> =>
  fetchWeeks(requests, now).catch((error: unknown) => {
    if (error instanceof BudgetExceeded) throw error;
    return splitAndFetch(requests, now, error);
  });

const splitAndFetch = (requests: WeekRequest[], now: Date, error: unknown): Promise<WeekResults> => {
  if (requests.length > 1) return fetchHalves(halves(requests), now);
  const [only] = requests;
  if (only.weeks.length > 1) return fetchHalves(halves(only.weeks).map((weeks) => [{ ...only, weeks }]), now);
  console.warn(`skipping ${only.login} ${only.weeks[0]}: ${error instanceof Error ? error.message : error}`);
  return Promise.resolve(new Map());
};

const fetchHalves = async (parts: WeekRequest[][], now: Date): Promise<WeekResults> => {
  const first = await fetchAdaptive(parts[0], now);
  const second = await fetchAdaptive(parts[1], now);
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
