

# Event Management Portal – API Documentation

## 1. Overview

RESTful APIs for managing users, authentication, categories, events and event media.

**Base URL**

```text
http://localhost:5000/api
```

**Content types**
- `application/json` for JSON requests.
- `multipart/form-data` for event creation with images.

## 2. Authentication

Protected APIs require a JWT access token.

Add the following header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Admin-only APIs require an authenticated user with the `ADMIN` role.

## 3. Health Check

### Check API status

**GET** `/api/health`

Access: Public

Response:

```json
{
  "success": true,
  "message": "Event Management API is running",
  "timestamp": "2026-12-31T05:30:00.000Z"
}
```

## 4. Authentication APIs

### 4.1 Login

**POST** `/api/auth/login`

Access: Public

Request body:

```json
{
  "username": "admin",
  "password": "Admin@12345"
}
```

Validation:

| Field | Type | Rules |
|---|---|---|
| username | String | Required, 3–100 characters |
| password | String | Required, 8–128 characters |

Rate limit: 5 login attempts per 15 minutes.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT_TOKEN>",
    "sessionId": "<SESSION_UUID>",
    "user": {
      "id": "<USER_UUID>",
      "username": "admin",
      "role": "ADMIN",
      "timezone": "Asia/Kolkata"
    }
  }
}
```

The `data` object contains the login result returned by the authentication service.

### 4.2 Logout

**POST** `/api/auth/logout`

Access: Authenticated

Header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### 4.3 Get Current User

**GET** `/api/auth/profile`

Access: Authenticated

Success response: `200 OK`

```json
{
  "success": true,
  "data": {
    "userId": "<USER_UUID>",
    "sessionId": "<SESSION_UUID>",
    "role": "ADMIN"
  }
}
```

The returned user information comes from the authenticated request context.

## 5. Category Management APIs

All category endpoints require Admin authentication.

### 5.1 Create Category

**POST** `/api/categories`

Request body:

```json
{
  "name": "Technology",
  "parentId": null
}
```

For a nested category:

```json
{
  "name": "Web Development",
  "parentId": "<PARENT_CATEGORY_UUID>"
}
```

Validation:

| Field | Type | Rules |
|---|---|---|
| name | String | Required, 2–150 characters |
| parentId | UUID / null | Optional |

Success response: `201 Created`

```json
{
  "success": true,
  "message": "Category created successfully",
  "data": {
    "id": "<CATEGORY_UUID>",
    "name": "Technology",
    "parentId": null
  }
}
```

### 5.2 Get All Categories

**GET** `/api/categories`

Returns all categories.

Success response: `200 OK`

```json
{
  "success": true,
  "data": []
}
```

### 5.3 Get Category Tree

**GET** `/api/categories/tree`

Returns the nested category hierarchy.

Success response: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "<CATEGORY_UUID>",
      "name": "Technology",
      "parentId": null,
      "children": [
        {
          "id": "<CHILD_CATEGORY_UUID>",
          "name": "Web Development",
          "parentId": "<CATEGORY_UUID>",
          "children": []
        }
      ]
    }
  ]
}
```

### 5.4 Get Category By ID

**GET** `/api/categories/:id`

Example:

```text
GET /api/categories/550e8400-e29b-41d4-a716-446655440000
```

Success response: `200 OK`

```json
{
  "success": true,
  "data": {}
}
```

### 5.5 Update Category

**PATCH** `/api/categories/:id`

Request body:

```json
{
  "name": "Software Development"
}
```

Or update the parent:

```json
{
  "parentId": "<PARENT_CATEGORY_UUID>"
}
```

At least one field must be provided.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Category updated successfully",
  "data": {}
}
```

### 5.6 Delete Category

**DELETE** `/api/categories/:id`

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Category deleted successfully"
}
```

Categories containing child categories or events cannot be deleted.

## 6. Event Management APIs

### 6.1 Create Event

**POST** `/api/events`

Access: Admin

Content-Type: `multipart/form-data`

Form-data fields:

| Field | Type | Required | Description |
|---|---|---|---|
| title | Text | Yes | Event title |
| description | Text | Yes | Event description |
| categoryId | Text | Yes | Category UUID |
| publishAt | Text | Yes | ISO 8601 date/time with timezone |
| photos | File | No | Event images, multiple files supported |

Example:

```text
title: Node.js Workshop
description: A practical backend development workshop.
categoryId: <CATEGORY_UUID>
publishAt: 2027-01-05T10:00:00+05:30
photos: workshop1.jpg
photos: workshop2.jpg
```

Validation:

- Title: 3–200 characters.
- Description: Minimum 10 characters.
- Category ID: Valid UUID.
- Publish date: Valid ISO 8601 datetime with timezone.
- Maximum 5 images.
- Maximum image size: 5 MB each.
- Supported formats: JPEG, PNG and WEBP.

Success response: `201 Created`

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {}
}
```
### Duplicate Event Validation

An event cannot be created if an active event already exists
with the same title, user and category.

- Same user + same title + same category: 409 Conflict.
- Same user + same title + different category: Allowed.
- Different user + same title + same category: Allowed.
- Soft-deleted events do not prevent recreation.

```json
{
  "success": false,
  "message": "An event with this title already exists in this category."
}
```

### 6.2 Get Published Events

**GET** `/api/events`

Access: Public

Query parameters:

| Parameter | Type | Default | Description |
|---|---|---|---|
| timezone | String | Asia/Kolkata | Requested IANA timezone |

Example:

```text
GET /api/events?timezone=Asia/Kolkata
```

Another example:

```text
GET /api/events?timezone=America/New_York
```

Only events whose publication time has arrived are returned.

Success response: `200 OK`

```json
{
  "success": true,
  "count": 1,
  "timezone": "Asia/Kolkata",
  "data": []
}
```

### 6.3 Get Public Event Details

**GET** `/api/events/:id`

Access: Public

Optional query parameter: `timezone`

Example:

```text
GET /api/events/<EVENT_UUID>?timezone=Asia/Kolkata
```

Only published events are available through this endpoint.

Success response: `200 OK`

```json
{
  "success": true,
  "data": {}
}
```

### 6.4 Get All Events – Admin

**GET** `/api/events/admin`

Access: Admin

Query parameters:

| Parameter | Type | Default | Description |
|---|---|---|---|
| status | String | All | `published` or `unpublished` |
| search | String | None | Search title or description |
| page | Number | 1 | Page number |
| limit | Number | 10 | Records per page, maximum 100 |
| timezone | String | Asia/Kolkata | Requested IANA timezone |

Examples:

Get all events:

```text
GET /api/events/admin
```

Get published events:

```text
GET /api/events/admin?status=published
```

Get unpublished events:

```text
GET /api/events/admin?status=unpublished
```

Search events:

```text
GET /api/events/admin?search=Node.js
```

Pagination:

```text
GET /api/events/admin?page=1&limit=10
```

Combined filters:

```text
GET /api/events/admin?status=published&search=Workshop&page=1&limit=10&timezone=Asia/Kolkata
```

Success response: `200 OK`

```json
{
  "success": true,
  "count": 1,
  "timezone": "Asia/Kolkata",
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  },
  "data": []
}
```

### 6.5 Get Admin Event Details

**GET** `/api/events/admin/:id`

Access: Admin

Optional query parameter: `timezone`

Returns event information, including associated user, category and media information.

Example:

```text
GET /api/events/admin/<EVENT_UUID>?timezone=Asia/Kolkata
```

Success response: `200 OK`

```json
{
  "success": true,
  "data": {}
}
```

### 6.6 Soft Delete Event

**DELETE** `/api/events/:id`

Access: Admin

Moves the event to trash using soft deletion.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Event moved to trash successfully",
  "data": {}
}
```

The event's database record and associated media files are retained.

### 6.7 Permanently Delete Event

**DELETE** `/api/events/:id/permanent`

Access: Admin

Request body:

```json
{
  "confirm": true
}
```

Permanent deletion requires explicit confirmation.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Event permanently deleted successfully",
  "data": {}
}
```

The event and its associated media database records are permanently deleted. Associated uploaded files are also removed from local storage.

## 7. Event Publication Logic

Event publication status is calculated using the publication timestamp.

- Published: `publishAt` is less than or equal to the current time.
- Unpublished: `publishAt` is greater than the current time.

Public event APIs return only published events.

Admin APIs allow administrators to view both published and unpublished events.

## 8. Timezone Handling

Event publication timestamps are stored in PostgreSQL as timezone-aware timestamps.

Clients can request event dates in their preferred IANA timezone.

Examples:

```text
Asia/Kolkata
America/New_York
Europe/London
Asia/Dubai
```

If no timezone is supplied, the API defaults to `Asia/Kolkata`.

## 9. Media Access

Uploaded event images are accessible through:

```text
http://localhost:5000/uploads/events/IMAGE_FILENAME
```

Images are served from the configured upload directory.

## 10. Common HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Validation error or invalid request |
| 401 | Authentication required or invalid credentials |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Resource conflict |
| 429 | Too many login attempts |
| 500 | Internal server error |

## 11. Testing

APIs can be tested using Postman or another REST API client.

Recommended testing order:

1. Login using admin credentials.
2. Copy the JWT access token.
3. Create categories.
4. Create an event with images.
5. Verify unpublished event visibility.
6. Verify published event visibility after its scheduled time.
7. Test admin filters, search and pagination.
8. Test public and admin event details.
9. Test soft deletion.
10. Test permanent deletion and image cleanup.

