# Saved Jobs

## Route

- Path: `/jobs/saved`
- Access: Authenticated

## Purpose

View and manage jobs the user has bookmarked from search results.

## API

- `GET /api/v1/jobs?paginate=false&sort=-createdAt` — load saved jobs on mount
- `DELETE /api/v1/jobs/:id` — remove single job (after confirmation dialog)
- `DELETE /api/v1/jobs` — remove all saved jobs (after confirmation dialog)

## Layout

Sidebar + content grid (sidebar is shared with `/jobs/search`; active tab = `saved`).

### Job Card

Fields: Title (clickable → opens LinkedIn URL in new tab), Company, Location, Registered Sponsor (`Yes` / `Not Known`), Posted Date. Star icon (filled/yellow) → triggers single unsave confirmation.

## Behavior

- Empty state: icon + "No saved jobs yet" + hint to switch to Search tab.
- List: one card per saved job, numbered, sorted newest first.
- "Remove All" button at bottom of list → opens Remove All confirmation dialog.

## Confirmation Dialogs

- **Remove single**: "Remove from saved jobs?" → confirm calls `DELETE /jobs/:id`.
- **Remove all**: "Permanently remove all your saved jobs?" → confirm calls `DELETE /jobs`.

## States

- Loading (fetch), Error (shows error message), Empty, Populated
