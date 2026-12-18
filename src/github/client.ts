import { StopRun, sleep, sleepWithinBudget } from '../budget.js';

const ENDPOINT = 'https://api.github.com/graphql';
const RETRIES = 3;
const LOW_REMAINING = 20;
const MAX_WAIT_MS = 60_000;

export class GraphqlError extends Error {}

export const graphql = <T>(query: string, variables: Record<string, unknown> = {}): Promise<T> =>
  withRetry(() => post<T>(query, variables), RETRIES);

const post = async <T>(query: string, variables: Record<string, unknown>): Promise<T> => {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { authorization: `bearer ${token()}`, 'content-type': 'application/json', 'user-agent': 'active-committers' },
    body: JSON.stringify({ query, variables }),
  });
  const limited = response.status === 403 || response.status === 429;
  await respectRateLimit(response.headers, limited);
  if (!response.ok) throw new GraphqlError(`HTTP ${response.status}`);
  const body = (await response.json()) as { data?: T; errors?: GraphqlErrorEntry[] };
  const failures = (body.errors ?? []).filter((error) => error.type !== 'NOT_FOUND');
  if (!body.data || failures.length > 0) throw new GraphqlError(describe(failures.length > 0 ? failures : body.errors));
  return body.data;
};

type GraphqlErrorEntry = { type?: string; path?: string[]; message?: string };

const describe = (errors: unknown): string => JSON.stringify(errors).slice(0, 300);

const respectRateLimit = async (headers: Headers, limited: boolean): Promise<void> => {
  const remaining = Number(headers.get('x-ratelimit-remaining') ?? Infinity);
  if (!limited && remaining > LOW_REMAINING) return;
  const wait = waitTime(headers);
  if (wait > MAX_WAIT_MS) throw new StopRun(`rate limit used up (remaining ${remaining}), stopping until it resets`);
  console.log(`rate limited, waiting ${Math.round(wait / 1000)}s`);
  await sleepWithinBudget(wait);
};

const waitTime = (headers: Headers): number => {
  const retryAfter = Number(headers.get('retry-after') ?? 0) * 1000;
  return retryAfter || Math.max(0, Number(headers.get('x-ratelimit-reset') ?? 0) * 1000 - Date.now()) + 1000;
};

const withRetry = <T>(run: () => Promise<T>, attempts: number): Promise<T> =>
  run().catch(async (error: unknown) => {
    if (attempts <= 1 || !(error instanceof GraphqlError || error instanceof TypeError)) throw error;
    await sleep(5000);
    return withRetry(run, attempts - 1);
  });

const token = (): string => {
  const value = process.env.GITHUB_TOKEN;
  if (!value) throw new Error('GITHUB_TOKEN is not set');
  return value;
};
