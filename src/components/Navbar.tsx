import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { StudentProfile } from '../types';

export type RoutePath = 'home' | 'opportunities' | 'community' | 'dashboard' | 'auth' | 'event';

interface NavbarProps {
  currentRoute: RoutePath;
  currentUser: StudentProfile | null;
  onNavigate: (hash: string) => void;
}

const NAV_ITEMS: { label: string; route: RoutePath; hash: string }[] = [
  { label: 'Home', route: 'home', hash: '#/' },
  { label: 'Opportunities', route: 'opportunities', hash: '#/opportunities' },
  { label: 'Community', route: 'community', hash: '#/community' },
  { label: 'Dashboard', route: 'dashboard', hash: '#/dashboard' },
];

export function Navbar({ currentRoute, currentUser, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [currentRoute]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleGo = (hash: string) => {
    setMobileOpen(false);
    onNavigate(hash);
  };

  const firstName = currentUser ? currentUser.name.split(' ')[0] : '';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single clean wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleGo('#/');
          }}
          className="shrink-0 whitespace-nowrap text-xl font-extrabold tracking-tight text-[#0a1628]"
        >
          InteractUp
        </a>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active =
              currentRoute === item.route || (currentRoute === 'event' && item.route === 'opportunities');
            return (
              <a
                key={item.route}
                href={item.hash}
                onClick={(e) => {
                  e.preventDefault();
                  handleGo(item.hash);
                }}
                data-active={active ? 'true' : 'false'}
                aria-current={active ? 'page' : undefined}
                className={`link-underline shrink-0 whitespace-nowrap text-sm font-medium transition-colors ${
                  active ? 'text-blue-700' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <button
              type="button"
              onClick={() => handleGo('#/dashboard')}
              className="hidden shrink-0 whitespace-nowrap rounded-lg bg-[#0a1628] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 md:inline-flex"
            >
              {firstName}'s Workspace
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleGo('#/auth')}
              className="hidden shrink-0 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 md:inline-flex"
            >
              Join Community
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <nav
          className="border-t border-slate-200 bg-white px-4 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                currentRoute === item.route || (currentRoute === 'event' && item.route === 'opportunities');
              return (
                <a
                  key={item.route}
                  href={item.hash}
                  onClick={(e) => {
                    e.preventDefault();
                    handleGo(item.hash);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    active ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => handleGo(currentUser ? '#/dashboard' : '#/auth')}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              {currentUser ? `${firstName}'s Workspace` : 'Join Community'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
