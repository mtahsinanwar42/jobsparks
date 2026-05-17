# Backend API Spec (As Implemented)

Base prefix: `/api/v1`

## Route Groups

- `auth` -> `/auth`
- `files` -> `/files`
- `reference data` -> `/reference-data`
- `users` -> `/users`
- `cv` -> `/cv`
- `jobs` -> `/jobs`

## Notes

- This folder is the canonical API documentation for the current codebase.
- Auth model is JWT bearer token in `Authorization` header for protected routes.
- Most list endpoints support standard advanced query params (`select`, `sort`, `page`, `limit`, `paginate`, filter operators).
- For response/error shape details, refer to each API file and backend middleware/services.
