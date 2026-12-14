import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';

interface BrandMarkProps {
  /** light = on white surfaces, dark = on navy surfaces */
  tone?: 'light' | 'dark';
  compact?: boolean;
  subtitle?: string;
  className?: string;
  to?: string;
  hospitalName?: string;
}

/**
 * Official Satya Hospital vertical emblem mark derived from the brand vector
 * specification (#3DA9DF sky teal + #91BB40 leaf green).
 */
export const BrandLogoMark: React.FC<{ className?: string }> = ({ className = 'h-10 w-auto' }) => (
  <svg
    viewBox="0 0 54 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={cn('shrink-0', className)}
  >
    <circle cx="31.1" cy="10.52" r="7.52" fill="#3DA9DF" />
    <path
      d="M12.85 10.52 C12.85 10.52 11.42 22.79 27.41 35.63 C43.39 48.48 47.1 52.76 48.81 60.75 C50.53 68.74 51.67 78.45 36.54 97 C36.54 97 46.67 69.51 33.68 57.33 C25.01 49.18 -4.28 33.35 12.85 10.52 Z"
      fill="#3DA9DF"
    />
    <path
      d="M7.58 41.94 C7.58 41.94 6.68 49.75 16.85 57.93 C27.03 66.11 29.39 68.83 30.48 73.92 C31.57 79.01 32.3 85.19 22.67 97 C22.67 97 29.12 79.5 20.85 71.74 C15.33 66.56 -3.32 56.47 7.58 41.94 Z"
      fill="#91BB40"
    />
  </svg>
);

/**
 * Satya Hospital wordmark pairing the official vector emblem with typography.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  tone = 'light',
  compact = false,
  subtitle = 'Hospital & Pathology · Prayagraj',
  className = '',
  to = '/',
  hospitalName,
}) => {
  const customName = hospitalName && hospitalName !== 'Satya Hospital & Pathology' ? hospitalName : null;
  return (
    <Link
      to={to}
      className={cn('group inline-flex items-center gap-3 rounded-xl shrink-0 focus-visible:outline-offset-4', className)}
      aria-label={`${hospitalName || 'Satya Hospital & Pathology'} — home`}
    >
      <BrandLogoMark className={compact ? 'h-9 w-auto' : 'h-11 w-auto'} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'brand-wordmark font-bold tracking-[-0.02em] whitespace-nowrap',
            compact ? 'text-[17px]' : 'text-[19px]',
            tone === 'light' ? 'text-ink-900' : 'text-white',
            customName && 'max-w-[min(18ch,43vw)] truncate'
          )}
        >
          {customName || (
            <>
              Satya<span className={cn('brand-wordmark-accent', tone === 'light' ? 'text-brand-600' : 'text-brand-300')}> Hospital</span>
            </>
          )}
        </span>
        {!compact && (
          <span className={cn('brand-wordmark-subtitle mt-1 text-[11.5px] font-medium whitespace-nowrap', tone === 'light' ? 'text-ink-500' : 'text-white/60')}>
            {subtitle}
          </span>
        )}
      </span>
    </Link>
  );
};
