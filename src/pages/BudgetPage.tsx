import { useEffect, useMemo, useState } from 'react';
import {
  Landmark,
  MapPin,
  Search,
  ExternalLink,
  TrendingUp,
  CircleDot,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  MessageCircleQuestion,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { BudgetProjectRow } from '@/lib/supabase';

const STATUS_STYLES: Record<string, { badge: string; icon: typeof CircleDot }> = {
  Ongoing: { badge: 'bg-blue-50 text-blue-700 border-blue-200', icon: CircleDot },
  Completed: { badge: 'bg-success-50 text-success-700 border-success-200', icon: CheckCircle2 },
  Abandoned: { badge: 'bg-error-50 text-error-700 border-error-200', icon: AlertTriangle },
  Proposed: { badge: 'bg-accent-50 text-accent-700 border-accent-200', icon: Landmark },
};

function formatNaira(value: string | number): string {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  if (n >= 1_000_000_000_000) return `₦${(n / 1_000_000_000_000).toFixed(2)} trillion`;
  if (n >= 1_000_000_000) return `₦${(n / 1_000_000_000).toFixed(2)} billion`;
  if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(1)} million`;
  return `₦${n.toLocaleString('en-NG')}`;
}

export function BudgetPage() {
  const [projects, setProjects] = useState<BudgetProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('All States');
  const [statusFilter, setStatusFilter] = useState('All Statuses');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('budget_projects')
        .select('*')
        .order('amount_naira', { ascending: false });
      if (cancelled) return;
      if (error || !data) {
        setLoadError(true);
        setProjects([]);
      } else {
        setProjects(data as BudgetProjectRow[]);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const states = useMemo(
    () => ['All States', ...Array.from(new Set(projects.map((p) => p.state))).sort()],
    [projects],
  );
  const statuses = useMemo(
    () => ['All Statuses', ...Array.from(new Set(projects.map((p) => p.status)))],
    [projects],
  );

  const filtered = useMemo(
    () =>
      projects.filter((p) => {
        if (stateFilter !== 'All States' && p.state !== stateFilter) return false;
        if (statusFilter !== 'All Statuses' && p.status !== statusFilter) return false;
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.ministry.toLowerCase().includes(q) ||
          p.state.toLowerCase().includes(q)
        );
      }),
    [projects, query, stateFilter, statusFilter],
  );

  const askBimi = () => {
    if (query.trim()) void navigator.clipboard?.writeText(query.trim());
    window.open('https://bimi.budgit.org', '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen pt-16">
      <div className="bg-gradient-to-br from-secondary-800 to-secondary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 mb-4">
            <TrendingUp className="w-3.5 h-3.5 text-accent-300" />
            <span className="text-xs font-medium">Tracking layer powered by Bimi & Tracka (BudgIT)</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-bold font-display mb-3">Government Budget Tracker</h1>
          <p className="text-sm md:text-base text-secondary-300 max-w-2xl leading-relaxed">
            See where public money goes. Browse federal budget allocations and project status, ask Bimi (BudgIT's AI
            for public finance) any question, then follow up on Tracka to verify delivery in your community.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 rounded-2xl bg-white dark:bg-secondary-800 border border-secondary-100 dark:border-secondary-700 p-5 md:p-6">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/40 flex items-center justify-center flex-shrink-0">
              <MessageCircleQuestion className="w-5 h-5 text-primary-700 dark:text-primary-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-secondary-900 dark:text-secondary-100 font-display">Ask about public money</h2>
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1 leading-relaxed">
                Write what you want to understand. We’ll open Bimi by BudgIT, the financial search engine for Nigerian public data, with your question ready to paste.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. How much did Lagos receive in FAAC in 2025?"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-secondary-50 dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 focus:ring-2 focus:ring-primary-400 outline-none"
            />
            <button onClick={askBimi} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary-700 text-white text-sm font-semibold hover:bg-primary-800 transition-all no-tap">
              <ExternalLink className="w-4 h-4" />
              Ask Bimi
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter the project signals below..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 focus:ring-2 focus:ring-primary-400 outline-none"
            />
          </div>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-secondary-100 focus:ring-2 focus:ring-primary-400 outline-none"
          >
            {states.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-secondary-100 focus:ring-2 focus:ring-primary-400 outline-none"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Project list */}
        {loadError ? (
          <div className="p-4 rounded-xl bg-error-50 dark:bg-error-900/30 border border-error-200 dark:border-error-800">
            <p className="text-sm font-medium text-error-800 dark:text-error-300">Couldn't load budget data. Please try again later.</p>
          </div>
        ) : loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-5 animate-pulse space-y-2">
                <div className="h-3 w-32 bg-secondary-100 dark:bg-secondary-700 rounded" />
                <div className="h-4 w-3/4 bg-secondary-100 dark:bg-secondary-700 rounded" />
                <div className="h-3 w-1/2 bg-secondary-100 dark:bg-secondary-700 rounded" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-secondary-800 rounded-2xl border border-dashed border-secondary-200 dark:border-secondary-700">
            <Landmark className="w-10 h-10 text-secondary-300 dark:text-secondary-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-secondary-600 dark:text-secondary-300">No projects match your filters.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((p) => {
              const style = STATUS_STYLES[p.status] ?? STATUS_STYLES.Proposed;
              const StatusIcon = style.icon;
              return (
                <div key={p.id} className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-5 hover:shadow-md hover:border-primary-200 dark:hover:border-primary-700 transition-all">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`text-[10px] font-semibold px-2 py-1 rounded-full border inline-flex items-center gap-1 ${style.badge}`}>
                          <StatusIcon className="w-3 h-3" />
                          {p.status}
                        </span>
                        <span className="text-[10px] font-medium px-2 py-1 rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300">
                          FY {p.year}
                        </span>
                        <span className="text-[10px] font-medium px-2 py-1 rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 inline-flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5" />
                          {p.state}
                        </span>
                      </div>
                      <h3 className="text-sm md:text-base font-bold text-secondary-900 dark:text-secondary-100 font-display">{p.title}</h3>
                      <p className="text-xs text-secondary-400">{p.ministry}</p>
                    </div>
                    <div className="text-left md:text-right flex-shrink-0">
                      <p className="text-[10px] uppercase tracking-wider text-secondary-400 font-semibold">Allocation</p>
                      <p className="text-base md:text-lg font-bold text-primary-800 dark:text-primary-300 font-display">
                        {formatNaira(p.amount_naira)}
                      </p>
                    </div>
                  </div>
                  {p.summary && <p className="text-xs text-secondary-600 dark:text-secondary-300 leading-relaxed mb-3">{p.summary}</p>}
                  <div className="flex items-center justify-between pt-3 border-t border-secondary-50 dark:border-secondary-700">
                    <span className="text-[11px] text-secondary-400">Verified {p.last_verified}</span>
                    <a
                      href={p.tracka_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs font-medium text-primary-700 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 no-tap"
                    >
                      Follow on Tracka
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bimi / Tracka CTA */}
        <div className="mt-8 relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-800 to-primary-700 p-6 md:p-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-400/20 rounded-full blur-3xl" />
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-white font-display mb-2">
                Have a question about public money? Ask Bimi.
              </h3>
              <p className="text-sm text-primary-100 max-w-lg">
                Bimi (by BudgIT) is an AI assistant for Nigeria's public finance — ask it about budget lines, FAAC
                allocations or spending in plain language. Tracka then lets you report the real status of projects
                in your community.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <a
                href="https://bimi.budgit.org"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-primary-800 text-sm font-semibold hover:bg-primary-50 transition-all no-tap"
              >
                <MessageCircleQuestion className="w-4 h-4" />
                Ask Bimi
              </a>
              <a
                href="https://tracka.ng"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary-900/40 border border-primary-300/40 text-white text-sm font-semibold hover:bg-primary-900/60 transition-all no-tap"
              >
                <ExternalLink className="w-4 h-4" />
                Visit Tracka
              </a>
            </div>
          </div>
        </div>
        <p className="text-[11px] text-secondary-400 dark:text-secondary-500 mt-4 text-center">
          Project data is a citizen-tracked snapshot inspired by BudgIT's Bimi and Tracka plus the federal budget.
          Figures are indicative — confirm current status on bimi.budgit.org, tracka.ng or the issuing ministry.
        </p>
      </div>
    </div>
  );
}
