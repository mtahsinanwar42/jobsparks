# Recognised Job Sponsors (NL)

## Route

- Path: `/sponsors`
- Access: Public

## Purpose

Browse the IND-recognised organisations authorised to sponsor skilled workers in the Netherlands. Sourced from the backend's cached reference data.

## API

- `GET /api/v1/reference-data/job-sponsors` — load sponsors list (via `referenceDataService.getJobSponsors`)

## Layout

- Page title + subtitle
- Search input (client-side filter)
- Count badge: "Showing X / Y organisations" or "Showing X of Y organisations"
- Grid of sponsor cards (3 columns on large screens)

## Behaviour

- Default: shows first 100 sponsors (`PAGE_SIZE = 100`).
- With search query: shows all matching sponsors (no pagination cap).
- Filter is case-insensitive substring match on organisation name.
- X button in search input clears the query.
- Empty search result: "No sponsors match '…'" message.
- Error state: "Failed to load sponsors. Please try again later."

## States

- Loading, Error, Empty search match, Populated
