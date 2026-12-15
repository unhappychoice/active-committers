import { RANKED_PER_TAB, WINDOW_WEEKS } from './config.js';
import { userKey, type Store, type Tab, type UserRecord } from './types.js';
import { windowWeeks } from './weeks.js';

export type Ranked = { rank: number; login: string; name: string | null; avatarUrl: string; count: number };

export const rankLocation = (store: Store, slug: string, tab: Tab, now: Date): Ranked[] => {
  const window = windowWeeks(now, WINDOW_WEEKS);
  return candidates(store, slug)
    .filter((user) => isComplete(user, window))
    .map((user) => toEntry(user, total(user, window, tab)))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count || a.login.localeCompare(b.login))
    .slice(0, RANKED_PER_TAB)
    .map((entry, i) => ({ ...entry, rank: i + 1 }));
};

export const candidates = (store: Store, slug: string): UserRecord[] =>
  (store.locations[slug]?.logins ?? []).flatMap((login) => store.users.get(userKey(login)) ?? []);

const toEntry = (user: UserRecord, count: number): Ranked => ({
  rank: 0,
  login: user.login,
  name: user.name,
  avatarUrl: user.avatarUrl,
  count,
});

const isComplete = (user: UserRecord, window: string[]): boolean => window.slice(1).every((week) => week in user.weeks);

const total = (user: UserRecord, window: string[], tab: Tab): number =>
  window.reduce((sum, week) => sum + (user.weeks[week]?.[tab.index] ?? 0), 0);
