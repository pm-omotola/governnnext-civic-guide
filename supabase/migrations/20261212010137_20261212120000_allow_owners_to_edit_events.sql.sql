/*
# Allow event owners to edit their events

1. Purpose
- Organizers who published an event on GovernNext can currently only delete it.
- This migration lets the same signed-in account also edit (update) their own event.

2. Modified Tables
- `events`: no schema change. Adds one RLS policy and one column-scoped grant.

3. Security Changes
- New RLS policy "events_update_owner" ON events FOR UPDATE, TO authenticated:
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id).
  Only the account that created the event row may modify it, and even then
  only its own editable columns (title, description, schedule, location, etc.).
  Critically, `user_id` is NOT granted for update, so an owner can never
  re-assign someone else's event to another account.
- GRANT UPDATE on the editable columns only (title, organizer_name,
  organizer_email, description, category, event_date, end_date, location,
  is_online, flyer_url, capacity) TO authenticated.
- No changes to existing SELECT / INSERT / DELETE policies; anon remains
  revoked on all tables.

4. Important Notes
- Flyer replacement is handled by the frontend uploading a new object to the
  `event-flyers` storage bucket and updating `flyer_url` through this grant.
*/

DROP POLICY IF EXISTS "events_update_owner" ON events;

CREATE POLICY "events_update_owner"
ON events FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

GRANT UPDATE (
  title,
  organizer_name,
  organizer_email,
  description,
  category,
  event_date,
  end_date,
  location,
  is_online,
  flyer_url,
  capacity
) ON events TO authenticated;
