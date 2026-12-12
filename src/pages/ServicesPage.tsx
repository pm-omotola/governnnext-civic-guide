import { useState, useMemo } from 'react';
import { Search, Filter, ShieldCheck } from 'lucide-react';
import { SERVICES } from '@/data/seed';
import type { CivicService, ServiceCategory } from '@/data/seed';
import { ServiceCard } from '@/components/ServiceCard';

interface ServicesPageProps {
  onPrepare: (service: CivicService) => void;
}

const CATEGORIES: (ServiceCategory | 'All')[] = [
  'All',
  'Identity',
  'Passports',
  'Affidavits',
  'Education',
  'Business',
  'Road Safety',
  'Postal',
  'Civil Registry',
  'Health & Products',
];

export function ServicesPage({ onPrepare }: ServicesPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ServiceCategory | 'All'>('All');

  const filtered = useMemo(() => {
    return SERVICES.filter((s) => {
      const matchesQuery =
        !query.trim() ||
        s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.agency.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = category === 'All' || s.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [query, category]);

  return (
    <div className="min-h-screen pt-16">
      {/* Page header */}
      <div className="bg-gradient-to-br from-primary-800 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <h1 className="text-2xl md:text-4xl font-bold font-display mb-3">Civic Service Directory</h1>
          <p className="text-sm md:text-base text-primary-100 max-w-2xl leading-relaxed">
            Browse all verified Nigerian government portals. Every link points to an official{' '}
            <span className="font-mono font-semibold text-accent-300">.gov.ng</span> domain — never a clone or agent site.
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sticky top-16 z-30 bg-secondary-50/90 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services or agencies..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-secondary-200 text-sm placeholder:text-secondary-400 focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
            />
          </div>
          {/* Category filter */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            <Filter className="w-4 h-4 text-secondary-400 flex-shrink-0" />
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap no-tap transition-all ${
                  category === cat
                    ? 'bg-primary-700 text-white'
                    : 'bg-white dark:bg-secondary-800 text-secondary-600 dark:text-secondary-300 border border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <p className="text-sm text-secondary-400 mb-4">
          Choose a service to see the steps, requirements and official link.
        </p>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((service) => (
              <ServiceCard key={service.id} service={service} onPrepare={onPrepare} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <ShieldCheck className="w-12 h-12 text-secondary-300 mx-auto mb-3" />
            <p className="text-sm text-secondary-400">No services match your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
