/*
# Secure authenticated event access

1. Modified tables
- `events`: remove the old public insert/read policy names and keep authenticated
  read, create, and owner-only delete access.
- `tickets`: remove the old public insert policy so only signed-in attendees can book.
- `budget_projects`: keep the table read-only for signed-in users.

2. Storage security
- `event-flyers` remains publicly readable so published flyer images can display.
- Flyer uploads are restricted to authenticated accounts.

3. Important notes
- No rows are deleted by this change.
- Existing seeded events remain visible to signed-in users; their null owner cannot
  be removed by a normal account.
*/

DROP POLICY IF EXISTS "events_insert_public" ON events;
DROP POLICY IF EXISTS "events_update_public" ON events;
DROP POLICY IF EXISTS "events_delete_public" ON events;
DROP POLICY IF EXISTS "events_select_public" ON events;
DROP POLICY IF EXISTS "tickets_insert_public" ON tickets;
DROP POLICY IF EXISTS "tickets_select_public" ON tickets;
DROP POLICY IF EXISTS "budget_select_public" ON budget_projects;

REVOKE ALL ON events FROM anon;
REVOKE ALL ON tickets FROM anon;
REVOKE ALL ON budget_projects FROM anon;
REVOKE INSERT, UPDATE, DELETE ON budget_projects FROM authenticated;
GRANT SELECT, INSERT, DELETE ON events TO authenticated;
GRANT SELECT, INSERT ON tickets TO authenticated;
GRANT SELECT ON budget_projects TO authenticated;

DROP POLICY IF EXISTS "event_flyers_public_upload" ON storage.objects;
CREATE POLICY "event_flyers_authenticated_upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'event-flyers'
  AND lower(storage.extension(name)) = ANY (ARRAY['jpg', 'jpeg', 'png', 'webp'])
);
