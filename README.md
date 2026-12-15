# Active Committers

The most active GitHub users by location over the last 52 weeks, without yearly limits.

**Site:** https://unhappychoice.github.io/active-committers/

Each location has three rankings:

| Tab | Counts | Page |
|---|---|---|
| Public commits | Commits to public repositories | `<location>.html` |
| Public contributions | Commits, issues, pull requests and reviews in public repositories | `<location>_public.html` |
| All contributions | Public contributions plus private ones, for users who show them on their profile | `<location>_private.html` |

Everyone is ranked by what they did. There are no caps on how much activity counts.

## Badges

```markdown
[![active committers](https://unhappychoice.github.io/active-committers/badges/japan/<login>.svg)](https://unhappychoice.github.io/active-committers/japan.html#<login>)
```

Use `japan_public` or `japan_private` instead of `japan` for the other tabs.

## How it works

1. **Discovery (weekly):** for each location, search the 1,000 most followed users whose profile location matches it.
2. **Sync (daily):** contributions are stored per week (Monday to Sunday, UTC). New users get all 52 weeks once; after that only the latest two weeks are fetched again, so daily updates stay small.
3. **Ranking:** each tab sums the last 52 weeks and keeps the top 256 users.

The data lives on the [`data`](https://github.com/unhappychoice/active-committers/tree/data) branch, which keeps a single commit.

## Development

```sh
npm install
npm test
GITHUB_TOKEN=$(gh auth token) LOCATIONS=japan CANDIDATES=30 npm run collect
npm run render   # writes the site to ./site
```

| Variable | Default | Meaning |
|---|---|---|
| `LOCATIONS` | all | Comma-separated location slugs |
| `CANDIDATES` | 1000 | Users searched per location |
| `BUDGET_MINUTES` | 300 | Time budget for one `collect` run |

The workflow uses the `COLLECTOR_TOKEN` secret when it's set, and the workflow's `GITHUB_TOKEN` otherwise.

## Credits

Location search terms come from [committers.top](https://github.com/ashkulz/committers.top) (MIT License, Copyright (c) 2018 Lauri Piispanen).
