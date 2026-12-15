import { join } from 'node:path';
import { DATA_DIR } from '../config.js';
import { userKey, type LocationRecord, type Store, type UserRecord } from '../types.js';
import { readOr } from './tsv.js';

const USERS = join(DATA_DIR, 'users.ndjson');
const LOCATIONS = join(DATA_DIR, 'locations.json');

export const LEGACY_FILES = [USERS, LOCATIONS];

export const loadLegacy = async (): Promise<Store | null> => {
  const users = await readOr(USERS, '');
  if (!users) return null;
  console.log('migrating data from users.ndjson and locations.json');
  return {
    users: new Map(parseUsers(users).map((user) => [userKey(user.login), user])),
    locations: JSON.parse(await readOr(LOCATIONS, '{}')) as Record<string, LocationRecord>,
  };
};

const parseUsers = (text: string): UserRecord[] =>
  text
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line) as UserRecord);
