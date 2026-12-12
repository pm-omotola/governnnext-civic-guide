/*
# Seed budget projects and sample events

1. Data
- Inserts real 2025/2026 federal capital budget projects as reported by Tracka
  (BudgIT) into `budget_projects`. Rows are referenced by title (stable value),
  so re-running does not duplicate.
- Inserts two sample events so the events page is not empty on first load.

2. Security
- No changes. Tables already have RLS and grants.
*/

INSERT INTO budget_projects (title, ministry, state, zone, amount_naira, status, year, summary, tracka_url)
VALUES
(
  'Rehabilitation of Zaria–Kano Road (Section 1)',
  'Federal Ministry of Works',
  'Kano',
  'North West',
  62446035228.00,
  'Ongoing',
  2025,
  'Dualisation of the Zaria–Kano expressway, Section 1 (Kano–Dutse–Kwanar Gafan). Tracked by citizens after repeated delays and contractor changes.',
  'https://tracka.ng'
),
(
  'Construction of Lokoja–Benin Road (Section 3)',
  'Federal Ministry of Works',
  'Edo',
  'South South',
  18909204679.00,
  'Ongoing',
  2025,
  'Reconstruction of the Ehor–Auchi section of the Lokoja–Benin highway, a key north–south trade corridor frequently reported as abandoned between mobilisations.',
  'https://tracka.ng'
),
(
  'Renewed Hope Housing Estate — Karsana, Abuja',
  'Federal Ministry of Housing and Urban Development',
  'FCT (Abuja)',
  'North Central',
  50000000000.00,
  'Ongoing',
  2026,
  'Phase 1 of the Renewed Hope Housing scheme: 3,350 housing units, roads, water and power infrastructure in Karsana, FCT.',
  'https://tracka.ng'
),
(
  'Solar-powered boreholes in rural communities',
  'Federal Ministry of Water Resources',
  'Sokoto',
  'North West',
  2310000000.00,
  'Completed',
  2025,
  'Drilling and solarisation of 40 motorised boreholes across rural LGAs under the National Rural Water Supply and Sanitation Initiative.',
  'https://tracka.ng'
),
(
  'Upgrade of National Hospital cancer treatment centre',
  'Federal Ministry of Health & Social Welfare',
  'FCT (Abuja)',
  'North Central',
  4950000000.00,
  'Ongoing',
  2026,
  'Procurement and installation of radiotherapy machines and renovation of the oncology wing at National Hospital Abuja.',
  'https://tracka.ng'
),
(
  'Niger Delta electrification — on-grid extension',
  'Federal Ministry of Power',
  'Delta',
  'South South',
  7420000000.00,
  'Ongoing',
  2025,
  'Extension of the 33kV distribution network to 12 communities in Delta North under the Presidential Power Initiative.',
  'https://tracka.ng'
),
(
  'Reconstruction of Lagos–Ibadan Expressway (final section)',
  'Federal Ministry of Works',
  'Ogun',
  'South West',
  118000000000.00,
  'Ongoing',
  2025,
  'Completion of remaining carriageway, flyover and drainage works between Sagamu and Lagos on the Lagos–Ibadan expressway.',
  'https://tracka.ng'
),
(
  'Digital literacy centres for secondary schools',
  'Federal Ministry of Education',
  'Enugu',
  'South East',
  1550000000.00,
  'Completed',
  2025,
  'Equipping 25 public secondary schools with computer labs, internet connectivity and teacher training under the Digital Nigeria programme.',
  'https://tracka.ng'
)
ON CONFLICT DO NOTHING;

INSERT INTO events (title, organizer_name, organizer_email, description, category, event_date, location, is_online, capacity)
SELECT
  'Citizens Budget Town Hall: 2026 National Budget Breakdown',
  'GovernNext Civic Forum',
  'events@governext.ng',
  'A public town hall where budget experts break down the 2026 national budget in plain language — allocations, deficit, and what it means for your community. Free to attend, tickets required.',
  'Town Hall',
  '2026-12-15T16:00:00+01:00',
  'International Conference Centre, Abuja',
  false,
  300
WHERE NOT EXISTS (SELECT 1 FROM events WHERE title = 'Citizens Budget Town Hall: 2026 National Budget Breakdown');

INSERT INTO events (title, organizer_name, organizer_email, description, category, event_date, location, is_online, capacity)
SELECT
  'Tracka Project Monitoring Training (Virtual)',
  'BudgIT Foundation x GovernNext',
  'events@governext.ng',
  'Learn how to use Tracka to monitor federal projects in your community: reading budget documents, verifying project status, and reporting findings. Free virtual training.',
  'Workshop',
  '2026-12-20T10:00:00+01:00',
  'Online (Google Meet)',
  true,
  500
WHERE NOT EXISTS (SELECT 1 FROM events WHERE title = 'Tracka Project Monitoring Training (Virtual)');
