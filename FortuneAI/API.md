# API Documentation - Fortune AI

Complete API documentation for Fortune AI endpoints.

## Base URL

```
http://localhost:8000/api/v1
```

## Authentication

Authentication uses **Firebase ID tokens**. The frontend signs the user in with
Google (Firebase Auth) and sends the token on every request:

```
Authorization: Bearer <firebase_id_token>
```

The backend verifies the token with `firebase-admin` and resolves the user's `uid`.

| Endpoint | Auth |
|----------|------|
| `POST /fortune` | **Required** — login needed; the saved fortune is tagged with the user's `uid` |
| `GET /history` | **Required** — returns only the authenticated user's fortunes |
| `GET /history/{id}` | **Required** — only the owner can read the fortune |

Missing or invalid token on a protected endpoint returns **401 Unauthorized**.

## Endpoints

### 1. Generate Fortune

Generate a personalized fortune based on user information. Login is required.

**Endpoint:** `POST /fortune`

**Headers (required):**
- `Authorization: Bearer <firebase_id_token>`

**Request Body:**
```json
{
  "name": "John Doe",
  "date_of_birth": "1998-05-01",
  "question": "Will I get promoted this year?"
}
```

**Parameters:**
- `name` (string, required): User's full name (min 2 characters)
- `date_of_birth` (date, required): Date in YYYY-MM-DD format
- `question` (string, required): Fortune telling question (min 5 characters)

**Response (200 OK):**
```json
{
  "summary": "Your future shows promise with new opportunities emerging. Success is achievable through patience and perseverance.",
  "career_outlook": "Career advancement is indicated. Consider developing new skills this year.",
  "financial_outlook": "Financial stability improves gradually. Smart investments yield positive results.",
  "relationship_outlook": "Relationships strengthen through better communication and understanding.",
  "general_advice": "Focus on personal growth and maintain positive energy for best results."
}
```

**Error Response (400 Bad Request):**
```json
{
  "detail": "name must be at least 2 characters"
}
```

**Error Response (401 Unauthorized):**
```json
{
  "detail": "Missing authentication token"
}
```

**Error Response (500 Internal Server Error):**
```json
{
  "detail": "Failed to generate fortune"
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:8000/api/v1/fortune \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $FIREBASE_ID_TOKEN" \
  -d '{
    "name": "John Doe",
    "date_of_birth": "1998-05-01",
    "question": "Will I get a promotion this year?"
  }'
```

---

### 2. Get Fortune History

Retrieve the list of fortunes belonging to the authenticated user.

**Endpoint:** `GET /history`

**Headers (required):**
- `Authorization: Bearer <firebase_id_token>`

**Query Parameters:**
- `limit` (integer, optional, default=10): Max 100 records per request (1-100)
- `offset` (integer, optional, default=0): Pagination offset (0+)

**Error Response (401 Unauthorized):**
```json
{
  "detail": "Missing authentication token"
}
```

**Response (200 OK):**
```json
[
  {
    "id": "abc123def456",
    "name": "John Doe",
    "date_of_birth": "1998-05-01",
    "question": "Will I get promoted this year?",
    "created_at": "2026-06-18T15:30:00"
  },
  {
    "id": "xyz789uvw012",
    "name": "Jane Smith",
    "date_of_birth": "1995-03-15",
    "question": "What about my career?",
    "created_at": "2026-06-18T14:20:00"
  }
]
```

**Error Response (500 Internal Server Error):**
```json
{
  "detail": "Failed to fetch history"
}
```

**Example cURL:**
```bash
# Get first 10 records
curl http://localhost:8000/api/v1/history \
  -H "Authorization: Bearer $FIREBASE_ID_TOKEN"

# Get 20 records starting from offset 10
curl "http://localhost:8000/api/v1/history?limit=20&offset=10" \
  -H "Authorization: Bearer $FIREBASE_ID_TOKEN"
```

---

### 3. Get Fortune Detail

Retrieve detailed information about a specific fortune. Only the owner can read it.

**Endpoint:** `GET /history/{fortune_id}`

**Headers (required):**
- `Authorization: Bearer <firebase_id_token>`

**Path Parameters:**
- `fortune_id` (string, required): ID of the fortune record

**Response (200 OK):**
```json
{
  "id": "abc123def456",
  "name": "John Doe",
  "date_of_birth": "1998-05-01",
  "question": "Will I get promoted this year?",
  "response": {
    "summary": "Your future shows promise with new opportunities emerging...",
    "career_outlook": "Career advancement is indicated...",
    "financial_outlook": "Financial stability improves gradually...",
    "relationship_outlook": "Relationships strengthen through better communication...",
    "general_advice": "Focus on personal growth and maintain positive energy..."
  },
  "created_at": "2026-06-18T15:30:00"
}
```

**Error Response (401 Unauthorized):**
```json
{
  "detail": "Missing authentication token"
}
```

**Error Response (404 Not Found):**

Returned when the fortune does not exist **or** belongs to another user.
```json
{
  "detail": "Fortune not found"
}
```

**Error Response (500 Internal Server Error):**
```json
{
  "detail": "Failed to fetch fortune detail"
}
```

**Example cURL:**
```bash
curl http://localhost:8000/api/v1/history/abc123def456 \
  -H "Authorization: Bearer $FIREBASE_ID_TOKEN"
```

---

### 4. Health Check

Check if the API is running and healthy.

**Endpoint:** `GET /health`

**Response (200 OK):**
```json
{
  "status": "healthy",
  "service": "Fortune AI API"
}
```

**Example cURL:**
```bash
curl http://localhost:8000/health
```

---

### 5. Root Endpoint

Get API information.

**Endpoint:** `GET /`

**Response (200 OK):**
```json
{
  "message": "Welcome to Fortune AI API",
  "docs": "/docs",
  "version": "v1"
}
```

---

## HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Successful request |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing or invalid Firebase ID token |
| 404 | Not Found | Fortune ID doesn't exist (or not owned by the caller) |
| 500 | Internal Server Error | Server error |

## Error Handling

All errors follow this format:

```json
{
  "detail": "Error description"
}
```

Common errors:
- Invalid date format: "date_of_birth must be in YYYY-MM-DD format"
- Validation error: "name must be at least 2 characters"
- Auth error: "Missing authentication token" / "Invalid or expired token"
- Firebase error: "Failed to fetch history"
- API error: "Failed to generate fortune"

> Note: handled errors (validation, auth, not-found) use the `{ "detail": ... }`
> shape above. Any **unhandled** server exception is caught by a global handler
> and returned as `{ "success": false, "message": "Internal server error" }`.

## Rate Limiting

Currently no rate limiting is implemented. In production:
- 100 requests per minute per IP
- 1000 requests per day per user

## CORS

The API allows requests from (see `ALLOWED_ORIGINS` in `backend/app/config/settings.py`):
- http://localhost:5173 (frontend dev)
- http://localhost:3000 (alternative frontend)
- http://127.0.0.1:5173

In production, configure allowed origins in settings.

## API Documentation UI

Access interactive API documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Examples

### Generate Fortune with Python
```python
import requests

url = "http://localhost:8000/api/v1/fortune"
token = "<firebase_id_token>"  # obtained from Firebase Auth on the client
data = {
    "name": "John Doe",
    "date_of_birth": "1998-05-01",
    "question": "Will I get promoted this year?"
}

response = requests.post(url, json=data, headers={"Authorization": f"Bearer {token}"})
print(response.json())
```

### Fetch History with JavaScript
```javascript
const response = await fetch('http://localhost:8000/api/v1/history?limit=10', {
  headers: { Authorization: `Bearer ${idToken}` },
});
const history = await response.json();
console.log(history);
```

### Get Fortune Detail with cURL
```bash
curl -X GET "http://localhost:8000/api/v1/history/abc123" \
  -H "accept: application/json" \
  -H "Authorization: Bearer $FIREBASE_ID_TOKEN"
```

## Changelog

### Version 1.1.0 (2026-06-19)
- Firebase ID token authentication required on all user endpoints
- History is now scoped per user (`uid`); detail enforces ownership
- `POST /fortune` tags the saved fortune with the user's `uid`

### Version 1.0.0 (2026-06-18)
- Initial API release
- Three main endpoints
- Firebase integration
- Gemini API integration

---