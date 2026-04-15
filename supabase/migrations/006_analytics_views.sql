-- 006: Analytics views for cross-session correlation by email
-- No new tables needed — views over existing emails + quiz_sessions

-- Composite index for GROUP BY email, quiz_slug
CREATE INDEX IF NOT EXISTS idx_emails_email_quiz ON emails(email, quiz_slug);

------------------------------------------------------------
-- 1. v_user_overview — unique users vs total sessions
------------------------------------------------------------
CREATE VIEW v_user_overview AS
SELECT
  count(DISTINCT e.email)                                              AS unique_users,
  count(DISTINCT e.session_id)                                         AS sessions_with_email,
  (SELECT count(*) FROM quiz_sessions)                                 AS total_sessions,
  (SELECT count(*) FROM quiz_sessions WHERE status = 'completed')      AS completed_sessions
FROM emails e;

------------------------------------------------------------
-- 2. v_repeat_users — % completing multiple quizzes
------------------------------------------------------------
CREATE VIEW v_repeat_users AS
WITH user_sessions AS (
  SELECT
    e.email,
    count(DISTINCT e.session_id) AS session_count,
    count(DISTINCT e.quiz_slug)  AS distinct_quizzes
  FROM emails e
  JOIN quiz_sessions qs ON qs.id = e.session_id AND qs.status = 'completed'
  GROUP BY e.email
)
SELECT
  count(*)                                                                                    AS total_users,
  count(*) FILTER (WHERE session_count > 1)                                                   AS repeat_session_users,
  count(*) FILTER (WHERE distinct_quizzes > 1)                                                AS multi_quiz_users,
  round(100.0 * count(*) FILTER (WHERE session_count > 1) / nullif(count(*), 0), 1)          AS repeat_session_pct,
  round(100.0 * count(*) FILTER (WHERE distinct_quizzes > 1) / nullif(count(*), 0), 1)       AS multi_quiz_pct
FROM user_sessions;

------------------------------------------------------------
-- 3. v_quiz_combinations — popular quiz paths
------------------------------------------------------------
CREATE VIEW v_quiz_combinations AS
WITH user_quizzes AS (
  SELECT
    e.email,
    array_agg(DISTINCT e.quiz_slug ORDER BY e.quiz_slug) AS quiz_set
  FROM emails e
  JOIN quiz_sessions qs ON qs.id = e.session_id AND qs.status = 'completed'
  GROUP BY e.email
  HAVING count(DISTINCT e.quiz_slug) > 1
)
SELECT
  quiz_set,
  count(*) AS user_count
FROM user_quizzes
GROUP BY quiz_set
ORDER BY user_count DESC;

------------------------------------------------------------
-- 4. v_repeat_timing — time between repeat completions
------------------------------------------------------------
CREATE VIEW v_repeat_timing AS
WITH ordered_sessions AS (
  SELECT
    e.email,
    e.quiz_slug,
    qs.completed_at,
    lag(qs.completed_at) OVER (PARTITION BY e.email ORDER BY qs.completed_at) AS prev_completed_at
  FROM emails e
  JOIN quiz_sessions qs ON qs.id = e.session_id AND qs.status = 'completed'
)
SELECT
  email,
  quiz_slug,
  completed_at,
  prev_completed_at,
  completed_at - prev_completed_at AS gap_interval
FROM ordered_sessions
WHERE prev_completed_at IS NOT NULL
ORDER BY gap_interval;

------------------------------------------------------------
-- 5. v_first_vs_returning — conversion: first-time vs returning
------------------------------------------------------------
CREATE VIEW v_first_vs_returning AS
WITH user_first_seen AS (
  SELECT email, min(created_at) AS first_seen_at
  FROM emails
  GROUP BY email
),
session_classified AS (
  SELECT
    qs.id AS session_id,
    qs.quiz_slug,
    qs.status,
    CASE
      WHEN e.created_at = ufs.first_seen_at THEN 'first_time'
      ELSE 'returning'
    END AS user_type
  FROM quiz_sessions qs
  JOIN emails e ON e.session_id = qs.id
  JOIN user_first_seen ufs ON ufs.email = e.email
)
SELECT
  user_type,
  count(*)                                                                           AS total_sessions,
  count(*) FILTER (WHERE status = 'completed')                                       AS completed,
  round(100.0 * count(*) FILTER (WHERE status = 'completed') / nullif(count(*), 0), 1) AS completion_pct
FROM session_classified
GROUP BY user_type;
