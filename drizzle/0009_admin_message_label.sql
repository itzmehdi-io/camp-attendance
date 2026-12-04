-- Severity label for admin announcements: urgent (red), important (amber),
-- normal (green).
ALTER TABLE admin_messages ADD COLUMN label TEXT NOT NULL DEFAULT 'normal' CHECK (label IN ('urgent', 'important', 'normal'));
