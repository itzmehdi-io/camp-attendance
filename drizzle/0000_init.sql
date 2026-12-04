-- Camp attendance system - initial schema
PRAGMA foreign_keys = ON;

CREATE TABLE students (
  id TEXT PRIMARY KEY NOT NULL,
  national_id TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  name_norm TEXT NOT NULL,
  name_sort_key TEXT NOT NULL,
  phone TEXT,
  grade TEXT,
  school TEXT,
  seat_no INTEGER NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deactivated_at TEXT
);

CREATE UNIQUE INDEX students_national_id_uq ON students (national_id);
CREATE UNIQUE INDEX students_seat_active_uq ON students (seat_no) WHERE is_active = 1;
CREATE INDEX students_name_norm_idx ON students (name_norm);
CREATE INDEX students_active_idx ON students (is_active, last_name);

CREATE TABLE student_accounts (
  student_id TEXT PRIMARY KEY NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  is_default_password INTEGER NOT NULL DEFAULT 1,
  password_changed_at TEXT,
  last_login_at TEXT,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT
);

CREATE UNIQUE INDEX student_accounts_username_uq ON student_accounts (username);

CREATE TABLE admins (
  id TEXT PRIMARY KEY NOT NULL,
  username TEXT NOT NULL,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  last_login_at TEXT
);

CREATE UNIQUE INDEX admins_username_uq ON admins (username);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY NOT NULL,
  role TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  last_seen_at TEXT,
  ip TEXT,
  user_agent TEXT
);

CREATE INDEX sessions_subject_idx ON sessions (role, subject_id);
CREATE INDEX sessions_expires_idx ON sessions (expires_at);

CREATE TABLE attendance_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  student_id TEXT NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  local_date TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK (slot IN (1, 2)),
  entry_at TEXT NOT NULL,
  exit_at TEXT,
  entry_source TEXT NOT NULL DEFAULT 'self' CHECK (entry_source IN ('self', 'admin')),
  exit_source TEXT CHECK (exit_source IS NULL OR exit_source IN ('self', 'admin')),
  created_by TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (exit_at IS NULL OR exit_at > entry_at)
);

CREATE UNIQUE INDEX attendance_student_date_slot_uq
  ON attendance_sessions (student_id, local_date, slot);
CREATE INDEX attendance_date_idx ON attendance_sessions (local_date);
CREATE INDEX attendance_student_date_idx ON attendance_sessions (student_id, local_date);

CREATE TABLE payments (
  id TEXT PRIMARY KEY NOT NULL,
  student_id TEXT NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  amount INTEGER NOT NULL CHECK (amount > 0),
  paid_on TEXT NOT NULL,
  note TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX payments_student_idx ON payments (student_id, paid_on);
CREATE INDEX payments_paid_on_idx ON payments (paid_on);

CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY NOT NULL,
  actor_role TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  actor_username TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  before_json TEXT,
  after_json TEXT,
  ip TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX audit_created_idx ON audit_logs (created_at);

CREATE TABLE settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT
);

INSERT INTO settings (key, value, updated_at) VALUES
  ('camp_name', 'کمپ مطالعاتی', '2026-01-01T00:00:00.000Z'),
  ('timezone', 'Asia/Tehran', '2026-01-01T00:00:00.000Z'),
  ('grades', '["دهم","یازدهم","دوازدهم","فارغ‌التحصیل"]', '2026-01-01T00:00:00.000Z'),
  ('public_only_present', 'true', '2026-01-01T00:00:00.000Z'),
  ('student_session_days', '7', '2026-01-01T00:00:00.000Z'),
  ('admin_session_hours', '24', '2026-01-01T00:00:00.000Z');
