export interface PastEvent {
  id: string;
  title: string;
  date: string;
  location: string;
  image: string;
  summary: string;
  outcomes: string[];
}

export const PAST_EVENTS: PastEvent[] = [
  {
    id: 'pace-bariga-2026',
    title: 'PACE Community Outreach — Bariga',
    date: '12 September 2026',
    location: 'Bariga, Lagos',
    image: '/b729e335-072e-43a4-8bc0-160bdb131c95.jpeg',
    summary:
      'Team GovernNext reached over 5,000 Bariga residents through a community-focused civic engagement programme. A formal report was prepared and shared with the Bariga LCDA Chairman.',
    outcomes: [
      'Interviews, governance accountability focus group discussions and an online forum',
      'Market and door-to-door outreaches that brought the conversation directly to residents',
      'Insights into Bariga residents’ knowledge of their government and public services',
      'Recommendations for better governance and stronger political and civic engagement in the community',
    ],
  },
];
