import type { ComponentType } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BookMarked,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  FlaskConical,
  GitCompare,
  Home,
  Images,
  Leaf,
  MapPin,
  Network,
  ScrollText,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

export interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface SidebarNavItem {
  label: string;
  sanskrit?: string;
  to: string;
  icon: ComponentType<{ className?: string }>;
  end?: boolean;
}

interface SidebarSection {
  title: string;
  items: SidebarNavItem[];
}

const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    title: 'Explore',
    items: [
      { label: 'Home Hub', sanskrit: 'मुख्यपृष्ठ', to: '/', icon: Home, end: true },
      {
        label: 'Shalya Tantra',
        sanskrit: 'शल्य तन्त्र',
        to: '/knowledge',
        icon: Compass,
      },
      {
        label: 'Sushruta Samhita',
        sanskrit: 'सुश्रुत संहिता',
        to: '/samhita',
        icon: ScrollText,
      },
      {
        label: 'Procedures & Karma',
        sanskrit: 'अष्टविध शस्त्रकर्म',
        to: '/procedures',
        icon: Stethoscope,
      },
      {
        label: 'Nasa Sandhana',
        sanskrit: 'नासासन्धान',
        to: '/rhinoplasty',
        icon: Sparkles,
      },
      {
        label: 'Acharyas & Sages',
        sanskrit: 'आचार्य परम्परा',
        to: '/acharyas',
        icon: Users,
      },
      {
        label: 'Heritage Atlas',
        sanskrit: 'उत्पत्ति भूगोल',
        to: '/heritage',
        icon: MapPin,
      },
    ],
  },
  {
    title: 'Library',
    items: [
      {
        label: 'Yantras & Shastras',
        sanskrit: 'यन्त्र-शस्त्र',
        to: '/instruments',
        icon: Wrench,
        end: true,
      },
      {
        label: 'Vyadhi Encyclopedia',
        sanskrit: 'व्याधि कोष',
        to: '/diseases',
        icon: Activity,
      },
      {
        label: 'Dravya & Plants',
        sanskrit: 'द्रव्यगुण',
        to: '/plants',
        icon: Leaf,
      },
      {
        label: 'Formulation Library',
        sanskrit: 'औषध योग',
        to: '/formulations',
        icon: Leaf,
      },
      {
        label: 'Sanskrit Glossary',
        sanskrit: 'परिभाषा',
        to: '/glossary',
        icon: BookMarked,
      },
      {
        label: 'Multimedia Archive',
        to: '/multimedia',
        icon: Images,
      },
    ],
  },
  {
    title: 'Tools',
    items: [
      {
        label: 'DBMS Relations',
        sanskrit: 'सम्बन्ध ग्राफ',
        to: '/relations',
        icon: Network,
      },
      {
        label: 'Compare Instruments',
        to: '/instruments/compare',
        icon: GitCompare,
      },
      {
        label: 'Research Explorer',
        to: '/research',
        icon: FlaskConical,
      },
      {
        label: 'Saved Bookmarks',
        to: '/bookmarks',
        icon: Bookmark,
      },
    ],
  },
];

function SidebarContent({
  collapsed,
  onNavigate,
  onToggleCollapse,
  showCollapseToggle = true,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
  showCollapseToggle?: boolean;
}) {
  return (
    <div className="flex h-full flex-col justify-between bg-cream-light">
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {SIDEBAR_SECTIONS.map((section) => (
          <div key={section.title}>
            {!collapsed ? (
              <h3 className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-warm-brown-light">
                {section.title}
              </h3>
            ) : (
              <div
                className="mx-auto mb-2 h-px w-6 bg-gold/40"
                aria-hidden="true"
              />
            )}

            <ul className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-dark-teal text-cream shadow-xs'
                            : 'text-warm-brown-dark hover:bg-cream-dark/75 hover:text-dark-teal'
                        } ${collapsed ? 'justify-center px-2' : ''}`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={`h-4 w-4 shrink-0 transition-colors ${
                              isActive
                                ? 'text-saffron'
                                : 'text-warm-brown group-hover:text-dark-teal'
                            }`}
                          />
                          {!collapsed && (
                            <div className="min-w-0 flex-1">
                              <div className="truncate leading-tight">
                                {item.label}
                              </div>
                              {item.sanskrit && (
                                <div
                                  className={`sanskrit truncate text-[11px] leading-tight ${
                                    isActive
                                      ? 'text-gold-light'
                                      : 'text-warm-brown-light'
                                  }`}
                                >
                                  {item.sanskrit}
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom Academic Notice + Collapse Button */}
      <div className="border-t border-gold/35 p-3 space-y-2.5">
        {!collapsed && (
          <div className="rounded-xl border border-saffron/30 bg-saffron-50/70 p-3 text-xs text-warm-brown-dark">
            <div className="flex items-center gap-1.5 font-semibold text-saffron-700 mb-1">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              <span>Academic Reference</span>
            </div>
            <p className="leading-relaxed text-[11px] text-warm-brown">
              Historical &amp; textual Shalya Tantra explorer. Educational use only; not clinical medical guidance.
            </p>
          </div>
        )}

        {showCollapseToggle && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold/45 bg-cream py-2 px-3 text-xs font-medium text-dark-teal hover:border-saffron hover:bg-saffron-50 transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export function Sidebar({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {/* Desktop persistent collapsible sidebar */}
      <aside
        aria-label="Workspace Navigation"
        className={`hidden lg:block shrink-0 border-r border-gold/40 bg-cream-light transition-all duration-200 ${
          isCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="sticky top-[68px] h-[calc(100vh-68px)]">
          <SidebarContent
            collapsed={isCollapsed}
            onToggleCollapse={onToggleCollapse}
          />
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-dark-teal-dark/50 backdrop-blur-xs"
              aria-hidden="true"
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              aria-label="Mobile Navigation"
              className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-gold/50 bg-cream-light shadow-2xl"
            >
              <div className="flex h-16 items-center justify-between border-b border-gold/35 px-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-dark-teal text-saffron">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-bold text-dark-teal">SUSHRUTA</span>
                    <p className="sanskrit text-[10px] text-warm-brown">
                      शल्य तन्त्र
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation drawer"
                  className="rounded-lg p-1.5 text-warm-brown hover:bg-cream-dark hover:text-dark-teal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-hidden">
                <SidebarContent
                  collapsed={false}
                  onNavigate={onCloseMobile}
                  showCollapseToggle={false}
                />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
