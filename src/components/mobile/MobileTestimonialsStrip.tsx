import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play, Quote, Star } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { googleMapsPositiveReviews } from '../../data/googleReviews';
import { cn } from '../../lib/cn';

function initials(name: string) {
  const parts = name
    .replace(/^(Dr|Mohd)\.?\s*/i, '')
    .split(/[\s.()]+/)
    .filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map(p => Array.from(p)[0] || '')
      .join('')
      .toUpperCase() || '★'
  );
}

/** Smoothly auto-scrolling mobile testimonials strip backed by verified Google Maps positive reviews. */
export const MobileTestimonialsStrip: React.FC = () => {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [visible, setVisible] = useState(false);

  // Pick a varied set of crisp positive reviews for smooth continuous mobile scrolling
  const reviews = useMemo(() => {
    const detailed = googleMapsPositiveReviews.filter(r => r.comment.trim().length >= 35 && r.comment.trim().length <= 240);
    return (detailed.length >= 12 ? detailed : googleMapsPositiveReviews).slice(0, 18);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || reduce || paused || touching || !visible) return;
    const timer = window.setInterval(() => {
      const cardWidth = 278 + 12; // card width + gap
      const nearEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 20;
      if (nearEnd) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: cardWidth, behavior: 'smooth' });
      }
    }, 3400);
    return () => window.clearInterval(timer);
  }, [reduce, paused, touching, visible]);

  return (
    <section className="mt-8" aria-labelledby="m-testimonials">
      <div className="container-page flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-700">
            Patient voices
          </p>
          <h2 id="m-testimonials" className="mt-0.5 text-[1.35rem] font-extrabold leading-tight tracking-tight text-ink-900">
            Trusted by families
          </h2>
        </div>
        {!reduce && (
          <button
            type="button"
            onClick={() => setPaused(p => !p)}
            aria-label={paused ? 'Resume testimonials scroll' : 'Pause testimonials scroll'}
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink-700 shadow-soft"
          >
            {paused ? <Play className="ml-0.5 size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
          </button>
        )}
      </div>

      <div
        ref={trackRef}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => setTouching(false)}
        onTouchCancel={() => setTouching(false)}
        onMouseEnter={() => setTouching(true)}
        onMouseLeave={() => setTouching(false)}
        className="mt-3.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {reviews.map((review, i) => {
          const tones = [
            'bg-[#eef6fb] border-[#cfe3ef]',
            'bg-[#eff6e8] border-[#cfe2be]',
            'bg-[#fff4e6] border-[#f0d8bd]',
            'bg-[#fcf0f2] border-[#edd0d6]',
          ];
          return (
            <figure
              key={review.id}
              className={cn(
                'flex w-[278px] shrink-0 snap-start flex-col justify-between rounded-3xl border p-4 shadow-soft',
                tones[i % tones.length]
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-0.5 text-amber-500" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, s) => (
                      <Star key={s} className="size-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </span>
                  <Quote className="size-4 text-ink-400/70" aria-hidden="true" />
                </div>
                <blockquote className="mt-2.5 line-clamp-3 text-[13.5px] leading-relaxed text-ink-800">
                  “{review.comment}”
                </blockquote>
              </div>
              <figcaption className="mt-3.5 flex items-center gap-2.5 border-t border-black/5 pt-2.5">
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-ink-800 shadow-soft"
                  aria-hidden="true"
                >
                  {initials(review.reviewerName)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[12.5px] font-bold text-ink-900">
                    {review.reviewerName}
                  </span>
                  <span className="block truncate text-[11px] text-ink-600">
                    Google Maps · {review.relativeTime}
                  </span>
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      <div className="container-page mt-1">
        <Link
          to="/testimonials"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-brand-800 underline underline-offset-4"
        >
          Read all {googleMapsPositiveReviews.length} Google Maps positive reviews
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
};
