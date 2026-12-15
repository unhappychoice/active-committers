import { mkdir, rm, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { DATA_DIR } from '../config.js';
import { userKey, type Counts, type LocationRecord, type Store, type UserRecord } from '../types.js';
import { LEGACY_FILES, loadLegacy } from './legacy.js';
import { listFiles, readOr, readTsv, writeTsv } from './tsv.js';

const PROFILES = join(DATA_DIR, 'profiles.tsv');
const REFRESHED = join(DATA_DIR, 'refreshed.tsv');
const WEEKS_DIR = join(DATA_DIR, 'weeks');
const LOCATIONS_DIR = join(DATA_DIR, 'locations');

export const loadStore = async (): Promise<Store> => (await loadLegacy()) ?? loadSplit();

export const saveStore = async (store: Store): Promise<void> => {
  await mkdir(DATA_DIR, { recursive: true });
  await Promise.all([...LEGACY_FILES, WEEKS_DIR, LOCATIONS_DIR].map(remove));
  const users = [...store.users.values()].sort((a, b) => userKey(a.login).localeCompare(userKey(b.login)));
  await writeTsv(PROFILES, users.map((u) => [u.login, String(u.followers), u.avatarUrl, u.name ?? '']));
  await writeTsv(REFRESHED, users.filter((u) => u.refreshedOn).map((u) => [u.login, u.refreshedOn ?? '']));
  await Promise.all(weekTables(users).map(([week, rows]) => writeTsv(join(WEEKS_DIR, `${week}.tsv`), rows)));
  await mkdir(LOCATIONS_DIR, { recursive: true });
  await Promise.all(Object.entries(store.locations).map(([slug, location]) => writeLocation(slug, location)));
};

const remove = (path: string): Promise<void> => rm(path, { recursive: true, force: true });

const loadSplit = async (): Promise<Store> => {
  const users = new Map((await readTsv(PROFILES)).map((row) => [userKey(row[0]), toUser(row)]));
  (await readTsv(REFRESHED)).forEach(([login, date]) => setField(users, login, (u) => ({ ...u, refreshedOn: date })));
  await Promise.all((await listFiles(WEEKS_DIR, '.tsv')).map((file) => loadWeek(users, file)));
  return { users, locations: await loadLocations() };
};

const toUser = ([login, followers, avatarUrl, name]: string[]): UserRecord => ({
  login,
  name: name || null,
  avatarUrl,
  followers: Number(followers),
  refreshedOn: null,
  weeks: {},
});

const loadWeek = async (users: Map<string, UserRecord>, file: string): Promise<void> => {
  const week = basename(file, '.tsv');
  (await readTsv(join(WEEKS_DIR, file))).forEach(([login, ...counts]) =>
    setField(users, login, (u) => ({ ...u, weeks: { ...u.weeks, [week]: counts.map(Number) as Counts } })),
  );
};

const setField = (users: Map<string, UserRecord>, login: string, update: (user: UserRecord) => UserRecord): void => {
  const user = users.get(userKey(login));
  if (user) users.set(userKey(login), update(user));
};

const weekTables = (users: UserRecord[]): [string, string[][]][] => {
  const weeks = [...new Set(users.flatMap((u) => Object.keys(u.weeks)))].sort();
  return weeks.map((week) => [
    week,
    users.flatMap((u) => (u.weeks[week] ? [[u.login, ...u.weeks[week].map(String)]] : [])),
  ]);
};

const loadLocations = async (): Promise<Record<string, LocationRecord>> =>
  Object.fromEntries(
    await Promise.all(
      (await listFiles(LOCATIONS_DIR, '.json')).map(async (file) => [
        basename(file, '.json'),
        JSON.parse(await readOr(join(LOCATIONS_DIR, file), '{}')) as LocationRecord,
      ]),
    ),
  );

const writeLocation = (slug: string, location: LocationRecord): Promise<void> =>
  writeFile(join(LOCATIONS_DIR, `${slug}.json`), `${JSON.stringify(location, null, 1)}\n`);
