# TicketMint — Event & Numbered-Draw E-Ticket Storefront

TicketMint is a production-oriented **Next.js (App Router) + TypeScript** frontend for browsing event passes and numbered lucky draws, picking exact available ticket numbers from a live pool, checking out with per-ticket holder assignments, and viewing digital passes in an authenticated Orders portal.

It is architected specifically to connect to a real **Node.js REST API** next month with **zero UI or hook rewrites**—using strict Zod API contracts, a centralized Axios HTTP client with token refresh interceptors, and a stateful Mock Service Worker (MSW) backend during the frontend phase.

---

## Key Features

- **Front-Page Catalogue (`/`):** Prerendered with Next.js 16 Cache Components (`'use cache'`) and paired with debounced search, category filters, sorting, and pagination via TanStack Query.
- **Event / Draw Detail & Available Numbers Picker (`/events/[slug]`):**
  - Static shell + `generateStaticParams` + dynamic SEO `generateMetadata`.
  - Interactive number pool (`available`, `taken`, `selected`) virtualized with `@tanstack/react-virtual` and memoized `NumberCell` buttons so even 600+ number pools scroll smoothly.
  - Supports **Quick Pick 1 / 3**, number search, availability-only filtering, and per-event `maxPerOrder` enforcement.
- **Persistent Selection Cart:** Zustand store (`persist` middleware) keeping selected ticket numbers in sync across routes and reloads, strictly separated from server state.
- **Authentication & Route Protection (`/login`, `/register`):**
  - React Hook Form + Zod validation, accessible password visibility toggle, and a one-click **Fill Demo User** button (`alex.mercer@ticketmint.dev` / `DemoPass123!`).
  - Next.js `proxy.ts` optimistic session guard + `(protected)/layout.tsx` client guard protecting `/checkout` and `/orders` with safe redirect-back URLs.
- **Checkout (`/checkout`):** React Hook Form + `useFieldArray` for per-ticket holder details, atomic submission via TanStack Query `useMutation`, `409 Conflict` handling if a number was claimed, and automatic cache invalidation.
- **My Orders & Order Details (`/orders`):** Protected order ledger built with **TanStack Table v9** (search, status filter, server-style sorting, pagination) and a native `<dialog>` **Order Details Modal** showing buyer summary, assigned ticket numbers, and per-holder details.

---

## Architecture & Backend-Ready Integration

All data access flows through strict layers so UI components and React hooks never import mock data directly:

```text
UI Components
   ↓
TanStack Query Hooks (server state)  +  Zustand Store (client cart state)
   ↓
Domain Services (src/services/api/*.service.ts)
   ↓
Axios HTTP Client (src/services/http/client.ts: Bearer auth + single-flight 401 refresh + GET retry + error normalizer)
   ↓
NEXT_PUBLIC_USE_MOCKS=true  ──► MSW Handlers + Stateful Mock DB (src/mocks/)
NEXT_PUBLIC_USE_MOCKS=false ──► Real Node.js REST API (NEXT_PUBLIC_API_BASE_URL)
```

### Connecting the Node.js Backend Next Month

1. Update `.env.local` (or deployment environment variables):
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
   NEXT_PUBLIC_USE_MOCKS=false
   ```
2. Implement the REST endpoints matching the Zod schemas in `src/contracts/`:
   - `POST /api/v1/auth/login` → `{ accessToken, expiresIn, user }`
   - `POST /api/v1/auth/register` → `{ accessToken, expiresIn, user }`
   - `POST /api/v1/auth/refresh` (via `httpOnly` cookie) → `{ accessToken, expiresIn, user }`
   - `GET /api/v1/auth/me` → `UserDto`
   - `POST /api/v1/auth/logout`
   - `GET /api/v1/events?search=&category=&sort=&page=&limit=` → `PaginatedResponse<EventDto>`
   - `GET /api/v1/events/:slug` → `EventDto`
   - `GET /api/v1/events/:id/numbers` → `EventNumbersResponseDto`
   - `POST /api/v1/orders` → `201 OrderDto` (or `409 Conflict` if numbers are already claimed)
   - `GET /api/v1/orders?search=&status=&sortBy=&sortDir=&page=&limit=` → `PaginatedResponse<OrderDto>`
   - `GET /api/v1/orders/:id` → `OrderDto`

### Architectural Decisions & Assumptions

- **Next.js App Router vs. Vite SPA:** Chosen because the public front-page catalogue and `/events/[slug]` pages directly benefit from SSG/Cache Components, SEO metadata, and `next/image`, while interactive picker, cart, checkout, and orders remain clean `'use client'` modules.
- **Access Token in Memory:** `src/features/auth/token-manager.ts` stores the access token in module memory (never `localStorage`) to protect against XSS token theft; in mock mode, `sessionStorage` retains only a mock refresh user ID across reloads until the real `httpOnly` refresh cookie is wired up.
- **No Unbounded DOM Lists:** Number pools use `@tanstack/react-virtual` + `React.memo` on cells to avoid rendering and re-rendering hundreds of buttons unnecessarily.
- **Native `<dialog>` Modals:** `Modal.tsx` uses `<dialog>.showModal()` with `overscroll-behavior: contain` and a Safari fallback for light-dismiss, avoiding third-party portal/focus-trap dependencies.

---

## Project Structure

```text
src/
├── app/                   # App Router pages, layouts, loading & error boundaries
├── components/            # Shared UI primitives (Button, Input, Modal, Toast) & layout
├── contracts/             # Zod schemas & inferred TypeScript DTOs
├── features/              # Domain modules (auth, catalog, ticket-picker, cart, checkout, orders)
├── lib/                   # Env config, Intl formatters, cn(), hydration hook
├── mocks/                 # MSW browser/node setup, REST handlers, stateful seed DB
├── services/              # Axios client + interceptors + domain API & server services
├── tests/                 # Vitest + RTL + MSW unit/integration suites
└── proxy.ts               # Optimistic route protection for /checkout and /orders
e2e/                       # Playwright E2E + axe-core accessibility specs
```

---

## Getting Started

### Prerequisites

- Node.js `>= 20` (developed on Node `22`) and `npm`

### Installation & Local Development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use **Fill Demo User** on `/login` (`alex.mercer@ticketmint.dev` / `DemoPass123!`) or create a new account.

### Available Scripts

| Command                 | Description                                                                                   |
| :---------------------- | :-------------------------------------------------------------------------------------------- |
| `npm run dev`           | Start Next.js dev server (with MSW enabled via `.env.local`)                                  |
| `npm run build`         | Production build with Cache Components & static prerendering                                  |
| `npm run analyze`       | Run `@next/bundle-analyzer` build inspection                                                  |
| `npm run lint`          | Run ESLint (`core-web-vitals`, TypeScript, `jsx-a11y`, `react-hooks`, Prettier)               |
| `npm run format:check`  | Verify formatting with Prettier                                                               |
| `npm run typecheck`     | Run strict TypeScript check (`tsc --noEmit`)                                                  |
| `npm run test`          | Run Vitest unit & integration tests                                                           |
| `npm run test:coverage` | Run tests with v8 coverage report                                                             |
| `npm run test:e2e`      | Run Playwright E2E + axe accessibility tests (requires Playwright Chromium & `npm run build`) |

---

## Security & Quality Tooling

- **Security Headers:** Configured in `next.config.ts` (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`).
- **Git Hooks & CI:** Husky + `lint-staged` run ESLint and Prettier pre-commit, `.husky/commit-msg` enforces Conventional Commits, and `.github/workflows/ci.yml` runs lint, format, typecheck, test coverage, production build, and Playwright E2E on PRs to `main`.
