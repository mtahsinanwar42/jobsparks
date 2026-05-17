# Login

## Route

- Path: `/login`
- Access: Public (redirects to `/` if already authenticated)

## Purpose

Authenticate user and establish session via `token` cookie.

## API

- `POST /api/v1/auth/login` → on success: `POST /api/v1/auth/me` (fetch user details)
- Trigger: form submit

## Form Fields

| Field | Type | Required |
|---|---|---|
| Email | text | Yes |
| Password | password | Yes |

Submit disabled while either field is empty or request in flight.

## Behavior

- On success: stores token in `token` cookie → dispatches `setToken` + `setUser` to Redux → navigates to `redirectUrl` query param (if safe path-only URL starting with `/`) or `/`.
- `redirectUrl` safety: must start with `/`, must not start with `//`.
- On error: displays backend error message inline.
- Already-authenticated check: if `token` and `user` both exist in Redux, redirects immediately without showing form.
- Logout redirect: `location.state.fromLogout` triggers `setUser(null)` cleanup on mount.

## States

- Default, Loading (submit in flight), Error
