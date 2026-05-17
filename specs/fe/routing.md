# Frontend Routing

Canonical route config source: `frontend/src/routeConfig.tsx`

## Public Routes

- `/` — Homepage
- `/login` — Login
- `/register` — Register
- `/sponsors` — IND Recognised Job Sponsors (NL)

## Authenticated Routes (any logged-in user)

- `/profile` — My Profile (view + edit own details, upload CV/photo)
- `/profile/update-password` — Update Password
- `/keywords` — CV Keywords (view, edit, extract from CV, clear)
- `/jobs` — Redirects to `/jobs/saved`
- `/jobs/saved` — Saved Jobs
- `/jobs/search` — LinkedIn Job Search

## Admin-Only Routes

- `/users` — Users List
- `/users/new` — Create User
- `/users/search` — User Search
- `/users/:userId` — User Details (view + edit)
- `/assets` — Assets List (uploaded files)
- `/assets/new` — Upload Asset
- `/assets/search` — Asset Search
- `/assets/:fileId` — Asset Details

## Utility Routes

- `/unauthorized` — 403 page
- `/404-not-found` — 404 page
- `*` → redirects to `/404-not-found`

## Notes

- `ProtectedRoute` wraps authenticated routes; redirects unauthenticated users to `/login?redirectUrl=<current>`.
- `ProtectedRoute allowedRoles={[UserRole.ADMIN]}` wraps admin routes; redirects non-admin users to `/unauthorized`.
- `/jobs` itself has no content — it always redirects to `/jobs/saved`.
- Forgot-password / reset-password flows exist in `authService` but no frontend route is implemented yet.
