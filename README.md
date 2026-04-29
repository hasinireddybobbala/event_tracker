# Event Tracker — Analytics Dashboard

A lightweight, end-to-end event tracking system built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and Recharts. Includes a mock in-memory store seeded with 75+ realistic events from the last 7 days so the dashboard is populated immediately.

## Features

- **`POST /api/track`** — collection endpoint with strict TypeScript validation
- **`GET /api/events`** — retrieval endpoint (supports `?limit=N`)
- **Dashboard** at `/dashboard` with summary cards, time-series area chart, top-events breakdown, and recent activity table
- Auto-seeded mock data weighted toward recent days
- In-memory store survives Next.js dev hot-reloads via `globalThis`

## Tech Stack

| Layer       | Choice                          |
| ----------- | ------------------------------- |
| Framework   | Next.js 14 (App Router)         |
| Language    | TypeScript (strict)             |
| Styling     | Tailwind CSS                    |
| Charts      | Recharts                        |
| Icons       | lucide-react                    |
| Storage     | In-memory singleton (mock data) |

## Project Structure

```
event-tracker/
├── app/
│   ├── api/
│   │   ├── track/route.ts       # POST — collect events
│   │   └── events/route.ts      # GET  — return all events
│   ├── dashboard/page.tsx       # Analytics UI
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Landing page
│   └── globals.css              # Tailwind directives
├── lib/
│   ├── types.ts                 # Shared TypeScript interfaces
│   ├── store.ts                 # Mock generator + singleton store
│   └── analytics.ts             # Aggregation helpers
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
└── next.config.js
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run the dev server

```bash
npm run dev
```

### 3. Open the dashboard

Visit **http://localhost:3000/dashboard**

The store auto-seeds 75 events on first request — no setup needed.

## API Reference

### `POST /api/track`

Submit a new event.

**Request:**

```bash
curl -X POST http://localhost:3000/api/track \
  -H "Content-Type: application/json" \
  -d '{
    "eventName": "signup",
    "userId": "user_42",
    "url": "/signup",
    "metadata": { "plan": "pro", "device": "desktop" }
  }'
```

**Response (201):**

```json
{
  "ok": true,
  "data": {
    "id": "abc123def",
    "eventName": "signup",
    "userId": "user_42",
    "timestamp": "2026-04-28T14:23:11.000Z",
    "url": "/signup",
    "metadata": { "plan": "pro", "device": "desktop" }
  }
}
```

**Required fields:** `eventName`, `userId`, `url`
**Optional:** `timestamp` (ISO 8601, defaults to now), `metadata` (any object)

### `GET /api/events`

Retrieve collected events, newest first.

```bash
curl http://localhost:3000/api/events
curl http://localhost:3000/api/events?limit=10
```

**Response:**

```json
{
  "ok": true,
  "data": [
    {
      "id": "...",
      "eventName": "page_view",
      "userId": "user_1003",
      "timestamp": "2026-04-28T14:00:00.000Z",
      "url": "/pricing",
      "metadata": { "device": "mobile", "browser": "Safari" }
    }
  ]
}
```

## Production Notes

The in-memory store is deliberately minimal for demo purposes. To swap in a real database:

1. Keep the `eventStore` interface in `lib/store.ts` — only two methods, `getAll()` and `add()`
2. Replace the implementation with Prisma, Drizzle, or your ORM of choice
3. Nothing else needs to change

For payload validation in production, replace the hand-rolled `isValidPayload` in `app/api/track/route.ts` with a Zod schema for better error messages and free type inference.

## Build & Deploy

```bash
npm run build
npm run start
```

Deploys cleanly to Vercel with zero configuration.
