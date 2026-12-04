-- Optional admin approval for member self-punches.
--
-- entry_status / exit_status are 'approved' by default so every existing row
-- keeps its current meaning. When the admin enables "require approval", new
-- self punches are stored as 'pending' and only take effect (presence, stats,
-- public board) after the admin approves them.
ALTER TABLE attendance_sessions ADD COLUMN entry_status TEXT NOT NULL DEFAULT 'approved';
ALTER TABLE attendance_sessions ADD COLUMN exit_status TEXT;

CREATE INDEX attendance_entry_status_idx ON attendance_sessions (entry_status);
CREATE INDEX attendance_exit_status_idx ON attendance_sessions (exit_status);

INSERT INTO settings (key, value, updated_at)
VALUES ('require_attendance_approval', 'false', '2026-01-01T00:00:00.000Z')
ON CONFLICT(key) DO NOTHING;
