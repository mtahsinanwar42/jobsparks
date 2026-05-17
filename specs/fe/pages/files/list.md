# Assets — List

## Route

- Path: `/assets`
- Access: ADMIN

## Purpose

Paginated table of uploaded asset files (filtered to `storage/public/assets` bucket).

## API

- `GET /api/v1/files?storageKey[iLike]=storage/public/assets&sort=-createdAt&page=N&limit=N&paginate=true`

## Table Columns

Name, Storage Key, Size, Created At, View action (→ `/assets/:fileId`)

## Navigation

- "New Asset" → `/assets/new`
- "Search" → `/assets/search`
- Row view → `/assets/:fileId`

## States

- Loading, Error, Empty, Populated
