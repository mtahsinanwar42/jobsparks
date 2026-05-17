# Users — Search

## Route

- Path: `/users/search`
- Access: ADMIN

## Purpose

Advanced search across all users with multiple filter fields. Results shown in paginated table same as `/users`.

## API

- `GET /api/v1/users?firstName[iLike]=...&lastName[iLike]=...&...&sort=-createdAt&page=N&limit=N&paginate=true`
- Status update (via `StatusUpdateModal`): `PUT /api/v1/users/:id/status`

## Search Filter Fields

| Field | Type | Backend param |
|---|---|---|
| First Name | text | `firstName[iLike]` |
| Last Name | text | `lastName[iLike]` |
| Email | text | `email[iLike]` |
| Institution | text | `institution[iLike]` |
| Occupation | text | `occupation[iLike]` |
| Created At From | date | `createdAt[gte]` |
| Created At To | date | `createdAt[lte]` (appends `T23:59:59`) |
| Roles | checkboxes (multi) | `roles[contains]` |
| Status | checkboxes (multi) | `status[in]` |

## Behaviour

- Search executes on form submit; results not shown until first submit.
- Pagination resets to page 1 on new search.
- Table and status update modal same as `/users`.

## States

- No search yet, Loading (search), Error, Empty, Results
