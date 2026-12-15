import { LOCATIONS, type Location } from './locations.js';

export const CANDIDATES_PER_LOCATION = Number(process.env.CANDIDATES ?? 1000);
export const RANKED_PER_TAB = 256;
export const WINDOW_WEEKS = 52;
export const REFRESH_WEEKS = 2;
export const RESYNC_INTERVAL_DAYS = 28;
export const DISCOVERY_INTERVAL_DAYS = 7;
export const WINDOWS_PER_QUERY = 60;
export const CONCURRENCY = Number(process.env.CONCURRENCY ?? 4);
export const BUDGET_MINUTES = Number(process.env.BUDGET_MINUTES ?? 300);
export const DATA_DIR = process.env.DATA_DIR ?? 'data';
export const SITE_DIR = process.env.SITE_DIR ?? 'site';
export const SITE_URL = process.env.SITE_URL ?? 'https://unhappychoice.github.io/active-committers';
export const ASSETS_DIR = 'assets';

export const selectedLocations = (): Location[] => {
  const wanted = process.env.LOCATIONS?.split(',').map((slug) => slug.trim());
  return wanted ? LOCATIONS.filter((location) => wanted.includes(location.slug)) : LOCATIONS;
};
