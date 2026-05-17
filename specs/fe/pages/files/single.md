# Assets — Details

## Route

- Path: `/assets/:fileId`
- Access: ADMIN

## Purpose

View metadata for one uploaded asset file. Download the file.

## API

- `GET /api/v1/files/:id` — load metadata
- `GET /api/v1/files/download?path=<storageKey>` — triggered by Download button (blob download)

## Displayed Fields

Name, Storage Key, Size, MIME type, SHA256, Uploaded By, Created At

## States

- Loading (fetch), Error, Not Found, View
