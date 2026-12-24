# ujjwaljain16.me

The source of my engineering portfolio: <https://www.ujjwaljain16.me>

The design idea is "engineering, drawn to scale": each measured result is a band whose full width is the original value and
whose solid part is what remains. Every project claim, decision and
measurement on the site was checked against the repository it came from, and where something is unfinished, unmeasured or
was later found to be wrong, the site says so.

## What is on the site

| Route | What it shows |
| --- | --- |
| `/` | Five results drawn to scale, one missed target, open-source work, writing, about |
| `/projects`, `/projects/[id]` | Projects with the problem, approach, evidence (linked to files) and limitations |
| `/decisions` | Decision records: context, alternatives, what happened, how each was checked |
| `/investigations` | Benchmarks and root-cause analyses with method, result and the source of every number |
| `/deployments` | What is published and where, linked to the related records |
| `/blogs`, `/blogs/[slug]` | Technical write-ups (Markdown) with published and updated dates |
| `/system` | Live GitHub activity (public data only; revalidated every 10 minutes) |
| `/ask` | Chat over the engineering record, backed by Gemini and a public-repository knowledge source |
| `/experiments` | Redirects to `/investigations` |

## Stack

Next.js 16 (App Router, React Server Components, React Compiler), React 19, TypeScript in strict mode, Tailwind CSS 4,
`react-markdown`, the Vercel AI SDK with Gemini for `/api/ask`. There is no database: all content is typed
data in `src/data`, validated at build time.

## Run it

```bash
npm ci
cp .env.example .env.local   # every variable is optional except for /ask
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run validate:data` | Checks projects, records, posts and links (needs Node 22.18+) |
| `npm run sync:github` | Refreshes `src/data/generated/github.json` from the GitHub API (CI does this daily) |
| `npm run check:links` | Checks every link in the data and prints the last good version of a moved file (CI does this weekly) |
| `npm run build` | Production build |

CI (`.github/workflows/ci.yml`) runs typecheck, lint, data validation, the build and a scan for credentials in the build
output.

## Keeping it current without touching it

Two scheduled workflows do the upkeep; nothing here needs a person unless a run fails and emails you.

| Workflow | When | What it does |
| --- | --- | --- |
| `sync.yml`, "Sync GitHub data" | daily | Reads my public pull requests and repositories. New merged pull requests appear in "Open source", open ones in "Now", and each project page shows its last commit. If the data changed it runs typecheck, lint, validation, tests and the build, and only then commits to `main`, which deploys. An unchanged week still gets a new timestamp, which keeps the schedule alive |
| `links.yml`, "Check links" | Mondays | Checks every link in the data (evidence commits and files, pull requests, live deployments) and fails with the dead ones, plus the last commit that still had a moved file |

What is generated and what is not: the pull request list, the "Just merged" and "In review" items, star counts and last-commit
dates come from GitHub and are never edited by hand (`src/data/generated/`). A new contribution shows its own title and the
first paragraph of its own description; add an entry to `CURATED` in `src/data/openSource.ts` only if you want to word it better.
Contributions are listed only for public projects with at least 20 stars, and `DENY_REPOS` in `scripts/lib/github-sync.mjs` is the
explicit exclusion list, so course and team repositories never appear. Records, project write-ups and the hand-written "Now" items
are claims a person checked and stay manual; the weekly link check is what notices when their evidence moves.

## Environment variables

| Variable | Used by | Notes |
| --- | --- | --- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | `/api/ask` | Server only |
| `DEVIN_API_KEY` | `/api/ask` | Server only; optional. Repository notes for code-level questions. Without it, answers come from the checked portfolio alone |
| `GITHUB_TOKEN` | `/system` | Optional; a token with no permissions, only to raise the rate limit |
| `NEXT_PUBLIC_SITE_URL` | canonical URL, sitemap, share images | Optional, public by design. An https origin with no path, for example `https://www.ujjwaljain16.me`, which is also what it falls back to when unset or invalid. Read at build time, so redeploy after changing it |

The only `NEXT_PUBLIC_` variable is the public site URL, so no secret can reach the client bundle.

### Moving to another domain

1. In Vercel, add the domain to the project (Settings, Domains) and set it as the primary domain. Vercel shows the DNS records to create; the registrar's DNS panel is where they go.
2. Set `NEXT_PUBLIC_SITE_URL` to the new origin in the project's environment and redeploy.
3. Keep the old `*.vercel.app` address as a redirect to the new domain so existing links keep working.

## How the content is kept honest

- `src/data/projects.ts`, `records.ts`, `openSource.ts` and `blogPosts.ts` are the only sources of content.
- `scripts/validate-data.mjs` fails CI on missing fields, evidence links to hosts that are not allowed, records
  without at least two pieces of evidence, or dates that do not parse.
- Decision and investigation records say whether the reasoning was written down at the time or reconstructed from history,
  and whether the numbers were measured or reproduced.
- Where a project used an AI coding assistant, the project page says so.

## `/api/ask`

A POST endpoint that streams a Gemini answer. Requests are limited to 32 KB, 24 messages and 500 characters per question,
and rate limited per IP and globally (in memory, so per server instance). Only the text of user messages is used.

The answer is built from three sources. The **checked portfolio** (every project, decision, investigation, post and
open-source entry) is the model's index of everything, plus full detail for the parts a question is about, so there
is no search step to get wrong. **Personal context** (`src/data/about.ts`) is a short, self-reported "how I think" section,
kept separate and never treated as evidence for a technical claim. **Repository notes** come from the Devin wiki service,
only for the one or two repositories the question names, and are labelled unchecked: they can repeat outdated README
claims. When sources disagree the checked portfolio wins. The answer links to portfolio pages, and any link that is not
a real page is shown as plain text.

`src/data/about.ts` is public: it is sent to the model with every question and is servable to any visitor who asks. It
ships with placeholder text (`npm run validate:data` warns until it is replaced) and is meant to be curated by hand, not
generated from a personal data export; see the comment at the top of the file for what to leave out.

`npm run eval:ask` runs eleven fixed questions against a running site, including the ones where a repository's docs are
wrong, and checks the answers. It calls the real model, so it is a manual check and not part of CI.

## Layout

See [ARCHITECTURE.md](ARCHITECTURE.md).
