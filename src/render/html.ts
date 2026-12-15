import type { Location } from '../locations.js';
import type { Ranked } from '../rank.js';
import { TABS, type Tab } from '../types.js';
import { layout, escape } from './layout.js';

export type PageMeta = { generatedOn: string; since: string; candidates: number };

const TAGLINE = 'The most active GitHub users by location over the last 52 weeks. Every commit counts.';

export const indexPage = (locations: Location[], meta: PageMeta): string =>
  layout(
    { title: 'Active Committers', description: TAGLINE, path: '' },
    `<p class="lead">The most active GitHub users by location over the last 52 weeks.
Every commit counts: everyone is ranked by what they actually did.</p>
<ul class="locations">${locations.map((l) => `<li><a href="${l.slug}.html">${escape(l.title)}</a></li>`).join('')}</ul>
${footer(meta)}`,
  );

export const rankingPage = (location: Location, tab: Tab, ranked: Ranked[], meta: PageMeta): string =>
  layout(
    {
      title: `Most active GitHub users in ${location.title} · ${tab.label}`,
      description: `${tab.label} of the most active GitHub users in ${location.title} over the last 52 weeks. Every commit counts.`,
      path: `${location.slug}${tab.suffix}.html`,
    },
    `<h2>Most active GitHub users in ${escape(location.title)}</h2>
<nav class="tabs">${TABS.map((t) => tabLink(location, t, t.key === tab.key)).join('')}</nav>
<p class="lead">${escape(tab.label)} from ${meta.since} to ${meta.generatedOn}, among the ${meta.candidates} most followed users in ${escape(location.title)}.</p>
<table><thead><tr><th>#</th><th>User</th><th class="count">${escape(tab.label)}</th></tr></thead>
<tbody>${ranked.map(row).join('\n')}</tbody></table>
${footer(meta)}`,
  );

export const notFoundPage = (): string =>
  layout(
    { title: 'Not found · Active Committers', description: TAGLINE, path: '404.html', absolute: true },
    `<h2>Page not found</h2>
<p class="lead">This page doesn't exist. Badges are only available for users listed on a location's page:
check that your login appears there, or pick a location from the <a href="index.html">list</a>.</p>`,
  );

const tabLink = (location: Location, tab: Tab, active: boolean): string =>
  `<a href="${location.slug}${tab.suffix}.html"${active ? ' class="active"' : ''}>${escape(tab.label)}</a>`;

const row = (entry: Ranked): string =>
  `<tr id="${escape(entry.login)}"><td>${entry.rank}</td><td><a class="user" href="https://github.com/${escape(entry.login)}">` +
  `<img src="${escape(sized(entry.avatarUrl))}" alt="" width="24" height="24" loading="lazy">` +
  `<span>${escape(entry.login)}</span>${entry.name ? `<small>${escape(entry.name)}</small>` : ''}</a></td>` +
  `<td class="count">${entry.count.toLocaleString('en-US')}</td></tr>`;

const sized = (url: string): string => `${url}${url.includes('?') ? '&' : '?'}s=48`;

const footer = (meta: PageMeta): string =>
  `<footer>Generated on ${meta.generatedOn} · <a href="https://github.com/unhappychoice/active-committers">Source on GitHub</a></footer>`;
