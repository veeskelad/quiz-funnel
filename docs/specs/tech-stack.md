# Tech Stack — absent-quiz

> Каждый инструмент: ПОЧЕМУ выбран + КАК используется

## Overview

| Технология | Версия | Роль |
|-----------|--------|------|
| Next.js | 15 (App Router) | Framework — SSR, routing, API |
| TypeScript | strict | Типизация конфигов и движка |
| Tailwind CSS | v4 | Дизайн-токены, утилиты |
| shadcn/ui | latest | Базовые UI-компоненты |
| Framer Motion | 11+ | Анимации шагов и взаимодействий |
| Supabase | hosted | Postgres — данные, emails, analytics |
| Vercel | — | Деплой, CDN, env vars |

---

## 1. Next.js 15 (App Router)

### Почему
- **SSR для landing pages** — quiz URL'ы шарятся в соцсетях, нужен OG preview + быстрый FCP
- **App Router** — nested layouts: quiz shell (header + progress) оборачивает все quiz pages
- **Dynamic routes** — `/quiz/[slug]` загружает конфиг по slug, один компонент для всех квизов
- **Server + Client Components** — Server Component загружает конфиг, Client Component рендерит интерактивный движок
- **API routes** — email capture, analytics, session management без отдельного бэкенда
- **Встроенная оптимизация** — Image, Font, Script, ISR

### Как используется
```
app/
├── quiz/[slug]/
│   ├── page.tsx              # Server Component — загружает QuizConfig по slug
│   └── result/page.tsx       # Server Component — результат из Supabase
├── api/quiz/
│   ├── session/route.ts      # POST — создание сессии
│   ├── answer/route.ts       # POST — upsert ответа
│   ├── email/route.ts        # POST — email + завершение
│   ├── event/route.ts        # POST — analytics event
│   └── result/[sessionId]/route.ts  # GET — данные для result page
└── layout.tsx                # Root — Sora font, metadata, viewport
```

### Конфигурация
- Turbopack для dev (fast HMR)
- `next/font/google` для Sora (subset: latin)
- `next/image` для quiz images (age cards, expert photos)
- Middleware (v16: proxy) — зарезервировано для A/B тестирования

---

## 2. TypeScript (strict)

### Почему
- **Type-safe quiz configs** — JSON конфиги валидируются через TypeScript интерфейсы на этапе сборки
- **Discriminated unions** — каждый тип шага (`type` field) определяет shape ответа и доступные свойства
- **Предотвращение runtime ошибок** — в quiz engine много branching логики, типы ловят баги до деплоя
- **DX** — автокомплит при написании конфигов

### Как используется
```typescript
// engine/types.ts

interface QuizConfig {
  slug: string;
  meta: { title: string; description: string; ogImage: string };
  settings: {
    progressStepTypes: StepType[];
    showProgressOn: StepType[];
    hideBackOn: StepType[];
    analyticsPrefix: string;
  };
  steps: Step[];
}

// Discriminated union — каждый тип шага имеет свой shape
type Step =
  | SingleSelectStep
  | MultiSelectStep
  | LikertStep
  | ImageCardsStep
  | TextInputStep
  | InterstitialStep
  | LoadingStep
  | EmailCaptureStep;

interface SingleSelectStep {
  type: 'single-select';
  id: string;
  question: string;
  options: { label: string; value: string; icon?: string }[];
  branchRules?: BranchRule[];
}

// Answer shapes per step type
type Answer =
  | { type: 'single'; value: string }
  | { type: 'multi'; values: string[] }
  | { type: 'likert'; value: number }
  | { type: 'text'; value: string };
```

### Конфигурация
- `strict: true` в tsconfig
- No `any`, no implicit returns
- `satisfies` для JSON конфигов: `burnoutConfig satisfies QuizConfig`

---

## 3. Tailwind CSS v4

### Почему
- **CSS-first config** — `@theme` директива вместо `tailwind.config.ts`, токены определяются в CSS
- **Zero unused CSS** — JIT убирает неиспользуемые стили
- **Design tokens + utilities** — CSS custom properties + Tailwind классы, hybrid подход
- **Быстрая стилизация** — glassmorphic эффекты через utility composition

### Как используется
```css
/* styles/tokens.css */
@theme {
  --color-body: #110B1A;
  --color-content: #0D0D12;
  --color-surface: rgba(255,255,255,0.04);
  --color-border: rgba(255,255,255,0.10);
  --color-border-active: rgba(140,58,207,0.55);
  --color-text-primary: #FFFFFF;
  --color-text-secondary: #6B6B80;
  --color-accent: #DB73FF;
  --color-primary: #501f6e;
  --color-gradient-start: #a955ff;
  --color-gradient-end: #ea51ff;

  --radius-tile: 16px;
  --radius-card: 20px;

  --shadow-glow: 0 0 28px rgba(169,85,255,0.2);
  --shadow-cta: 0 10px 24px rgba(169,85,255,0.5), 0 4px 12px rgba(234,81,255,0.33);

  --font-display: 'Sora', sans-serif;

  --content-width: 640px;
}
```

```tsx
// Использование в компонентах
<div className="bg-body min-h-screen">
  <div className="mx-auto max-w-[var(--content-width)] px-4">
    <button className="bg-gradient-to-r from-gradient-start to-gradient-end
                        rounded-[var(--radius-tile)] h-[54px] font-[800] shadow-cta">
      Continue
    </button>
  </div>
</div>
```

### Конфигурация
- Нет `tailwind.config.ts` — всё в CSS через `@theme`
- `@layer base` — reset, global styles
- `@layer components` — quiz shell, option tiles
- `@layer utilities` — gradient glass, glow effects

---

## 4. shadcn/ui

### Почему
- **Copy-paste, не dependency** — компоненты в проекте, полный контроль над стилями
- **Radix primitives** — accessible by default (keyboard nav, ARIA, focus management)
- **Tailwind-native** — легко рестайлить под тёмную фиолетовую тему
- **Только нужное** — берём 4-5 компонентов, не тянем весь пакет

### Какие компоненты
| Компонент | Где используется | Кастомизация |
|-----------|-----------------|-------------|
| Button | CTA "Continue", "Get Your Plan" | Gradient fill, 54px height, 800 weight |
| Input | Email capture field | Pill shape, 56px height, glass border |
| Checkbox | Multi-select options | Purple gradient checked state |
| Progress | Progress bar | 3px thin, gradient fill + glow |

### Не используем
Dialog, Dropdown, Toast, Sheet, Tabs — не нужны для quiz flow.

---

## 5. Framer Motion

### Почему
- **React-native API** — `animate`, `exit`, `layout` props на JSX элементах
- **AnimatePresence** — enter/exit анимации для переходов между шагами
- **Spring physics** — естественный feel для press feedback
- **GPU-accelerated** — transforms only, без layout shifts

### Как используется
```tsx
// StepTransition.tsx — wrapper для анимации шагов
<AnimatePresence mode="wait" custom={direction}>
  <motion.div
    key={currentStep.id}
    custom={direction}
    initial={{ x: direction > 0 ? 300 : -300, opacity: 0 }}
    animate={{ x: 0, opacity: 1 }}
    exit={{ x: direction > 0 ? -300 : 300, opacity: 0 }}
    transition={{ type: "spring", stiffness: 300, damping: 30 }}
  >
    {children}
  </motion.div>
</AnimatePresence>

// OptionTile — press feedback
<motion.button
  whileTap={{ scale: 0.97 }}
  transition={{ type: "spring", stiffness: 400, damping: 20 }}
>
  {option.label}
</motion.button>
```

### Где используется
| Элемент | Анимация |
|---------|----------|
| Переход между шагами | Slide left/right + fade |
| Option Tile press | `scale(0.97)` spring |
| CTA button press | `scale(0.95)` spring |
| Loading ring | SVG rotation + step phase text |
| Progress bar | Smooth width transition |
| Interstitial entry | Fade + scale |
| Selected state | Gradient fill + glow fade-in |

### Performance
- Только `transform` и `opacity` — GPU compositing
- `prefers-reduced-motion: reduce` → отключает transitions, оставляет instant state changes

---

## 6. Supabase

### Почему
- **Postgres** — структурированные данные (sessions, answers, emails), SQL запросы для аналитики
- **Row Level Security** — блокирует прямой доступ клиента, все запросы через API routes с service_role key
- **Free tier** — достаточен для launch (500MB storage, 2 CPU, 1GB RAM)
- **Realtime и Auth** — не нужны сейчас, но доступны для будущего dashboard / user accounts
- **Managed** — не нужно поднимать и обслуживать Postgres

### Как используется
```
Клиент (браузер)
    ↓ fetch()
Next.js API Routes (server-side)
    ↓ supabase.from('table').insert/select()
Supabase Postgres
```

**Клиент НЕ обращается к Supabase напрямую.** Вся коммуникация через Next.js API routes.

### Таблицы
| Таблица | Назначение |
|---------|-----------|
| `quiz_sessions` | Трекинг каждой попытки (slug, status, device, UTM, geo) |
| `quiz_answers` | Ответы по шагам (JSONB, upsert по session+step) |
| `emails` | Захваченные email'ы с контекстом квиза |
| `analytics_events` | Серверный event log (step_view, step_complete, etc.) |

> Полная schema и DDL: `docs/specs/backend-spec.md`

### Env vars
| Variable | Scope | Назначение |
|----------|-------|-----------|
| `SUPABASE_URL` | server | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | server | Bypasses RLS, только в API routes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | — | Не используется (нет клиентского Supabase) |

---

## 7. Vercel

### Почему
- **Native Next.js hosting** — zero-config deployment, automatic optimization
- **Preview deployments** — каждый PR = уникальный URL для ревью
- **Edge Network** — fast TTFB globally (аудитория международная)
- **Environment variables** — managed, per-environment (dev/preview/production)
- **Web Vitals** — встроенный мониторинг Core Web Vitals

### Как используется
| Функция | Настройка |
|---------|-----------|
| Production domain | `quiz.absent.love` (когда готово) |
| Preview domain | `absent-quiz-*.vercel.app` |
| Env vars | Supabase keys, GA4 ID, Meta Pixel ID |
| Deployments | Automatic on git push |
| Analytics | Vercel Analytics enabled |

### CI/CD flow
```
git push → Vercel build → Preview URL → Review → Promote to Production
```

### Зарезервировано (v2)
- **Edge Middleware** — A/B тесты, geo-routing (разные landing для US vs EU)
- **Cron Jobs** — abandoned session cleanup, analytics aggregation
- **Vercel KV** — rate limiting для API routes (если нужно)
