<p align="center">
  <img src="assets/logo.svg" alt="Active Committers logo" width="96" height="96">
</p>

<h1 align="center">Active Committers</h1>

<p align="center">
  The most active GitHub users by location over the last 52 weeks.<br>
  <strong>Every commit counts.</strong> Everyone is ranked by what they actually did.
</p>

<p align="center">
  <a href="https://unhappychoice.github.io/active-committers/"><strong>View the rankings →</strong></a>
</p>

<p align="center">
  <img src="assets/og.png" alt="Active Committers" width="720">
</p>

## Why

Commit and contribution rankings are a fun way to find people who build a lot in your area. With AI coding agents, the most active developers now produce far more than they used to, and some rankings respond by leaving out anyone above a fixed yearly count.

Active Committers doesn't. The top of each list shows the people who actually did the most, however they work.

## Rankings

Each location has three tabs, all covering the last 52 weeks:

| Tab | What it counts |
|---|---|
| **Public commits** | Commits to public repositories |
| **Public contributions** | Commits, issues, pull requests and reviews in public repositories |
| **All contributions** | Public contributions plus private ones, for users who show private contributions on their profile |

Locations: Japan, United States, India, China, Germany, United Kingdom, France, Brazil, Canada and South Korea. More can be added in [`src/locations.ts`](src/locations.ts).

## Badge

Show your rank on your profile README:

```markdown
[![Active Committers](https://unhappychoice.github.io/active-committers/badges/japan/YOUR_LOGIN.svg)](https://unhappychoice.github.io/active-committers/japan.html#YOUR_LOGIN)
```

Replace `japan` with your location's slug, and add `_public` or `_private` for the other tabs (for example `japan_private`). Users who are tracked but outside the top 256 get an "unranked" badge.

## How it works

1. **Discovery, weekly.** For each location, search for the 1,000 most followed users whose profile location matches it.
2. **Sync, daily.** Contributions are stored per week (Monday to Sunday, UTC). A new user gets all 52 weeks once. After that only the latest two weeks are fetched again, which keeps daily updates small enough for GitHub's API limits.
3. **Ranking.** Each tab sums the last 52 weeks and lists the top 256 users.

Everything runs on GitHub Actions and is published with GitHub Pages. The collected data lives on the [`data`](https://github.com/unhappychoice/active-committers/tree/data) branch, which keeps a single commit.

## FAQ

**Why am I not listed?**
Your profile needs a location that matches one of the supported locations, and you need to be among its 1,000 most followed users. New users show up after the next weekly discovery and a full sync.

**Why is my count different from my GitHub profile?**
The rankings use whole weeks in UTC, while your profile uses your own time zone and a rolling year.

**Are private contributions included?**
Only in the All contributions tab, and only if you've turned on "Private contributions" on your GitHub profile.

**How do I request a new location?**
Open an issue or a pull request that adds it to [`src/locations.ts`](src/locations.ts).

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
| `CANDIDATES` | `1000` | Users searched per location |
| `BUDGET_MINUTES` | `300` | Time budget for one `collect` run |
| `DATA_DIR` / `SITE_DIR` | `data` / `site` | Where data is read from and the site is written to |

The workflow uses the `COLLECTOR_TOKEN` secret when it's set, and the workflow's `GITHUB_TOKEN` otherwise.

## Credits

Location search terms come from [committers.top](https://github.com/ashkulz/committers.top) (MIT License, Copyright (c) 2018 Lauri Piispanen).

## License

[MIT](LICENSE)
