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
      'mobile-photo-frame rounded-3xl border border-warning-200 bg-warning-50 px-4 py-3.5 max-md:border-transparent max-md:bg-(--mobile-peach) md:px-6 md:py-5 md:shadow-soft',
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
          <p className="text-sm font-bold leading-snug text-ink-900 md:hidden">Free FBS &amp; PPBS every Tuesday</p>
          <p className="mt-1 text-[13px] leading-snug text-ink-700 md:hidden">Blood sugar tests. Regular rate on other days: ₹100.</p>
          <span className="hidden items-center rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-warning-700 ring-1 ring-inset ring-warning-200 md:inline-flex">
            {TUESDAY_FREE_SUGAR_ANNOUNCEMENT.badge}
          </span>
          <p className="mt-1.5 hidden text-base font-semibold leading-snug text-ink-900 sm:text-lg md:block" lang="hi">
            {TUESDAY_FREE_SUGAR_ANNOUNCEMENT.titleHindi}
          </p>
          <p className="mt-1 hidden text-[13px] text-ink-600 md:block" lang="hi">
            {TUESDAY_FREE_SUGAR_ANNOUNCEMENT.regularRateNote}
          </p>
        </div>
      </div>
      <div className="hidden shrink-0 rounded-2xl bg-white/80 px-3.5 py-2 text-xs font-medium text-ink-700 ring-1 ring-inset ring-warning-200 sm:text-right md:block">
        <p className="text-ink-500">Every Tuesday</p>
        <p className="font-semibold text-ink-900">FBS &amp; PPBS Sugar Test: Free</p>
      </div>
    </div>
  </aside>
);
