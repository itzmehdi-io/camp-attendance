-- Self-registration, membership validity, membership card and payment receipts.
--
-- A student row is created as soon as an account is registered, but the seat is
-- only assigned after the admin approves the registration request. Because
-- SQLite/D1 cannot relax an existing NOT NULL column without a table rebuild
-- (and a rebuild would cascade-delete child rows), "no seat yet" is stored as
-- seat_no = 0. The unique seat index ignores those rows.
PRAGMA defer_foreign_keys = on;

ALTER TABLE students ADD COLUMN card_token TEXT;
ALTER TABLE students ADD COLUMN membership_start TEXT;
ALTER TABLE students ADD COLUMN membership_end TEXT;

DROP INDEX IF EXISTS students_seat_active_uq;
CREATE UNIQUE INDEX students_seat_active_uq
  ON students (seat_no) WHERE is_active = 1 AND seat_no > 0;

CREATE UNIQUE INDEX students_card_token_uq ON students (card_token);
CREATE INDEX students_membership_end_idx ON students (membership_end);

CREATE TABLE registration_requests (
  id TEXT PRIMARY KEY NOT NULL,
  student_id TEXT NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'new' CHECK (kind IN ('new', 'renew')),
  seat_no INTEGER NOT NULL CHECK (seat_no > 0),
  note TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  admin_note TEXT,
  membership_start TEXT,
  membership_end TEXT,
  reviewed_by TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX registration_requests_status_idx
  ON registration_requests (status, created_at);
CREATE INDEX registration_requests_student_idx
  ON registration_requests (student_id, created_at);

-- The uploaded receipt lives in D1 as base64 (R2 is not enabled on this
-- account). Images are compressed in the browser before upload; the server
-- still enforces a hard size limit.
CREATE TABLE receipt_files (
  request_id TEXT PRIMARY KEY NOT NULL
    REFERENCES registration_requests (id) ON DELETE CASCADE,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  file_name TEXT,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL
);
