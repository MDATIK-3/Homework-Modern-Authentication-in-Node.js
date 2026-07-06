# Modern Authentication in Node.js (Browser session cookie + API Bearer token)

## Setup

1) Install dependencies

```bash
npm install
```

2) Create `.env` (do not commit your real secrets)

```bash
cp .env.example .env
```

3) Run

```bash
npm run dev
```

Server listens on `PORT`.

MongoDB: `mongodb://localhost:27017/` (configured via `MONGODB_URI`).

## Architecture

- MongoDB stores users with **password hashes only**.
- Browser clients:
  - `express-session` with `connect-mongo` stores sessions server-side.
  - Cookie is `httpOnly` and `sameSite=lax` by default.
- API clients:
  - Short-lived JWT access tokens.
  - Token verification checks issuer and audience.
- `/auth/me` accepts either auth method and returns a safe public user object.
- `/admin/users` uses an authorization middleware that distinguishes unauthenticated (401) from forbidden (403).

## Test with curl

### 1) Registration

```bash
curl -s -X POST http://localhost:3000/auth/register \
  -H "content-type: application/json" \
  -d '{"email":"user@example.com","password":"Password123!"}'
```
![Registration](image.png)

### 2) Browser login (cookie)

Use a cookie jar:

```bash
curl -i -s -X POST http://localhost:3000/auth/login/browser \
  -H "content-type: application/json" \
  -d '{"email":"user@example.com","password":"Password123!"}' \
  -c cookiejar.txt
```
![Login](image-1.png)

Then call `/auth/me` with the cookie:

```bash
curl -s -X GET http://localhost:3000/auth/me -b cookiejar.txt
```
![Cookie](image-2.png)
### 3) API login (Bearer)

```bash
curl -s -X POST http://localhost:3000/auth/login/api \
  -H "content-type: application/json" \
  -d '{"email":"user@example.com","password":"Password123!"}'
```
![Bearer Login](image-3.png)

Copy `accessToken` from the response and call:

```bash
curl -s -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer <accessToken>"
```

### 4) Admin-only route

```bash
curl -s -X GET http://localhost:3000/admin/users \
  -H "Authorization: Bearer <adminAccessToken>"
```

### 5) Logout (browser)

```bash
curl -i -s -X POST http://localhost:3000/auth/logout -b cookiejar.txt -c cookiejar.txt
```

