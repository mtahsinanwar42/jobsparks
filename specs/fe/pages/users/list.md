# Users — List

## Route

- Path: `/users`
- Access: ADMIN

## Purpose

Paginated table of all users. Navigate to details or create. Update user status.

## API

- `GET /api/v1/users?sort=-createdAt&page=N&limit=N&paginate=true` — load users
- Status update (via `StatusUpdateModal`): `PUT /api/v1/users/:id/status`

## Table Columns

ID, First Name, Last Name, Email, Roles (badges), Status (badge), Created At, View action (→ `/users/:id`), Status Update action (opens modal)

## Status Update Modal

Opens per-row via refresh icon. Fields:
- Status — select (INACTIVE, ACTIVE, SUSPENDED, DELETED)
- Status Update Notes — text (optional)

On confirm: `PUT /users/:id/status`. Invalidates users query on success.

## Pagination

Client-side controls: page, page size. Default sort: `-createdAt`.

## Navigation

- "New User" → `/users/new`
- "Search" → `/users/search`
- Row view → `/users/:userId`

## States

- Loading, Error, Empty, Populated
