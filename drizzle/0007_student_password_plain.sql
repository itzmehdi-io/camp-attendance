-- Administrators must always be able to see a member's current password, even
-- after the member changes it. The login hash cannot be reversed, so keep a
-- recoverable copy alongside it. For existing accounts the default password is
-- the national ID.
ALTER TABLE student_accounts ADD COLUMN password_plain TEXT;

UPDATE student_accounts
SET password_plain = (
  SELECT s.national_id FROM students s WHERE s.id = student_accounts.student_id
)
WHERE is_default_password = 1 AND password_plain IS NULL;
