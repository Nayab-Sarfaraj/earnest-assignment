## Task Management System (Monorepo)

Monorepo with:

- **`backend/`**: Node.js + TypeScript + Express + Prisma (PostgreSQL)
- **`frontend/`**: Next.js (App Router) + TypeScript + Tailwind + Axios + Zustand

---

## Backend

### Prerequisites

- Node.js (your local Prisma/Next tooling is happiest on **Node 18+**; Prisma/Express here are pinned to work on older Node too)
- PostgreSQL running locally or remotely

### Setup

1) Install deps

```bash
cd backend
npm install
```

2) Configure env

```bash
cp .env.example .env
```

Update at least:

- **`DATABASE_URL`**: Postgres connection string
- **`JWT_ACCESS_SECRET`**: long random string (>= 20 chars)
- **`JWT_REFRESH_SECRET`**: long random string (>= 20 chars)
- **`CORS_ORIGIN`**: your frontend origin (default `http://localhost:3000`)

3) Generate Prisma client

```bash
npm run prisma:generate
```

4) Run migrations (creates tables)

```bash
npm run prisma:migrate
```

5) Run the API

```bash
npm run dev
```

Backend runs on `http://localhost:4000` (default).

### Backend env vars

Defined in `backend/.env.example`:

- **`PORT`**
- **`DATABASE_URL`**
- **`JWT_ACCESS_SECRET`**
- **`JWT_REFRESH_SECRET`**
- **`JWT_ACCESS_EXPIRES_IN`** (default `15m`)
- **`JWT_REFRESH_EXPIRES_IN`** (default `7d`)
- **`CORS_ORIGIN`**

### API summary

Base URL: **`/api`**

#### Auth (`/api/auth`)

- **POST `/register`**
  - Body: `{ "name": string, "email": string, "password": string }`
  - Returns: `{ accessToken, refreshToken, user }`
- **POST `/login`**
  - Body: `{ "email": string, "password": string }`
  - Returns: `{ accessToken, refreshToken, user }`
- **POST `/refresh`**
  - Body: `{ "refreshToken": string }`
  - Returns: `{ accessToken }`
- **POST `/logout`** (protected)
  - Header: `Authorization: Bearer <accessToken>`
  - Body: `{ "refreshToken": string }`
  - Returns: `204 No Content`

#### Tasks (`/api/tasks`) (all protected)

All task operations are scoped to the authenticated user.

- **GET `/`**
  - Query: `page` (default 1), `limit` (default 10), `status` (`PENDING|IN_PROGRESS|COMPLETED`), `search` (title contains, case-insensitive)
  - Returns: `{ data: Task[], total, page, limit, totalPages }`
- **POST `/`**
  - Body: `{ "title": string, "description"?: string, "status"?: TaskStatus }` (default `PENDING`)
  - Returns: created task
- **GET `/:id`**
  - Returns: task (only if owned by user)
- **PATCH `/:id`**
  - Body: `{ "title"?: string, "description"?: string, "status"?: TaskStatus }`
  - Returns: updated task
- **DELETE `/:id`**
  - Returns: `204 No Content`
- **PATCH `/:id/toggle`**
  - Toggles: `PENDING → IN_PROGRESS → COMPLETED → PENDING`
  - Returns: updated task

### Response format

All non-204 responses follow:

```json
{ "success": true, "data": {}, "message": "..." }
```

Errors:

```json
{ "success": false, "message": "...", "errors": {} }
```

---

## Frontend

### Prerequisites

- **Node.js 18.18+** (required by Next.js 14)

### Setup

1) Install deps

```bash
cd frontend
npm install
```

2) Configure env

```bash
cp .env.example .env.local
```

Set:

- **`NEXT_PUBLIC_API_BASE_URL`** (default `http://localhost:4000/api`)

3) Run the app

```bash
npm run dev
```

Frontend runs on `http://localhost:3000` (default).

### Features

- **Auth**: login/register forms (react-hook-form + zod)
- **Tokens**:
  - access token stored in memory (Zustand)
  - refresh token stored in `localStorage`
  - Axios interceptors refresh on 401 and retry
- **Route protection**: `frontend/middleware.ts` redirects `/tasks` ↔ `/login`/`/register`
- **Tasks dashboard**: list + search (300ms debounce) + status filter + pagination + create/edit modal + delete confirmation + toggle status + toasts

