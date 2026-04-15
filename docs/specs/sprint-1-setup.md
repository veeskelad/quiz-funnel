# Sprint 1 Setup -- absent-quiz

> Self-sufficient setup document. A developer should be able to execute Sprint 1 using ONLY this file.
> Date: 2026-04-02

---

## 1. Dependencies & Bootstrap CLI

### Step 1: Create Next.js project

```bash
npx create-next-app@latest quiz --typescript --tailwind --eslint --app --src-dir --use-npm --turbopack
cd quiz
```

When prompted:
- Would you like to use `src/` directory? **Yes**
- Would you like to use App Router? **Yes**
- Would you like to use Turbopack for `next dev`? **Yes**
- Would you like to customize the import alias? **Yes** -> `@/*`

### Step 2: Install production dependencies

```bash
npm install next@16.2.2 react@19.2.4 react-dom@19.2.4 framer-motion@12.38.0 @supabase/supabase-js@2.101.1 lucide-react@1.7.0
```

### Step 3: Install dev dependencies

```bash
npm install -D typescript@6.0.2 @tailwindcss/postcss@4.2.2 tailwindcss@4.2.2 @types/node @types/react @types/react-dom
```

### Step 4: Initialize shadcn/ui

```bash
npx shadcn@latest init
```

When prompted:
- Style: **New York**
- Base color: **Neutral**
- CSS variables for theming: **Yes**

### Step 5: Add shadcn components

```bash
npx shadcn@latest add button input checkbox progress
```

### Final package.json dependencies (verify)

```json
{
  "dependencies": {
    "next": "16.2.2",
    "react": "19.2.4",
    "react-dom": "19.2.4",
    "framer-motion": "12.38.0",
    "@supabase/supabase-js": "2.101.1",
    "lucide-react": "1.7.0",
    "class-variance-authority": "^0.7.x",
    "clsx": "^2.x",
    "tailwind-merge": "^3.x"
  },
  "devDependencies": {
    "typescript": "6.0.2",
    "tailwindcss": "4.2.2",
    "@tailwindcss/postcss": "4.2.2",
    "@types/node": "^22.x",
    "@types/react": "^19.x",
    "@types/react-dom": "^19.x",
    "eslint": "^9.x",
    "eslint-config-next": "16.2.2"
  }
}
```

---

## 2. Configuration Files

### next.config.ts

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
};

export default nextConfig;
```

> Turbopack is enabled via `next dev --turbopack` (default with create-next-app flag).

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    },
    "noImplicitAny": true,
    "noImplicitReturns": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### postcss.config.mjs

```js
/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

### .env.example

```bash
# Supabase -- server-side only (no NEXT_PUBLIC_ prefix)
# Found in: Supabase Dashboard > Project Settings > API
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...your-service-role-key

# Analytics -- client-side (NEXT_PUBLIC_ prefix)
# GA4: Google Analytics > Admin > Data Streams > Measurement ID
NEXT_PUBLIC_GA4_ID=G-XXXXXXXXXX

# Meta Pixel: Meta Events Manager > Pixel ID
NEXT_PUBLIC_META_PIXEL_ID=000000000000000

# Site URL -- used for OG images, canonical URLs
# Local dev: http://localhost:3000, production: https://quiz.absent.love
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### components.json

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

---

## 3. Design Tokens & Styles

### src/styles/tokens.css

```css
@theme {
  /* ── Backgrounds ── */
  --color-body: #110B1A;
  --color-content: #0D0D12;
  --color-surface: rgba(255, 255, 255, 0.04);

  /* ── Borders ── */
  --color-border: rgba(255, 255, 255, 0.10);
  --color-border-active: rgba(140, 58, 207, 0.55);

  /* ── Text ── */
  --color-text-primary: #FFFFFF;
  --color-text-secondary: #6B6B80;
  --color-accent: #DB73FF;

  /* ── Brand ── */
  --color-primary: #501f6e;
  --color-gradient-start: #a955ff;
  --color-gradient-end: #ea51ff;

  /* ── Radii ── */
  --radius-tile: 16px;
  --radius-card: 20px;

  /* ── Shadows ── */
  --shadow-glow: 0 0 28px rgba(169, 85, 255, 0.2);
  --shadow-cta: 0 10px 24px rgba(169, 85, 255, 0.5), 0 4px 12px rgba(234, 81, 255, 0.33);

  /* ── Typography ── */
  --font-display: 'Sora', sans-serif;

  /* ── Layout ── */
  --content-width: 640px;
}
```

### src/styles/globals.css

```css
@import "tailwindcss";
@import "./tokens.css";

@layer base {
  *,
  *::before,
  *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  body {
    font-family: var(--font-display);
    background-color: var(--color-body);
    color: var(--color-text-primary);
    min-height: 100dvh;
  }

  ::selection {
    background-color: rgba(169, 85, 255, 0.4);
    color: #fff;
  }
}

@layer components {
  .quiz-shell {
    max-width: var(--content-width);
    margin-inline: auto;
    padding-inline: 1rem;
    position: relative;
  }

  .option-tile {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
    padding: 1rem 1.25rem;
    border-radius: var(--radius-tile);
    border: 2px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text-primary);
    font-weight: 500;
    cursor: pointer;
    transition: border-color 200ms, background 200ms, box-shadow 200ms;
  }

  .option-tile[data-selected="true"] {
    border-color: rgba(169, 85, 255, 0.55);
    background: rgba(169, 85, 255, 0.1);
    box-shadow: 0 0 28px rgba(169, 85, 255, 0.2);
  }

  .desktop-glow {
    position: fixed;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(
      ellipse 600px 800px at 50% 30%,
      rgba(26, 10, 46, 0.7),
      transparent
    );
    z-index: -1;
  }
}

@layer utilities {
  .gradient-text {
    background: linear-gradient(45deg, #a955ff, #ea51ff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .gradient-fill {
    background: linear-gradient(45deg, #a955ff, #ea51ff);
    box-shadow: 0 10px 24px rgba(169, 85, 255, 0.5), 0 4px 12px rgba(234, 81, 255, 0.33);
  }
}
```

### Font setup (in `src/app/layout.tsx`)

```tsx
import { Sora } from "next/font/google";

const sora = Sora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-display",
});

// In the layout:
// <html lang="en" className={sora.variable}>
```

---

## 4. Quiz Mechanics (Decisions)

All decisions are final for Sprint 1.

| Mechanic | Decision |
|----------|----------|
| **Likert** | Numbers 1-5 in 56px squares, gradient fill on select, auto-advance after 300ms, text labels at left/right edges only |
| **Image-tiles** | 2x2 grid layout, auto-advance on click (300ms delay) |
| **Emoji in options** | Replace all emoji with SVG icons from Lucide (see section 10) |
| **Branching** | Simple (1 level): answer X on step A -> show/hide step B. Operators: eq, in, gt, lt |
| **Auto-advance** | Single-select, likert, image-tiles: 300ms delay after selection. Multi-select, text-input: explicit Continue button |
| **Multi-select** | Continue button disabled until >= 1 option selected. User can deselect. No max limit |
| **Back button** | Arrow-left in header. Restores previous answer from state. Hidden on: landing, loading, email-capture |
| **Progress bar** | Percentage = currentQuestionIndex / totalQuestions. Only count question step types (single-select, multi-select, likert, image-cards, text-input). Exclude interstitials, loading, email-capture |
| **Session persistence** | localStorage keys: `quiz_{slug}_answers` (object map), `quiz_{slug}_session` (sessionId string) |
| **Loading screen** | 8-10 seconds duration. SVG ring animation. 3 text phases (quiz-specific). Below ring: 1 stat line + 2 rotating user reviews |
| **Email capture** | HTML5 pattern validation + server-side regex `^[^\s@]+@[^\s@]+\.[^\s@]+$`. 2x retry with exponential backoff (1s, 3s). Inline error below input |
| **Profile summary** | Breakup quiz ONLY: dynamic summary from answers (ex_name -> {name} in heading). Burnout and Kegel: no profile summary |
| **Name personalization** | Breakup quiz ONLY: text-input step captures ex_name, used as `{name}` in email heading and result |
| **Paywall** | v2 -- NOT in Sprint 1. After email capture -> redirect directly to result page |
| **Result page** | v1 placeholder: "Your plan is ready. Check your inbox." with session data. Full result page is v2 |

---

## 5. Supabase Setup

### Create project

**Option A -- Dashboard:**
1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Name: `absent-quiz`
4. Database password: generate and save securely
5. Region: choose closest to target audience (eu-central-1 or us-east-1)
6. Plan: Free tier

**Option B -- MCP (if Supabase MCP is connected):**
Use the `mcp__plugin_supabase_supabase__authenticate` tool, then create via API.

### Migration file

Create `supabase/migrations/001_initial_schema.sql`:

```sql
-- ============================================================
-- absent-quiz: Initial Schema
-- Run once against Supabase project via Dashboard SQL Editor
-- or via: supabase db push
-- ============================================================

-- 1. quiz_sessions
CREATE TABLE quiz_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_slug TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  device_type TEXT,
  user_agent TEXT,
  referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  ip_country TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_sessions_slug ON quiz_sessions(quiz_slug);
CREATE INDEX idx_sessions_status ON quiz_sessions(status);
CREATE INDEX idx_sessions_created ON quiz_sessions(created_at);

-- 2. quiz_answers
CREATE TABLE quiz_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  step_id TEXT NOT NULL,
  step_type TEXT NOT NULL,
  answer_value JSONB NOT NULL,
  answered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(session_id, step_id)
);

CREATE INDEX idx_answers_session ON quiz_answers(session_id);

-- 3. emails
CREATE TABLE emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES quiz_sessions(id),
  quiz_slug TEXT NOT NULL,
  email TEXT NOT NULL,
  subscribed BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_emails_email ON emails(email);
CREATE INDEX idx_emails_quiz ON emails(quiz_slug);
CREATE INDEX idx_emails_created ON emails(created_at);

-- 4. analytics_events
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES quiz_sessions(id),
  event_name TEXT NOT NULL,
  event_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_events_session ON analytics_events(session_id);
CREATE INDEX idx_events_name ON analytics_events(event_name);
CREATE INDEX idx_events_created ON analytics_events(created_at);

-- 5. Row Level Security
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "deny_anon" ON quiz_sessions FOR ALL TO anon USING (false);
CREATE POLICY "deny_anon" ON quiz_answers FOR ALL TO anon USING (false);
CREATE POLICY "deny_anon" ON emails FOR ALL TO anon USING (false);
CREATE POLICY "deny_anon" ON analytics_events FOR ALL TO anon USING (false);
```

### Where to find env vars

1. Go to **Supabase Dashboard > Project Settings > API**
2. **Project URL** -> `SUPABASE_URL`
3. **service_role key** (under "Project API keys", click reveal) -> `SUPABASE_SERVICE_ROLE_KEY`

> WARNING: `service_role` key bypasses RLS. Never expose it client-side. Only use in API routes.

### src/lib/supabase.ts

```ts
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables"
  );
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
```

---

## 6. Vercel Setup

### Create project

**Option A -- CLI:**

```bash
npm i -g vercel
vercel login
vercel link   # Link existing repo
```

**Option B -- Dashboard:**
1. Go to https://vercel.com/new
2. Import Git Repository: select `TVCH/quiz` repo
3. Framework preset: **Next.js** (auto-detected)
4. Root directory: `.` (default)
5. Click Deploy

### Environment variables

In Vercel Dashboard > Project > Settings > Environment Variables, add:

| Variable | Environment | Value |
|----------|-------------|-------|
| `SUPABASE_URL` | Production, Preview, Development | `https://your-ref.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production, Preview, Development | `eyJ...` |
| `NEXT_PUBLIC_GA4_ID` | Production | `G-XXXXXXXXXX` |
| `NEXT_PUBLIC_META_PIXEL_ID` | Production | `000000000000000` |
| `NEXT_PUBLIC_SITE_URL` | Production: `https://quiz.absent.love`, Preview: `https://absent-quiz-*.vercel.app` | |

Then pull to local:

```bash
vercel env pull .env.local
```

### Domain config

1. Vercel Dashboard > Project > Settings > Domains
2. Add `quiz.absent.love`
3. Configure DNS: CNAME record `quiz` -> `cname.vercel-dns.com`
4. Wait for SSL certificate provisioning (automatic)

---

## 7. File Structure

Complete tree of all files created in Sprint 1:

```
src/
├── app/
│   ├── layout.tsx                          # Root layout: Sora font, metadata, dark bg
│   ├── page.tsx                            # Home redirect -> /quiz/burnout (or landing)
│   ├── quiz/[slug]/
│   │   ├── page.tsx                        # Server Component: load config by slug
│   │   └── result/page.tsx                 # Result page (v1 placeholder)
│   └── api/quiz/
│       ├── session/route.ts                # POST: create session
│       ├── answer/route.ts                 # POST: upsert answer
│       ├── email/route.ts                  # POST: save email + complete session
│       ├── event/route.ts                  # POST: analytics event (fire-and-forget)
│       └── result/[sessionId]/route.ts     # GET: session + answers for result
├── engine/
│   ├── QuizEngine.tsx                      # Client Component: state machine, navigation
│   ├── StepRouter.tsx                      # Renders correct step component by type
│   └── types.ts                            # All TypeScript types (section 9)
├── components/
│   ├── steps/
│   │   ├── SingleSelect.tsx                # Option tiles, auto-advance
│   │   ├── MultiSelect.tsx                 # Checkboxes + Continue button
│   │   ├── LikertScale.tsx                 # 1-5 number squares
│   │   ├── ImageCards.tsx                   # 2x2 image grid
│   │   ├── TextInput.tsx                   # Free text + Continue
│   │   ├── Interstitial.tsx                # Social proof / stat / expert
│   │   ├── LoadingScreen.tsx               # SVG ring + phases + reviews
│   │   └── EmailCapture.tsx                # Email input + CTA + privacy
│   ├── ui/
│   │   ├── button.tsx                      # shadcn Button (restyled)
│   │   ├── input.tsx                       # shadcn Input (restyled)
│   │   ├── checkbox.tsx                    # shadcn Checkbox (restyled)
│   │   └── progress.tsx                    # shadcn Progress (restyled)
│   ├── QuizHeader.tsx                      # Back arrow 24px/44px + questionCounter "X of Y"
│   ├── ProgressBar.tsx                     # Animated gradient progress
│   └── StepTransition.tsx                  # Framer Motion AnimatePresence wrapper
├── config/quizzes/
│   └── burnout.json                        # First quiz config (Sprint 1)
├── lib/
│   ├── supabase.ts                         # Supabase server client
│   ├── analytics.ts                        # GA4 + Meta Pixel + server event abstraction
│   ├── storage.ts                          # localStorage read/write/clear wrapper
│   └── utils.ts                            # cn() helper (shadcn)
└── styles/
    ├── tokens.css                          # @theme design tokens
    └── globals.css                         # Imports, base/components/utilities layers

supabase/
└── migrations/
    └── 001_initial_schema.sql              # All 4 tables + indexes + RLS

public/
└── images/                                 # Quiz images (age cards, expert photos)

.env.example                                # Template for env vars
components.json                             # shadcn config
next.config.ts                              # Next.js config
tsconfig.json                               # TypeScript config
postcss.config.mjs                          # PostCSS config
```

---

## 8. shadcn/ui Restyle

All shadcn components are installed into `src/components/ui/` and restyled to match the absent dark purple theme.

### Button

```tsx
// src/components/ui/button.tsx -- key style overrides
// Base variant (default):

className={cn(
  "inline-flex items-center justify-center",
  "h-[54px] w-full",
  "rounded-[16px]",
  "bg-gradient-to-r from-[#a955ff] to-[#ea51ff]",
  "text-white font-[800] text-base",
  "shadow-cta",
  "transition-shadow duration-200",
  "hover:shadow-glow",
  "disabled:opacity-50 disabled:pointer-events-none",
)}

// Wrap with Framer Motion for press feedback:
<motion.button whileTap={{ scale: 0.95 }} transition={{ type: "spring", stiffness: 400, damping: 20 }}>
```

### Input

```tsx
// src/components/ui/input.tsx -- key style overrides

className={cn(
  "flex w-full",
  "h-[56px]",
  "rounded-[16px]",
  "bg-surface",
  "border-2 border-border",
  "px-4 py-3",
  "text-text-primary text-base",
  "placeholder:text-text-secondary",
  "focus:outline-none focus:border-border-active focus:ring-0",
  "transition-colors duration-200",
)}
```

### Checkbox

```tsx
// src/components/ui/checkbox.tsx -- key style overrides
// Render as 24px circle instead of square:

className={cn(
  "h-6 w-6 shrink-0",
  "rounded-full",                          // Circle shape
  "border-2 border-border",
  "data-[state=checked]:bg-[#8C3ACF]",      // Solid purple background
  "data-[state=checked]:border-transparent",
  "data-[state=checked]:text-white",         // White checkmark
  "transition-all duration-200",
)}

// Check icon: white, centered, 14px
```

### Progress

```tsx
// src/components/ui/progress.tsx -- key style overrides
// Track (background):

className={cn(
  "relative w-full overflow-hidden",
  "h-[3px]",
  "rounded-full",
  "bg-surface",
)}

// Indicator (fill) — uses @radix-ui/react-progress with translateX:
// style={{ transform: `translateX(-${100 - value}%)` }}
className={cn(
  "h-full rounded-full",
  "bg-gradient-to-r from-[#a955ff] to-[#ea51ff]",  // Accent gradient L
  "transition-transform duration-500 ease-out",
)}
```

---

## 9. Quiz Engine TypeScript Types

### src/engine/types.ts

```ts
// ──────────────────────────────────────────
// Quiz Config (root)
// ──────────────────────────────────────────

export interface QuizConfig {
  slug: string;
  meta: QuizMeta;
  settings: QuizSettings;
  steps: Step[];
}

export interface QuizMeta {
  title: string;
  description: string;
  ogImage: string;
}

export interface QuizSettings {
  /** Step types that count toward progress bar percentage */
  progressStepTypes: StepType[];
  /** Step types on which progress bar is visible */
  showProgressOn: StepType[];
  /** Step types on which back button is hidden */
  hideBackOn: StepType[];
  /** Prefix for analytics events: "burnout", "breakup", "kegel" */
  analyticsPrefix: string;
}

// ──────────────────────────────────────────
// Step Types (discriminated union)
// ──────────────────────────────────────────

export type StepType =
  | "single-select"
  | "multi-select"
  | "likert"
  | "image-cards"
  | "text-input"
  | "interstitial"
  | "loading"
  | "email-capture";

export type Step =
  | SingleSelectStep
  | MultiSelectStep
  | LikertStep
  | ImageCardsStep
  | TextInputStep
  | InterstitialStep
  | LoadingStep
  | EmailCaptureStep;

// ── Single Select ──

export interface SingleSelectStep {
  type: "single-select";
  id: string;
  question: string;
  subtitle?: string;
  options: SelectOption[];
  branchRules?: BranchRule[];
}

export interface SelectOption {
  label: string;
  value: string;
  icon?: string; // Lucide icon name
}

// ── Multi Select ──

export interface MultiSelectStep {
  type: "multi-select";
  id: string;
  question: string;
  subtitle?: string;
  options: SelectOption[];
  minSelect?: number; // default 1
  maxSelect?: number; // default unlimited
  branchRules?: BranchRule[];
}

// ── Likert ──

export interface LikertStep {
  type: "likert";
  id: string;
  statement: string;
  subtitle?: string;
  min: number;        // typically 1
  max: number;        // typically 5
  minLabel: string;   // e.g. "Strongly disagree"
  maxLabel: string;   // e.g. "Strongly agree"
  branchRules?: BranchRule[];
}

// ── Image Cards ──

export interface ImageCardsStep {
  type: "image-cards";
  id: string;
  question: string;
  subtitle?: string;
  options: ImageOption[];
  columns?: 2 | 3;   // default 2
  branchRules?: BranchRule[];
}

export interface ImageOption {
  label: string;
  value: string;
  image: string;      // path to image in /public/images/
}

// ── Text Input ──

export interface TextInputStep {
  type: "text-input";
  id: string;
  question: string;
  subtitle?: string;
  placeholder: string;
  validation?: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
}

// ── Interstitial ──

export interface InterstitialStep {
  type: "interstitial";
  id: string;
  heading: string;
  body: string;
  /** Optional visual type for rendering variants */
  variant?: "social-proof" | "stat" | "expert" | "commitment" | "profile-summary";
  image?: string;
  expertName?: string;
  expertTitle?: string;
  buttonText?: string; // default "Continue"
}

// ── Loading ──

export interface LoadingStep {
  type: "loading";
  id: string;
  heading: string;
  durationMs: number;  // 8000-10000
  phases: LoadingPhase[];
  socialProof?: string;
  reviews?: LoadingReview[];
}

export interface LoadingPhase {
  label: string;
  durationMs: number;
}

export interface LoadingReview {
  text: string;
  author: string;
  rating: number;
}

// ── Email Capture ──

export interface EmailCaptureStep {
  type: "email-capture";
  id: string;
  heading: string;
  subtitle?: string;
  placeholder: string;  // "Your email"
  buttonText: string;   // "Get Your Plan"
  privacyText: string;
}

// ──────────────────────────────────────────
// Branching
// ──────────────────────────────────────────

export interface BranchRule {
  /** Condition to evaluate */
  if: BranchCondition;
  /** Step ID to jump to if condition is true */
  goto: string;
}

export interface BranchCondition {
  /** Step ID whose answer to check */
  stepId: string;
  /** Comparison operator */
  op: "eq" | "in" | "gt" | "lt";
  /** Value to compare against */
  value: string | number | string[];
}

// ──────────────────────────────────────────
// Answer types (per step type)
// ──────────────────────────────────────────

export type Answer =
  | SingleAnswer
  | MultiAnswer
  | LikertAnswer
  | TextAnswer
  | ImageAnswer;

export interface SingleAnswer {
  type: "single";
  value: string;
}

export interface MultiAnswer {
  type: "multi";
  values: string[];
}

export interface LikertAnswer {
  type: "likert";
  value: number;
}

export interface TextAnswer {
  type: "text";
  value: string;
}

export interface ImageAnswer {
  type: "image";
  value: string;
}

// ──────────────────────────────────────────
// Quiz State
// ──────────────────────────────────────────

export enum QuizState {
  IDLE = "IDLE",
  ACTIVE = "ACTIVE",
  ANALYZING = "ANALYZING",
  COMPLETE = "COMPLETE",
}

// ──────────────────────────────────────────
// Quiz Engine Runtime State
// ──────────────────────────────────────────

export interface QuizRuntimeState {
  quizState: QuizState;
  currentStepIndex: number;
  answers: Record<string, Answer>;
  sessionId: string | null;
  direction: 1 | -1; // 1 = forward, -1 = back (for animation)
}
```

---

## 10. Emoji to Lucide Icon Mapping

Every emoji found in option labels across all 3 adapted quiz files, mapped to a Lucide icon.

### Breakup Quiz Emoji

| Emoji | Context | Lucide Icon Name |
|-------|---------|------------------|
| `✅` | Yes / Agree / None of these | `Check` |
| `❌` | No / Disagree | `X` |
| `🤷` | Not sure / Sometimes | `HelpCircle` |
| `👍` | Yes | `ThumbsUp` |
| `👎` | No | `ThumbsDown` |
| `💯` | Yes (emphatic) | `Flame` |
| `🙅` | No (emphatic) | `Ban` |
| `😕` | Not sure / Here and there | `Meh` |
| `🎢` | Mood swings / Fluctuates | `TrendingUpDown` |
| `💔` | Heartbreak / She ended it | `HeartCrack` |
| `😐` | Unchanged / Same | `Minus` |
| `✋` | I ended it | `Hand` |
| `🤝` | Mutual / Good terms | `Handshake` |
| `❓` | It's complicated | `CircleHelp` |
| `💰` | Money problems | `DollarSign` |
| `💢` | Nonstop fighting | `Zap` |
| `🚫` | I cheated / No way | `ShieldOff` |
| `🧊` | Connection faded | `Snowflake` |
| `🤐` | Communication issues | `MessageSquareOff` |
| `📢` | Outside pressure | `Megaphone` |
| `📵` | No daily contact | `PhoneOff` |
| `🏠` | House / Home alone | `Home` |
| `🖼️` | Memories and reminders | `Image` |
| `📉` | Decline / Confidence drop | `TrendingDown` |
| `💸` | Financial / Logistics | `Wallet` |
| `🤔` | Probably / Sometimes | `Brain` |
| `💑` | Yes, she is (dating) | `Users` |
| `😔` | A lot (loneliness) | `Frown` |
| `🤏` | Sometimes (partly) | `Grip` |
| `🤗` | Someone who gets me | `Heart` |
| `💬` | Real conversation | `MessageCircle` |
| `🎁` | Feeling wanted | `Gift` |
| `🏦` | Financial stability | `Landmark` |
| `💖` | Physical closeness | `HeartPulse` |
| `🌙` | Low-key / Background | `Moon` |
| `🎤` | Center of attention | `Mic` |
| `❄️` | Zero contact | `Snowflake` |
| `🔥` | Physical since breakup | `Flame` |
| `💼` | Practical stuff only | `Briefcase` |
| `🔒` | Can't picture anyone else | `Lock` |
| `📺` | Show / Movie | `Tv` |
| `📍` | A meaningful place | `MapPin` |
| `🍳` | Cooking together | `UtensilsCrossed` |
| `🎯` | Activity together | `Target` |
| `🎶` | A song | `Music` |
| `🌅` | Where it started | `Sunrise` |
| `🖋️` | Matching tattoos | `Pen` |
| `💞` | Emotional support | `HeartHandshake` |
| `✨` | Looks | `Sparkles` |
| `📚` | Mind / Intellect | `BookOpen` |
| `👀` | Build / Physical | `Eye` |
| `😂` | Humor | `Laugh` |
| `🍬` | Never forget | `Candy` |
| `🥹` | Felt real | `SmilePlus` |
| `🙈` | Awkward | `EyeOff` |
| `😬` | Nervous but electric | `Zap` |
| `😄` | Easy and fun | `Smile` |
| `⚡` | Instant spark | `Bolt` |
| `🌍` | Adventures | `Globe` |
| `🎉` | Social life | `PartyPopper` |
| `🏃` | Working out | `Dumbbell` |
| `🤗` | Warm and kind | `Heart` |
| `🎭` | Made me laugh | `Drama` |
| `🫂` | Had my back | `Shield` |
| `❤️` | Passionate | `Heart` |
| `😎` | Confident | `Sunglasses` |
| `🔄` | Constantly | `RefreshCw` |

### Burnout Quiz Emoji

The burnout quiz adapted file does NOT use emoji in options -- all options are plain text labels (Often, Sometimes, Rarely, etc.). No mapping needed.

### Kegel Quiz Emoji

The kegel quiz adapted file does NOT use emoji in options -- all options are plain text labels (Yes, No, Sometimes, etc.). No mapping needed.

### Breakup-only Multi-select Icons

These appear as left-side icons on multi-select tiles:

| Emoji | Step | Lucide Icon |
|-------|------|-------------|
| `🛌` | man_routine: Sleep wrecked | `BedDouble` |
| `🧍` | man_routine: Let myself go | `UserX` |
| `💼` | man_routine: Can't focus | `Briefcase` |
| `🎮` | man_routine: Nothing excites | `Gamepad2` |
| `🌊` | man_negative: Constant pressure | `Waves` |
| `🍺` | man_negative: Drinking more | `Beer` |
| `🪫` | man_negative: Low energy | `BatteryLow` |
| `😤` | man_negative: Short fuse | `Angry` |
| `😞` | man_negative: Feeling guilty | `CircleX` |
| `🥀` | man_negative: Completely drained | `Leaf` |
| `🧾` | man_difficulties: Handling money | `Receipt` |
| `📋` | man_difficulties: Shared stuff | `ClipboardList` |
| `👨‍👩‍👧` | man_difficulties: Family questions | `UsersRound` |
| `🕒` | man_difficulties: New routine | `Clock` |
| `🧩` | man_difficulties: Rebuilding | `Puzzle` |

---

## 11. Verification Checklist

After completing all Sprint 1 implementation, verify each item:

### Development

- [ ] `npm run dev` starts without errors on http://localhost:3000
- [ ] No TypeScript errors: `npx tsc --noEmit` passes clean
- [ ] No ESLint errors: `npm run lint` passes

### Quiz Flow

- [ ] `/quiz/burnout` loads and renders first step (age selection)
- [ ] Can select an option and auto-advance works (300ms delay)
- [ ] Can navigate forward through all step types
- [ ] Back button appears on question steps, restores previous answer
- [ ] Back button is hidden on landing, loading, email-capture
- [ ] Progress bar shows on question steps, hidden on interstitials/loading/email
- [ ] Progress percentage updates correctly (questions only, not interstitials)
- [ ] Multi-select: Continue disabled until >= 1 selected, enabled after
- [ ] Likert: clicking a number fills gradient and auto-advances
- [ ] Text input: Continue button works, validation prevents empty submit

### Persistence

- [ ] Answers persist in `localStorage` under `quiz_burnout_answers`
- [ ] Session ID persists under `quiz_burnout_session`
- [ ] Page refresh restores quiz at last answered step
- [ ] Answers restored from localStorage after refresh

### Loading & Email

- [ ] Loading screen shows SVG ring animation
- [ ] 3 phase texts appear sequentially
- [ ] Duration is 8-10 seconds
- [ ] Email capture validates format (rejects invalid emails inline)
- [ ] Email capture submits to API and redirects to result

### Backend / Supabase

- [ ] `POST /api/quiz/session` creates row in `quiz_sessions`
- [ ] `POST /api/quiz/answer` upserts row in `quiz_answers`
- [ ] `POST /api/quiz/email` inserts email and updates session status to "completed"
- [ ] `POST /api/quiz/event` inserts analytics event
- [ ] `GET /api/quiz/result/[sessionId]` returns session + answers
- [ ] Supabase RLS blocks anon access (verify via Supabase dashboard SQL)

### Animations

- [ ] Step transitions slide left/right with fade (Framer Motion)
- [ ] Option tiles have press feedback: scale(0.97) spring
- [ ] CTA button has press feedback: scale(0.95) spring
- [ ] Progress bar width animates smoothly

### Deployment

- [ ] `npm run build` succeeds without errors
- [ ] Vercel preview deployment works (push branch, check preview URL)
- [ ] Environment variables are set in Vercel dashboard
- [ ] Preview URL loads `/quiz/burnout` correctly

---

*End of Sprint 1 setup document.*
