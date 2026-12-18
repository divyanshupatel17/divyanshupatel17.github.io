# AGENTS.md

Instructions for AI coding assistants working in this repository. Single source of truth;
`CLAUDE.md` only points here.

This project uses the template from [github.com/divyanshupatel17/TEMPLATE](https://github.com/divyanshupatel17/TEMPLATE) —
check there for the current version of universal rules and doc formats before assuming this repo
has drifted from them.

---

## What this is

Personal portfolio / landing site for Divyanshu Patel, built as a static React site and served
on Cloudflare (Worker `divyanshupatel-website` with static assets) at `divyanshupatel.com`.

## Repository layout

```
src/components/sections/          # page sections (hero, work, journey, about, contact)
src/components/layout/            # site nav and footer
src/components/preview/           # project preview frame, viz diagrams, 3D laptop
src/components/ui/                # small shared pieces (icons, reveal, buttons, wordmark)
src/data/                         # projects, journey, profile JSON
src/hooks/  src/lib/              # hooks and helpers
public/                           # static assets copied as-is
index.html                        # Vite entry HTML
worker/                           # Cloudflare Worker: www redirect, /x drops, /admin, /mcp, then static assets
migrations/                       # D1 schema for drops (wrangler d1 migrations apply --remote)
wrangler.jsonc                    # Worker config: assets, D1, R2, vars, routes
design/assets/                    # source photo for the portrait
docs/                             # permanent documentation, see index below
.local/                           # untracked, never committed
```

Build: React + Vite, output as a static bundle (`dist/`) deployed by `npm run deploy` (Wrangler) to Cloudflare.

## Docs index

| Topic | File |
|---|---|
| System design, page structure | `docs/ARCHITECTURE.md` |
| Commit tags, branches, PRs, GitHub Releases | `docs/GIT.md` |
| Reusable bug patterns | `docs/ISSUES_AND_LESSONS.md` |
| Notable changes per version | `docs/CHANGELOG.md` |

## Docs upkeep — do this before finishing any task, not just when asked

- **Stale docs**: if a change invalidates what a doc says, update that doc in the same change.
- **Reusable bug fix**: append one row to `docs/ISSUES_AND_LESSONS.md` in the same change. Skip
  one-off typos; only patterns likely to recur.
- **End of session**: before reporting a task complete, re-check whether anything above applies
  to what you just did. Don't wait to be asked.

## Build and test commands

| Command | Purpose |
|---|---|
| `npm install` | install dependencies |
| `npm run dev` | local dev server |
| `npm run build` | production build to `dist/` |
| `npx tsc --noEmit` (if TypeScript) | type check |
| `npm run lint` | lint |

## Universal rules

- Understand existing code before changing it. Never guess when the answer is in the codebase.
- Smallest correct change. No unrelated refactors, cleanup, or features.
- Fix root causes, not symptoms.
- Ask only when ambiguity could materially change behavior, design, or content.
- Comments: default to none. Add one only for a non-obvious WHY, 2-3 lines max.
- No em/en dash or hyphen in user-facing UI text — reword instead. Code comments are exempt.
- Never commit, push, merge, reset, or delete a branch without asking first — every time, even
  mid-task, even if a prior commit this session was approved.
- `git mv` for moves, so history follows.
- Never discard uncommitted changes. Don't modify unrelated files.
- Never mention Claude, Anthropic, or any AI tool in a commit, PR, or shipped UI string.
- Verification: review `git diff` and open the page in a browser before claiming a visual change
  works.

## Project-specific rules

- Server routes live in `worker/` only, never in the React bundle: `/x` drops, `/api/x`, `/api/upload`,
  `/admin` + `/api/admin` (owner-key session cookie or Cloudflare Access, fails closed) and `/mcp` (bearer tokens; the bot token
  has full drop control except permanent delete, max 5 publishes per 24 h). Secrets are Wrangler secrets, never in the repo.
- Drop files are private in R2 and only leave through signed, expiring links.
- Apart from the Worker, the site is static output only — no client-side data fetching to a
  backend that doesn't exist yet.

## Naming conventions

- Directories: lowercase `snake_case`.
- React components: `PascalCase` filenames; hooks/utilities: `camelCase`.
- Design assets: descriptive, no size suffixes (`icon.png`, not `icon-512.png`).

## Things you must never change automatically

1. **`wrangler.jsonc` `name`, `account_id` and `routes`.** Renaming the Worker or dropping a route
   takes `divyanshupatel.com` offline.
2. **Vite `base` and `assets.directory`.** The site is served from the root `/` out of `dist/`;
   changing either silently breaks every asset link.

## Repository workflow

See `docs/GIT.md` for the full commit/branch/PR/release spec. Summary: never commit without
asking first.
