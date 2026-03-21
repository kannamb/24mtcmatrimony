# 24 Manai Telugu Chettiar Matrimony

## Overview
A complete matrimony platform exclusively for the 24 Manai Telugu Chettiar community (8 Manai & 16 Manai), with a User App and Admin Panel, built with React + TypeScript + Express.

## Architecture

### Stack
- **Frontend**: React + TypeScript + Vite + TailwindCSS + shadcn/ui
- **Backend**: Express.js + TypeScript
- **Storage**: In-memory (MemStorage) — no database needed
- **Auth**: Server-side OTP (no Firebase/reCAPTCHA) via `/api/auth/send-otp` + `/api/auth/verify-otp` / `register-otp`. Session-based backend (express-session + MemoryStore)
- **Session cookie**: `sameSite: "none"`, `secure: true` — required for Replit's proxied iframe environment
- **Body limit**: 20MB on `express.json` to handle base64 photo/document uploads
- **Routing**: wouter

### Key Design Decisions
- In-memory storage with seed data for immediate use
- Session-based authentication (no JWT/passport)
- Rose/pink primary color theme (346 83% 47%) — matrimony themed
- Separate user app and admin panel with their own sidebar layouts

## Project Structure

```
client/src/
├── lib/
│   ├── auth.tsx          — Auth context + useAuth hook
│   └── queryClient.ts    — TanStack Query client
├── components/
│   ├── app-sidebar.tsx   — User app sidebar
│   ├── admin-sidebar.tsx — Admin panel sidebar
│   ├── profile-card.tsx  — Reusable profile card
│   └── phone-input.tsx   — Country code + phone number input
├── pages/
│   ├── landing.tsx       — Public landing page
│   ├── login.tsx         — User login
│   ├── register.tsx      — User registration
│   ├── create-profile.tsx — Multi-step profile setup
│   ├── home.tsx          — Browse suggested profiles
│   ├── search.tsx        — Search with filters
│   ├── profile-view.tsx  — Individual profile view
│   ├── matches.tsx       — Interests & matches management
│   ├── chat.tsx          — Real-time-like messaging
│   ├── favourites.tsx    — Saved profiles
│   ├── settings.tsx      — Profile & account settings
│   └── admin/
│       ├── admin-login.tsx      — Admin authentication
│       ├── dashboard.tsx        — Stats overview
│       ├── users.tsx            — User management
│       ├── reports.tsx          — Report management
│       └── notifications.tsx    — Broadcast notifications
server/
├── index.ts    — Express server with session middleware
├── routes.ts   — All API endpoints
├── storage.ts  — In-memory storage with full CRUD
└── seed.ts     — Demo data seeder
shared/
└── schema.ts   — Drizzle schema + types + constants
```

## Admin Panel Login
- URL: `/admin/login`
- Login uses **Username** and **Password** fields (credentials not shown publicly on UI)
- Credentials stored as environment variables: `ADMIN_USERNAME` and `ADMIN_PASSWORD`
- Defaults: username `admin`, password `123456`

## Security Notes
- All API responses strip the `password` field via `safeUser()` helper in `routes.ts`
- Duplicate favourites prevented server-side before inserting
- Admin user lookup uses `storage.getAdminUser()` (no private field access hacks)
- Mutations on the client check `res.ok` before parsing JSON to properly propagate errors

## API Endpoints

### Auth
- POST /api/auth/send-otp
- POST /api/auth/verify-otp
- POST /api/auth/register-otp
- POST /api/auth/admin-login
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me
- POST /api/auth/send-phone-change-otp
- PUT /api/auth/change-phone
- PUT /api/auth/change-password

### User
- PUT /api/profile
- GET /api/profile/:id
- POST /api/profile/photo
- DELETE /api/profile/photo/:index
- GET /api/profiles (with filter query params)

### Interests
- POST /api/interests
- GET /api/interests/received
- GET /api/interests/sent
- PUT /api/interests/:id (accept/reject)
- GET /api/interests/check/:toUserId

### Matches
- GET /api/matches

### Messages
- GET /api/messages/:matchId
- POST /api/messages

### Favourites
- POST /api/favourites
- DELETE /api/favourites/:userId
- GET /api/favourites
- GET /api/favourites/check/:userId

### Reports
- POST /api/reports

### Plan
- POST /api/plan/reveal-phone/:profileId
- GET /api/plan/status

### Admin
- GET /api/admin/stats
- GET /api/admin/users
- PUT /api/admin/users/:id/approve
- PUT /api/admin/users/:id/block
- PUT /api/admin/users/:id/unblock
- DELETE /api/admin/users/:id
- PUT /api/admin/users/:id/plan
- PUT /api/admin/users/:id/verify-doc
- PUT /api/admin/users/:id/reject-doc
- GET /api/admin/reports
- PUT /api/admin/reports/:id
- POST /api/admin/notify
