export interface CivicAnnouncement {
  id: string;
  title: string;
  body: string;
  tag: string;
  tagColor: string;
  linkUrl?: string;
  linkLabel?: string;
}

export interface KeyDate {
  id: string;
  date: string;
  title: string;
  description: string;
  highlight?: boolean;
}

export const ANNOUNCEMENTS: CivicAnnouncement[] = [
  {
    id: 'pvc-collection',
    title: 'PVC collection is ongoing nationwide',
    body:
      'INEC began nationwide collection of Permanent Voter\'s Cards (PVCs) on 9 October 2026 — first at Registration Area (ward) centres, then mainly at LGA offices, and from 1 December 2026 back at registration areas/wards for easier access. Collection hours are 9:00 a.m. – 3:00 p.m., Monday to Friday. Personal collection only (no proxies) — bring your registration slip or a valid means of identification. "No PVC, No Voting."',
    tag: 'INEC — Act Now',
    tagColor: 'bg-error-50 text-error-700 border-error-200',
    linkUrl: 'https://cvr.inecnigeria.org',
    linkLabel: 'Check your PVC status on cvr.inecnigeria.org',
  },
  {
    id: 'pvc-phases',
    title: 'Which PVC phase is ready for pickup?',
    body:
      'Phase 1 (mainly Aug–Dec 2025 registrations) and many Phase 2 (Jan–Apr 2026) cards, plus transfers, replacements and older uncollected cards, are available in most states. Phase 3 (May–July 2026 registrations) faced printing delays and was slated to start arriving from the first week of December 2026 — check your local status as rollout continues. Nigeria\'s voter register now stands at over 103 million after Continuous Voter Registration added more than 10.7 million new registrants.',
    tag: 'PVC Phases',
    tagColor: 'bg-accent-50 text-accent-700 border-accent-200',
    linkUrl: 'https://cvr.inecnigeria.org',
    linkLabel: 'Verify availability near you',
  },
];

export const KEY_DATES: KeyDate[] = [
  {
    id: 'presidential-election',
    date: '16 January 2027',
    title: 'Presidential & National Assembly Elections',
    description:
      'INEC\'s revised timetable under the Electoral Act 2026 sets Presidential and National Assembly polls for this date. Bring your PVC — it is mandatory for accreditation.',
    highlight: true,
  },
  {
    id: 'governorship-election',
    date: '6 February 2027',
    title: 'Governorship & State Houses of Assembly Elections',
    description:
      'Governorship and State Assembly polls follow two weeks later in 28 states. Collect your PVC before election day — the window is closing.',
    highlight: true,
  },
  {
    id: 'democracy-day',
    date: '12 June',
    title: 'Democracy Day (Public Holiday)',
    description:
      'Nigeria\'s Democracy Day, marking the 12 June 1993 presidential election. Replaced 29 May as the official holiday in 2018–2019.',
  },
  {
    id: 'inauguration-day',
    date: '29 May',
    title: 'Inauguration Day (Swearing-in)',
    description:
      'Newly elected presidents and governors are sworn in on 29 May — the date Nigeria returned to civilian rule and began the Fourth Republic in 1999.',
  },
];
