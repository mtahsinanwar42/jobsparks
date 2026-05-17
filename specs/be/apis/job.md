# Job API

Base Path: **/api/v1/jobs**

All routes require authentication (Bearer JWT).

---

## How Job Search Works

The search is keyword-driven. Before searching, the user must have CV keywords stored (see [CV Keywords API](cv.md)).

**Search pipeline:**

1. Load user's CV keywords, sorted by score descending.
2. Take top-5 keywords and join them into a LinkedIn query string.
3. Query LinkedIn's job search (scrape) with the keyword string + any filters you pass.
4. Fetch two LinkedIn pages in parallel (~20 results total per `page` call).
5. Score each result: +score per keyword that appears in the job title, company, or location.
6. Apply server-side text filters (`title`, `company`, `registered_sponsor`).
7. Sort results by `matchScore` descending.
8. Return results — not persisted yet; call `POST /` to save any you want to track.

**Full workflow:**

```
1. POST /api/v1/files/upload/cvs          — upload CV file
2. PUT  /api/v1/auth/me/details            — link CV (cvFilePath)
3. POST /api/v1/cv/keywords-extraction     — auto-extract keywords
4. PUT  /api/v1/cv/keywords                — boost scores for primary skills
5. GET  /api/v1/jobs/search                — search LinkedIn jobs
6. POST /api/v1/jobs                       — save a job to track it
7. PUT  /api/v1/jobs/:id                   — update status as you progress
```

---

## Search Result Object

Returned by `GET /search`. Not persisted.

```json
{
  "linkedinJobId": "1234567890",
  "title": "Software Engineer",
  "company": "Acme Corp",
  "location": "Amsterdam, Netherlands",
  "postedAt": "2026-05-10",
  "url": "https://www.linkedin.com/jobs/view/software-engineer-at-acme-corp-1234567890",
  "matchScore": 18,
  "isRegisteredSponsor": true,
  "isSaved": false
}
```

| field | description |
|---|---|
| `linkedinJobId` | LinkedIn numeric job ID (use this to save the job) |
| `matchScore` | Sum of scores of CV keywords found in title/company/location |
| `isRegisteredSponsor` | `true` if company is on the IND public register of recognised sponsors |
| `isSaved` | `true` if you already saved this job |

---

## Saved Job Object

Returned by save/get/update endpoints.

```json
{
  "id": 7,
  "linkedinJobId": "1234567890",
  "title": "Software Engineer",
  "company": "Acme Corp",
  "location": "Amsterdam, Netherlands",
  "url": "https://www.linkedin.com/jobs/view/...",
  "description": "",
  "status": 1,
  "registeredSponsor": true,
  "notes": "Looks promising, applied via LinkedIn",
  "savedBy": 42,
  "postedAt": "2026-05-10T00:00:00.000Z",
  "createdAt": "2026-05-17T10:00:00.000Z",
  "updatedAt": "2026-05-17T10:00:00.000Z"
}
```

### Job Status Values

| value | meaning |
|---|---|
| 1 | SAVED |
| 2 | APPLIED |
| 3 | INTERVIEW |
| 4 | OFFER |
| 5 | REJECTED |

---

## 1. Search Jobs

**GET /search**
Access: Authenticated

### Request Params

Optional:

- location (string) — city or country (e.g. `Amsterdam`, `Netherlands`)
- postedAtRange (integer, days) — `1` → past 24 h; `2–7` → past week; `8+` → past month
- remoteFilter (string) — `remote` | `hybrid` | `on-site`
- sortBy (string) — `recent` | `relevant` (default: LinkedIn relevance)
- page (integer, default 1) — LinkedIn page; each page returns ~20 results
- title (string) — server-side contains filter on job title
- company (string) — server-side contains filter on company name
- registered_sponsor (`yes`) — only show IND-registered visa sponsors

Example:

```perl
/api/v1/jobs/search?location=Netherlands&postedAtRange=7&remote=hybrid&registered_sponsor=yes&page=1
```

Response (success):

```json
{
  "success": true,
  "count": 14,
  "data": [ /* array of search result objects */ ]
}
```

### Notes

- Returns `400` if user has no CV keywords stored.
- Returns `502` if LinkedIn scrape fails (rate limit, network, etc.).
- Results are not paginated by the API — the full page result is returned; use `page` to advance.
- `title` and `company` filter on the already-returned results (client-side post-filter), not LinkedIn.
- Score of `0` means no keywords matched — job is still returned; consider boosting keyword scores.

---

## 2. List Saved Jobs

**GET /**
Access: Authenticated

Returns the logged-in user's saved jobs. Supports advanced query params. `savedBy` is automatically injected and cannot be overridden.

### Request Params

Optional:

- select _(fields to display)_
- sort _[e.g. -createdAt]_
- limit _(default 10)_
- page _(default 1)_
- paginate _(default true)_
- status _(filter by status integer)_

Example:

```perl
/api/v1/jobs?sort=-createdAt&status=2&limit=20
```

---

## 3. Save Job

**POST /**
Access: Authenticated

Persists a job to the user's saved list. Use the `linkedinJobId` from a search result.

### Request Body

Required:

- linkedinJobId (string)
- title (string)
- company (string)
- location (string)
- url (string)

Optional:

- notes (string)
- postedAt (ISO date string)

Example:

```json
{
  "linkedinJobId": "1234567890",
  "title": "Software Engineer",
  "company": "Acme Corp",
  "location": "Amsterdam, Netherlands",
  "url": "https://www.linkedin.com/jobs/view/software-engineer-at-acme-corp-1234567890",
  "notes": "Looks promising",
  "postedAt": "2026-05-10"
}
```

Response (success):

- `success: true`
- `data` (saved job object)
- HTTP 201

### Notes

- Saving the same `linkedinJobId` twice returns `400`.
- `registeredSponsor` is resolved automatically from the IND sponsor list; not a request field.
- `status` defaults to `1` (SAVED).

---

## 4. Get Saved Job

**GET /:id**
Access: Authenticated

### Path Variables

Required:

- id

Response (success):

- `success: true`
- `data` (saved job object)

---

## 5. Update Saved Job

**PUT /:id**
Access: Authenticated

Updates `notes` and/or `status` of a saved job.

### Path Variables

Required:

- id

### Request Body

Optional:

- notes (string)
- status (integer) — must be one of: 1, 2, 3, 4, 5

Example:

```json
{
  "status": 2,
  "notes": "Applied 17 May. Recruiter: Jane Doe"
}
```

Response (success):

- `success: true`
- `data` (updated saved job object)

---

## 6. Delete Saved Job

**DELETE /:id**
Access: Authenticated

### Path Variables

Required:

- id

Response (success):

- `success: true`
- `data: {}`

---

## 7. Delete All Saved Jobs

**DELETE /**
Access: Authenticated

Deletes all saved jobs for the logged-in user.

Response (success):

- `success: true`
- `data: { "deleted": 5 }`
