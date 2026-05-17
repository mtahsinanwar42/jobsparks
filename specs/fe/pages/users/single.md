# Users — Details

## Route

- Path: `/users/:userId`
- Access: ADMIN

## Purpose

View and edit a single user's details (all fields editable). Admin can change roles, status, files.

## API

- `GET /api/v1/users/:id` — load on mount
- `GET /api/v1/reference-data/countries` — country dropdown
- `POST /api/v1/files/upload/profile_photos` — immediate on photo select in edit mode
- `POST /api/v1/files/upload/cvs` — immediate on CV select in edit mode
- `PUT /api/v1/users/:id` — save changes (includes status + roles)
- `GET /api/v1/files/download?path=<storageKey>` — triggered by Download CV button

## Layout

Two-column (same as My Profile):
- Left card: avatar/photo, name (editable), roles, status badge, LinkedIn button, Download CV button
- Right panel: Information card with edit toggle

## Editable Fields (edit mode)

First Name, Last Name, Phone, LinkedIn URL, Institution, Occupation, Country, Status (INACTIVE / ACTIVE / SUSPENDED / DELETED), Roles (USER / ADMIN checkboxes), Profile Photo upload, CV upload, Status Update Notes (if present)

Read-only: Email, Created At

## Behavior

- Files upload immediately on select (not deferred to save).
- Save calls `PUT /users/:id` with full `formData`.
- Cancel restores to fetched user data.
- DELETED users: edit toggle hidden.
- Not found: 404 state with "Back to Users" button.

## States

- Loading (fetch), Error (fetch), Not Found, View, Edit, Loading (save)
