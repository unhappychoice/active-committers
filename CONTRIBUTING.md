# Contributing

Thanks for your interest in Active Committers! Bug reports, new locations and improvements are all welcome.

## Setup

Requires Node.js 22.13 or later (or 24 and later).

```sh
npm install
npm test
```

## Running locally

`collect` fetches data from GitHub and `render` writes the site. Keep the run small with `LOCATIONS` and `CANDIDATES`:

```sh
GITHUB_TOKEN=$(gh auth token) LOCATIONS=japan CANDIDATES=30 npm run collect
LOCATIONS=japan npm run render
npx serve site   # or any static file server
```

| Variable | Default | Meaning |
|---|---|---|
| `GITHUB_TOKEN` | – | Token used for the GitHub GraphQL API (required for `collect`) |
| `LOCATIONS` | all | Comma-separated location slugs |
| `CANDIDATES` | `1000` | Users searched per location |
| `BUDGET_MINUTES` | `300` | Time budget for one `collect` run |
| `CONCURRENCY` | `4` | Contribution queries sent at the same time |
| `DATA_DIR` | `data` | Where the collected data is stored |
| `SITE_DIR` | `site` | Where the site is written |
| `SITE_URL` | the GitHub Pages URL | Base URL used in canonical and Open Graph tags |

## Adding a location

Add an entry to [`src/locations.ts`](src/locations.ts):

```ts
{ slug: "spain", title: "Spain", include: ["spain", "españa", "madrid", "barcelona"] },
```

- `slug` is used in page and badge URLs, so keep it lowercase with underscores.
- `include` lists the terms matched against the location on GitHub profiles. Use `+` for spaces (`"new+york"`). Terms starting with a comma (`",+CA"`) are upper-case abbreviations and lose to a city or country name of another location.
- `exclude` (optional) lists terms that rule the location out, for places that share a name (`"el+salvador"` for Brazil's `"salvador"`).
- Add cases to `src/collect/match.test.ts` for any ambiguous names.

The location shows up after the next run has discovered its users and synced their weeks.

## Pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages and pull request titles (`feat: ...`, `fix: ...`, `docs: ...`).
- Run `npm run lint` and `npm test` before opening a pull request. `npm run lint:fix` fixes most style issues.
- See [docs/architecture.md](docs/architecture.md) for how collection, ranking and rendering fit together.
