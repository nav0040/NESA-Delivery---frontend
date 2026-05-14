# NESA — Frontend - Atomic Architecture

> React 18 · TypeScript 5 · Vite 5 · TailwindCSS · Framer Motion · TanStack Query · Zustand · Socket.IO client

The operator-facing **command center** for the NESA Logistics platform. Plan deliveries, watch routes recompute the moment traffic changes, inspect graph cycles, and read the live top-N leaderboard — all on a dark, motion-led UI that runs entirely in the browser.

---

## Quick start

**Prerequisites**

- Node.js **20 LTS**


```bash
cd frontend
npm install
npm run dev                # http://localhost:5173
```

Vite proxies `/api` and `/socket.io` to `http://localhost:4000` so there's nothing else to configure in dev.

### Demo accounts (seeded by backend)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@nesa.io` | `Admin@12345` |
| Operator | `operator@nesa.io` | `Operator@123` |
| Driver | `driver@nesa.io` | `Driver@123` |

The login screen exposes "Quick demo accounts" chips that one-click fill the form.

---

## Environment

For local dev you don't need a `.env` — `vite.config.ts` already proxies `/api` and `/socket.io` to `http://localhost:4000`. For production builds (or when pointing at a remote backend) create a `.env.local`:

```bash
# frontend/.env.local
VITE_API_URL=https://nesa-backend.onrender.com
```

| Variable | Required? | What it does |
| --- | --- | --- |
| `VITE_API_URL` | Prod only | Backend **origin** (no trailing slash, no `/api/v1`). REST calls hit `${VITE_API_URL}/api/v1/*`, Socket.IO connects to `${VITE_API_URL}/ops`. When unset, both fall back to relative URLs so the Vite dev proxy keeps working. |

> Only variables prefixed with `VITE_` are exposed to the client by Vite. **Never** put secrets here — every value ships to the browser.

`.env`, `.env.local`, `.env.*.local`, and `.env.example` are all gitignored. A reference `.env.example` ships locally — copy it to `.env.local` and edit.

**CORS reminder:** when frontend and backend are on different origins (e.g. Render), add the frontend's URL to the backend's `CORS_ORIGINS` env var so both REST and Socket.IO requests pass the CORS check.

---

## Folder layout — atomic design

The UI is organised by **Atomic Design** so atoms can be reused without leaking domain concepts:

```
frontend/src/
├── main.tsx                 # Vite entry · React 18 root · QueryClient · Router
├── App.tsx                  # <Routes> definition
├── styles.css               # Tailwind base + component layer (.card, .btn, .chip…)
│
├── components/
│   ├── atoms/               # Badge · Button · Card · Chip · Input · Label · Select · Tooltip
│   ├── molecules/           # BrandMark · FeatureCard · HubSelect · KpiCard · MetricCard · UserCard
│   ├── organisms/           # NavSidebar (drawer + desktop) · RequireAuth (route guard)
│   └── templates/           # AppLayout (shell that ties them together)
│
├── pages/                   # LoginPage · DashboardPage · OptimizerPage
│                            # TrafficPage · CyclesPage · AnalyticsPage
│
├── lib/
│   ├── api.ts               # axios instance w/ interceptors + auto-refresh
│   └── socket.ts            # Socket.IO /ops client + reconnect logic
│
├── store/
│   └── auth.ts              # Zustand store, persisted to localStorage
│
└── types.ts                 # Shared DTOs mirroring backend types
```

The naming convention is strict — each level is allowed to import only **downward** (templates → organisms → molecules → atoms), never upward. This keeps the dependency graph a DAG and makes any component drop-in reusable.

---



- **Single source of truth** is `store/auth.ts` (Zustand). It's persisted to `localStorage` so a page refresh keeps you signed in.
- **`lib/api.ts`** is the only place that talks to the backend. The request interceptor injects the access token. The response interceptor retries once on 401 by hitting `/auth/refresh`.
- **`RequireAuth`** is the route guard that gates every page behind the auth store.

---

## Data-fetching flow (REST)

We use **TanStack Query** for cache, deduping, and freshness — never raw `useEffect` for server data.

```mermaid
flowchart LR
  PG[Page] -->|useQuery / useMutation| QC[QueryClient cache]
  QC -->|miss| API[axios api]
  API --> BE[(Backend /api/v1)]
  BE --> API
  API --> QC
  QC --> PG

  PG -.->|mutate| QC
  QC -->|invalidate keys| RE[refetch affected queries]
```

Cache keys follow a hierarchy:

| Page | Query keys | Invalidated by |
| --- | --- | --- |
| Dashboard | `['hubs']`, `['routes']` | hub / route mutations |
| Optimizer | `['optimize', from, to, mode]` | manual recompute · realtime `route:recomputed` |
| Traffic Console | `['routes']` | `PATCH /traffic` · `/block` · realtime `route:updated` |
| Cycles | `['graph','cycles']` | manual re-scan · any route mutation |
| Analytics | `['analytics','top-fastest', limit]` | realtime `route:updated` (server already invalidates) |

The **realtime layer pokes the cache** — when a `route:updated` arrives via Socket.IO we call `queryClient.invalidateQueries(['routes'])` so the UI re-renders without manual orchestration.

---

## Realtime flow (Socket.IO)

```mermaid
sequenceDiagram
  autonumber
  participant UI as Dashboard / Optimizer
  participant SK as socket.ts
  participant IO as Socket.IO /ops
  participant BE as Backend recompute pipeline

  UI->>SK: connectSocket(accessToken)
  SK->>IO: io('/ops', { auth: { token } })
  IO-->>SK: 'connection:ready' { userId, role }
  SK-->>UI: ready

  UI->>SK: subscribeDelivery({ from, to, mode })
  SK->>IO: 'delivery:subscribe'

  Note over BE: operator changes traffic / blocks route
  BE-->>IO: emit 'route:updated' (broadcast)
  IO-->>SK: 'route:updated'
  SK-->>UI: invalidate ['routes']

  BE-->>IO: emit 'route:recomputed' (only matching sub)
  IO-->>SK: 'route:recomputed' { result }
  SK-->>UI: setQueryData(['optimize',...], result)
```

- **JWT-authenticated** at the namespace level — same access token as REST.
- **One socket connection per session**, multiplexed across pages via the singleton in `lib/socket.ts`.
- **Automatic reconnect** with exponential backoff; on reconnect the page-level subscription is re-emitted.
- **`disconnectSocket()`** runs on logout so a fresh sign-in starts a clean session.

---



## Page-by-page tour

| Page | Path | What it does |
| --- | --- | --- |
| **Login** | `/login` | Email + password. Quick-demo chips one-click fill credentials. Errors render under the form. |
| **Live Dashboard** | `/` | KPI cards (hubs, routes, blocked, avg traffic factor) + four project-grouped feature cards linking into Operations / Network Insights. |
| **Route Optimizer** | `/optimizer` | Pick origin · destination · mode (Balanced / Fastest / Cheapest / Shortest). Path renders with Framer Motion and **auto-recomputes** as traffic mutates on another tab via Socket.IO. |
| **Traffic Console** | `/traffic` | Search + filter routes. Slide per-route traffic factor or block/unblock; every mutation fires a typed event and the affected cards flash. Operator+ only. |
| **Cycle Inspector** | `/cycles` | One-click cycle scan. Shows total cycles, affected hub count, affected route count, and the cycles themselves as `→`-connected hub chains. |
| **Fastest Routes** | `/analytics` | Leaderboard of the top-N fastest single-leg routes. Auto-refreshes; instantly re-ranks when the server invalidates the cache. |

---

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on `:5173`, proxies `/api` & `/socket.io` to `:4000` |
| `npm run build` | `tsc -b && vite build` → `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint over `.ts` / `.tsx` |
| `npm run typecheck` | `tsc --noEmit` (strict) |

---



