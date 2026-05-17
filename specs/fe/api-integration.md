# Frontend API Integration

## Backend Base URL

- Config source: `frontend/src/config/config.ts`
- Env var: `VITE_BACKEND_BASE_URL` (Vite requires `VITE_` prefix)
- Default fallback: `http://localhost:5100`
- HTTP client: `frontend/src/services/api.ts` (`BaseApiService` class)
- Auth: `Authorization: Bearer <token>` header, token read from `token` cookie via `js-cookie`

## Service → Backend Mapping

| Service | File | Endpoints |
|---|---|---|
| `authService` | `services/authService.ts` | `POST /auth/login`, `POST /auth/register`, `GET /auth/me`, `PUT /auth/me/details`, `PUT /auth/me/password`, `POST /auth/forgotPassword`, `PUT /auth/resetPassword/:token` |
| `userService` | `services/userService.ts` | `GET /users`, `GET /users/:id`, `PUT /users/:id`, `POST /users`, `GET /reference-data/countries` |
| `fileService` | `services/fileService.ts` | `GET /files`, `GET /files/:id`, `POST /files/upload/:bucket`, `GET /files/download?path=`, static metadata fetch |
| `cvService` | `services/cvService.ts` | `GET /cv/keywords`, `PUT /cv/keywords`, `DELETE /cv/keywords`, `POST /cv/keywords-extraction` |
| `jobService` | `services/jobService.ts` | `GET /jobs/search`, `GET /jobs`, `POST /jobs`, `DELETE /jobs/:id`, `DELETE /jobs` |
| `referenceDataService` | `services/referenceDataService.ts` | `GET /reference-data/job-sponsors` |

## Token Handling

- Login stores token in `token` cookie (7-day expiry, `secure`, `sameSite: lax`).
- `BaseApiService` checks token expiry via `utils/tokenValidator.ts` before authenticated requests.
- On 401 response: cookie is removed and `onUnauthorized` callback fires (dispatches logout).
- Redux store (`stores/authSlice.ts`) holds `{ token, user, isLoading }`.

## File Upload Pattern

- `fileService.uploadFile(bucket, FormData)` → `POST /files/upload/:bucket` (multipart, no `Content-Type` header set — browser sets boundary).
- `fileService.downloadFile(storageKey)` → `GET /files/download?path=<encoded>` → blob URL → auto-click download.
- `fileService.getMetadataFile(path)` → GET against origin (not `/api/v1`), used for JSON metadata files in `storage/public/assets/`.

## Static File Serving

- Profile photos served at `{origin}/{storageKey}` — e.g. `http://localhost:5100/storage/public/profile_photos/...`
- No auth required for public bucket files.
