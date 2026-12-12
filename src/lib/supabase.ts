import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface EventRow {
  id: string;
  user_id: string | null;
  title: string;
  organizer_name: string;
  organizer_email: string;
  description: string;
  category: string;
  event_date: string;
  end_date: string | null;
  location: string;
  is_online: boolean;
  flyer_url: string | null;
  capacity: number | null;
  created_at: string;
}

export interface BudgetProjectRow {
  id: string;
  title: string;
  ministry: string;
  state: string;
  zone: string;
  amount_naira: string;
  status: string;
  year: number;
  summary: string;
  tracka_url: string;
  last_verified: string;
}

export function googleCalendarUrl(opts: { title: string; start: string; end?: string | null; description?: string; location: string }): string {
  const fmt = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const end = opts.end ?? new Date(new Date(opts.start).getTime() + 2 * 60 * 60 * 1000).toISOString();
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: opts.title,
    dates: `${fmt(opts.start)}/${fmt(end)}`,
    details: opts.description || 'Posted on GovernNext — powering active citizens\u2019 engagement.',
    location: opts.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function makeTicketReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `GNX-${out}`;
}
