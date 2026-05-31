# VisionaryAI Prompt Admin Public API Documentation

This document describes the public API endpoints exposed by the VisionaryAI Prompt Admin application.

All endpoints are relative to the root URL (e.g., `http://localhost:3000`).

---

## 1. Retrieve All Categories

Fetch a list of all categories in the system, sorted alphabetically by name.

* **Endpoint:** `/api/categories`
* **Method:** `GET`
* **Headers:** `Accept: application/json`

### Example Response (`200 OK`)

```json
[
  {
    "_id": "6a1c28c2c79c35e9919a452a",
    "name": "Ceremoney",
    "slug": "ceremoney",
    "description": "Art assets for ceremonial occasions",
    "createdAt": "2026-05-31T12:00:00.000Z",
    "updatedAt": "2026-05-31T12:00:00.000Z",
    "__v": 0
  }
]
```

---

## 2. Retrieve Paginated Prompts

Fetch a list of prompts. Supports search querying, pagination, and category filtering.

* **Endpoint:** `/api/prompts`
* **Method:** `GET`
* **Headers:** `Accept: application/json`
* **Query Parameters:**
  * `page` (Optional, number, default: `1`): The page offset.
  * `limit` (Optional, number, default: `10`): Maximum items per page.
  * `search` (Optional, string): Case-insensitive keyword search matching the prompt title.
  * `category` (Optional, string): Filter by Category ID or slug (e.g. `ceremoney`).

### Example Request

```http
GET /api/prompts?page=1&limit=5&category=ceremoney&search=wedding
Accept: application/json
```

### Example Response (`200 OK`)

```json
{
  "prompts": [
    {
      "_id": "6a1c289dd6c4600f18d5a301",
      "title": "Ceremoney wedding portrait",
      "promptText": "Cinematic portrait, dramatic side lighting, shallow depth of field, moody color grading --ar 16:9",
      "category": {
        "_id": "6a1c28c2c79c35e9919a452a",
        "name": "Ceremoney",
        "slug": "ceremoney",
        "description": "Art assets for ceremonial occasions"
      },
      "imageUrl": "https://streaming-bucket-123.s3.us-east-1.amazonaws.com/1780230182917-wedding.png",
      "createdAt": "2026-05-31T12:10:00.000Z",
      "updatedAt": "2026-05-31T12:10:00.000Z",
      "__v": 0
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 5,
    "pages": 1
  }
}
```

---

## 3. Retrieve Prompt Details by ID

Fetch full details for a single prompt using its unique ID.

* **Endpoint:** `/api/prompts/[id]`
* **Method:** `GET`
* **Headers:** `Accept: application/json`

### Example Request

```http
GET /api/prompts/6a1c289dd6c4600f18d5a301
Accept: application/json
```

### Example Responses

#### Success (`200 OK`)

```json
{
  "_id": "6a1c289dd6c4600f18d5a301",
  "title": "Ceremoney wedding portrait",
  "promptText": "Cinematic portrait, dramatic side lighting, shallow depth of field, moody color grading --ar 16:9",
  "category": {
    "_id": "6a1c28c2c79c35e9919a452a",
    "name": "Ceremoney",
    "slug": "ceremoney",
    "description": "Art assets for ceremonial occasions"
  },
  "imageUrl": "https://streaming-bucket-123.s3.us-east-1.amazonaws.com/1780230182917-wedding.png",
  "createdAt": "2026-05-31T12:10:00.000Z",
  "updatedAt": "2026-05-31T12:10:00.000Z",
  "__v": 0
}
```

#### Invalid ID format (`400 Bad Request`)

```json
{
  "error": "Invalid prompt ID format"
}
```

#### Prompt not found (`404 Not Found`)

```json
{
  "error": "Prompt not found"
}
```
