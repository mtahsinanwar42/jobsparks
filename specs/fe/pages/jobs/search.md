# Job Search

## Route

- Path: `/jobs/search`
- Access: Authenticated

## Purpose

Search LinkedIn jobs using top CV keywords as automatic query terms. Filter and save results.

## API

- `GET /api/v1/jobs/search?location=&postedAtRange=&...` — execute search
- `GET /api/v1/jobs?paginate=false&sort=-createdAt` — load saved jobs (shared with saved tab, for save/unsave state tracking)
- `POST /api/v1/jobs` — save a job from results
- `DELETE /api/v1/jobs/:id` — unsave a job from results (confirmation dialog)

## Layout

Sidebar + content grid (sidebar shared with `/jobs/saved`; active tab = `search`).

Info banner: "Your top highest-scored CV keywords are automatically used..." with link to `/keywords`.

Search form + results below.

## Search Form

| Field | Type | Required | Default |
|---|---|---|---|
| Location | text | Yes | "Netherlands" |
| Posting Date | select | Yes | "7" (Last 7 Days) |
| Title | text | No | "" |
| Company | text | No | "" |
| Registered Sponsor | select | No | No Preference |
| Work Arrangement | select | No | No Preference |
| Sort By | radio | Yes | "relevant" |

Posting date options: 1 (Last 24 Hours), 7 (Last 7 Days), 30 (Last 30 Days).
Registered Sponsor options: No Preference, Yes.
Work Arrangement options: No Preference, On-Site, Hybrid, Remote.
Sort options: `relevant`, `recent`.

Submit disabled if Location empty.

## Search Behaviour

- On submit: clears previous results, resets page to 1, sends search params to `GET /jobs/search`.
- Results accumulated: page 1 replaces results; page > 1 appends.
- "See More" button increments page by 1 if `hasMore` (previous page returned > 0 results).
- React Query key: `["jobs-search", searchParams, searchPage]`; stale time 60s.
- Reset button: clears form to defaults and clears results.

## Result Cards

Fields: Title (clickable → opens LinkedIn URL in new tab), Company, Location, Registered Sponsor (`Yes` / `Not Known`), Posted Date. Star icon (hollow = unsaved, filled = saved).

Save/unsave state derived from `savedJobsMap` (Map of `linkedinJobId → DB id` from saved jobs response).

## Save / Unsave

- Save: `POST /jobs` with `{ linkedinJobId, title, company, location, url, postedAt }`.
- Unsave from search tab: opens Remove single confirmation dialog → `DELETE /jobs/:id`.

## States

- No search yet (form only), Loading, Error, Empty results, Results list
