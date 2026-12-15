import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DATA_DIR } from './config.js';
import { userKey, type LocationRecord, type Store, type UserRecord } from './types.js';

const USERS_FILE = join(DATA_DIR, 'users.ndjson');
const LOCATIONS_FILE = join(DATA_DIR, 'locations.json');

export const loadStore = async (): Promise<Store> => ({
  users: new Map((await loadUsers()).map((user) => [userKey(user.login), user])),
  locations: JSON.parse(await readOr(LOCATIONS_FILE, '{}')) as Record<string, LocationRecord>,
});

export const saveStore = async (store: Store): Promise<void> => {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(USERS_FILE, serializeUsers(store.users));
  await writeFile(LOCATIONS_FILE, `${JSON.stringify(sortedKeys(store.locations), null, 1)}\n`);
};

const loadUsers = async (): Promise<UserRecord[]> =>
  (await readOr(USERS_FILE, ''))
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line) as UserRecord);

const serializeUsers = (users: Map<string, UserRecord>): string =>
  [...users.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, user]) => JSON.stringify(ordered(user)))
    .join('\n')
    .concat('\n');

const ordered = (user: UserRecord): UserRecord => ({
  login: user.login,
  name: user.name,
  avatarUrl: user.avatarUrl,
  followers: user.followers,
  refreshedOn: user.refreshedOn,
  weeks: sortedKeys(user.weeks),
});

const sortedKeys = <T>(record: Record<string, T>): Record<string, T> =>
  Object.fromEntries(Object.entries(record).sort(([a], [b]) => a.localeCompare(b)));

const readOr = (path: string, fallback: string): Promise<string> =>
  readFile(path, 'utf8').catch(() => fallback);
