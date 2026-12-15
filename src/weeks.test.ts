import assert from "node:assert/strict";
import { test } from "node:test";
import { weekRange, windowWeeks } from "./weeks.js";

test("windowWeeks starts at the Monday of the current UTC week", () => {
  const now = new Date("2026-12-16T10:00:00Z");
  assert.deepEqual(windowWeeks(now, 3), ["2026-12-14", "2026-12-07", "2026-11-30"]);
});

test("windowWeeks treats Sunday as the end of the week", () => {
  assert.deepEqual(windowWeeks(new Date("2026-12-20T23:00:00Z"), 1), ["2026-12-14"]);
});

test("weekRange covers a full past week", () => {
  const range = weekRange("2026-12-07", new Date("2026-12-16T10:00:00Z"));
  assert.deepEqual(range, { from: "2026-12-07T00:00:00Z", to: "2026-12-13T23:59:59.000Z" });
});

test("weekRange stops at now for the current week", () => {
  const now = new Date("2026-12-16T10:00:00Z");
  assert.equal(weekRange("2026-12-14", now).to, now.toISOString());
});
