# Update Password

## Route

- Path: `/profile/update-password`
- Access: Authenticated

## Purpose

Change own account password.

## API

- `PUT /api/v1/auth/me/password`
- Payload: `{ currentPassword, newPassword }`
- Trigger: form submit

## Form Fields

| Field | Type | Required | Validation |
|---|---|---|---|
| Current Password | password | Yes | non-empty |
| New Password | password | Yes | strength score ≥ 4 (via `PasswordInput` component) |
| Confirm New Password | password | Yes | must match new password |

## Behavior

- Password strength shown inline (PasswordInput component); score < 4 = invalid.
- On success: success toast → navigates to `/` after 500ms delay.
- On error: error message shown inline.

## States

- Default, Loading (submit), Error
