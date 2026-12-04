-- Store the current password in a recoverable form so administrators can view it
-- from the member profile (the login hash itself cannot be reversed).
ALTER TABLE student_accounts ADD COLUMN password_plain TEXT;

UPDATE student_accounts
SET password_plain = (
  SELECT s.national_id FROM students s WHERE s.id = student_accounts.student_id
)
WHERE is_default_password = 1 AND password_plain IS NULL;
