import type { Location } from "../locations.js";
import type { Ranked } from "../rank.js";
import { TABS, type Tab } from "../types.js";
import { STYLE } from "./style.js";

export type PageMeta = { generatedOn: string; since: string; candidates: number };

export const indexPage = (locations: Location[], meta: PageMeta): string =>
  layout(
    "Active Committers",
    `<h1>Active Committers</h1>
<p class="lead">The most active GitHub users by location over the last 52 weeks. No yearly limits: everyone is ranked by what they did.</p>
<ul class="locations">${locations.map((l) => `<li><a href="${l.slug}.html">${escape(l.title)}</a></li>`).join("")}</ul>
${footer(meta)}`,
  );

export const rankingPage = (location: Location, tab: Tab, ranked: Ranked[], meta: PageMeta): string =>
  layout(
    `${location.title} · ${tab.label} · Active Committers`,
    `<p><a href="index.html">← All locations</a></p>
<h1>Most active GitHub users in ${escape(location.title)}</h1>
<nav class="tabs">${TABS.map((t) => tabLink(location, t, t.key === tab.key)).join("")}</nav>
<p class="lead">${escape(tab.label)} from ${meta.since} to ${meta.generatedOn}, among the ${meta.candidates} most followed users in ${escape(location.title)}.</p>
<table><thead><tr><th>#</th><th>User</th><th class="count">${escape(tab.label)}</th></tr></thead>
<tbody>${ranked.map(row).join("\n")}</tbody></table>
${footer(meta)}`,
  );

const tabLink = (location: Location, tab: Tab, active: boolean): string =>
  `<a href="${location.slug}${tab.suffix}.html"${active ? ' class="active"' : ""}>${escape(tab.label)}</a>`;

const row = (entry: Ranked): string =>
  `<tr id="${escape(entry.login)}"><td>${entry.rank}</td><td><a class="user" href="https://github.com/${escape(entry.login)}">` +
  `<img src="${escape(sized(entry.avatarUrl))}" alt="" width="24" height="24" loading="lazy">` +
  `<span>${escape(entry.login)}</span>${entry.name ? `<small>${escape(entry.name)}</small>` : ""}</a></td>` +
  `<td class="count">${entry.count.toLocaleString("en-US")}</td></tr>`;

const sized = (url: string): string => `${url}${url.includes("?") ? "&" : "?"}s=48`;

const footer = (meta: PageMeta): string =>
  `<footer>Generated on ${meta.generatedOn} · <a href="https://github.com/unhappychoice/active-committers">Source</a></footer>`;

const layout = (title: string, body: string): string => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title><style>${STYLE}</style></head>
<body><main>${body}</main></body></html>
`;

export const escape = (text: string): string =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
