import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const SEGMENT_LABELS: Record<string, string> = {
  knowledge: 'Shalya Tantra Explorer',
  samhita: 'Sushruta Samhita',
  procedures: 'Procedures & Karma',
  instruments: 'Yantras & Shastras',
  compare: 'Instrument Comparison',
  rhinoplasty: 'Historical Rhinoplasty',
  diseases: 'Vyadhi Encyclopedia',
  plants: 'Dravya & Medicinal Plants',
  formulations: 'Formulation Library',
  research: 'Research Explorer',
  glossary: 'Sanskrit Glossary',
  multimedia: 'Multimedia Archive',
  bookmarks: 'Saved Bookmarks',
};

function formatSegment(segment: string): string {
  const lower = segment.toLowerCase();
  if (SEGMENT_LABELS[lower]) {
    return SEGMENT_LABELS[lower];
  }
  return decodeURIComponent(segment)
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function Breadcrumb() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-5 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-warm-brown"
    >
      <Link
        to="/"
        className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-warm-brown hover:bg-cream-dark/70 hover:text-dark-teal transition-colors"
      >
        <Home className="h-3.5 w-3.5 text-saffron-700" aria-hidden="true" />
        <span>Home</span>
      </Link>

      {segments.map((segment, index) => {
        if (segments[0] === 'instruments' && index === 1 && segment === 'plate') return null;
        const path = `/${segments.slice(0, index + 1).join('/')}`;
        const isLast = index === segments.length - 1;
        const label = formatSegment(segment);

        return (
          <span key={path} className="inline-flex items-center gap-1.5">
            <ChevronRight
              className="h-3.5 w-3.5 text-gold-dark shrink-0"
              aria-hidden="true"
            />
            {isLast ? (
              <span
                aria-current="page"
                className="font-semibold text-dark-teal px-1.5 py-0.5 rounded-md bg-dark-teal/8"
              >
                {label}
              </span>
            ) : (
              <Link
                to={path}
                className="rounded-md px-1.5 py-0.5 font-medium text-warm-brown hover:bg-cream-dark/70 hover:text-dark-teal transition-colors"
              >
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
