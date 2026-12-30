import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, Pause, Play, Quote, Search, Star } from 'lucide-react';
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

const SLIDE_INTERVAL_MS = 4000;

export const Testimonials: React.FC = () => {
  const reduce = useReducedMotion();
  const [extraApproved, setExtraApproved] = useState<PatientTestimonial[]>([]);
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );
  const [pointerInside, setPointerInside] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const [starFilter, setStarFilter] = useState<'all' | 5 | 4>('all');
  const [query, setQuery] = useState('');
  const carouselRef = useRef<HTMLDivElement>(null);

  // Merge any genuinely new admin-approved DB testimonials without letting legacy seed rows hide Google Maps reviews.
  useEffect(() => {
    let alive = true;
    supabaseService.getApprovedTestimonials().then(rows => {
      if (!alive || !rows || rows.length === 0) return;
      const customRows = rows.filter(
        r => r.websiteManaged || (
          !LEGACY_SEED_NAMES.has(r.patientName.trim().toLowerCase()) &&
          !/civil lines/i.test(r.locality || '')
        )
      );
      if (customRows.length > 0) {
        setExtraApproved(customRows);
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

  // Continuous carousel cycles sequentially through every positive (4★/5★) testimonial on the site.
  const carouselItems = useMemo(
    () => allItems.filter(t => (t.rating ?? 5) >= 4),
    [allItems]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter(t => {
      if (starFilter !== 'all' && t.rating !== starFilter) return false;
      if (!q) return true;
      return (
        t.patientName.toLowerCase().includes(q) ||
        t.comment.toLowerCase().includes(q) ||
        t.locality.toLowerCase().includes(q)
      );
    });
  }, [allItems, starFilter, query]);

  const totalSlides = carouselItems.length;
  const activeIndex = totalSlides > 0 ? current % totalSlides : 0;
  const active = carouselItems[activeIndex];
  const isAutoSliding = totalSlides > 1 && !reduce && !paused && visible && tabVisible && !pointerInside && !focusInside;

  const go = useCallback(
    (dir: 1 | -1) => {
      if (totalSlides <= 1) return;
      setDirection(dir);
      setCurrent(c => (c + dir + totalSlides) % totalSlides);
    },
    [totalSlides]
  );

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    const onVisibilityChange = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (!isAutoSliding) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setCurrent(c => (c + 1) % totalSlides);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isAutoSliding, totalSlides, current]);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Testimonials' }]}
        desktopTone="rose"
        eyebrow="Patient experiences"
        title="What families say about Satya Hospital"
        description="Read patient testimonials and reviews shared on Google Maps."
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
              <span className="shrink-0 rounded-2xl bg-leaf-50 px-3.5 py-2 text-right ring-1 ring-inset ring-leaf-200">
                <span className="block text-lg font-bold text-leaf-700">
                  {GOOGLE_MAPS_RATING_SUMMARY.positiveReviews}
                </span>
                <span className="block whitespace-nowrap text-[11px] font-medium text-leaf-700">Positive (4★–5★)</span>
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

      <Section size="sm" className="py-6 sm:py-8">
        <div
          ref={carouselRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Positive patient reviews carousel"
          onPointerEnter={e => {
            if (e.pointerType === 'mouse') setPointerInside(true);
          }}
          onPointerLeave={() => setPointerInside(false)}
          onFocusCapture={() => setFocusInside(true)}
          onBlurCapture={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) setFocusInside(false);
          }}
          onKeyDown={e => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              go(-1);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              go(1);
            }
          }}
          className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-ink-800 px-5 py-4 text-white shadow-card sm:px-8 sm:py-5"
        >
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-brand-500/20 blur-3xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Quote className="h-5 w-5 text-brand-300" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-200">
                Positive reviews
              </span>
            </div>
            {active?.rating && <StarRow count={active.rating} size="sm" />}
          </div>

          <div
            className="relative mt-3 min-h-[124px] overflow-hidden sm:min-h-[108px]"
            aria-live={isAutoSliding ? 'off' : 'polite'}
          >
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              {active && (
                <motion.figure
                  key={active.id}
                  custom={direction}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? 32 : -32 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? -32 : 32 }}
                  transition={{ duration: reduce ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="flex h-full flex-col justify-between"
                >
                  <blockquote className="line-clamp-3 text-[15px] font-medium leading-relaxed tracking-[-0.01em] text-white/95 sm:text-[17px] sm:leading-[1.5]">
                    “{active.comment}”
                  </blockquote>
                  <figcaption className="mt-3 flex items-center gap-2.5">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-semibold ring-1 ring-white/20"
                      aria-hidden="true"
                    >
                      {initials(active.patientName)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold leading-tight">{active.patientName}</span>
                      <span className="block truncate text-xs text-white/60">
                        {active.locality} · {active.serviceType}
                      </span>
                    </span>
                  </figcaption>
                </motion.figure>
              )}
            </AnimatePresence>
          </div>

          <div className="relative mt-3.5 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-white/70">
              <span className="tabular-nums">
                Review <span className="font-semibold text-white">{totalSlides > 0 ? activeIndex + 1 : 0}</span> of{' '}
                {totalSlides}
              </span>
              {!reduce && totalSlides > 1 && (
                <span className="inline-flex items-center gap-1.5 text-[11px] text-white/55">
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      isAutoSliding ? 'bg-leaf-400' : 'bg-white/35'
                    )}
                    aria-hidden="true"
                  />
                  {paused ? 'Paused' : pointerInside || focusInside ? 'Hold' : 'Auto-sliding'}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {!reduce && totalSlides > 1 && (
                <button
                  type="button"
                  onClick={() => setPaused(p => !p)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ring-1 ring-white/20 transition-colors hover:bg-white/10 focus-visible:outline-white"
                  aria-label={paused ? 'Play testimonials carousel' : 'Pause testimonials carousel'}
                >
                  {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
                </button>
              )}
              <button
                type="button"
                onClick={() => go(-1)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ring-1 ring-white/20 transition-colors hover:bg-white/10 focus-visible:outline-white"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ring-1 ring-white/20 transition-colors hover:bg-white/10 focus-visible:outline-white"
                aria-label="Next testimonial"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {!reduce && totalSlides > 1 && (
            <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10" aria-hidden="true">
              <motion.div
                key={`${active?.id ?? 'none'}-${isAutoSliding ? 'run' : 'stop'}`}
                className="h-full origin-left bg-brand-300/80"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: isAutoSliding ? 1 : 0 }}
                transition={{ duration: isAutoSliding ? SLIDE_INTERVAL_MS / 1000 : 0.2, ease: 'linear' }}
              />
            </div>
          )}
        </div>
      </Section>

      <Section size="md" className="pt-0">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-ink-900">
              Reviews and testimonials ({filteredItems.length})
            </h2>
            <p className="mt-1 text-sm text-ink-500">
              Browse Google Maps reviews and testimonials published by the hospital.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {([
              { id: 'all', label: `All (${allItems.length})` },
              { id: 5, label: `5 ★ (${allItems.filter(t => t.rating === 5).length})` },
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
              placeholder="Search by reviewer name or keyword (e.g. Dr. Ajeet, NICU, pathology)…"
              className="field-control pl-10"
            />
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-line bg-white p-10 text-center text-sm text-ink-500">
            No reviews matched &ldquo;{query}&rdquo;. Clear the search box to view all {allItems.length} reviews and testimonials.
          </div>
        ) : (
          <div className="mt-8 columns-1 gap-5 md:columns-2 lg:columns-3 [&>*]:mb-5">
            {filteredItems.map(t => (
              <div key={t.id} className="break-inside-avoid">
                <figure className="rounded-3xl border border-line bg-white p-6 shadow-soft">
                  <div className="flex items-center justify-between gap-2">
                    {t.rating && <StarRow count={t.rating} size="sm" />}
                    <span className="text-[11px] font-medium text-ink-500">{t.date || 'Hospital testimonial'}</span>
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
