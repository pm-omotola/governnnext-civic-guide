import { useState, useMemo } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Filter,
  AlertCircle,
} from 'lucide-react';
import { PROGRAMS, NIGERIAN_STATES } from '@/data/seed';
import type { Program, CitizenRole, ProgramCategory, ProgramStatus } from '@/data/seed';

const ROLES: CitizenRole[] = [
  'Student',
  'Unemployed Youth',
  'SME / Business Owner',
  'Civil Servant',
  'General Citizen',
];

const INTERESTS: ProgramCategory[] = [
  'Grants & Loans',
  'Tax & Business',
  'Healthcare',
  'Housing & Skills',
];

const STATUS_BADGE: Record<ProgramStatus, string> = {
  'Open Now': 'bg-success-100 text-success-800 border-success-200',
  'Closing Soon': 'bg-accent-100 text-accent-800 border-accent-200',
  'Ongoing': 'bg-primary-100 text-primary-800 border-primary-200',
};

function ProgramCard({ program }: { program: Program }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-secondary-100 hover:shadow-lg hover:border-primary-200 transition-all">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-secondary-900 font-display">{program.name}</h3>
            <p className="text-xs text-secondary-400 mt-0.5">{program.agency}</p>
          </div>
          <span className={`text-[10px] font-semibold px-2 py-1 rounded-full border flex-shrink-0 ml-2 ${STATUS_BADGE[program.status]}`}>
            {program.status}
          </span>
        </div>

        {/* Deadline */}
        {program.deadline && (
          <div className="text-[11px] text-accent-700 font-medium mb-3 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            Deadline: {program.deadline}
          </div>
        )}

        {/* Summary bullets */}
        <ul className="space-y-2 mb-4">
          {program.summary.map((bullet, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-secondary-600">
              <CheckCircle2 className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {program.categories.map((cat) => (
            <span key={cat} className="text-[10px] font-medium px-2 py-1 rounded-full bg-secondary-100 text-secondary-600">
              {cat}
            </span>
          ))}
          {program.roles.map((role) => (
            <span key={role} className="text-[10px] font-medium px-2 py-1 rounded-full bg-primary-50 text-primary-700">
              {role}
            </span>
          ))}
        </div>

        {/* Expandable eligibility */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between py-2 text-sm font-medium text-primary-700 hover:text-primary-800 no-tap"
        >
          Eligibility Criteria
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {expanded && (
          <ul className="space-y-1.5 pt-2 pb-3 animate-fade-in">
            {program.eligibility.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-secondary-600 pl-1">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-400 flex-shrink-0 mt-1.5" />
                {item}
              </li>
            ))}
          </ul>
        )}

        {/* CTA */}
        <a
          href={program.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 transition-all no-tap mt-2"
        >
          Apply on Official Portal
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}

export function ProgramsPage() {
  const [role, setRole] = useState<CitizenRole | ''>('');
  const [state, setState] = useState<string>('');
  const [interest, setInterest] = useState<ProgramCategory | ''>('');
  const [hasFiltered, setHasFiltered] = useState(false);

  const filtered = useMemo(() => {
    if (!hasFiltered) return PROGRAMS;
    return PROGRAMS.filter((p) => {
      const matchRole = !role || p.roles.includes(role);
      const matchState = !state || p.states.includes(state) || p.states.length === NIGERIAN_STATES.length;
      const matchInterest = !interest || p.categories.includes(interest);
      return matchRole && matchState && matchInterest;
    });
  }, [role, state, interest, hasFiltered]);

  const handleFilter = () => setHasFiltered(true);
  const handleReset = () => {
    setRole('');
    setState('');
    setInterest('');
    setHasFiltered(false);
  };

  return (
    <div className="min-h-screen pt-16">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-800 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <h1 className="text-2xl md:text-4xl font-bold font-display mb-3">Programs & Policies</h1>
          <p className="text-sm md:text-base text-primary-100 max-w-2xl leading-relaxed">
            Find federal and state grants, loans, subsidies, and new policies — explained in plain English.
            Take the 3-question quiz to see what you qualify for.
          </p>
        </div>
      </div>

      {/* Matcher quiz */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-2xl border border-secondary-100 p-5 md:p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-primary-600" />
            <h2 className="text-base font-bold text-secondary-900 font-display">What Do I Qualify For?</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* Role */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-secondary-400 mb-2 block">
                I am a...
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as CitizenRole)}
                className="w-full px-3 py-2.5 rounded-xl bg-secondary-50 border border-secondary-200 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
              >
                <option value="">Select role</option>
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {/* State */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-secondary-400 mb-2 block">
                State of Residence
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-secondary-50 border border-secondary-200 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
              >
                <option value="">Select state</option>
                {NIGERIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Interest */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-secondary-400 mb-2 block">
                I'm interested in...
              </label>
              <select
                value={interest}
                onChange={(e) => setInterest(e.target.value as ProgramCategory)}
                className="w-full px-3 py-2.5 rounded-xl bg-secondary-50 border border-secondary-200 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
              >
                <option value="">Select interest</option>
                {INTERESTS.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleFilter}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 transition-all no-tap"
            >
              <Filter className="w-4 h-4" />
              Find My Programs
            </button>
            {hasFiltered && (
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary-100 text-secondary-600 text-sm font-medium hover:bg-secondary-200 transition-all no-tap"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            )}
            {hasFiltered && (
              <span className="text-sm text-secondary-400 ml-auto">
                {filtered.length} {filtered.length === 1 ? 'match' : 'matches'} found
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((program) => (
              <ProgramCard key={program.id} program={program} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <AlertCircle className="w-12 h-12 text-secondary-300 mx-auto mb-3" />
            <p className="text-sm text-secondary-400 mb-4">
              No programs match your exact filter. Try broadening your criteria.
            </p>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 no-tap"
            >
              <RotateCcw className="w-4 h-4" />
              Show All Programs
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
