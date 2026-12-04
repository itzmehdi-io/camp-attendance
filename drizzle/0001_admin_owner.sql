-- Promote the first existing administrator to the primary (owner) role so that
-- exactly one account can manage other administrators. Fresh installs have no
-- rows here; the create-admin script assigns the owner role on first insert.

UPDATE admins
SET role = 'owner'
WHERE id = (
  SELECT id
  FROM admins
  WHERE role = 'admin'
  ORDER BY created_at ASC, id ASC
  LIMIT 1
)
AND NOT EXISTS (SELECT 1 FROM admins WHERE role = 'owner');
