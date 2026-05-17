# Reset Password / Forgot Password

**Status: NOT IMPLEMENTED**

`authService` has `forgotPassword()` and `resetPassword()` methods wired to backend endpoints, but no frontend pages or routes exist for these flows.

Backend endpoints:
- `POST /api/v1/auth/forgotPassword`
- `PUT /api/v1/auth/resetPassword/:token`
