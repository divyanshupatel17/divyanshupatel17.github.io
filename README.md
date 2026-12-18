_Divyanshu Patel — Portfolio_
# divyanshupatel17.github.io

Personal portfolio / landing site for Divyanshu Patel, served from Cloudflare Workers at
[divyanshupatel.com](https://divyanshupatel.com).

_This project uses the template from [github.com/divyanshupatel17/TEMPLATE](https://github.com/divyanshupatel17/TEMPLATE)._

## Details

| Key | Value |
|---|---|
| Website | divyanshupatel.com |
| Platform | Static site (React + Vite) on a Cloudflare Worker |
| Version | 0.1.0 |

## Tech stack

| Layer | Tech |
|---|---|
| Site | React, Vite (static build) |
| Hosting | Cloudflare Worker (`worker/`, `wrangler.jsonc`): static site + `/x` drops, D1, R2 |

## Status

React + Vite scaffold in place. Contact and Footer are merged into one fully built section with
an interactive 3D Moon (Three.js). Home, About, Work, and Achievements remain placeholders,
designed and built one at a time.

## Repository structure

| Path | Contents |
|---|---|
| `src/components/` | `sections/` (page sections), `layout/` (nav, footer), `preview/` (project previews, 3D laptop), `ui/` (small shared pieces) |
| `src/data/` | Projects, journey and profile data |
| `src/hooks/`, `src/lib/` | Hooks and helpers |
| `public/` | Static assets copied as-is |
| `index.html` | Vite entry HTML |
| `design/assets/` | Source photo for the portrait |
| `docs/` | Permanent documentation — see Documentation below |
| `.local/` | Untracked scratch — gitignored, never committed |

## Getting started

1. `npm install`
2. `npm run dev` — local dev server
3. `npm run build` — production build to `dist/`
4. `npm run deploy` — builds and deploys to Cloudflare (or push to `main` once Workers Builds is connected).

## Most important things to know

- The Worker name, account and routes in `wrangler.jsonc` are what keep the domain live; don't rename them.
- Vite's `base` stays `/` (the site is served from the domain root).

## Documentation

| Where | Topic | What |
|---|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Architecture | Page structure, hosting setup |
| [docs/GIT.md](docs/GIT.md) | Git & Releases | Commit tags, branches, PRs, GitHub Release format |
| [docs/ISSUES_AND_LESSONS.md](docs/ISSUES_AND_LESSONS.md) | Lessons | Reusable bug patterns |
| [docs/CHANGELOG.md](docs/CHANGELOG.md) | Changelog | Notable changes per version |
| [AGENTS.md](AGENTS.md) | Agents | Rules for AI agents working in this repo |

## License

See [LICENSE](LICENSE).

## Contact

1. Email: [itzdivyanshupatel@gmail.com](mailto:itzdivyanshupatel@gmail.com)
2. GitHub: [github.com/divyanshupatel17](https://github.com/divyanshupatel17)
