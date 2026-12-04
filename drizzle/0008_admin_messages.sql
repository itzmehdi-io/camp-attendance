-- Admin announcements shown at the top of the public home page and/or member
-- panel. audience: all (home + members), members (member pages only), users
-- (only the selected member ids, member pages only). user_ids is a JSON array.
CREATE TABLE admin_messages (
  id TEXT PRIMARY KEY NOT NULL,
  body TEXT NOT NULL,
  audience TEXT NOT NULL DEFAULT 'all' CHECK (audience IN ('all', 'members', 'users')),
  user_ids TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX admin_messages_active_idx ON admin_messages (is_active, audience);
