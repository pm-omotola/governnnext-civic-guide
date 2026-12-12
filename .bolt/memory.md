# Project memory

## Product intent & audience

- Civic-tech web app for Nigerian citizens: government services directory, event publishing/ticketing, budget/project tracking, and election/voter information.
- Audience: Nigerian voters and residents seeking practical government info (PVC collection, election dates, official portals).
- Targeting MVP launch after final security/email tweaks.

## Brand personality & voice

- Trustworthy, civic-minded, action-oriented; encourages participation ("Go collect if yours is ready").
- Nigerian context throughout: naira amounts, state/LGA/ward geography, INEC terminology (PVC, CVR, RA).

## Visual design & UX direction

- Homepage features an Important Announcements panel (events/dates) plus a Key Dates section — treat announcements as first-class homepage content, kept visually prominent.
- App has a defined color palette; purple accents were replaced with the app palette — avoid introducing off-palette accent colors.
- Content structured in cards/panels with clear sections (announcements, trending topics, services grid).
- Services page uses category filter buttons; filter list must include every category present in data (e.g. "Health & Products", "Civil Registry") or entries become invisible under "All" only.
- Event cards show organizer actions (Attendees, Edit, Remove) only on owned events; the create modal doubles as an edit modal; attendee list shown in a modal with CSV download and "email me the list" action.
- Responsive, production-quality layouts per the user's standing standards in `.bolt/prompt`.

## Decisions, constraints & rationale

- Services data: Federal High Court e-Affidavit → `portal.fhc.gov.ng`; NPC VitalReg (`vitalreg-selfservice.nationalpopulation.gov.ng`) as its own service (birth/death registration), separate from NIMC; NAFDAC product registration via `registration.nafdac.gov.ng` (NAPAMS) — fixed by surfacing its category in filters, not new data.
- Event ticketing: anyone signed in can publish events; free ticket booking with name/email/phone returns a ticket reference; bookings persist even without email key. Owner-only edit/remove enforced via database policies (owner-scoped UPDATE/DELETE), not just UI.
- Organizer attendee tools: live attendee table (name/email/phone/tickets), CSV download, and "email me the list" via edge function restricted to the event's owner.
- Budget tracker page: citizen-tracked snapshot (Tracka/BudgIT has no free public API) linked to tracka.ng; filterable by state and status.
- Trending Government Topics uses a news edge function requiring a free GNews API key in function secrets; announcements panel covers news until then.
- Election facts encoded in app: Presidential/NASS 16 Jan 2027, Governorship/State Assemblies 6 Feb 2027; Inauguration Day 29 May (historic Democracy Day, replaced by 12 June); PVC collection ongoing nationwide (started 9 Oct 2026), phases 1–3, 9am–3pm Mon–Fri, personal collection only, register >103M, "No PVC, No Voting", portal cvr.inecnigeria.org.
- Security hardening (MVP audit): DB policies restrict writes to signed-in owners; flyer uploads signed-in, image-only; contact form sanitized with length limits; ticket-confirmation edge function verifies the booking exists in the database before sending and takes emailed details from the stored record only — closed an abuse loophole allowing arbitrary email sends. Remaining linter notices (contact messages, budget data) are intentional write-protections.
- Email flows built and deployed: attendee PDF tickets, organizer notifications, one-day-before reminders, attendee-list emails — all activate once a Resend API key is connected in function secrets.

## Open questions & assumptions

- Resend key and GNews API key not yet connected — email delivery and live headlines are dormant until secrets are added; UI communicates honestly when email is unavailable.
- Phase 3 PVC distribution timing varies by location; app content directs users to the INEC portal for latest local status.
- Tracka snapshot data will need periodic manual refresh since it's not API-driven.