# Home

## Route

- Path: `/`
- Access: Public

## Purpose

Landing page. Shows hero, feature cards, and CTA. Entry point for unauthenticated visitors.

## Composition

- Hero section: tagline, gradient headline, CTA buttons
- Features grid: 4 cards — Upload CV, Smart Job Search, Visa Sponsor Filter, Save Jobs
- CTA section (unauthenticated only): "Ready to spark your job search?" card with Register button

## Behavior

- Authenticated: hero shows "Go to My Profile" button linking to `/profile`. CTA section hidden.
- Unauthenticated: hero shows "Get Started" (`/register`) and "Sign In" (`/login`). CTA section visible.
- Auth state read from Redux `state.auth.user`.

## API Usage

None — no direct API calls.
