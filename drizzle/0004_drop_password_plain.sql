-- Passwords are no longer stored in clear text. Only the default password
-- (the member's national ID) is derivable, so administrators can still tell a
-- new member how to sign in, while a password the member changed themselves
-- stays hashed and unrecoverable.
UPDATE student_accounts SET password_plain = NULL;
ALTER TABLE student_accounts DROP COLUMN password_plain;
