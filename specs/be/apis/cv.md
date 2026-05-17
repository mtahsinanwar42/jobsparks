# CV Keywords API

Base Path: **/api/v1/cv**

All routes require authentication (Bearer JWT).

---

## Overview

CV keywords drive the job search. The search engine takes the user's top-5 keywords by score, builds a LinkedIn query from them, and ranks results by how many keywords match the job listing. Managing keywords well directly affects search quality.

### Keyword Object

```json
{
  "id": 1,
  "userId": 42,
  "keyword": "python",
  "category": "language",
  "score": 3,
  "createdAt": "2026-05-17T10:00:00.000Z",
  "updatedAt": "2026-05-17T10:00:00.000Z"
}
```

### Category Values

| value | meaning |
|---|---|
| `language` | Programming/query language (e.g. python, sql) |
| `tool` | Framework, platform, or tool (e.g. docker, react) |
| `domain` | Domain or methodology (e.g. machine learning, devops) |
| `skill` | Other skill (manually assigned) |

### Score

Integer 0–5. Higher score = more weight in job search ranking and keyword selection. Default is `0`.

---

## 1. Get Keywords

**GET /keywords**
Access: Authenticated

Returns all CV keywords for the logged-in user. Supports advanced query params.

### Request Params

Optional:

- select _(fields to display)_
- sort _[e.g. -score]_
- limit _(default 10)_
- page _(default 1)_
- paginate _(default true)_

Example:

```perl
/api/v1/cv/keywords?sort=-score&paginate=false
```

---

## 2. Replace Keywords

**PUT /keywords**
Access: Authenticated

Replaces the user's entire keyword set atomically: validates all items first, then deletes existing keywords, then inserts the new set. Request body must be a non-empty array.

### Request Body

Array of keyword objects. Each item:

Required:

- keyword (string) — normalized to lowercase; must be unique within the array
- category (string) — one of: `language`, `tool`, `domain`, `skill`

Optional:

- score (integer 0–5, default 0)

Example:

```json
[
  { "keyword": "Python", "category": "language", "score": 5 },
  { "keyword": "docker", "category": "tool", "score": 3 },
  { "keyword": "machine learning", "category": "domain", "score": 4 }
]
```

Response (success):

- `success: true`
- `data` (array of created keyword objects)

### Notes

- All validation runs before any DB writes. A single invalid item aborts the entire request.
- Duplicate keywords within the array are rejected with `400`.
- Existing keywords are fully replaced — omitting a keyword removes it.

---

## 3. Delete All Keywords

**DELETE /keywords**
Access: Authenticated

Deletes all CV keywords for the logged-in user.

Response (success):

- `success: true`
- `data: { "deleted": 12 }`

---

## 4. Extract Keywords from CV

**POST /keywords-extraction**
Access: Authenticated

Reads the user's linked CV file (PDF or DOCX), scans it against built-in lists of languages, tools, and domains, and stores matched keywords with score `0`.

### Prerequisites

1. CV file uploaded via `POST /api/v1/files/upload/cvs`
2. CV linked to profile via `PUT /api/v1/auth/me/details` with `cvFilePath`

### Request Body

None

Response (success):

- `success: true`
- `data: { "extracted": 18 }`

### Notes

- Already-existing keywords are silently skipped (no duplicates inserted).
- All extracted keywords start with score `0`. Boost scores via `PUT /keywords`.
- Category is auto-assigned (`language`, `tool`, or `domain`) based on which list matched.
- The `skill` category is only available when setting keywords manually via `PUT /keywords`.
