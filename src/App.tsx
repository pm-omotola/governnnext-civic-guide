import { useState, useCallback, useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Header, type PageId } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { PrepDrawer } from '@/components/PrepDrawer';
import { AIChatWidget } from '@/components/AIChatWidget';
import { HomePage } from '@/pages/HomePage';
import { ServicesPage } from '@/pages/ServicesPage';
import { ProgramsPage } from '@/pages/ProgramsPage';
import { ToolsPage } from '@/pages/ToolsPage';
import { EventsPage } from '@/pages/EventsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { BudgetPage } from '@/pages/BudgetPage';
import { ContactPage } from '@/pages/ContactPage';
import { AuthPage } from '@/pages/AuthPage';
import { useTheme } from '@/lib/theme';
import { supabase } from '@/lib/supabase';
import type { CivicService } from '@/data/seed';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [page, setPage] = useState<PageId>('home');
  const [activeService, setActiveService] = useState<CivicService | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setAuthLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleNavigate = useCallback((nextPage: PageId) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handlePrepare = useCallback((service: CivicService) => {
    setActiveService(service);
  }, []);

  if (authLoading) {
    return <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900" />;
  }

  if (!session) {
    return <AuthPage theme={theme} onToggleTheme={toggleTheme} />;
  }

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 transition-colors">
      <Header
        currentPage={page}
        onNavigate={handleNavigate}
        onOpenAI={() => setAiOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
        userEmail={session.user.email ?? ''}
        onSignOut={() => { void supabase.auth.signOut(); }}
      />

      <main>
        {page === 'home' && <HomePage onNavigate={handleNavigate} onPrepare={handlePrepare} onOpenAI={() => setAiOpen(true)} />}
        {page === 'services' && <ServicesPage onPrepare={handlePrepare} />}
        {page === 'programs' && <ProgramsPage />}
        {page === 'tools' && <ToolsPage />}
        {page === 'events' && <EventsPage userId={session.user.id} userEmail={session.user.email ?? ''} />}
        {page === 'profile' && <ProfilePage userId={session.user.id} userEmail={session.user.email ?? ''} />}
        {page === 'budget' && <BudgetPage />}
        {page === 'contact' && <ContactPage />}
      </main>

      <Footer onNavigate={handleNavigate} />
      <PrepDrawer service={activeService} onClose={() => setActiveService(null)} />
      <AIChatWidget isOpen={aiOpen} onClose={() => setAiOpen(false)} />

      {!aiOpen && (
        <button
          onClick={() => setAiOpen(true)}
          className="fixed bottom-20 md:bottom-6 right-4 z-30 flex items-center gap-2 px-4 py-3 rounded-2xl bg-primary-700 text-white shadow-lg hover:shadow-xl hover:bg-primary-800 transition-all no-tap group"
        >
          <SparklesIcon />
          <span className="text-sm font-medium hidden sm:inline">Ask AI</span>
        </button>
      )}
    </div>
  );
}

function SparklesIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}

export default App;
