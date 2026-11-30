import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  BookOpen,
  Compass,
  FlaskConical,
  Menu,
  PanelLeft,
  Scissors,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { SearchBar } from '../ui/SearchBar';

export interface HeaderProps {
  onToggleMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  isDesktopSidebarCollapsed: boolean;
}

const PRIMARY_NAV = [
  { label: 'Explore', to: '/knowledge', icon: Compass },
  { label: 'Procedures', to: '/procedures', icon: Scissors },
  { label: 'Instruments', to: '/instruments', icon: Wrench },
  { label: 'Rhinoplasty', to: '/rhinoplasty', icon: Sparkles },
  { label: 'Research', to: '/research', icon: FlaskConical },
] as const;

export function Header({
  onToggleMobileSidebar,
  onToggleDesktopSidebar,
  isDesktopSidebarCollapsed,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-gold/45 bg-cream/95 backdrop-blur-md shadow-xs">
      {/* Subtle heritage top stripe */}
      <div
        className="h-1 w-full bg-gradient-to-r from-dark-teal via-saffron to-gold"
        aria-hidden="true"
      />

      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Sidebar toggle + Branding */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            aria-label="Open navigation drawer"
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-gold/45 bg-cream-light text-dark-teal hover:border-saffron hover:bg-saffron-50 transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onToggleDesktopSidebar}
            aria-label={
              isDesktopSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
            }
            title={isDesktopSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gold/45 bg-cream-light text-dark-teal hover:border-saffron hover:bg-saffron-50 transition-colors"
          >
            <PanelLeft className="h-4 w-4" />
          </button>

          <Link
            to="/"
            className="flex items-center gap-2.5 min-w-0 group focus:outline-none"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-dark-teal to-dark-teal-dark text-saffron shadow-sm border border-gold/50 group-hover:scale-105 transition-transform">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-dark-teal">
                  SUSHRUTA
                </span>
                <span className="hidden xl:inline-block rounded-md bg-saffron-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-saffron-700 border border-saffron/30">
                  Shalya Tantra
                </span>
              </div>
              <p className="sanskrit truncate text-[11px] font-medium text-warm-brown leading-tight">
                सुश्रुत संहिता · शल्य तन्त्र ज्ञानकोष
              </p>
            </div>
          </Link>
        </div>

        {/* Center: SearchBar (Desktop) */}
        <div className="hidden md:block flex-1 max-w-md lg:max-w-lg">
          <SearchBar />
        </div>

        {/* Right: Primary Navigation + Bookmarks + Mobile Quick Menu */}
        <div className="flex items-center gap-1.5">
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-1"
          >
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-dark-teal text-cream shadow-xs'
                        : 'text-warm-brown-dark hover:bg-cream-dark/80 hover:text-dark-teal'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <Link
            to="/bookmarks"
            aria-label="Saved bookmarks"
            title="Saved bookmarks"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-gold/45 bg-cream-light px-3 text-sm font-medium text-dark-teal hover:border-saffron hover:bg-saffron-50 transition-colors"
          >
            <Bookmark className="h-4 w-4 text-saffron-700" aria-hidden="true" />
            <span className="hidden sm:inline">Saved</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle quick search and navigation"
            className="inline-flex xl:hidden h-9 w-9 items-center justify-center rounded-xl border border-gold/45 bg-cream-light text-dark-teal hover:border-saffron hover:bg-saffron-50 transition-colors"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Compass className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Search + Quick Nav drawer for < xl */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-gold/30 bg-cream-light xl:hidden"
          >
            <div className="space-y-3 px-4 py-3">
              <div className="md:hidden">
                <SearchBar onNavigate={() => setMobileMenuOpen(false)} />
              </div>
              <nav
                aria-label="Quick Navigation"
                className="grid grid-cols-2 sm:grid-cols-3 gap-2"
              >
                {PRIMARY_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium border transition-colors ${
                          isActive
                            ? 'bg-dark-teal text-cream border-dark-teal'
                            : 'bg-cream text-warm-brown-dark border-gold/35 hover:border-saffron'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
