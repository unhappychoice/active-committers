import { sleep, sleepWithinBudget } from "../budget.js";

const ENDPOINT = "https://api.github.com/graphql";
const RETRIES = 3;
const LOW_REMAINING = 20;

export class GraphqlError extends Error {}

export const graphql = <T>(query: string, variables: Record<string, unknown> = {}): Promise<T> =>
  withRetry(() => post<T>(query, variables), RETRIES);

const post = async <T>(query: string, variables: Record<string, unknown>): Promise<T> => {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { authorization: `bearer ${token()}`, "content-type": "application/json", "user-agent": "active-committers" },
    body: JSON.stringify({ query, variables }),
  });
  await respectRateLimit(response.headers);
  if (!response.ok) throw new GraphqlError(`HTTP ${response.status}`);
  const body = (await response.json()) as { data?: T; errors?: unknown };
  if (!body.data) throw new GraphqlError(JSON.stringify(body.errors).slice(0, 300));
  return body.data;
};

const respectRateLimit = async (headers: Headers): Promise<void> => {
  const remaining = Number(headers.get("x-ratelimit-remaining") ?? Infinity);
  if (remaining > LOW_REMAINING) return;
  const resetAt = Number(headers.get("x-ratelimit-reset")) * 1000;
  console.log(`rate limit low (${remaining}), waiting until ${new Date(resetAt).toISOString()}`);
  await sleepWithinBudget(Math.max(0, resetAt - Date.now()) + 1000);
};

const withRetry = <T>(run: () => Promise<T>, attempts: number): Promise<T> =>
  run().catch(async (error: unknown) => {
    if (attempts <= 1 || !(error instanceof GraphqlError || error instanceof TypeError)) throw error;
    await sleep(5000);
    return withRetry(run, attempts - 1);
  });

const token = (): string => {
  const value = process.env.GITHUB_TOKEN;
  if (!value) throw new Error("GITHUB_TOKEN is not set");
  return value;
};
