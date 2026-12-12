import { ExternalLink } from 'lucide-react';
import type { PageId } from './Header';
import { BrandMark } from '@/components/BrandMark';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-secondary-900 dark:bg-black text-secondary-300 pb-20 md:pb-0 border-t border-secondary-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Disclaimer banner */}
        <div className="mb-10 p-4 rounded-xl bg-secondary-800/80 border border-secondary-700">
          <p className="text-xs text-secondary-400 leading-relaxed">
            <span className="font-semibold text-secondary-200">Disclaimer:</span>{' '}
            GovernNext is an independent civic-tech platform and is not affiliated with any government agency.
            All official links point to verified <span className="text-primary-300">.gov.ng</span> domains.
            We never ask for your NIN, BVN, password, or uploaded IDs.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center overflow-hidden">
                <BrandMark className="w-6 h-6" />
              </div>
              <span className="text-lg font-bold text-white font-display">GovernNext</span>
            </div>
            <p className="text-xs text-primary-300 mb-2">Powering active citizens’ engagement.</p>
            <p className="text-xs leading-relaxed text-secondary-400">
              A practical civic portal for Nigerians to find services, understand public information and take part in active civic life.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Navigate</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => onNavigate('home')} className="hover:text-primary-400 transition-colors">Home</button></li>
              <li><button onClick={() => onNavigate('services')} className="hover:text-primary-400 transition-colors">Services</button></li>
              <li><button onClick={() => onNavigate('programs')} className="hover:text-primary-400 transition-colors">Programs & Policies</button></li>
              <li><button onClick={() => onNavigate('events')} className="hover:text-primary-400 transition-colors">Events & Community</button></li>
              <li><button onClick={() => onNavigate('budget')} className="hover:text-primary-400 transition-colors">Budget Tracker</button></li>
              <li><button onClick={() => onNavigate('tools')} className="hover:text-primary-400 transition-colors">Tools</button></li>
              <li><button onClick={() => onNavigate('contact')} className="hover:text-primary-400 transition-colors">Contact Us</button></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Resources</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-1"><ExternalLink className="w-3 h-3" /> cvr.inecnigeria.org</li>
              <li className="flex items-center gap-1"><ExternalLink className="w-3 h-3" /> tracka.ng</li>
              <li className="flex items-center gap-1"><ExternalLink className="w-3 h-3" /> bimi.budgit.org</li>
              <li className="flex items-center gap-1"><ExternalLink className="w-3 h-3" /> identity.gov.ng</li>
            </ul>
          </div>

          {/* Privacy */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Privacy First</h4>
            <ul className="space-y-2 text-xs text-secondary-400">
              <li>No NIN or BVN collection</li>
              <li>No document uploads to servers</li>
              <li>All checklists are local</li>
              <li>team.governnext@gmail.com</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-secondary-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-secondary-500">
            © 2026 GovernNext. Built for Nigeria, by Nigerians.
          </p>
          <p className="text-xs text-secondary-500">
            Powering active citizens’ engagement.
          </p>
        </div>
      </div>
    </footer>
  );
}
