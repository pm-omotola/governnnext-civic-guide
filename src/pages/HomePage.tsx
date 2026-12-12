import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Clock,
  Users,
  CheckCircle2,
  FileText,
  CreditCard,
  BookUser,
  ScrollText,
  GraduationCap,
  Building2,
  Car,
  Package,
  AlertCircle,
  Megaphone,
  CalendarDays,
  ExternalLink,
  Newspaper,
  MapPin,
  Radio,
} from 'lucide-react';
import { SERVICES, PROGRAMS } from '@/data/seed';
import { ANNOUNCEMENTS, KEY_DATES } from '@/data/announcements';
import type { CivicService } from '@/data/seed';
import type { PageId } from '@/components/Header';
import { ServiceCard } from '@/components/ServiceCard';

interface TrendingNewsItem {
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  summary: string;
}

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onPrepare: (service: CivicService) => void;
  onOpenAI: () => void;
}

const QUICK_ACTIONS = [
  { label: 'Affidavit', icon: ScrollText, serviceId: 'fhc', color: 'bg-accent-50 text-accent-700' },
  { label: 'Passport', icon: BookUser, serviceId: 'nis', color: 'bg-blue-50 text-blue-700' },
  { label: 'NIN Mod', icon: CreditCard, serviceId: 'nimc', color: 'bg-primary-50 text-primary-700' },
  { label: 'WAEC', icon: GraduationCap, serviceId: 'waec', color: 'bg-warning-50 text-warning-700' },
  { label: 'CAC', icon: Building2, serviceId: 'cac', color: 'bg-success-50 text-success-700' },
  { label: 'FRSC', icon: Car, serviceId: 'frsc', color: 'bg-error-50 text-error-700' },
  { label: 'NIPOST', icon: Package, serviceId: 'nipost', color: 'bg-secondary-100 text-secondary-700' },
  { label: 'Land Reg', icon: FileText, serviceId: 'fct-varms', color: 'bg-primary-50 text-primary-700' },
];

const STATUS_BADGE: Record<string, string> = {
  'Open Now': 'bg-success-100 text-success-800 border-success-200',
  'Closing Soon': 'bg-accent-100 text-accent-800 border-accent-200',
  'Ongoing': 'bg-primary-100 text-primary-800 border-primary-200',
};

export function HomePage({ onNavigate, onPrepare, onOpenAI }: HomePageProps) {
  const [query, setQuery] = useState('');
  const [news, setNews] = useState<TrendingNewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/fetch-news`,
          {
            headers: {
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            },
          },
        );
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const data = (await res.json()) as { items?: TrendingNewsItem[] };
        if (!cancelled && Array.isArray(data.items)) setNews(data.items.slice(0, 5));
      } catch {
        // section simply stays empty; static announcements still render
      } finally {
        if (!cancelled) setNewsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return SERVICES.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.agency.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [query]);

  const handleQuickAction = (serviceId: string) => {
    const service = SERVICES.find((s) => s.id === serviceId);
    if (service) onPrepare(service);
  };

  return (
    <div className="min-h-screen pt-16">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white">
        {/* Background pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-accent-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-5">
              <Sparkles className="w-3.5 h-3.5 text-accent-300" />
              <span className="text-xs font-medium">Built for active citizens</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold font-display leading-tight mb-4 animate-fade-in-up">
              Welcome to the portal for the{' '}
              <span className="text-accent-300">Active Citizens</span>
            </h1>
            <p className="text-base md:text-lg text-primary-100 leading-relaxed mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              Your one-stop portal for verified government services, top announcements and insights into active civic life.
            </p>

            {/* Search bar */}
            <div className="relative max-w-2xl animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for NIN, passport, CAC, WAEC, student loan..."
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white text-secondary-900 text-sm placeholder:text-secondary-400 shadow-xl border-0 focus:ring-4 focus:ring-primary-300/50 outline-none"
                />
              </div>
              {/* Search dropdown */}
              {query.trim() && (
                <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-2xl border border-secondary-100 overflow-hidden z-20 animate-scale-in">
                  {searchResults.length > 0 ? (
                    searchResults.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          onPrepare(s);
                          setQuery('');
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary-50 text-left no-tap border-b border-secondary-50 last:border-0"
                      >
                        <ShieldCheck className="w-4 h-4 text-primary-600 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-secondary-900 truncate">{s.name}</p>
                          <p className="text-xs text-secondary-400 truncate">{s.agency}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-secondary-300 flex-shrink-0" />
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-6 text-center">
                      <AlertCircle className="w-6 h-6 text-secondary-300 mx-auto mb-2" />
                      <p className="text-sm text-secondary-400">No services found. Try a different keyword.</p>
                    </div>
                  )}
                </div>
              )}
            </div>


          </div>
        </div>
      </section>

      {/* Announcements & key civic dates */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-secondary-900 font-display flex items-center gap-2">
              <Radio className="w-5 h-5 text-error-500" />
              Important Announcements
            </h2>
            <p className="text-sm text-secondary-400 mt-1">Election dates, PVC collection and must-know civic deadlines</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Announcement cards */}
          <div className="lg:col-span-2 space-y-3">
            {ANNOUNCEMENTS.map((a) => (
              <div key={a.id} className="bg-white rounded-2xl border border-secondary-100 p-5 hover:shadow-md transition-all">
                <span className={`text-[10px] font-semibold px-2 py-1 rounded-full border mb-2 inline-block ${a.tagColor}`}>
                  {a.tag}
                </span>
                <h3 className="text-sm md:text-base font-bold text-secondary-900 font-display mb-2">{a.title}</h3>
                <p className="text-xs text-secondary-600 leading-relaxed mb-3">{a.body}</p>
                {a.linkUrl && (
                  <a
                    href={a.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 hover:text-primary-800 no-tap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {a.linkLabel}
                  </a>
                )}
              </div>
            ))}
          </div>

          {/* Key dates panel */}
          <div className="bg-gradient-to-br from-secondary-800 to-secondary-900 rounded-2xl p-5 text-white">
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays className="w-4 h-4 text-accent-300" />
              <h3 className="text-sm font-bold font-display">Key Civic Dates</h3>
            </div>
            <div className="space-y-4">
              {KEY_DATES.map((d) => (
                <div
                  key={d.id}
                  className={`rounded-xl p-4 ${d.highlight ? 'bg-accent-500/15 border border-accent-400/30' : 'bg-white/5 border border-white/10'}`}
                >
                  <p className={`text-xs font-bold font-display ${d.highlight ? 'text-accent-300' : 'text-primary-300'}`}>{d.date}</p>
                  <p className="text-sm font-semibold mt-1">{d.title}</p>
                  <p className="text-[11px] text-secondary-300 leading-relaxed mt-1">{d.description}</p>
                </div>
              ))}
            </div>
            <button
              onClick={() => onNavigate('events')}
              className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs font-medium hover:bg-white/15 transition-all no-tap"
            >
              <Megaphone className="w-3.5 h-3.5" />
              See civic events & book free tickets
            </button>
          </div>
        </div>
      </section>

      {/* Trending government news */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-secondary-900 font-display flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-primary-600" />
              Trending Government Topics
            </h2>
            <p className="text-sm text-secondary-400 mt-1">Live headlines from Nigerian news outlets</p>
          </div>
        </div>
        {newsLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-xl border border-secondary-100 p-4 animate-pulse">
                <div className="h-3 w-24 bg-secondary-100 rounded mb-2" />
                <div className="h-4 w-3/4 bg-secondary-100 rounded" />
              </div>
            ))}
          </div>
        ) : news.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {news.map((item) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white rounded-2xl border border-secondary-100 p-4 hover:shadow-md hover:border-primary-200 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 inline-flex items-center gap-1">
                    <Newspaper className="w-2.5 h-2.5" />
                    {item.source}
                  </span>
                  <span className="text-[10px] text-secondary-400">{timeAgo(item.publishedAt)}</span>
                </div>
                <h3 className="text-sm font-semibold text-secondary-900 leading-snug group-hover:text-primary-800 transition-colors">
                  {item.title}
                </h3>
                {item.summary && (
                  <p className="text-xs text-secondary-400 mt-1 line-clamp-2">{item.summary}</p>
                )}
              </a>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-secondary-200 p-6 text-center">
            <Newspaper className="w-8 h-8 text-secondary-300 mx-auto mb-2" />
            <p className="text-sm text-secondary-500">
              Live headlines are connecting. Meanwhile, check the announcements above for the latest civic updates.
            </p>
          </div>
        )}
      </section>

      {/* Quick action tiles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg border border-secondary-100 p-5 md:p-6">
          <h2 className="text-sm font-bold text-secondary-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-600" />
            Quick Actions
          </h2>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.label}
                onClick={() => handleQuickAction(action.serviceId)}
                className="flex flex-col items-center gap-2 no-tap group"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${action.color} group-hover:scale-105 transition-transform`}>
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-medium text-secondary-600 text-center">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Trending programs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-secondary-900 font-display flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary-600" />
              Trending Programs & Policies
            </h2>
            <p className="text-sm text-secondary-400 mt-1">Active federal programs you may qualify for</p>
          </div>
          <button
            onClick={() => onNavigate('programs')}
            className="text-sm font-medium text-primary-700 hover:text-primary-800 flex items-center gap-1 no-tap"
          >
            See all <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROGRAMS.slice(0, 3).map((program) => (
            <div
              key={program.id}
              className="bg-white rounded-2xl border border-secondary-100 p-5 hover:shadow-lg hover:border-primary-200 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <span className={`text-[10px] font-semibold px-2 py-1 rounded-full border ${STATUS_BADGE[program.status]}`}>
                  {program.status}
                </span>
                {program.deadline && (
                  <span className="text-[10px] text-accent-600 font-medium">{program.deadline}</span>
                )}
              </div>
              <h3 className="text-sm font-bold text-secondary-900 font-display mb-1">{program.name}</h3>
              <p className="text-xs text-secondary-400 mb-3">{program.agency}</p>
              <ul className="space-y-1.5 mb-4">
                {program.summary.slice(0, 2).map((bullet, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-secondary-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary-500 flex-shrink-0 mt-0.5" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => onNavigate('programs')}
                className="text-sm font-medium text-primary-700 hover:text-primary-800 flex items-center gap-1 no-tap"
              >
                Check eligibility <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* AI CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <button
          onClick={onOpenAI}
          className="w-full group relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-800 to-primary-600 p-6 md:p-8 text-left no-tap"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-400/20 rounded-full blur-3xl" />
          <div className="relative flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-accent-400 animate-pulse-soft" />
                <span className="text-xs font-medium text-primary-100">Ask GovernNext AI</span>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-white font-display mb-1">
                Confused about a policy? Just ask.
              </h3>
              <p className="text-sm text-primary-100">
                Get plain-English (or Pidgin) answers about any government service or program — 24/7.
              </p>
            </div>
            <div className="hidden sm:flex items-center justify-center w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm group-hover:scale-110 transition-transform flex-shrink-0">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
          </div>
        </button>
      </section>

      {/* Popular services preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-secondary-900 font-display">Popular Services</h2>
            <p className="text-sm text-secondary-400 mt-1">Start with the service or information you need</p>
          </div>
          <button
            onClick={() => onNavigate('services')}
            className="text-sm font-medium text-primary-700 hover:text-primary-800 flex items-center gap-1 no-tap"
          >
            View all <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SERVICES.slice(0, 6).map((service) => (
            <ServiceCard key={service.id} service={service} onPrepare={onPrepare} />
          ))}
        </div>
      </section>


    </div>
  );
}
