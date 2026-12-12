import { useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Circle,
  Lightbulb,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { useState } from 'react';
import type { CivicService, ChecklistItem } from '@/data/seed';

interface PrepDrawerProps {
  service: CivicService | null;
  onClose: () => void;
}

export function PrepDrawer({ service, onClose }: PrepDrawerProps) {
  const [checked, setChecked] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (service) {
      setChecked(new Set());
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [service]);

  if (!service) return null;

  const toggle = (i: number) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const requiredItems = service.checklist.filter((c) => c.required);
  const requiredChecked = requiredItems.reduce(
    (acc, item) => {
      const idx = service.checklist.indexOf(item);
      if (checked.has(idx)) acc.done++;
      return acc;
    },
    { done: 0 }
  ).done;

  const allRequiredChecked = requiredChecked === requiredItems.length;
  const progress = requiredItems.length > 0 ? (requiredChecked / requiredItems.length) * 100 : 100;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-secondary-900/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-lg bg-white h-full overflow-y-auto animate-slide-in-right shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-secondary-100 px-5 py-4 z-10">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-primary-700" />
              </div>
              <div>
                <h2 className="text-base font-bold text-secondary-900 font-display">{service.name}</h2>
                <p className="text-xs text-secondary-400">{service.agency}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-secondary-50 text-secondary-500 no-tap"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progress bar */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-secondary-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-600 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs font-medium text-secondary-500 flex-shrink-0">
              {requiredChecked}/{requiredItems.length} ready
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 py-5 space-y-6">
          {/* Overview */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-secondary-400 mb-2">
              What this service does
            </h3>
            <p className="text-sm text-secondary-700 leading-relaxed">{service.overview}</p>
          </section>

          {/* Fee & time summary */}
          <section className="grid grid-cols-2 gap-3">
            <div className="bg-secondary-50 rounded-xl px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-secondary-400 mb-1">Official Fee</p>
              <p className="text-sm font-bold text-secondary-900">{service.feeRange}</p>
            </div>
            <div className="bg-secondary-50 rounded-xl px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-secondary-400 mb-1">Processing Time</p>
              <p className="text-sm font-bold text-secondary-900">{service.processingTime}</p>
            </div>
          </section>

          {/* Checklist */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-secondary-400 mb-3">
              Document Checklist
            </h3>
            <div className="space-y-2">
              {service.checklist.map((item: ChecklistItem, i: number) => {
                const isChecked = checked.has(i);
                return (
                  <button
                    key={i}
                    onClick={() => toggle(i)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all no-tap text-left ${
                      isChecked
                        ? 'bg-success-50 border-success-200'
                        : 'bg-white border-secondary-100 hover:border-secondary-200'
                    }`}
                  >
                    {isChecked ? (
                      <CheckCircle2 className="w-5 h-5 text-success-600 flex-shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-secondary-300 flex-shrink-0" />
                    )}
                    <span
                      className={`text-sm flex-1 ${
                        isChecked ? 'text-success-900 line-through' : 'text-secondary-700'
                      }`}
                    >
                      {item.label}
                    </span>
                    {item.required && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-error-50 text-error-600">
                        Required
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Pro tips */}
          {service.proTips.length > 0 && (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-secondary-400 mb-3">
                Pro Tips & Warnings
              </h3>
              <div className="space-y-2">
                {service.proTips.map((tip, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-3 p-3 rounded-xl border ${
                      tip.type === 'warning'
                        ? 'bg-accent-50 border-accent-200'
                        : 'bg-primary-50 border-primary-200'
                    }`}
                  >
                    {tip.type === 'warning' ? (
                      <AlertTriangle className="w-5 h-5 text-accent-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Lightbulb className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                    )}
                    <p className="text-sm text-secondary-700 leading-relaxed">{tip.text}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Launch button */}
          <section className="pb-6">
            <div className="flex items-center gap-2 mb-3 p-3 bg-secondary-50 rounded-xl">
              <Lock className="w-4 h-4 text-success-600 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-secondary-400">Verified Official Domain</p>
                <p className="text-sm font-mono font-semibold text-success-700 truncate">
                  {service.verifiedDomain}
                </p>
              </div>
              <ShieldCheck className="w-5 h-5 text-success-600 flex-shrink-0" />
            </div>

            {!allRequiredChecked && (
              <p className="text-xs text-accent-700 text-center mb-3 bg-accent-50 rounded-lg py-2">
                You haven't checked all required documents yet. Make sure you have them before applying.
              </p>
            )}

            <a
              href={service.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-sm font-bold transition-all no-tap ${
                allRequiredChecked
                  ? 'bg-primary-700 text-white hover:bg-primary-800 shadow-md hover:shadow-lg'
                  : 'bg-secondary-100 text-secondary-500 hover:bg-secondary-200'
              }`}
            >
              Launch Official Portal
              <ExternalLink className="w-4 h-4" />
            </a>
            <p className="text-[11px] text-secondary-400 text-center mt-2">
              You'll be redirected to the official government portal in a new tab.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
