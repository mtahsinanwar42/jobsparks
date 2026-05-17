# Register

## Route

- Path: `/register`
- Access: Public (redirects to `/` if already authenticated)

## Purpose

Create a new USER account.

## API

- `GET /api/v1/reference-data/countries` — populate country dropdown (via `userService.getCountries`)
- `POST /api/v1/auth/register` — submit registration
- Trigger: form submit

## Form Fields

| Field | Type | Required | Validation |
|---|---|---|---|
| First Name | text | Yes | non-empty |
| Last Name | text | Yes | non-empty |
| Email | text | Yes | email regex |
| Password | password | Yes | strength score ≥ 4 |
| Confirm Password | password | Yes | must match password |
| Phone | tel | No | intl format regex if provided |
| Country | searchable select | Yes | from countries list |
| Institution | text | Yes | non-empty |
| Occupation | text | Yes | non-empty |
| LinkedIn URL | text | No | linkedin.com/in/ regex if provided |

Roles are hardcoded to `["USER"]` — not user-selectable.

## Behavior

- Password strength shown via `PasswordInput` component (score < 4 = invalid).
- On success: shows success toast → navigates to `/login`.
- On error: displays backend error message inline.
- Already-authenticated redirect on mount (via `useEffect` watching Redux `user`).

## States

- Default, Loading (submit), Error
