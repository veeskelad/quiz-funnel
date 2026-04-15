-- Fix: verify quiz_slug matches the session to prevent cross-funnel email submissions
CREATE OR REPLACE FUNCTION submit_quiz_email(
  p_session_id UUID,
  p_email TEXT,
  p_quiz_slug TEXT,
  p_access_token TEXT
)
RETURNS TABLE (success BOOLEAN, error_code TEXT) AS $$
BEGIN
  -- Verify ownership, active status, and quiz slug
  IF NOT EXISTS (
    SELECT 1 FROM quiz_sessions
    WHERE id = p_session_id
    AND access_token = p_access_token
    AND status = 'active'
    AND quiz_slug = p_quiz_slug
  ) THEN
    RETURN QUERY SELECT false, 'unauthorized'::TEXT;
    RETURN;
  END IF;

  -- Insert email (ON CONFLICT = idempotent for retries)
  INSERT INTO emails (session_id, email, quiz_slug)
  VALUES (p_session_id, lower(trim(p_email)), p_quiz_slug)
  ON CONFLICT (session_id) DO NOTHING;

  -- Complete session
  UPDATE quiz_sessions
  SET status = 'completed', completed_at = now()
  WHERE id = p_session_id;

  RETURN QUERY SELECT true, NULL::TEXT;
EXCEPTION WHEN OTHERS THEN
  RETURN QUERY SELECT false, 'database_error'::TEXT;
END;
$$ LANGUAGE plpgsql;
