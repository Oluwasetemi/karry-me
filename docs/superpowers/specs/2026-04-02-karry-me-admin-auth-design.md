# karry-me Admin Dashboard — Design Spec

**Date:** 2026-04-02  
**Project:** karry-me  
**Stack:** React 19 + TypeScript + Vite + TanStack Router + shadcn/ui (radix-nova)  
**API:** https://api.oluwasetemi.dev (live)  
**Purpose:** Admin frontend for teaching TypeScript authentication concepts to students

---

## Overview

A single-role admin SPA. The instructor (admin) logs in, manages students, and monitors auth activity. The codebase is intentionally readable — each auth concept (token storage, interceptors, protected routes, session expiry) is a discrete, inspectable TypeScript unit that students can study.

---

## Architecture

```
karry-me (React + TS + Vite)
├── TanStack Router (file-based, protected via beforeLoad)
├── Auth Context (token + user state, persisted to localStorage)
├── HTTP client (fetch wrapper, auto-attaches Bearer token)
├── PartyKit hook (real-time student activity feed)
└── shadcn/ui blocks (login-02, dashboard-01, sidebar-07, data-table, settings)
         ↕
api.oluwasetemi.dev (live REST API)
```

No SSR. Auth state lives in React context, bootstrapped from `localStorage` on page load.

---

## Routes

| Route | Access | shadcn Block | Description |
|---|---|---|---|
| `/login` | Public | `login-02` | Email + password login form. Redirects to `/` if already authenticated. |
| `/forgot-password` | Public | `login-02` (adapted) | Email entry form to request a password reset link. |
| `/reset-password` | Public | `login-02` (adapted) | New password + confirm form, consumes `?token=` query param from email link. |
| `/` | Protected | `dashboard-01` | Overview: active students count, recent auth events, PartyKit live feed. |
| `/students` | Protected | `data-table` | Paginated table of all students — name, email, last login, status. |
| `/students/$studentId` | Protected | `settings` | Individual student detail: profile + auth event log. |
| `/settings` | Protected | `settings` | Admin profile, password change, API base URL config. |

All protected routes share a root layout (`__root.tsx`) with `sidebar-07` shell and top navigation.

---

## Route Protection

TanStack Router's `beforeLoad` is used on every protected route:

```ts
// Pseudocode — not implemented yet
beforeLoad: ({ context }) => {
  if (!context.auth.token) throw redirect({ to: '/login' })
}
```

This is the primary teaching artefact for protected routing in TypeScript — students see how the router, not a component, is the gatekeeper.

---

## Auth Flow

### Login
1. Admin submits email + password via `login-02` shadcn block
2. `POST /auth/login` → API returns `{ token, user }`
3. Token stored in `localStorage`
4. `GET /auth/me` called to populate full admin profile
5. Auth Context updated → redirect to `/`

### Every API call
- HTTP client reads token from Auth Context
- Injects `Authorization: Bearer <token>` header on every outbound request

### Session expiry (401)
1. HTTP client catches 401 response
2. Clears token from `localStorage` and Auth Context
3. Redirects to `/login`
4. `sonner` toast: "Session expired, please log in again"

### Logout
1. `POST /auth/logout`
2. Token cleared from `localStorage` and Auth Context
3. Redirect to `/login`

### Forgot Password
1. Admin visits `/forgot-password` (linked from login form)
2. Enters email and submits
3. `POST /auth/forgot-password` → API sends reset email
4. UI shows success state: "Check your inbox" — no error detail exposed (prevents email enumeration)
5. `sonner` toast confirms submission regardless of whether email exists

### Reset Password
1. Admin clicks link in email → lands on `/reset-password?token=<reset-token>`
2. TanStack Router's `useSearch` extracts the `token` query param
3. If `token` is absent → redirect to `/forgot-password`
4. Admin enters new password + confirm password (client-side match validation)
5. `POST /auth/reset-password` with `{ token, password }` → API validates token and updates password
6. On success → redirect to `/login` with `sonner` toast: "Password updated, please log in"
7. On failure (expired/invalid token) → error state with link back to `/forgot-password`

---

## TypeScript Types (teaching artefacts)

These are defined once, used everywhere — the explicit contract between frontend and API:

```ts
interface LoginPayload {
  email: string
  password: string
}

interface AuthToken {
  value: string
  expiresAt: string // ISO 8601
}

interface AdminUser {
  id: string
  name: string
  email: string
  role: 'admin'
}

interface ForgotPasswordPayload {
  email: string
}

interface ResetPasswordPayload {
  token: string
  password: string
}

interface AuthContext {
  user: AdminUser | null
  token: AuthToken | null
  login: (payload: LoginPayload) => Promise<void>
  logout: () => Promise<void>
  forgotPassword: (payload: ForgotPasswordPayload) => Promise<void>
  resetPassword: (payload: ResetPasswordPayload) => Promise<void>
}
```

Students read these types to understand the auth contract before studying any logic.

---

## API Endpoints Used

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/auth/login` | Authenticate, receive token |
| `GET` | `/auth/me` | Validate token, load admin profile |
| `POST` | `/auth/logout` | Invalidate server-side session |
| `POST` | `/auth/forgot-password` | Request password reset email |
| `POST` | `/auth/reset-password` | Submit new password with reset token |
| `GET` | `/students` | Fetch all students (paginated) |
| `GET` | `/students/:id` | Fetch individual student + auth event log |

Base URL: `https://api.oluwasetemi.dev`

---

## Real-time (PartyKit)

- Uses the `usePartySocket` hook (per project convention in CLAUDE.md)
- Subscribes to a room that receives student auth events
- Dashboard `/` shows a live activity feed: "Student X just logged in", "Student Y token expired"
- No PartyKit server changes needed — hook connects to existing server

---

## State Management

- **Auth Context** (`React.createContext<AuthContext>`) — wraps the entire app
- **`useAuth` hook** — consumed by protected pages, nav header, and HTTP client
- Token bootstrapped from `localStorage` on `AuthProvider` mount via `GET /auth/me` to validate freshness

---

## UI Components to Install

```bash
npx shadcn@latest add login-02
npx shadcn@latest add dashboard-01
npx shadcn@latest add sidebar-07
npx shadcn@latest add data-table
npx shadcn@latest add settings
```

Existing components already installed (`sonner`, `button`, `input`, `card`, `table`, etc.) will be used directly.

---

## File Structure (target)

```
src/
├── routes/
│   ├── __root.tsx          # sidebar-07 shell layout + auth context provider
│   ├── login.tsx           # login-02 block
│   ├── forgot-password.tsx # login-02 adapted — email entry only
│   ├── reset-password.tsx  # login-02 adapted — new password + confirm, reads ?token=
│   ├── index.tsx           # dashboard-01 block
│   ├── students.tsx        # data-table block
│   ├── students.$studentId.tsx
│   └── settings.tsx        # settings block
├── context/
│   └── auth-context.tsx    # AuthContext + AuthProvider + useAuth
├── lib/
│   ├── http-client.ts      # fetch wrapper with Bearer token injection
│   └── utils.ts            # existing
├── hooks/
│   └── use-party-auth.ts   # PartyKit hook for live auth events
└── types/
    └── auth.ts             # LoginPayload, ForgotPasswordPayload, ResetPasswordPayload, AuthToken, AdminUser, AuthContext
```

---

## Pedagogical Arc (for students reading the code)

```
1. types/auth.ts              → What does an auth system look like in TypeScript?
2. context/auth-context       → How is auth state shared across a React app?
3. lib/http-client.ts         → How does a token attach to every API request?
4. routes/__root.tsx          → How does the router enforce authentication?
5. routes/login.tsx           → How does a login form connect to all of the above?
6. routes/forgot-password.tsx → How do you safely initiate a password reset?
7. routes/reset-password.tsx  → How does a one-time token flow work end-to-end?
```

Each file answers one question. Students read them in order.
