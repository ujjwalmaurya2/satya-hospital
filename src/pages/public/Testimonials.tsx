import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, Quote, Search, Star } from 'lucide-react';
import { AnchorButton } from '../../components/common/Button';
import { PageHero, Section } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';
import {
  GOOGLE_MAPS_RATING_SUMMARY,
  googleMapsPositiveReviews,
} from '../../data/googleReviews';
import { cn } from '../../lib/cn';
import { supabaseService } from '../../services/supabaseService';

export interface PatientTestimonial {
  id: string;
  patientName: string;
  locality: string;
  department: string;
  serviceType: string;
  comment: string;
  verifiedStatus: string;
  date?: string;
  rating?: 4 | 5;
}

const LEGACY_SEED_NAMES = new Set([
  'pooja k.',
  'ramesh k. verma',
  'sunita devi sharma',
  'anil kumar maurya',
  'priya m. srivastava',
  'mohd. tariq siddiqui',
]);

/** Official verbatim positive Google Maps reviews for Satya Hospital, Prayagraj. */
export const patientTestimonials: PatientTestimonial[] = googleMapsPositiveReviews.map(r => ({
  id: r.id,
  patientName: r.reviewerName,
  locality: 'Google Maps Review',
  department: `${r.rating}★ on Google Maps`,
  serviceType: r.relativeTime,
  comment: r.comment,
  verifiedStatus: `${r.rating}★ Google Maps`,
  date: r.relativeTime,
  rating: r.rating,
}));

function initials(name: string) {
  const cleaned = name
    .replace(/^(Dr|Mohd)\.?\s*/i, '')
    .split(/[\s.()]+/)
    .filter(Boolean);
  const chars = cleaned
    .slice(0, 2)
    .map(part => Array.from(part)[0] || '')
    .join('')
    .toUpperCase();
  return chars || '★';
}

const StarRow: React.FC<{ count?: number; size?: 'sm' | 'md' }> = ({ count = 5, size = 'sm' }) => (
  <span className="inline-flex items-center gap-0.5 text-amber-500" aria-label={`${count} out of 5 stars`}>
    {Array.from({ length: count }).map((_, i) => (
      <Star
        key={i}
        className={cn(size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4', 'fill-current')}
        aria-hidden="true"
      />
    ))}
  </span>
);

export const Testimonials: React.FC = () => {
  const reduce = useReducedMotion();
  const [extraApproved, setExtraApproved] = useState<PatientTestimonial[]>([]);
  const [current, setCurrent] = useState(0);
  const [starFilter, setStarFilter] = useState<'all' | 5 | 4>('all');
  const [query, setQuery] = useState('');

  // Merge any genuinely new admin-approved DB testimonials without letting legacy seed rows hide Google Maps reviews.
  useEffect(() => {
    let alive = true;
    supabaseService.getApprovedTestimonials().then(rows => {
      if (!alive || !rows || rows.length === 0) return;
      const customRows = rows.filter(
        r =>
          !LEGACY_SEED_NAMES.has(r.patientName.trim().toLowerCase()) &&
          !/civil lines/i.test(r.locality || '')
      );
      if (customRows.length > 0) {
        setExtraApproved(customRows.map(r => ({ ...r, rating: 5 })));
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const allItems = useMemo(
    () => [...extraApproved, ...patientTestimonials],
    [extraApproved]
  );

  // Featured spotlight cycles through detailed reviews so pagination stays clean.
  const spotlightItems = useMemo(() => {
    const detailed = allItems.filter(t => t.comment.trim().length >= 80);
    return detailed.length > 0 ? detailed : allItems.slice(0, 12);
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter(t => {
      if (starFilter !== 'all' && (t.rating ?? 5) !== starFilter) return false;
      if (!q) return true;
      return (
        t.patientName.toLowerCase().includes(q) ||
        t.comment.toLowerCase().includes(q) ||
        t.locality.toLowerCase().includes(q)
      );
    });
  }, [allItems, starFilter, query]);

  const active = spotlightItems[current % Math.max(spotlightItems.length, 1)];
  const go = (dir: 1 | -1) =>
    setCurrent(c => (c + dir + spotlightItems.length) % spotlightItems.length);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Testimonials' }]}
        desktopTone="rose"
        eyebrow="Patient experiences"
        title="What families say about Satya Hospital"
        description={`Verified positive reviews copied directly from Google Maps (${GOOGLE_MAPS_RATING_SUMMARY.rating}★ overall from ${GOOGLE_MAPS_RATING_SUMMARY.totalReviews} reviews — ${GOOGLE_MAPS_RATING_SUMMARY.positiveReviews} positive 4★ & 5★ ratings).`}
        actions={
          <AnchorButton
            href={GOOGLE_MAPS_RATING_SUMMARY.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            rightIcon={<ExternalLink className="h-4 w-4" />}
          >
            View on Google Maps
          </AnchorButton>
        }
        aside={
          <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">Google Maps Rating</p>
                <div className="mt-2 flex items-baseline gap-2.5">
                  <span className="text-4xl font-bold tracking-tight text-ink-900">
                    {GOOGLE_MAPS_RATING_SUMMARY.rating}
                  </span>
                  <StarRow count={5} size="md" />
                </div>
              </div>
              <span className="rounded-2xl bg-leaf-50 px-3.5 py-2 text-right ring-1 ring-inset ring-leaf-200">
                <span className="block text-lg font-bold text-leaf-700">
                  {GOOGLE_MAPS_RATING_SUMMARY.positiveReviews}
                </span>
                <span className="block text-[11px] font-medium text-leaf-700">Positive (4★–5★)</span>
              </span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4 text-center text-xs">
              <div className="rounded-xl bg-ink-50/70 p-2.5">
                <p className="font-bold text-ink-900 text-base">{GOOGLE_MAPS_RATING_SUMMARY.totalReviews}</p>
                <p className="text-ink-500">Total ratings</p>
              </div>
              <div className="rounded-xl bg-ink-50/70 p-2.5">
                <p className="font-bold text-ink-900 text-base">{GOOGLE_MAPS_RATING_SUMMARY.fiveStarCount}</p>
                <p className="text-ink-500">5-star reviews</p>
              </div>
              <div className="rounded-xl bg-ink-50/70 p-2.5">
                <p className="font-bold text-ink-900 text-base">{allItems.length}</p>
                <p className="text-ink-500">Written reviews</p>
              </div>
            </div>
          </div>
        }
      />

      <Section size="md">
        <div className="relative overflow-hidden rounded-[32px] bg-ink-800 px-6 py-12 text-white sm:px-14 sm:py-16">
          <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <Quote className="h-10 w-10 text-brand-300" aria-hidden="true" />
            {active && <StarRow count={active.rating ?? 5} size="md" />}
          </div>
          <div className="relative mt-6 min-h-[200px] sm:min-h-[170px]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {active && (
                <motion.figure
                  key={active.id}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <blockquote className="max-w-4xl text-xl font-medium leading-relaxed tracking-[-0.01em] sm:text-[1.5rem] sm:leading-[1.5]">
                    “{active.comment}”
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-4">
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-sm font-semibold ring-1 ring-white/20"
                      aria-hidden="true"
                    >
                      {initials(active.patientName)}
                    </span>
                    <span>
                      <span className="block font-semibold">{active.patientName}</span>
                      <span className="block text-sm text-white/60">
                        {active.locality} · {active.serviceType}
                      </span>
                    </span>
                  </figcaption>
                </motion.figure>
              )}
            </AnimatePresence>
          </div>
          <div className="relative mt-10 flex items-center justify-between border-t border-white/10 pt-6">
            <p className="text-sm font-medium text-white/70">
              Featured review <span className="text-white font-semibold">{(current % spotlightItems.length) + 1}</span> of{' '}
              {spotlightItems.length}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => go(-1)}
                className="flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-white/25 hover:bg-white/10 cursor-pointer"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                className="flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-white/25 hover:bg-white/10 cursor-pointer"
                aria-label="Next testimonial"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </Section>

      <Section size="md" className="pt-0">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-ink-900">
              All Google Maps positive reviews ({filteredItems.length})
            </h2>
            <p className="mt-1 text-sm text-ink-500">
              Listed verbatim with the reviewer&apos;s exact name and review text from Google Maps ({GOOGLE_MAPS_RATING_SUMMARY.positiveReviews} total 4★ &amp; 5★ ratings including star-only ratings).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {([
              { id: 'all', label: `All (${allItems.length})` },
              { id: 5, label: `5 ★ (${allItems.filter(t => (t.rating ?? 5) === 5).length})` },
              { id: 4, label: `4 ★ (${allItems.filter(t => t.rating === 4).length})` },
            ] as const).map(tab => {
              const selected = starFilter === tab.id;
              return (
                <button
                  key={String(tab.id)}
                  type="button"
                  onClick={() => setStarFilter(tab.id)}
                  className={cn(
                    'h-9 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer',
                    selected
                      ? 'bg-ink-800 text-white'
                      : 'border border-line bg-white text-ink-700 hover:border-ink-300'
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 max-w-md">
          <label htmlFor="review-search" className="sr-only">
            Search reviews by reviewer name or keyword
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
            <input
              id="review-search"
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search by reviewer name or keyword (e.g. Dr. Ajit, NICU, pathology)…"
              className="field-control pl-10"
            />
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-line bg-white p-10 text-center text-sm text-ink-500">
            No reviews matched &ldquo;{query}&rdquo;. Clear the search box to view all {allItems.length} Google Maps reviews.
          </div>
        ) : (
          <div className="mt-8 columns-1 gap-5 md:columns-2 lg:columns-3 [&>*]:mb-5">
            {filteredItems.map(t => (
              <div key={t.id} className="break-inside-avoid">
                <figure className="rounded-3xl border border-line bg-white p-6 shadow-soft">
                  <div className="flex items-center justify-between gap-2">
                    <StarRow count={t.rating ?? 5} size="sm" />
                    <span className="text-[11px] font-medium text-ink-400">{t.date || 'Google Maps'}</span>
                  </div>
                  <blockquote className="mt-3 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-700">
                    “{t.comment}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-800"
                      aria-hidden="true"
                    >
                      {initials(t.patientName)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink-900">{t.patientName}</span>
                      <span className="block text-[12px] text-ink-500">{t.locality}</span>
                    </span>
                  </figcaption>
                </figure>
              </div>
            ))}
          </div>
        )}
      </Section>

      <CtaBand />
    </>
  );
};
