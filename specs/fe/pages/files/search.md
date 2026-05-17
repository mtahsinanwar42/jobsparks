# Assets — Search

## Route

- Path: `/assets/search`
- Access: ADMIN

## Purpose

Advanced search across all uploaded files with filter fields.

## API

- `GET /api/v1/files?name[iLike]=...&storageKey[iLike]=...&createdAt[gte]=...&createdAt[lte]=...&sort=-createdAt&page=N&limit=N&paginate=true`

## Search Filter Fields

| Field | Type | Backend param |
|---|---|---|
| Name | text | `name[iLike]` |
| Storage Key | text | `storageKey[iLike]` |
| Created At From | date | `createdAt[gte]` |
| Created At To | date | `createdAt[lte]` (appends `T23:59:59`) |

## Behaviour

- Results not shown until first search submitted.
- Pagination resets on new search.
- Table and row navigation same as `/assets`.

## States

- No search yet, Loading, Error, Empty, Results
