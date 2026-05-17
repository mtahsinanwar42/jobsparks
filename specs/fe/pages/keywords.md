# CV Keywords

## Route

- Path: `/keywords`
- Access: Authenticated

## Purpose

Manage CV keywords used to power LinkedIn job search. Keywords have a category and a score; top-5 by score are sent to the search engine.

## API

- `GET /api/v1/cv/keywords?paginate=false&sort=-score` — load keywords on mount
- `PUT /api/v1/cv/keywords` — replace all keywords (save)
- `DELETE /api/v1/cv/keywords` — delete all keywords
- `POST /api/v1/cv/keywords-extraction` — extract keywords from CV file

## Layout

Single card with header (keyword count badge, action buttons) and body (view or edit table).

## Modes

### View Mode

Table columns: `#`, Keyword, Category (coloured badge), Score. Read-only rows.

Header actions:
- "Extract from CV" button (only if user has a CV file uploaded, i.e. `userData.cvFilePath` truthy)
- Edit icon → enters Edit Mode
- Trash icon → opens Clear All confirmation dialog (disabled if no keywords)

### Edit Mode

Table columns: `#`, Keyword input, Category select, Score select (0–5), Remove (X) button.

- Duplicate detection: highlights all rows sharing the same normalised keyword; shows inline error.
- A row is valid if: keyword non-empty, category selected, not a duplicate.
- Form valid only if all rows are valid and at least one row exists.
- "Add New" button appends an empty row.
- "Clear All" (in edit mode) wipes rows locally without API call.
- Save: `PUT /cv/keywords` → refetch → exit edit mode → success toast.
- Cancel: restores rows to last-fetched state.

## Extract from CV

- Calls `POST /cv/keywords-extraction` → refetch keywords → shows toast: "Extracted N keyword(s) from CV."
- Only shown in view mode when user has a CV file.

## Clear All (confirmation dialog)

- Calls `DELETE /cv/keywords` → clears rows → shows toast: "Cleared N keyword(s)."
- Opens from Trash icon in view mode header.

## States

- Loading (initial fetch), View, Edit, Busy (save/delete/extract in flight — overlay shown)

## Categories

| Value | Label | Badge colour |
|---|---|---|
| `language` | Language | Indigo |
| `tool` | Tool | Emerald |
| `domain` | Domain | Violet |
| `skill` | Skill | Amber |
