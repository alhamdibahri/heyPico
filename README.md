# HeyPico.ai Code Test 2 (Express)

This repo implements an **Express** backend API that:
- Searches places (Google Places Text Search)
- Gets route directions (Google Directions)
- Generates a **shareable embedded map page** (`/m/:id`) showing markers and optional route polyline

It is designed to be used with a **local LLM + Open WebUI** tool-calling workflow, as required by the test. fileciteturn2file0L2-L7

## 1) Prerequisites
- Node.js 18+ (or Docker)
- Google Cloud account with **Maps Platform** enabled:
  - Places API
  - Directions API
  - Maps JavaScript API

## 2) Google Maps API keys (best practice)
Create **two keys**:

### A) Server key (backend only)
Used by the backend to call Places/Directions.
- Restrict by **API**: Places API + Directions API only
- If deploying, restrict by **IP address**
- Never expose to browser

### B) Browser key (map viewer page only)
Used by `/m/:id` page to render Google Maps JS.
- Restrict by **HTTP referrer** (e.g. `http://localhost:*` and your deploy domain)
- API restriction: Maps JavaScript API

## 3) Run locally (Node)
```bash
cd backend
cp .env.example .env
# edit .env with your keys
npm install
npm run dev
```

Health check:
```bash
curl http://localhost:3000/healthz
```

## 4) Run with Docker Compose (optional: Ollama + Open WebUI)
```bash
# at repo root
cp backend/.env.example backend/.env
# edit backend/.env with your keys
docker compose up -d
```

- Backend: http://localhost:3000
- Open WebUI: http://localhost:8080
- Ollama: http://localhost:11434

## 5) API usage

### A) Places search
```bash
curl -s -X POST http://localhost:3000/api/places/search \
  -H 'Content-Type: application/json' \
  -d '{
    "query":"ramen near orchard singapore",
    "limit": 5,
    "radius_m": 5000
  }' | jq
```

Response includes `map_view_url` (embedded map page) and `google_maps_link` per result.

### B) Directions
```bash
curl -s -X POST http://localhost:3000/api/directions \
  -H 'Content-Type: application/json' \
  -d '{
    "origin":"Orchard MRT Singapore",
    "destination":"Changi Airport Singapore",
    "mode":"driving"
  }' | jq
```

Response includes `map_view_url` and a `google_maps_directions_link`.

## 6) Integrating with a Local LLM (Open WebUI concept)
The expected flow:
1) User asks: "Where should I eat ramen near Orchard?"
2) LLM tool-calls: `POST /api/places/search`
3) LLM replies with top results + the `map_view_url` for embedded map
4) If user asks route, LLM tool-calls: `POST /api/directions` and returns the `map_view_url`

### Suggested tool definitions (function calling)
Use these schemas when registering tools (exact UI steps depend on your Open WebUI version):

**search_places**
- URL: `http://backend:3000/api/places/search` (inside docker) or `http://localhost:3000/api/places/search` (host)
- Method: POST
- JSON body:
  - `query` (string)
  - `limit` (number, optional)
  - `radius_m` (number, optional)
  - `near` (object `{lat, lng}`, optional)

**get_directions**
- URL: `/api/directions`
- Method: POST
- JSON body:
  - `origin` (string)
  - `destination` (string)
  - `mode` (driving|walking|bicycling|transit, optional)

## 7) Assumptions
- For the code test, map sessions are stored in memory and expire after cache TTL (default 10 minutes).
  In production, move sessions to Redis.
- Default map center is Singapore, but the page fits bounds based on markers/routes.
