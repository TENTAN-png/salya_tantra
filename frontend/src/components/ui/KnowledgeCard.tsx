import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, type BadgeVariant } from './Badge';

export interface KnowledgeCardBadge {
  label: string;
  variant?: BadgeVariant;
}

export interface KnowledgeCardProps {
  title: string;
  sanskritTitle?: string | null;
  description: string;
  to?: string;
  onClick?: () => void;
  icon?: ReactNode;
  imageUrl?: string | null;
  imageFit?: 'cover' | 'contain';
  badges?: KnowledgeCardBadge[];
  footer?: ReactNode;
  reference?: string;
  className?: string;
}

export function KnowledgeCard({
  title,
  sanskritTitle,
  description,
  to,
  onClick,
  icon,
  imageUrl,
  imageFit = 'cover',
  badges,
  footer,
  reference,
  className = '',
}: KnowledgeCardProps) {
  const isInteractive = Boolean(to || onClick);

  const cardInner = (
    <div
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gold/40 bg-cream-light shadow-xs transition-all duration-200 ${
        isInteractive
          ? 'hover:border-saffron/70 hover:shadow-md cursor-pointer'
          : ''
      } ${className}`}
    >
      {/* Top accent bar */}
      <div
        className="h-1 w-full bg-gradient-to-r from-dark-teal via-gold to-saffron opacity-80 group-hover:opacity-100 transition-opacity"
        aria-hidden="true"
      />

      {imageUrl && (
        <div className="relative h-44 w-full overflow-hidden bg-cream-dark border-b border-gold/25">
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            className={`h-full w-full transition-transform duration-300 group-hover:scale-105 ${imageFit === 'contain' ? 'object-contain p-3' : 'object-cover'}`}
          />
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        {/* Badges and Icon row */}
        {(icon || (badges && badges.length > 0)) && (
          <div className="mb-3 flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {badges?.map((badge) => (
                <Badge key={badge.label} variant={badge.variant ?? 'teal'} size="sm">
                  {badge.label}
                </Badge>
              ))}
            </div>
            {icon && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-dark-teal/8 text-dark-teal border border-dark-teal/15 group-hover:bg-saffron/15 group-hover:text-saffron-700 transition-colors">
                {icon}
              </div>
            )}
          </div>
        )}

        {/* Titles */}
        <div className="flex items-start justify-between gap-2">
          <div>
            {sanskritTitle && (
              <p className="sanskrit text-sm font-medium text-saffron-700 mb-0.5">
                {sanskritTitle}
              </p>
            )}
            <h3 className="text-lg font-semibold text-dark-teal group-hover:text-dark-teal-light transition-colors">
              {title}
            </h3>
          </div>
          {isInteractive && (
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-gold-dark opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-saffron-700 group-hover:opacity-100 mt-1"
              aria-hidden="true"
            />
          )}
        </div>

        {/* Description */}
        <p className="mt-2 flex-1 text-sm leading-relaxed text-warm-brown line-clamp-3">
          {description}
        </p>

        {/* Reference or custom footer */}
        {(reference || footer) && (
          <div className="mt-4 pt-3 border-t border-gold/25 flex items-center justify-between gap-2 text-xs text-warm-brown-light">
            {reference && <span className="truncate font-medium">{reference}</span>}
            {footer && <div className="ml-auto">{footer}</div>}
          </div>
        )}
      </div>
    </div>
  );

  const animatedWrapper = (
    <motion.div
      whileHover={isInteractive ? { y: -3 } : undefined}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="h-full"
    >
      {cardInner}
    </motion.div>
  );

  if (to) {
    return (
      <Link to={to} className="block h-full focus:outline-none">
        {animatedWrapper}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="block h-full w-full text-left focus:outline-none"
      >
        {animatedWrapper}
      </button>
    );
  }

  return animatedWrapper;
}
