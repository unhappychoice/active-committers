# Architecture

Active Committers runs entirely on GitHub Actions and publishes a static site with GitHub Pages.

## Pipeline

The [`update rankings`](../.github/workflows/update.yml) workflow runs every hour:

1. **Check out** the `data` branch.
2. **Collect** (`src/collect`):
   - **Discovery** (`discover.ts`): every 7 days per location, search the 1,000 most followed users whose profile location matches the location's terms. GitHub's location search is fuzzy, so `match.ts` checks each profile location again: terms must match whole words, `exclude` terms rule a location out, and a state abbreviation such as `, CA` only counts when no other location matches by a city or country name (so `Toronto, CA` stays in Canada).
   - **Sync** (`sync.ts`): fetch contributions per week (Monday to Sunday, UTC). A new user gets all 52 weeks; a known user gets the latest two weeks again once a day, and all 52 weeks once every 28 days, so contributions that land late in older weeks are picked up too. Each user's full re-sync falls on a different day, derived from the login, so the extra load is spread evenly.
3. **Commit** the changes to the `data` branch.
4. **Render** (`src/render`) the pages, JSON and badges, and deploy them to GitHub Pages.

A run stops as soon as the hourly rate limit is used up instead of waiting for it to reset, and the next run picks up where it left off. While users remain unsynced and a run made progress, it queues the next run itself, so the backlog does not depend on the hourly schedule; a queued run that finds the rate limit used up waits for it to reset before starting. Runs that change nothing skip saving and deploying, so once the backlog is synced most runs finish in about a minute. Each run also has a time budget (`BUDGET_MINUTES`, 55 in the workflow).

## Fetching contributions

`src/github/contributions.ts` builds one GraphQL query per batch. Each requested week is an aliased `contributionsCollection(from:, to:)` field, and a batch holds up to 60 weeks (`WINDOWS_PER_QUERY`), so one query covers either one new user or about 30 known users.

Large contribution histories can make GitHub time out. `src/collect/fetch.ts` retries a failed batch with half the users, then half the weeks, and skips a single week that still fails.

Batches are fetched by `CONCURRENCY` workers (4 by default). `src/github/client.ts` reads the rate limit headers and stops the run when few requests are left. On secondary rate limits (HTTP 403 or 429) it waits for `retry-after` when that's under a minute, and stops the run otherwise.

## Data

The `data` branch keeps the collected data, with one commit per run that changed something. The files are split so that most of them stop changing once their week is over, which keeps the history small:

```
locations/<slug>.json    discovery date and the discovered logins of each location
profiles.tsv             login, followers, avatar URL and name of every user
weeks/<monday>.tsv       login, public commits, public contributions and all contributions for that week
refreshed.tsv            login and the date its latest weeks were last fetched
```

Only the two most recent week files and `refreshed.tsv` change on a normal day; `profiles.tsv` and `locations/` change after a weekly discovery. Week files that fall out of the 52-week window are deleted (and stay in the history).

## Ranking

`src/rank.ts` sums the 52 weeks for each user in a location, leaves out users whose past weeks aren't fully synced yet, and keeps the top 256 per tab. The current week is allowed to be missing, so a new week doesn't empty the rankings before it's synced.

## Tokens

The workflow uses the `COLLECTOR_TOKEN` secret when it's set, and the workflow's `GITHUB_TOKEN` otherwise. `GITHUB_TOKEN` allows 1,000 GraphQL points an hour per repository; a personal access token of a dedicated machine account allows 5,000 and syncs new locations about five times faster.
