# quiz-funnel

Quiz funnel platform built with Next.js 16 App Router, Supabase, and Upstash Redis.
Powers three independent quizzes (burnout, breakup, confidence) from a single engine,
driven entirely by JSON configuration.

**Live**: https://quiz.absent.love

## Status

This repository is published as a portfolio sample. Issues and pull requests are
not actively monitored. Fork freely under the MIT license.

## Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript (strict, no `any`)
- **Styling**: Tailwind CSS v4 (`@theme inline`, `@utility`)
- **Animation**: Framer Motion
- **Backend**: Supabase (Postgres + RLS + RPC)
- **Rate limiting**: Upstash Redis
- **Analytics**: PostHog, GA4, Meta Pixel
- **Deploy**: Vercel

## Architecture

One engine, three quizzes, nine step types, driven by JSON config.

```
src/
├── engine/
│   ├── QuizEngine.tsx      — state machine (IDLE → ACTIVE → COMPLETE)
│   ├── StepRouter.tsx      — step dispatch with dynamic imports
│   └── types.ts            — all engine types
├── components/steps/        — 9 step types
│   ├── SingleSelect.tsx
│   ├── MultiSelect.tsx
│   ├── LikertScale.tsx
│   ├── ImageCards.tsx
│   ├── TextInput.tsx
│   ├── Interstitial.tsx
│   ├── LoadingScreen.tsx
│   ├── EmailCapture.tsx
│   └── Paywall.tsx
├── config/quizzes/*.json    — quiz content (burnout, breakup, confidence)
├── lib/
│   ├── ratelimit.ts         — Upstash + fail-closed in-memory fallback
│   ├── scoring.ts           — personalized paywall charts
│   ├── validation.ts        — Zod schemas (server-side)
│   └── storage.ts           — localStorage + sessionStorage wrappers
├── middleware.ts            — CORS, security headers, CSP
└── app/api/quiz/             — session, answer, email, event, result
```

State shape: `IDLE → ACTIVE → step_1 → step_2 → … → COMPLETE`.
Tokens are issued as HttpOnly cookies; answers persist in `localStorage` for
resume, access tokens in `sessionStorage`.

## Running locally

```bash
cp .env.example .env.local
# fill in Supabase, PostHog, Upstash values
npm install
npm run dev
```

Then open http://localhost:3000/quiz/burnout (or `breakup`, `confidence`).

Supabase migrations live in `supabase/migrations/` — run them in order against
a fresh project via the Supabase dashboard SQL editor or `supabase db push`.

## What's worth reading

- [`src/engine/QuizEngine.tsx`](src/engine/QuizEngine.tsx) — state machine core
- [`src/config/quizzes/burnout.json`](src/config/quizzes/burnout.json) — example
  of how a full 35-step quiz is expressed as config
- [`src/lib/ratelimit.ts`](src/lib/ratelimit.ts) — rate limiting that degrades
  gracefully to an in-memory fallback instead of failing open
- [`src/middleware.ts`](src/middleware.ts) — CSP, HSTS, Origin pinning, body
  size guard
- [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)
  — schema + RLS + RPC
- [`docs/specs/backend-spec.md`](docs/specs/backend-spec.md) — backend design

## License

MIT — see [LICENSE](LICENSE).
