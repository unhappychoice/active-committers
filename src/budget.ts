import { BUDGET_MINUTES } from './config.js';

export class StopRun extends Error {}

const deadline = Date.now() + BUDGET_MINUTES * 60_000;

export const timeLeft = (): number => deadline - Date.now();

export const hasTime = (): boolean => timeLeft() > 0;

export const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export const sleepWithinBudget = async (ms: number): Promise<void> => {
  if (ms > timeLeft()) throw new StopRun(`waiting ${Math.round(ms / 1000)}s would exceed the time budget`);
  await sleep(ms);
};
