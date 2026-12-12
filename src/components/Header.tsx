import { useState, useEffect } from 'react';
import {
  Home,
  Grid3x3,
  FileText,
  Wrench,
  CalendarDays,
  Landmark,
  Menu,
  X,
  ChevronRight,
  Sun,
  Moon,
  Mail,
  LogOut,
  UserRound,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';

export type PageId = 'home' | 'services' | 'programs' | 'tools' | 'events' | 'budget' | 'contact' | 'profile';

interface NavItem {
  id: PageId;
  label: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'services', label: 'Services', icon: Grid3x3 },
  { id: 'programs', label: 'Programs', icon: FileText },
  { id: 'events', label: 'Events', icon: CalendarDays },
  { id: 'budget', label: 'Budget', icon: Landmark },
  { id: 'tools', label: 'Tools', icon: Wrench },
  { id: 'contact', label: 'Contact', icon: Mail },
  { id: 'profile', label: 'Profile', icon: UserRound },
];

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenAI: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  userEmail: string;
  onSignOut: () => void;
}

export function Header({ currentPage, onNavigate, onOpenAI, theme, onToggleTheme, userEmail, onSignOut }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (page: PageId) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/90 dark:bg-secondary-900/90 backdrop-blur-md shadow-sm border-b border-secondary-100 dark:border-secondary-800'
            : 'bg-white dark:bg-secondary-900'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              onClick={() => handleNav('home')}
              className="flex items-center gap-2.5 no-tap group"
            >
              <div className="w-9 h-9 rounded-xl bg-white dark:bg-secondary-800 ring-1 ring-secondary-200 dark:ring-secondary-700 flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform">
                <BrandMark className="w-7 h-7" />
              </div>
              <div className="text-left">
                <span className="block text-lg font-bold text-primary-900 dark:text-primary-300 font-display leading-none">
                  GovernNext
                </span>
                <span className="block text-[10px] text-secondary-400 dark:text-secondary-500 leading-none mt-0.5">
                  powering active citizens’ engagement
                </span>
              </div>
            </button>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all no-tap ${
                    currentPage === item.id
                      ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-800 dark:text-primary-300'
                      : 'text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-800 hover:text-secondary-900 dark:hover:text-secondary-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-2 rounded-lg text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-800 no-tap"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <span className="hidden xl:block max-w-32 truncate text-[11px] text-secondary-500 dark:text-secondary-400" title={userEmail}>{userEmail}</span>
              <button
                onClick={onOpenAI}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-primary-700 to-primary-600 text-white text-sm font-medium hover:from-primary-800 hover:to-primary-700 transition-all shadow-sm hover:shadow-md no-tap"
              >
                <span className="w-2 h-2 rounded-full bg-accent-400 animate-pulse-soft" />
                Ask AI
              </button>
              <button
                onClick={onSignOut}
                aria-label="Sign out"
                className="hidden md:flex p-2 rounded-lg text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-800 no-tap"
              >
                <LogOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleNav('profile')}
                aria-label="My profile"
                className="p-2 rounded-lg text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-800 no-tap"
              >
                <UserRound className="w-5 h-5" />
              </button>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="md:hidden p-2 rounded-lg text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-800 no-tap"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-secondary-100 dark:border-secondary-800 bg-white dark:bg-secondary-900 animate-fade-in-down">
            <nav className="max-w-7xl mx-auto px-4 py-3 space-y-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm font-medium transition-all no-tap ${
                    currentPage === item.id
                      ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-800 dark:text-primary-300'
                      : 'text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-800'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>
              ))}
              <button
                onClick={onSignOut}
                className="w-full flex items-center justify-center gap-2 px-3 py-3 mt-2 rounded-lg border border-secondary-200 dark:border-secondary-700 text-secondary-600 dark:text-secondary-300 text-sm font-medium no-tap"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
              <button
                onClick={() => {
                  onOpenAI();
                  setMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-3 mt-2 rounded-lg bg-gradient-to-r from-primary-700 to-primary-600 text-white text-sm font-medium no-tap"
              >
                <span className="w-2 h-2 rounded-full bg-accent-400 animate-pulse-soft" />
                Ask GovernNext AI
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-secondary-900/95 backdrop-blur-md border-t border-secondary-100 dark:border-secondary-800 safe-area-inset-bottom">
        <div className="flex items-center justify-around px-1 py-1.5">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`flex flex-col items-center gap-0.5 px-1.5 py-1.5 rounded-lg no-tap transition-colors ${
                currentPage === item.id
                  ? 'text-primary-700 dark:text-primary-400'
                  : 'text-secondary-400'
              }`}
            >
              <item.icon
                className="w-5 h-5"
                strokeWidth={currentPage === item.id ? 2.5 : 2}
              />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
