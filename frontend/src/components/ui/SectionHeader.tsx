import type { ReactNode } from 'react';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  sanskritTitle?: string;
  eyebrow?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeader({
  title,
  subtitle,
  sanskritTitle,
  eyebrow,
  action,
  align = 'left',
  className = '',
}: SectionHeaderProps) {
  const isCentered = align === 'center';

  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-4 border-b border-gold/35 ${
        isCentered ? 'sm:flex-col sm:items-center text-center' : ''
      } ${className}`}
    >
      <div className={isCentered ? 'max-w-2xl' : 'max-w-3xl'}>
        {(eyebrow || sanskritTitle) && (
          <div
            className={`flex flex-wrap items-center gap-2 mb-1.5 ${
              isCentered ? 'justify-center' : ''
            }`}
          >
            {eyebrow && (
              <span className="text-xs font-semibold uppercase tracking-wider text-saffron-700">
                {eyebrow}
              </span>
            )}
            {eyebrow && sanskritTitle && (
              <span className="text-gold" aria-hidden="true">
                ·
              </span>
            )}
            {sanskritTitle && (
              <span className="sanskrit text-sm font-medium text-dark-teal">
                {sanskritTitle}
              </span>
            )}
          </div>
        )}

        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-dark-teal">
          {title}
        </h2>

        {subtitle && (
          <p className="mt-1.5 text-sm sm:text-base text-warm-brown leading-relaxed">
            {subtitle}
          </p>
        )}

        <div
          className={`mt-3 h-1 w-16 rounded-full bg-gradient-to-r from-saffron via-gold to-dark-teal ${
            isCentered ? 'mx-auto' : ''
          }`}
          aria-hidden="true"
        />
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
