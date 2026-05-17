# Assets — New Upload

## Route

- Path: `/assets/new`
- Access: ADMIN

## Purpose

Upload a file to the `assets` bucket (`storage/public/assets`).

## API

- `POST /api/v1/files/upload/assets` (multipart, field `file`)

## Behaviour

- Upload begins immediately on file select (no deferred submit).
- Success state shows uploaded file summary (name, size, storageKey).
- "Close" after success navigates to `/assets`.
- Error shown inline.

## States

- Default (file picker), Uploading, Success, Error
