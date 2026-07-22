# Holy D20 — Spring API contract

Base URL for local development: `http://localhost:8080`

The Spring Boot application is the only authority for authentication, persisted data, valid player actions, turn order, and canonical game state. The browser sends requests and commands; it does not decide their final result.

## POST `/api/v1/auth/register`

Request:

```json
{
  "displayName": "Gabriel",
  "email": "gabriel@example.com",
  "password": "StrongPassword123!"
}
```

Response — `201 Created`:

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiJ9.example.signature",
    "tokenType": "Bearer",
    "expiresIn": 900,
    "user": {
      "id": "3dbe9f6e-2d0c-49a7-b8ea-0f66f51f2428",
      "displayName": "Gabriel",
      "email": "gabriel@example.com",
      "roles": ["PLAYER"],
      "createdAt": "2026-07-22T16:30:00Z"
    }
  }
}
```

The response should also set a rotating refresh token as an `HttpOnly`, `Secure`, `SameSite=Strict` cookie. The refresh token should not be exposed in JSON.

## POST `/api/v1/auth/login`

Request:

```json
{
  "email": "gabriel@example.com",
  "password": "StrongPassword123!",
  "rememberMe": true
}
```

`rememberMe` controls the expiration of Spring's refresh-token cookie. The access token remains short-lived and is not stored permanently by the browser.

Response — `200 OK`:

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiJ9.example.signature",
    "tokenType": "Bearer",
    "expiresIn": 900,
    "user": {
      "id": "3dbe9f6e-2d0c-49a7-b8ea-0f66f51f2428",
      "displayName": "Gabriel",
      "email": "gabriel@example.com",
      "roles": ["PLAYER"],
      "createdAt": "2026-07-22T16:30:00Z"
    }
  }
}
```

## POST `/api/v1/auth/refresh`

Request body: none. The browser sends the refresh cookie automatically.

Response — `200 OK`:

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiJ9.new-token.signature",
    "tokenType": "Bearer",
    "expiresIn": 900,
    "user": {
      "id": "3dbe9f6e-2d0c-49a7-b8ea-0f66f51f2428",
      "displayName": "Gabriel",
      "email": "gabriel@example.com",
      "roles": ["PLAYER"],
      "createdAt": "2026-07-22T16:30:00Z"
    }
  }
}
```

## GET `/api/v1/users/me`

Header:

```text
Authorization: Bearer <accessToken>
```

Response — `200 OK`:

```json
{
  "data": {
    "user": {
      "id": "3dbe9f6e-2d0c-49a7-b8ea-0f66f51f2428",
      "displayName": "Gabriel",
      "email": "gabriel@example.com",
      "roles": ["PLAYER"],
      "createdAt": "2026-07-22T16:30:00Z"
    }
  }
}
```

## Error format

Use Spring `ProblemDetail` with the additional `code`, `fieldErrors`, and `timestamp` properties.

Validation response — `400 Bad Request`:

```json
{
  "type": "https://api.holyd20.com/problems/validation-error",
  "title": "Validation failed",
  "status": 400,
  "detail": "One or more fields are invalid.",
  "instance": "/api/v1/auth/register",
  "code": "VALIDATION_ERROR",
  "fieldErrors": {
    "email": "Must be a valid email address.",
    "password": "Must contain at least 8 characters."
  },
  "timestamp": "2026-07-22T16:31:10Z"
}
```

Duplicate email — `409 Conflict`:

```json
{
  "type": "https://api.holyd20.com/problems/email-already-registered",
  "title": "Email already registered",
  "status": 409,
  "detail": "An account already exists for this email address.",
  "instance": "/api/v1/auth/register",
  "code": "EMAIL_ALREADY_REGISTERED",
  "timestamp": "2026-07-22T16:31:10Z"
}
```

Invalid login — `401 Unauthorized`:

```json
{
  "type": "https://api.holyd20.com/problems/invalid-credentials",
  "title": "Authentication failed",
  "status": 401,
  "detail": "Email or password is incorrect.",
  "instance": "/api/v1/auth/login",
  "code": "INVALID_CREDENTIALS",
  "timestamp": "2026-07-22T16:31:10Z"
}
```

## Authoritative game command contract

Future gameplay mutations should be commands sent to Spring, not state objects written by the browser.

### POST `/api/v1/games/{gameId}/commands`

Request:

```json
{
  "commandId": "8066b742-c71f-4a72-90c1-f629837d2602",
  "type": "MOVE_TOKEN",
  "expectedStateVersion": 12,
  "payload": {
    "tokenId": "token-paladin-01",
    "destination": {
      "q": 2,
      "r": -1
    }
  }
}
```

Accepted response — `202 Accepted`:

```json
{
  "data": {
    "commandId": "8066b742-c71f-4a72-90c1-f629837d2602",
    "gameId": "ce00b0b2-3979-4422-86cb-a8f2d5e2cd5b",
    "accepted": true,
    "stateVersion": 13
  }
}
```

Rejected stale command — `409 Conflict`:

```json
{
  "type": "https://api.holyd20.com/problems/state-version-conflict",
  "title": "Game state changed",
  "status": 409,
  "detail": "The command was based on an outdated game-state version.",
  "instance": "/api/v1/games/ce00b0b2-3979-4422-86cb-a8f2d5e2cd5b/commands",
  "code": "STATE_VERSION_CONFLICT",
  "currentStateVersion": 13,
  "timestamp": "2026-07-22T16:35:00Z"
}
```

Spring should validate authentication, game membership, active turn, movement range, collisions, action points, and `expectedStateVersion` inside one database transaction before publishing the new state through WebSocket/STOMP.
