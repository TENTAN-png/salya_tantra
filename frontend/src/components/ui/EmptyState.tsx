import type { ReactNode } from 'react';
import { BookOpen } from 'lucide-react';

export interface EmptyStateProps {
  title: string;
  description: string;
  sanskritQuote?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  sanskritQuote,
  icon,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-gold/60 bg-cream-light/80 px-6 py-12 text-center shadow-xs ${className}`}
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-dark-teal/10 text-dark-teal border border-dark-teal/15">
        {icon ?? <BookOpen className="h-7 w-7" />}
      </div>

      <h3 className="text-lg font-semibold text-dark-teal">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-warm-brown">
        {description}
      </p>

      {sanskritQuote && (
        <p className="sanskrit mx-auto mt-4 max-w-md text-sm font-medium text-saffron-700 bg-saffron-50/70 px-4 py-2 rounded-lg border border-saffron/20">
          {sanskritQuote}
        </p>
      )}

      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
