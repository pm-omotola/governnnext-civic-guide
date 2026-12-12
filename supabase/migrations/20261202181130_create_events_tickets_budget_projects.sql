/*
# Events, tickets, and budget projects

1. New Tables
- `events` — events open for free ticket booking. Public rows: anyone can create
  an event listing (name/email of organizer collected in the form), anyone can read.
  Columns: id, title, organizer_name, organizer_email, description, category,
  event_date (timestamptz), end_date (timestamptz, optional), location, is_online,
  flyer_url (text, optional image), capacity (int, optional), created_at.
- `tickets` — free ticket bookings. Collects attendee name, email, phone.
  event_id references events. reference is a unique short code shown on the ticket.
  Columns: id, event_id, reference, name, email, phone, quantity, created_at.
- `budget_projects` — government budget projects surfaced in the Tracka layer.
  Columns: id, title, ministry, state, zone, amount_naira (numeric), status,
  year (int), summary, tracka_url, last_verified, created_at.

2. Security
- RLS enabled on all three tables.
- events: SELECT public (anon + authenticated); INSERT public (anyone may list an
  event — this is a no-auth app); UPDATE/DELETE public for now (organizers may
  edit listings; no accounts exist).
- tickets: SELECT public (organizers/attendees look up bookings by reference);
  INSERT public (attendees book).
- budget_projects: SELECT public; no write grants (seeded server-side only).

3. Grants
- events: SELECT, INSERT, UPDATE, DELETE to anon, authenticated.
- tickets: SELECT, INSERT to anon, authenticated.
- budget_projects: SELECT to anon, authenticated.
*/

CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  organizer_name text NOT NULL,
  organizer_email text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Other',
  event_date timestamptz NOT NULL,
  end_date timestamptz,
  location text NOT NULL DEFAULT '',
  is_online boolean NOT NULL DEFAULT false,
  flyer_url text,
  capacity int,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  reference text NOT NULL UNIQUE,
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  quantity int NOT NULL DEFAULT 1 CHECK (quantity >= 1 AND quantity <= 10),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS budget_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  ministry text NOT NULL,
  state text NOT NULL,
  zone text NOT NULL,
  amount_naira numeric NOT NULL,
  status text NOT NULL DEFAULT 'Ongoing',
  year int NOT NULL DEFAULT 2026,
  summary text NOT NULL DEFAULT '',
  tracka_url text NOT NULL DEFAULT 'https://tracka.ng',
  last_verified date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_date ON events (event_date);
CREATE INDEX IF NOT EXISTS idx_tickets_event ON tickets (event_id);
CREATE INDEX IF NOT EXISTS idx_tickets_email ON tickets (email);
CREATE INDEX IF NOT EXISTS idx_budget_state ON budget_projects (state);
CREATE INDEX IF NOT EXISTS idx_budget_year ON budget_projects (year);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_projects ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON events TO anon, authenticated;
GRANT SELECT, INSERT ON tickets TO anon, authenticated;
GRANT SELECT ON budget_projects TO anon, authenticated;

DROP POLICY IF EXISTS "events_select_public" ON events;
CREATE POLICY "events_select_public" ON events FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "events_insert_public" ON events;
CREATE POLICY "events_insert_public" ON events FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "events_update_public" ON events;
CREATE POLICY "events_update_public" ON events FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "events_delete_public" ON events;
CREATE POLICY "events_delete_public" ON events FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "tickets_select_public" ON tickets;
CREATE POLICY "tickets_select_public" ON tickets FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "tickets_insert_public" ON tickets;
CREATE POLICY "tickets_insert_public" ON tickets FOR INSERT
TO anon, authenticated WITH CHECK (true);

-- budget_projects is read-only from the app; writes happen via migrations/service role.
DROP POLICY IF EXISTS "budget_select_public" ON budget_projects;
CREATE POLICY "budget_select_public" ON budget_projects FOR SELECT
TO anon, authenticated USING (true);
