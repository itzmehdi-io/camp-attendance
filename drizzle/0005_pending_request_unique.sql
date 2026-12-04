-- A member can have at most one request awaiting review; without this a double
-- submit could create two pending requests (and two receipt rows).
--
-- Any pre-existing duplicates are cancelled first (keeping the newest one) so
-- the unique index can be created on databases that already saw the race.
UPDATE registration_requests
SET status = 'cancelled',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE status = 'pending'
  AND id NOT IN (
    SELECT id FROM (
      SELECT id,
             ROW_NUMBER() OVER (
               PARTITION BY student_id ORDER BY created_at DESC
             ) AS rn
      FROM registration_requests
      WHERE status = 'pending'
    )
    WHERE rn = 1
  );

CREATE UNIQUE INDEX IF NOT EXISTS registration_requests_pending_uq
  ON registration_requests (student_id) WHERE status = 'pending';
