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

Rankings like these are a fun way to find the people who build the most in your area. The top of each list shows the people who actually did the most, however they work.

## Rankings

Each location has three tabs, all covering the last 52 weeks:

| Tab | What it counts |
|---|---|
| **Public commits** | Commits to public repositories |
| **Public contributions** | Commits, issues, pull requests and reviews in public repositories |
| **All contributions** | Public contributions plus private ones, for users who show private contributions on their profile |

Locations: Australia, Brazil, Canada, China, France, Germany, India, Indonesia, Italy, Japan, Mexico, Netherlands, Nigeria, Philippines, Poland, Russia, South Korea, Spain, Taiwan, Turkey, Ukraine, United Kingdom, United States and Vietnam. More can be added in [`src/locations.ts`](src/locations.ts).

## Badge

Show your rank on your profile README:

```markdown
[![Active Committers](https://unhappychoice.github.io/active-committers/badges/japan/YOUR_LOGIN.svg)](https://unhappychoice.github.io/active-committers/japan.html#YOUR_LOGIN)
```

Replace `japan` with your location's slug, and add `_public` or `_private` for the other tabs (for example `japan_private`).

Badges exist for everyone who has been discovered in a location, so check that your login appears on its page first. Users outside the top 256, or no longer among the location's most followed users, get an "unranked" badge instead of a broken image.

## How it works

Once a week, each location's 1,000 most followed users are discovered from their profile location. Every day, their contributions are synced and each tab lists the top 256 over the last 52 weeks. Everything runs on GitHub Actions and is published with GitHub Pages.

## FAQ

**Why am I not listed?**
Your profile needs a location that matches one of the supported locations, and you need to be among its 1,000 most followed users. New users show up after the next weekly discovery and a full sync.

**Why is my count different from my GitHub profile?**
The rankings use whole weeks in UTC, while your profile uses your own time zone and a rolling year. Contributions that land late in an older week (for example, commits pushed long after they were made) are picked up within 28 days.

**Are private contributions included?**
Only in the All contributions tab, and only if you've turned on "Private contributions" on your GitHub profile.

**How do I request a new location?**
Open an issue or a pull request that adds it to [`src/locations.ts`](src/locations.ts).

## Contributing

Bug reports, new locations and improvements are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) to get started, and [docs/architecture.md](docs/architecture.md) for how it works under the hood.

## License

[MIT](LICENSE)
