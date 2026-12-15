const DAY = 86_400_000;
const WEEK = 7 * DAY;

export const today = (now: Date): string => isoDate(now);

export const windowWeeks = (now: Date, count: number): string[] =>
  Array.from({ length: count }, (_, i) => isoDate(new Date(weekStartTime(now) - i * WEEK)));

export const weekRange = (start: string, now: Date): { from: string; to: string } => ({
  from: `${start}T00:00:00Z`,
  to: new Date(Math.min(Date.parse(start) + WEEK - 1000, now.getTime())).toISOString(),
});

const weekStartTime = (date: Date): number => {
  const midnight = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return midnight - ((date.getUTCDay() + 6) % 7) * DAY;
};

const isoDate = (date: Date): string => date.toISOString().slice(0, 10);
