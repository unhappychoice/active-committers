# Architecture

Active Committers runs entirely on GitHub Actions and publishes a static site with GitHub Pages.

## Pipeline

The [`update rankings`](../.github/workflows/update.yml) workflow runs daily:

1. **Restore** the data from the `data` branch.
2. **Collect** (`src/collect`):
   - **Discovery** (`discover.ts`): every 7 days per location, search the 1,000 most followed users whose profile location matches the location's terms.
   - **Sync** (`sync.ts`): fetch contributions per week (Monday to Sunday, UTC). A new user gets all 52 weeks; a known user only gets the latest two weeks again, once a day.
3. **Save** the data back to the `data` branch.
4. **Render** (`src/render`) the pages, JSON and badges, and deploy them to GitHub Pages.
5. **Continue**: when work is left and the run made progress, the workflow starts the next run.

Each run has a time budget (`BUDGET_MINUTES`, 55 in the workflow), so the site is redeployed at least once an hour while a large backlog is being synced.

## Fetching contributions

`src/github/contributions.ts` builds one GraphQL query per batch. Each requested week is an aliased `contributionsCollection(from:, to:)` field, and a batch holds up to 60 weeks (`WINDOWS_PER_QUERY`), so one query covers either one new user or about 30 known users.

Large contribution histories can make GitHub time out. `src/collect/fetch.ts` retries a failed batch with half the users, then half the weeks, and skips a single week that still fails.

Batches are fetched by `CONCURRENCY` workers (4 by default). `src/github/client.ts` reads the rate limit headers and waits for the reset when few requests are left, and honours `retry-after` on secondary rate limits (HTTP 403 or 429), unless the wait would exceed the time budget.

## Data

The `data` branch is force-pushed with a single commit on every run, so its history doesn't grow.

- `users.ndjson`: one user per line, sorted by login:

  ```json
  {"login":"octocat","name":"The Octocat","avatarUrl":"...","followers":1,"refreshedOn":"2026-12-16","weeks":{"2026-12-14":[12,15,20]}}
  ```

  Each week holds `[public commits, public contributions, all contributions]`. Weeks older than the 52-week window are pruned.
- `locations.json`: the discovered logins per location and the date of the last discovery.

## Ranking

`src/rank.ts` sums the 52 weeks for each user in a location, leaves out users whose past weeks aren't fully synced yet, and keeps the top 256 per tab. The current week is allowed to be missing, so a new week doesn't empty the rankings before it's synced.

## Tokens

The workflow uses the `COLLECTOR_TOKEN` secret when it's set, and the workflow's `GITHUB_TOKEN` otherwise. `GITHUB_TOKEN` allows 1,000 GraphQL points an hour per repository; a personal access token of a dedicated machine account allows 5,000 and syncs new locations about five times faster.
