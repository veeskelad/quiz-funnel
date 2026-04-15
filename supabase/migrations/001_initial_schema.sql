-- ============================================================
-- absent-quiz: Initial Schema
-- Run once against Supabase project via Dashboard SQL Editor
-- or via: supabase db push
-- ============================================================

-- 1. quiz_sessions
CREATE TABLE quiz_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  access_token TEXT NOT NULL DEFAULT gen_random_uuid()::text,
  quiz_slug TEXT NOT NULL CHECK (quiz_slug IN ('burnout', 'breakup', 'kegel')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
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
CREATE INDEX idx_sessions_token ON quiz_sessions(access_token);

-- 2. quiz_answers
CREATE TABLE quiz_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  step_id TEXT NOT NULL CHECK (char_length(step_id) <= 200),
  step_type TEXT NOT NULL CHECK (step_type IN (
    'single-select', 'multi-select', 'likert', 'image-cards',
    'text-input', 'interstitial', 'loading', 'email-capture'
  )),
  answer_value JSONB NOT NULL,
  answered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(session_id, step_id)
);

CREATE INDEX idx_answers_session ON quiz_answers(session_id);

-- 3. emails
CREATE TABLE emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES quiz_sessions(id),
  quiz_slug TEXT NOT NULL CHECK (quiz_slug IN ('burnout', 'breakup', 'kegel')),
  email TEXT NOT NULL CHECK (char_length(email) <= 254),
  subscribed BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(session_id)
);

CREATE INDEX idx_emails_email ON emails(email);
CREATE INDEX idx_emails_quiz ON emails(quiz_slug);
CREATE INDEX idx_emails_created ON emails(created_at);

-- 4. analytics_events
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES quiz_sessions(id),
  event_name TEXT NOT NULL CHECK (char_length(event_name) <= 200),
  event_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_events_session ON analytics_events(session_id);
CREATE INDEX idx_events_name ON analytics_events(event_name);
CREATE INDEX idx_events_created ON analytics_events(created_at);

-- 5. Row Level Security (deny_anon as defense-in-depth)
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "deny_anon" ON quiz_sessions FOR ALL TO anon USING (false);
CREATE POLICY "deny_anon" ON quiz_answers FOR ALL TO anon USING (false);
CREATE POLICY "deny_anon" ON emails FOR ALL TO anon USING (false);
CREATE POLICY "deny_anon" ON analytics_events FOR ALL TO anon USING (false);
