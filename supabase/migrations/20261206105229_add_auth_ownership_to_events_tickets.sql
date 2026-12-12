/*
# Add account ownership to events and tickets

1. Modified Tables
- `events`: new `user_id` column (uuid) defaulting to the signed-in account,
  so each event remembers which organiser account created it.
- `tickets`: new `user_id` column (uuid) defaulting to the signed-in account,
  so each booking remembers which attendee account made it.

2. Security changes
- The app now requires sign-in, so access moves from anonymous to authenticated roles.
- Organisers can delete their own events (row owner check using auth.uid()).
- Anonymous (signed-out) access is revoked on both tables.
- Row level security stays enabled with per-verb policies.

3. Important notes
- Existing rows keep a null user_id; they remain visible but can only be
  removed with elevated (service) access.
*/

ALTER TABLE events ADD COLUMN IF NOT EXISTS user_id uuid DEFAULT auth.uid();
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS user_id uuid DEFAULT auth.uid();

REVOKE ALL ON events FROM anon;
REVOKE ALL ON tickets FROM anon;
REVOKE ALL ON budget_projects FROM anon;

GRANT SELECT, INSERT, DELETE ON events TO authenticated;
GRANT SELECT, INSERT ON tickets TO authenticated;
GRANT SELECT ON budget_projects TO authenticated;

DROP POLICY IF EXISTS "events_public_select" ON events;
DROP POLICY IF EXISTS "events_public_insert" ON events;
DROP POLICY IF EXISTS "tickets_public_insert" ON tickets;

CREATE POLICY "events_select_authenticated"
ON events FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "events_insert_own"
ON events FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "events_delete_own"
ON events FOR DELETE
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "tickets_select_own"
ON tickets FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR EXISTS (
  SELECT 1 FROM events WHERE events.id = tickets.event_id AND events.user_id = auth.uid()
));

CREATE POLICY "tickets_insert_own"
ON tickets FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());
