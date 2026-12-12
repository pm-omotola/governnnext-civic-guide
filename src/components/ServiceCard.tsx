import { ShieldCheck, ExternalLink, Clock, BadgeDollarSign } from 'lucide-react';
import type { CivicService } from '@/data/seed';

interface ServiceCardProps {
  service: CivicService;
  onPrepare: (service: CivicService) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Identity: 'bg-primary-50 text-primary-700 border-primary-200',
  Passports: 'bg-blue-50 text-blue-700 border-blue-200',
  Affidavits: 'bg-accent-50 text-accent-700 border-accent-200',
  Education: 'bg-purple-50 text-purple-700 border-purple-200',
  Business: 'bg-success-50 text-success-700 border-success-200',
  'Road Safety': 'bg-error-50 text-error-700 border-error-200',
  Postal: 'bg-secondary-100 text-secondary-700 border-secondary-300',
  'Civil Registry': 'bg-blue-50 text-blue-700 border-blue-200',
  'Health & Products': 'bg-success-50 text-success-700 border-success-200',
};

export function ServiceCard({ service, onPrepare }: ServiceCardProps) {
  const statusColor =
    service.status === 'Self-Service'
      ? 'bg-success-50 text-success-700'
      : service.status === 'Active'
      ? 'bg-primary-50 text-primary-700'
      : 'bg-accent-50 text-accent-700';

  return (
    <div className="group bg-white rounded-2xl border border-secondary-100 p-5 hover:shadow-lg hover:border-primary-200 transition-all duration-300 flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors">
            <ShieldCheck className="w-5 h-5 text-primary-700" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-secondary-900 font-display leading-tight">
              {service.name}
            </h3>
            <p className="text-xs text-secondary-400 mt-0.5">{service.agency}</p>
          </div>
        </div>
        <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${statusColor} flex-shrink-0`}>
          {service.status}
        </span>
      </div>

      {/* Category badge */}
      <div className="mb-4">
        <span className={`text-[10px] font-medium px-2 py-1 rounded-full border ${CATEGORY_COLORS[service.category] || CATEGORY_COLORS['Identity']}`}>
          {service.category}
        </span>
      </div>

      {/* Fee + Time */}
      <div className="grid grid-cols-2 gap-3 mb-4 flex-1">
        <div className="bg-secondary-50 rounded-lg px-3 py-2">
          <div className="flex items-center gap-1 text-[10px] text-secondary-400 mb-0.5">
            <BadgeDollarSign className="w-3 h-3" />
            Official Fee
          </div>
          <p className="text-xs font-semibold text-secondary-800">{service.feeRange}</p>
        </div>
        <div className="bg-secondary-50 rounded-lg px-3 py-2">
          <div className="flex items-center gap-1 text-[10px] text-secondary-400 mb-0.5">
            <Clock className="w-3 h-3" />
            Processing
          </div>
          <p className="text-xs font-semibold text-secondary-800">{service.processingTime}</p>
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={() => onPrepare(service)}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 transition-all group-hover:shadow-md no-tap"
      >
        Prepare & Apply
        <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
      </button>
    </div>
  );
}
