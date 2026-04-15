-- Enforce UUID format on access_token to prevent brute-force with short tokens
ALTER TABLE quiz_sessions ADD CONSTRAINT access_token_uuid_format
  CHECK (char_length(access_token) = 36 AND access_token ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');
