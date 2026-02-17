# Xylar Dashboard – Project Structure

This document describes the project structure for developer onboarding and maintenance.

## Directory Overview

```
src/
├── app/                    # Next.js App Router (routes & layouts)
│   ├── dashboard/          # Protected dashboard routes
│   │   ├── layout.tsx      # Dashboard layout with header & auth guard
│   │   ├── page.tsx        # VUA form (step 2)
│   │   └── mutual-funds/
│   │       └── page.tsx    # Mutual funds cards (step 3)
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Login (step 1)
│   └── providers.tsx       # Client providers (AuthProvider)
│
├── components/             # Reusable UI components
│   ├── auth/               # Auth-related components
│   │   └── login-form.tsx
│   ├── dashboard/          # Dashboard-specific components
│   │   ├── mutual-fund-card.tsx
│   │   └── vua-form.tsx
│   └── ui/                 # shadcn/ui primitives (do not edit manually)
│
├── contexts/               # React contexts
│   └── auth-context.tsx    # Auth state (login, VUA, logout)
│
├── data/                   # Static/mock data
│   └── mutual-funds.ts     # Mutual fund sample data
│
└── lib/                    # Utilities & shared logic
    └── utils.ts            # cn() and helpers
```

## User Flow

1. **Login** (`/`) – Username & password → redirects to `/dashboard`
2. **VUA form** (`/dashboard`) – Enter VUA → redirects to `/dashboard/mutual-funds`
3. **Mutual funds** (`/dashboard/mutual-funds`) – View investment cards

## Key Conventions

- **`app/`** – Route-based. One folder = one segment. Use `layout.tsx` for shared UI and auth checks.
- **`components/`** – By feature (`auth/`, `dashboard/`) and `ui/` for shadcn components.
- **`contexts/`** – Global client state (auth).
- **`data/`** – Mock data and types. Replace with API calls in production.
- **`lib/`** – Shared utilities and config.

## Auth (Demo)

- Uses `sessionStorage` for persistence.
- Any non-empty username/password logs in (replace with API validation in production).
- VUA is stored after submission and used on the mutual funds page.

## Adding New Features

- New page: create a folder under `app/` with `page.tsx`.
- New shared component: add under `components/` in a relevant subfolder.
- New API logic: add under `lib/` (e.g. `lib/api.ts`).
- New types: add under `data/` or `lib/types/`.
