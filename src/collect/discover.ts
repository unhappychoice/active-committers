import { CANDIDATES_PER_LOCATION, DISCOVERY_INTERVAL_DAYS, selectedLocations } from '../config.js';
import { StopRun, hasTime } from '../budget.js';
import { searchCandidates, type Candidate } from '../github/search.js';
import type { Location } from '../locations.js';
import { matchesLocation } from './match.js';
import { userKey, type LocationRecord, type Store } from '../types.js';
import { today } from '../weeks.js';

export const discover = async (store: Store, now: Date): Promise<number> => {
  const discovered = await staleLocations(store, now).reduce(
    (chain, location) => chain.then((done) => discoverIfTime(store, location, now, done)),
    Promise.resolve(0),
  );
  removeOrphans(store);
  return discovered;
};

const discoverIfTime = (store: Store, location: Location, now: Date, done: number): Promise<number> =>
  hasTime() ? discoverLocation(store, location, now).then(() => done + 1) : Promise.resolve(done);

const staleLocations = (store: Store, now: Date): Location[] =>
  selectedLocations().filter((location) => {
    const discoveredOn = store.locations[location.slug]?.discoveredOn;
    return !discoveredOn || now.getTime() - Date.parse(discoveredOn) >= DISCOVERY_INTERVAL_DAYS * 86_400_000;
  });

const discoverLocation = (store: Store, location: Location, now: Date): Promise<void> =>
  searchLocation(store, location, now).catch((error: unknown) => {
    if (error instanceof StopRun) throw error;
    console.warn(`discovery failed for ${location.slug}: ${error instanceof Error ? error.message : error}`);
  });

const searchLocation = async (store: Store, location: Location, now: Date): Promise<void> => {
  const found = await searchCandidates(location, CANDIDATES_PER_LOCATION);
  const candidates = found.filter((candidate) => matchesLocation(location, candidate.location));
  candidates.forEach((candidate) => upsert(store, candidate));
  const logins = candidates.map((c) => c.login);
  const seen = seenLogins(store.locations[location.slug], logins);
  store.locations[location.slug] = { discoveredOn: today(now), logins, seen };
  console.log(`discovered ${candidates.length} users in ${location.slug} (${found.length - candidates.length} left out)`);
};

const seenLogins = (previous: LocationRecord | undefined, logins: string[]): string[] =>
  [...new Set([...(previous?.seen ?? []), ...(previous?.logins ?? []), ...logins])].sort((a, b) => a.localeCompare(b));

const upsert = (store: Store, candidate: Candidate): void => {
  const key = userKey(candidate.login);
  const existing = store.users.get(key);
  const { login, name, avatarUrl, followers } = candidate;
  store.users.set(key, { refreshedOn: null, weeks: {}, ...existing, login, name, avatarUrl, followers });
};

const removeOrphans = (store: Store): void => {
  const known = new Set(Object.values(store.locations).flatMap((location) => location.logins.map(userKey)));
  [...store.users.keys()].filter((key) => !known.has(key)).forEach((key) => store.users.delete(key));
};
