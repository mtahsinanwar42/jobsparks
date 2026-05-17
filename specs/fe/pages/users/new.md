# Users — Create

## Route

- Path: `/users/new`
- Access: ADMIN

## Purpose

Create a new user account (any role, any status).

## API

- `GET /api/v1/reference-data/countries` — country dropdown
- `POST /api/v1/files/upload/profile_photos` — immediate on photo select
- `POST /api/v1/files/upload/cvs` — immediate on CV select
- `POST /api/v1/users` — submit

## Form Fields

| Field | Required | Notes |
|---|---|---|
| First Name | Yes | |
| Last Name | Yes | |
| Email | Yes | email regex |
| Password | Yes | strength score ≥ 4 |
| Confirm Password | Yes | must match |
| Phone | No | intl format regex if provided |
| Country | Yes | searchable select from countries list |
| Institution | Yes | |
| Occupation | Yes | |
| LinkedIn URL | No | linkedin.com/in/ regex if provided |
| Status | Yes | select: INACTIVE, ACTIVE |
| Roles | Yes | checkboxes: USER, ADMIN (ADMIN exclusive — selecting ADMIN clears others) |
| Profile Photo | No | upload → `photoFilePath` storageKey |
| CV | No | upload → `cvFilePath` storageKey |

Files upload immediately on select (not deferred to submit).

## Behavior

- On success: success toast → navigate to `/users`.
- On error: error message inline.
- Cancel → `/users`.

## States

- Default, Loading (submit), Error
