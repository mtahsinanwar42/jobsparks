# Reference Data API

Base Path: **/api/v1/reference-data**

---

## 1. Get Countries

**GET /countries**  
Access: Public

### Notes

- Returns a list of country names (string array) for dropdown usage.
- Data is loaded from countries.txt if available; otherwise fetched from configured Countries URL and stored.

### Response (Example)

```json
{
  "success": true,
  "count": 3,
  "data": ["Afghanistan", "Albania", "Algeria"]
}
```