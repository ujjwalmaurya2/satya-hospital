import React from 'react';
import { CalendarHeart } from 'lucide-react';
import { TUESDAY_FREE_SUGAR_ANNOUNCEMENT } from '../../data/pathologyRateList';
import { cn } from '../../lib/cn';

/**
 * Displays the Tuesday special facility announcement from the Satya Pathology rate list.
 * Kept separate from the standard pricing rows so the regular FBS & PPBS rate (₹100) stays unchanged.
 */
export const TuesdaySugarBanner: React.FC<{ className?: string }> = ({ className }) => (
  <aside
    aria-label="Tuesday special facility announcement"
    className={cn(
      'rounded-3xl border border-warning-200 bg-warning-50 px-5 py-4 shadow-soft sm:px-6 sm:py-5',
      className
    )}
  >
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3.5">
        <span
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-warning-700 ring-1 ring-inset ring-warning-200"
          aria-hidden="true"
        >
          <CalendarHeart className="h-5 w-5" />
        </span>
        <div>
          <span className="inline-flex items-center rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-warning-700 ring-1 ring-inset ring-warning-200">
            {TUESDAY_FREE_SUGAR_ANNOUNCEMENT.badge}
          </span>
          <p className="mt-1.5 text-base font-semibold leading-snug text-ink-900 sm:text-lg" lang="hi">
            {TUESDAY_FREE_SUGAR_ANNOUNCEMENT.titleHindi}
          </p>
          <p className="mt-1 text-[13px] text-ink-600" lang="hi">
            {TUESDAY_FREE_SUGAR_ANNOUNCEMENT.regularRateNote}
          </p>
        </div>
      </div>
      <div className="shrink-0 rounded-2xl bg-white/80 px-3.5 py-2 text-xs font-medium text-ink-700 ring-1 ring-inset ring-warning-200 sm:text-right">
        <p className="text-ink-500">Every Tuesday</p>
        <p className="font-semibold text-ink-900">FBS &amp; PPBS Sugar Test: Free</p>
      </div>
    </div>
  </aside>
);
