export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  fullPage?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { outer: 'w-5 h-5', inner: 'w-2.5 h-2.5', border: 'border-2' },
  md: { outer: 'w-9 h-9', inner: 'w-4 h-4', border: 'border-[3px]' },
  lg: { outer: 'w-14 h-14', inner: 'w-6 h-6', border: 'border-[3px]' },
} as const;

export function LoadingSpinner({
  size = 'md',
  label = 'Loading classical records...',
  fullPage = false,
  className = '',
}: LoadingSpinnerProps) {
  const dimensions = SIZE_MAP[size];

  const spinner = (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 ${className}`}
    >
      <div className="relative flex items-center justify-center">
        <div
          className={`${dimensions.outer} ${dimensions.border} rounded-full border-gold/30 border-t-saffron animate-spin`}
        />
        <div
          className={`absolute ${dimensions.inner} rounded-full border-2 border-dark-teal/20 border-b-dark-teal animate-spin [animation-direction:reverse] [animation-duration:1.4s]`}
        />
      </div>
      {label && (
        <p className="text-sm font-medium text-warm-brown animate-pulse">{label}</p>
      )}
      <span className="sr-only">{label}</span>
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-[55vh] w-full flex items-center justify-center p-8">
        {spinner}
      </div>
    );
  }

  return spinner;
}
