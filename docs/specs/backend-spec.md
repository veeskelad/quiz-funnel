# Backend Specification — absent-quiz

> Supabase (Postgres) + Next.js API Routes
> Все обращения к БД — server-side через service_role key

## 1. Архитектура

```
┌──────────────────┐     fetch()     ┌──────────────────┐    supabase-js    ┌──────────────┐
│  Client (Browser) │ ──────────────→ │ Next.js API Routes│ ────────────────→ │   Supabase   │
│                    │                │  (server-side)    │                   │  (Postgres)  │
│  - React quiz UI   │                │  - service_role   │                   │              │
│  - localStorage    │                │  - validation     │                   │  - RLS on    │
│  - GA4 + Pixel     │                │  - error handling │                   │  - 4 tables  │
└──────────────────┘                └──────────────────┘                   └──────────────┘
```

**Принципы:**
- Клиент **не** обращается к Supabase напрямую
- Все мутации через POST API routes
- `session_id` хранится в localStorage на клиенте
- Ответы дублируются: localStorage (instant UX) + Supabase (persistence)

---

## 2. Supabase Schema

### quiz_sessions

```sql
CREATE TABLE quiz_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_slug TEXT NOT NULL,                    -- 'burnout' | 'breakup' | 'kegel'
  status TEXT NOT NULL DEFAULT 'active',      -- 'active' | 'completed' | 'abandoned'
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  device_type TEXT,                           -- 'mobile' | 'desktop' | 'tablet'
  user_agent TEXT,
  referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  ip_country TEXT,                            -- из Vercel header x-vercel-ip-country
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_sessions_slug ON quiz_sessions(quiz_slug);
CREATE INDEX idx_sessions_status ON quiz_sessions(status);
CREATE INDEX idx_sessions_created ON quiz_sessions(created_at);
```

### quiz_answers

```sql
CREATE TABLE quiz_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  step_id TEXT NOT NULL,                      -- совпадает с step.id из JSON конфига
  step_type TEXT NOT NULL,                    -- 'single-select' | 'multi-select' | etc.
  answer_value JSONB NOT NULL,                -- гибкий формат под каждый тип
  answered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(session_id, step_id)                 -- upsert при повторном ответе (back + re-answer)
);

CREATE INDEX idx_answers_session ON quiz_answers(session_id);
```

**Форматы answer_value:**
```jsonc
// single-select
{ "value": "often" }

// multi-select
{ "values": ["sleep", "focus", "energy"] }

// likert
{ "value": 4 }

// text-input
{ "value": "John" }

// image-cards (age)
{ "value": "25-34" }
```

### emails

```sql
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
```

### analytics_events

```sql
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
```

### Row Level Security

```sql
-- Все таблицы: anon role заблокирован
-- API routes используют service_role key (автоматически bypass RLS)

ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "deny_anon" ON quiz_sessions FOR ALL TO anon USING (false);
CREATE POLICY "deny_anon" ON quiz_answers FOR ALL TO anon USING (false);
CREATE POLICY "deny_anon" ON emails FOR ALL TO anon USING (false);
CREATE POLICY "deny_anon" ON analytics_events FOR ALL TO anon USING (false);
```

---

## 3. API Routes

### POST /api/quiz/session

Создание новой quiz-сессии.

**Request:**
```json
{
  "quizSlug": "burnout",
  "deviceType": "mobile",
  "referrer": "https://instagram.com",
  "utmSource": "ig_story",
  "utmMedium": "paid",
  "utmCampaign": "launch_apr"
}
```

**Response (201):**
```json
{ "sessionId": "a1b2c3d4-..." }
```

**Логика:**
1. Валидация: `quizSlug` ∈ `['burnout', 'breakup', 'kegel']`
2. Извлечение `user-agent` и `x-vercel-ip-country` из headers
3. `INSERT INTO quiz_sessions`
4. Возврат `sessionId`

---

### POST /api/quiz/answer

Сохранение ответа на шаг. Upsert — при повторном ответе (back + re-answer) перезаписывает.

**Request:**
```json
{
  "sessionId": "a1b2c3d4-...",
  "stepId": "energy_level",
  "stepType": "single-select",
  "answerValue": { "value": "very_low" }
}
```

**Response (200):**
```json
{ "success": true }
```

**Логика:**
1. Валидация: `sessionId` UUID, `stepId` непустой, `stepType` валидный
2. `INSERT INTO quiz_answers ... ON CONFLICT (session_id, step_id) DO UPDATE`
3. Fire-and-forget: не блокирует навигацию клиента

---

### POST /api/quiz/email

Сохранение email + завершение сессии.

**Request:**
```json
{
  "sessionId": "a1b2c3d4-...",
  "quizSlug": "burnout",
  "email": "john@example.com"
}
```

**Response (200):**
```json
{ "success": true }
```

**Response (400):**
```json
{ "error": "Invalid email format" }
```

**Логика:**
1. Валидация email: regex `^[^\s@]+@[^\s@]+\.[^\s@]+$`
2. `INSERT INTO emails`
3. `UPDATE quiz_sessions SET status = 'completed', completed_at = now() WHERE id = sessionId`
4. Log event: `email_captured`

---

### POST /api/quiz/event

Логирование analytics event (server-side). Fire-and-forget.

**Request:**
```json
{
  "sessionId": "a1b2c3d4-...",
  "eventName": "step_complete",
  "eventData": {
    "stepId": "energy_level",
    "stepType": "single-select",
    "stepIndex": 5,
    "timeOnStep": 3200
  }
}
```

**Response (200):**
```json
{ "success": true }
```

**Логика:**
1. `INSERT INTO analytics_events`
2. Не блокирует UX — клиент не ждёт ответа (можно вызывать без await)

---

### GET /api/quiz/result/[sessionId]

Данные для рендеринга result page.

**Response (200):**
```json
{
  "quizSlug": "burnout",
  "completedAt": "2026-04-02T10:30:00Z",
  "answers": {
    "age": { "value": "25-34" },
    "energy_level": { "value": "very_low" },
    "sleep_quality": { "value": "poor" },
    "daily_time": { "value": "15min" }
  }
}
```

**Response (404):**
```json
{ "error": "Session not found" }
```

**Логика:**
1. `SELECT quiz_slug, completed_at FROM quiz_sessions WHERE id = sessionId`
2. `SELECT step_id, answer_value FROM quiz_answers WHERE session_id = sessionId`
3. Собрать answers в `Record<stepId, answerValue>`
4. Если сессия не найдена — 404

---

## 4. Data Flow

### Quiz Start
```
1. Пользователь открывает /quiz/burnout
2. Server Component загружает QuizConfig из JSON
3. Client Component (QuizEngine) рендерит первый шаг
4. Client → POST /api/quiz/session { quizSlug: "burnout", ... }
5. API → INSERT quiz_sessions → return sessionId
6. Client → localStorage.setItem("quiz_burnout_session", sessionId)
```

### Answer Flow (каждый шаг)
```
1. Пользователь выбирает ответ
2. Client → localStorage (instant, для UX)
3. Client → POST /api/quiz/answer { sessionId, stepId, stepType, answerValue }
4. Client → POST /api/quiz/event { sessionId, "step_complete", ... }  (no await)
5. Client → навигация к следующему шагу (не ждёт API)
```

### Email Capture
```
1. Пользователь вводит email
2. Client → валидация (HTML5 pattern)
3. Client → POST /api/quiz/email { sessionId, quizSlug, email }
4. API → INSERT emails + UPDATE session status → return success
5. Client → redirect to /quiz/burnout/result?session=sessionId
```

### Result Page
```
1. Server Component → GET /api/quiz/result/[sessionId]
2. API → SELECT session + answers from Supabase
3. Server Component → render personalized result с метриками
```

### Session Recovery (page refresh)
```
1. Client → localStorage.getItem("quiz_burnout_session")
2. Если есть sessionId → загрузить ответы из localStorage
3. Продолжить с последнего незаполненного шага
4. (Supabase backup: если localStorage пуст но sessionId есть — GET ответы из API)
```

---

## 5. Analytics Events

### Server-side (Supabase)

| Event | Когда | Данные |
|-------|-------|--------|
| `quiz_start` | Сессия создана | `{ quizSlug, deviceType, country }` |
| `step_view` | Шаг рендерится | `{ stepId, stepType, stepIndex }` |
| `step_complete` | Ответ выбран | `{ stepId, stepType, answerValue, timeOnStep }` |
| `step_back` | Нажатие "назад" | `{ fromStep, toStep }` |
| `interstitial_view` | Interstitial показан | `{ stepId, interstitialType }` |
| `loading_start` | Loading screen начался | `{ quizSlug }` |
| `email_captured` | Email сохранён | `{ quizSlug }` |
| `quiz_complete` | Result page загружена | `{ quizSlug, totalTime, stepsCompleted }` |

### Client-side (GA4 + Meta Pixel)

**GA4:**
- Те же events что и server-side, с prefix: `burnout_step_complete`, `breakup_email_captured`
- `page_view` на каждый шаг (virtual pageview через Next.js router)

**Meta Pixel:**
| Event | Когда |
|-------|-------|
| `PageView` | Каждая страница |
| `Lead` | Email captured |
| `Purchase` | Paywall conversion (v2) |

**Реализация:**
```typescript
// lib/analytics.ts — абстракция над провайдерами

export function trackEvent(name: string, data?: Record<string, unknown>) {
  // Server-side: POST /api/quiz/event (не блокирует)
  fetch('/api/quiz/event', {
    method: 'POST',
    body: JSON.stringify({ sessionId: getSessionId(), eventName: name, eventData: data }),
  }).catch(() => {}); // silent failure

  // GA4
  if (typeof gtag !== 'undefined') {
    gtag('event', name, data);
  }

  // Meta Pixel
  if (typeof fbq !== 'undefined') {
    fbq('trackCustom', name, data);
  }
}
```

---

## 6. Error Handling

| Сценарий | Поведение |
|----------|----------|
| API route throws | `try/catch`, return `{ error }` + status 500 |
| Network failure (answer) | Client retry 2x exponential backoff (1s, 3s). Ответ в localStorage — не потерян |
| Network failure (email) | Inline error "Failed to submit, please try again". Retry button |
| Supabase down | Log error, return graceful failure. Quiz продолжает работать (answers in React state + localStorage) |
| Invalid session ID | 404 на result page. Предложить начать квиз заново |
| Email validation fail | Inline error под input. Не отправляем на сервер |
| Rate limiting | Не реализуем в v1. Зарезервировано: Vercel KV для rate limits |

---

## 7. Environment Variables

| Variable | Scope | Назначение |
|----------|-------|-----------|
| `SUPABASE_URL` | server | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | server | Bypasses RLS. Только в API routes |
| `NEXT_PUBLIC_GA4_ID` | client | GA4 measurement ID |
| `NEXT_PUBLIC_META_PIXEL_ID` | client | Facebook Pixel ID |
| `NEXT_PUBLIC_SITE_URL` | client | Base URL для OG images и canonical |

> `NEXT_PUBLIC_SUPABASE_ANON_KEY` — не нужен (нет клиентского Supabase)

---

## 8. Migrations

Файлы миграций в `supabase/migrations/`:

```
supabase/migrations/
├── 001_create_quiz_sessions.sql
├── 002_create_quiz_answers.sql
├── 003_create_emails.sql
├── 004_create_analytics_events.sql
└── 005_enable_rls.sql
```

Применение:
```bash
supabase db push          # Применить миграции к hosted проекту
supabase migration up     # Локальная разработка
```

Seed данных нет — quiz конфиги в JSON файлах (`src/config/quizzes/`), не в БД.

---

## 9. Будущие расширения (v2+)

| Фича | Описание |
|------|----------|
| **Paywall tracking** | Таблица `purchases` + Stripe webhook route |
| **A/B тесты** | Таблица `experiments` + Vercel Edge Middleware для распределения |
| **Email ESP** | Интеграция Resend/Mailchimp через webhook после email capture |
| **Dashboard** | Supabase Realtime для live quiz completion dashboard |
| **Session cleanup** | Vercel Cron: mark sessions as 'abandoned' после 30 min inactivity |
| **Rate limiting** | Vercel KV для per-IP rate limits на API routes |
