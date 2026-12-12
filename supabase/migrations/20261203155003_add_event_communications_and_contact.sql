/*
# Add event communications, flyer storage, and contact messages

1. Event booking improvements
- Add `tickets.reminder_sent_at` to record whether the one-day reminder was sent.
- Keep attendee contact details server-side; the browser may insert a booking but may not read, update, or delete ticket rows.

2. New table
- `contact_messages` stores messages submitted through the Contact page for delivery by the server-side email function.
- Columns: id, sender_email, subject, message, created_at.
- The public browser cannot read these messages; only the server-side function inserts them.

3. Storage
- Create a public `event-flyers` bucket for event graphics.
- Limit uploads to JPEG, PNG, and WebP images up to 5 MB.
- Allow public reading and anonymous uploads because this app has no sign-in screen. The frontend uses random filenames and the bucket does not allow updates or deletes.

4. Security changes
- Remove public SELECT, UPDATE, and DELETE access from `tickets`; booking inserts remain available to the no-auth app.
- Remove public UPDATE and DELETE access from `events`; event listings remain public and can be created.
- Enable RLS on `contact_messages` and grant only the service role INSERT access.
- Add storage policies for public flyer reads and restricted MIME/size uploads.
*/

ALTER TABLE tickets ADD COLUMN IF NOT EXISTS reminder_sent_at timestamptz;

CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

REVOKE SELECT, UPDATE, DELETE ON tickets FROM anon, authenticated;
DROP POLICY IF EXISTS "tickets_select_public" ON tickets;

REVOKE UPDATE, DELETE ON events FROM anon, authenticated;
DROP POLICY IF EXISTS "events_update_public" ON events;
DROP POLICY IF EXISTS "events_delete_public" ON events;

REVOKE ALL ON contact_messages FROM anon, authenticated;
GRANT INSERT ON contact_messages TO service_role;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'event-flyers',
  'event-flyers',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "event_flyers_public_read" ON storage.objects;
CREATE POLICY "event_flyers_public_read" ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'event-flyers');

DROP POLICY IF EXISTS "event_flyers_public_upload" ON storage.objects;
CREATE POLICY "event_flyers_public_upload" ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (
  bucket_id = 'event-flyers'
  AND lower(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp')
);
