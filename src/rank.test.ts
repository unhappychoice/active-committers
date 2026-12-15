import assert from "node:assert/strict";
import { test } from "node:test";
import { rankLocation } from "./rank.js";
import { TABS, type Counts, type Store, type UserRecord } from "./types.js";
import { windowWeeks } from "./weeks.js";

const now = new Date("2026-12-16T10:00:00Z");
const window = windowWeeks(now, 52);

const user = (login: string, perWeek: Counts, weeks = window): UserRecord => ({
  login,
  name: null,
  avatarUrl: "",
  followers: 0,
  refreshedOn: null,
  weeks: Object.fromEntries(weeks.map((week) => [week, perWeek])),
});

const storeOf = (users: UserRecord[]): Store => ({
  users: new Map(users.map((u) => [u.login.toLowerCase(), u])),
  locations: { japan: { discoveredOn: "2026-12-16", logins: users.map((u) => u.login) } },
});

test("ranks by the tab's count without any limit", () => {
  const store = storeOf([user("small", [1, 1, 1]), user("Huge", [1000, 1000, 1000])]);
  const ranked = rankLocation(store, "japan", TABS[0], now);
  assert.deepEqual(ranked.map((r) => [r.rank, r.login, r.count]), [[1, "Huge", 52_000], [2, "small", 52]]);
});

test("uses the column of the selected tab", () => {
  const store = storeOf([user("a", [1, 5, 9]), user("b", [2, 4, 1])]);
  assert.deepEqual(rankLocation(store, "japan", TABS[2], now).map((r) => r.login), ["a", "b"]);
});

test("leaves out users whose past weeks are not fully collected", () => {
  const store = storeOf([user("partial", [100, 100, 100], window.slice(0, 10)), user("full", [1, 1, 1])]);
  assert.deepEqual(rankLocation(store, "japan", TABS[0], now).map((r) => r.login), ["full"]);
});

test("ranks a user whose current week is not collected yet", () => {
  const store = storeOf([user("lagging", [3, 3, 3], window.slice(1))]);
  assert.equal(rankLocation(store, "japan", TABS[0], now)[0].count, 153);
});
