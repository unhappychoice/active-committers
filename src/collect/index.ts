import { BudgetExceeded } from "../budget.js";
import type { Store } from "../types.js";
import { discover } from "./discover.js";
import { prune, sync, workPlan } from "./sync.js";

export type CollectResult = { progressed: number; remaining: number };

export const collect = async (store: Store, now: Date): Promise<CollectResult> => {
  const discovered = await withinBudget(() => discover(store, now));
  const before = workPlan(store, now).length;
  await withinBudget(() => sync(store, now));
  prune(store, now);
  const remaining = workPlan(store, now).length;
  return { progressed: discovered + before - remaining, remaining };
};

const withinBudget = (run: () => Promise<number>): Promise<number> =>
  run().catch((error: unknown) => {
    if (!(error instanceof BudgetExceeded)) throw error;
    console.log(error.message);
    return 0;
  });
