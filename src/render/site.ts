import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ASSETS_DIR, CANDIDATES_PER_LOCATION, SITE_DIR, WINDOW_WEEKS, selectedLocations } from '../config.js';
import type { Location } from '../locations.js';
import { candidates, rankLocation, type Ranked } from '../rank.js';
import { TABS, userKey, type Store, type Tab } from '../types.js';
import { today, windowWeeks } from '../weeks.js';
import { badgeSvg } from './badge.js';
import { indexPage, notFoundPage, rankingPage, type PageMeta } from './html.js';

type Page = { location: Location; tab: Tab; ranked: Ranked[] };

const ASSETS = ['logo.svg', 'og.png', 'apple-touch-icon.png'];

export const renderSite = async (store: Store, now: Date): Promise<void> => {
  const locations = selectedLocations().filter((location) => store.locations[location.slug]);
  const meta: PageMeta = { generatedOn: today(now), since: windowWeeks(now, WINDOW_WEEKS).at(-1) ?? '', candidates: CANDIDATES_PER_LOCATION };
  const pages = locations.flatMap((location) => pagesOf(store, location, now));
  await rm(SITE_DIR, { recursive: true, force: true });
  await mkdir(SITE_DIR, { recursive: true });
  await writeFile(join(SITE_DIR, 'index.html'), indexPage(locations, meta));
  await writeFile(join(SITE_DIR, '404.html'), notFoundPage());
  await Promise.all(ASSETS.map((file) => copyFile(join(ASSETS_DIR, file), join(SITE_DIR, file))));
  await pages.reduce((chain, page) => chain.then(() => writePage(store, page, meta)), Promise.resolve());
  console.log(`rendered ${pages.length} pages for ${locations.length} locations`);
};

const pagesOf = (store: Store, location: Location, now: Date): Page[] =>
  TABS.map((tab) => ({ location, tab, ranked: rankLocation(store, location.slug, tab, now) }));

const writePage = async (store: Store, page: Page, meta: PageMeta): Promise<void> => {
  const name = `${page.location.slug}${page.tab.suffix}`;
  await writeFile(join(SITE_DIR, `${name}.html`), rankingPage(page.location, page.tab, page.ranked, meta));
  await writeFile(join(SITE_DIR, `${name}.json`), JSON.stringify({ generatedOn: meta.generatedOn, users: page.ranked }));
  await writeBadges(store, page, name);
};

const badgeLogins = (store: Store, slug: string): string[] => {
  const location = store.locations[slug];
  return [...new Set([...(location?.seen ?? []), ...candidates(store, slug).map((user) => user.login)])];
};

const writeBadges = async (store: Store, page: Page, name: string): Promise<void> => {
  const dir = join(SITE_DIR, 'badges', name);
  const ranks = new Map(page.ranked.map((entry) => [userKey(entry.login), entry.rank]));
  await mkdir(dir, { recursive: true });
  await Promise.all(
    badgeLogins(store, page.location.slug).map((login) =>
      writeFile(join(dir, `${login}.svg`), badgeSvg(page.location.title, page.tab.label, ranks.get(userKey(login)) ?? null)),
    ),
  );
};
