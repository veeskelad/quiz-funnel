-- Rename quiz_slug 'kegel' → 'confidence' in both tables
-- Must drop constraint first, update rows, then re-add with new value

ALTER TABLE quiz_sessions DROP CONSTRAINT quiz_sessions_quiz_slug_check;
ALTER TABLE emails DROP CONSTRAINT emails_quiz_slug_check;

UPDATE quiz_sessions SET quiz_slug = 'confidence' WHERE quiz_slug = 'kegel';
UPDATE emails SET quiz_slug = 'confidence' WHERE quiz_slug = 'kegel';

ALTER TABLE quiz_sessions ADD CONSTRAINT quiz_sessions_quiz_slug_check CHECK (quiz_slug IN ('burnout', 'breakup', 'confidence'));
ALTER TABLE emails ADD CONSTRAINT emails_quiz_slug_check CHECK (quiz_slug IN ('burnout', 'breakup', 'confidence'));
