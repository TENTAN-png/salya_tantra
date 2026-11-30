import type { ReactNode } from 'react';

export type BadgeVariant =
  | 'saffron'
  | 'teal'
  | 'brown'
  | 'gold'
  | 'neutral'
  | 'success'
  | 'warning';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: ReactNode;
  dot?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  saffron: 'bg-saffron-50 text-saffron-700 border-saffron/35',
  teal: 'bg-dark-teal-50 text-dark-teal border-dark-teal/25',
  brown: 'bg-warm-brown/10 text-warm-brown border-warm-brown/25',
  gold: 'bg-gold/15 text-warm-brown-dark border-gold/45',
  neutral: 'bg-cream-dark/70 text-warm-brown border-gold/30',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  saffron: 'bg-saffron',
  teal: 'bg-dark-teal',
  brown: 'bg-warm-brown',
  gold: 'bg-gold-dark',
  neutral: 'bg-warm-brown-light',
  success: 'bg-emerald-600',
  warning: 'bg-amber-600',
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[11px] gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

export function Badge({
  children,
  variant = 'neutral',
  size = 'sm',
  icon,
  dot = false,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border leading-none whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_CLASSES[variant]}`}
          aria-hidden="true"
        />
      )}
      {icon && <span className="shrink-0 inline-flex items-center">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
