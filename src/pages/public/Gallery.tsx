import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Camera, CheckCircle2, ChevronLeft, ChevronRight, Expand, Heart, Newspaper, X } from 'lucide-react';
import { StaggerContainer, StaggerItem } from '../../components/motion';
import { PageHero, Section } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';
import { LittleSmilesSection } from '../../components/site/LittleSmilesSection';
import type { GalleryItem } from '../../data/hospitalGallery';
import { useHospitalGallery } from '../../hooks/useHospitalGallery';
import { allLittleSmilesItems } from '../../data/littleSmiles';
import { cn } from '../../lib/cn';

const HeroPhotoCarousel: React.FC<{ items: GalleryItem[]; onOpenItem: (id: string, trigger: HTMLElement) => void; dialogOpen: boolean }> = ({ items, onOpenItem, dialogOpen }) => {
  const [slide, setSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [desktop, setDesktop] = useState(() => window.matchMedia('(min-width: 48rem)').matches);
  const prefersReducedMotion = useReducedMotion();

  const heroSlides = items.filter(item => item.imageSrc);
  const total = heroSlides.length;
  const current = heroSlides[slide % total];

  useEffect(() => {
    const query = window.matchMedia('(min-width: 48rem)');
    const sync = () => setDesktop(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const autoplay = desktop && !prefersReducedMotion;
  useEffect(() => {
    if (!autoplay || hovered || focused || dialogOpen || total <= 1) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setSlide(prev => (prev + 1) % total);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [autoplay, hovered, focused, dialogOpen, total]);

  const goTo = (nextIdx: number, dir: number) => {
    setDirection(dir);
    setSlide((nextIdx + total) % total);
  };

  return (
    <div
      className="mobile-photo-frame group relative h-[clamp(185px,54vw,290px)] w-full overflow-hidden rounded-3xl bg-ink-900 md:h-[clamp(240px,39svh,365px)] md:rounded-[28px] md:shadow-lift md:ring-1 md:ring-ink-900/10"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Satya Hospital photo highlights"
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={current.id}
          custom={direction}
          variants={
            !desktop || prefersReducedMotion
              ? {
                  enter: { opacity: 0 },
                  center: { opacity: 1 },
                  exit: { opacity: 0 },
                }
              : {
                  enter: (dir: number) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0.4 }),
                  center: { x: 0, opacity: 1 },
                  exit: (dir: number) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0.4 }),
                }
          }
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: prefersReducedMotion ? 0 : desktop ? 0.55 : 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <img
            src={current.imageSrc}
            alt={current.imageAlt || current.title}
            loading={slide === 0 ? 'eager' : 'lazy'}
            decoding="async"
            style={{ objectPosition: current.imagePosition || 'center' }}
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-[4000ms] md:motion-safe:group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/25 to-ink-950/10"
          />
        </motion.div>
      </AnimatePresence>

      {/* Top bar: counter & expand button */}
      <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-950/55 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md ring-1 ring-white/15">
          <span className="h-1.5 w-1.5 rounded-full bg-leaf-400" aria-hidden="true" />
          {slide + 1} / {total}
        </span>
        <button
          type="button"
          onClick={event => onOpenItem(current.id, event.currentTarget)}
          aria-label={`Inspect ${current.title}`}
          className="flex size-11 items-center justify-center rounded-full bg-ink-950/70 text-white transition hover:bg-white hover:text-ink-900 cursor-pointer md:size-8"
        >
          <Expand className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Prev / Next arrows */}
      <button
        type="button"
        onClick={() => goTo(slide - 1, -1)}
        aria-label="Previous highlight photo"
        className="absolute left-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink-950/70 text-white transition-colors hover:bg-white hover:text-ink-900 cursor-pointer md:left-3 md:size-9 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => goTo(slide + 1, 1)}
        aria-label="Next highlight photo"
        className="absolute right-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink-950/70 text-white transition-colors hover:bg-white hover:text-ink-900 cursor-pointer md:right-3 md:size-9 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Bottom caption & slide indicators */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-6">
        <button
          type="button"
          onClick={event => onOpenItem(current.id, event.currentTarget)}
          className="block w-full text-left cursor-pointer"
        >
          <p className="hidden text-[11px] font-semibold uppercase tracking-wider text-brand-300 md:block">
            {current.categoryLabel}
          </p>
          <p className="mt-1 line-clamp-1 text-base font-semibold tracking-tight text-white sm:text-lg">
            {current.title}
          </p>
        </button>
        <div className="mt-3 hidden items-center gap-3 md:flex">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/25" aria-hidden="true">
            <div
              className="h-full rounded-full bg-white motion-safe:transition-[width] motion-safe:duration-300"
              style={{ width: `${((slide + 1) / total) * 100}%` }}
            />
          </div>
          {autoplay && <span className="shrink-0 text-[11px] font-medium text-white/80">Auto-sliding</span>}
        </div>
      </div>
    </div>
  );
};

const tabs = [
  { id: 'all', label: 'All areas' },
  { id: 'children', label: `Little smiles (${allLittleSmilesItems.length})` },
  { id: 'chambers', label: 'OPD & dentistry' },
  { id: 'pathology', label: 'Pathology lab' },
  { id: 'daycare', label: 'NICU, ICU & OT' },
  { id: 'reception', label: 'Reception & campus' },
];

const validTabIds = new Set(tabs.map(t => t.id));

const photoSurfaces: Record<GalleryItem['category'], string> = {
  campus: 'sky',
  reception: 'sky',
  chambers: 'peach',
  daycare: 'sage',
  pathology: 'rose',
};

export const Gallery: React.FC = () => {
  const galleryItems = useHospitalGallery();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [category, setCategory] = useState(() =>
    initialTab && validTabIds.has(initialTab) ? initialTab : 'all'
  );
  const [index, setIndex] = useState<number | null>(null);
  const [pressOpen, setPressOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && validTabIds.has(t) && t !== category) {
      setCategory(t);
      setIndex(null);
    }
  }, [searchParams, category]);

  const selectCategory = (next: string) => {
    setCategory(next);
    setIndex(null);
    if (next === 'all') {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('tab');
      setSearchParams(nextParams, { replace: true });
    } else {
      setSearchParams({ tab: next }, { replace: true });
    }
  };

  const items = category === 'all' ? galleryItems : galleryItems.filter(i => i.category === category || (category === 'reception' && i.category === 'campus'));
  const active = index !== null ? items[index] : null;
  const isOpen = index !== null;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIndex(null);
      if (e.key === 'ArrowRight') setIndex(i => (i === null ? 0 : (i + 1) % items.length));
      if (e.key === 'ArrowLeft') setIndex(i => (i === null ? 0 : (i - 1 + items.length) % items.length));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      lastTrigger.current?.focus();
    };
  }, [isOpen, items.length]);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Gallery' }]}
        mobileTone="sage"
        desktopTone="rose"
        eyebrow="Visual tour"
        title="Inside Satya Hospital"
        description="Explore the reception and waiting areas, outpatient consultation rooms, dental suite, NICU and pathology laboratory at Satya Hospital."
        asideWide
        aside={
          <HeroPhotoCarousel
            items={galleryItems}
            dialogOpen={isOpen}
            onOpenItem={(id, trigger) => {
              lastTrigger.current = trigger;
              setCategory('all');
              const idx = galleryItems.findIndex(item => item.id === id);
              if (idx !== -1) setIndex(idx);
            }}
          />
        }
      />

      <Section size="md" className="max-md:pt-5 md:pt-8">
        <div role="tablist" aria-label="Gallery areas" className="desktop-filter-bar flex flex-wrap gap-1.5 md:gap-2">
          {tabs.map(t => {
            const on = t.id === category;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={on}
                onClick={() => selectCategory(t.id)}
                className={cn(
                  'relative min-h-11 rounded-full px-3 text-[13px] font-semibold transition-colors cursor-pointer md:min-h-10 md:px-4 md:text-sm md:font-medium',
                  on ? 'text-white' : 'bg-brand-50 text-ink-700 md:border md:border-line md:bg-white hover:border-ink-300'
                )}
              >
                {on && <motion.span layoutId={prefersReducedMotion ? undefined : 'gal-pill'} className="absolute inset-0 rounded-full bg-brand-800 md:bg-ink-800" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </div>

        {category === 'children' ? (
          <div className="mt-6">
            <div className="mb-5 rounded-3xl border border-[#f0d8c3] bg-gradient-to-r from-[#fff8f1] via-[#fffdf9] to-[#f2f8ed] px-5 py-4 sm:px-7 sm:py-5">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a4d1e]">
                <Heart className="h-3.5 w-3.5 fill-current text-rose-500" aria-hidden="true" />
                Little smiles · Satya Pediatrics
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink-900 sm:text-2xl">
                Tiny visits, happy memories
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-600">
                Real moments of infants and children visiting Dr. Ajeet Singh and our pediatric team — including our adorable Junior Doctor check-up video. Tap any card to view full-size.
              </p>
            </div>
            <LittleSmilesSection variant="grid" />
          </div>
        ) : (
          <StaggerContainer key={category} className="mt-4 grid grid-cols-2 gap-3 md:mt-6 md:auto-rows-[245px] md:gap-5 lg:grid-cols-3 lg:auto-rows-[238px]" staggerDelay={0.015} viewportMargin="0px">
          {items.map((item, i) => {
            const feature = Boolean(item.imageSrc) && i === 0;
            return (
              <StaggerItem key={item.id} distance={10} className={cn('min-w-0 h-full', feature && 'lg:col-span-2 lg:row-span-2')}>
                <button
                  type="button"
                  onClick={e => {
                    lastTrigger.current = e.currentTarget;
                    setIndex(i);
                  }}
                  data-tone={photoSurfaces[item.category]}
                  className="desktop-gallery-photo mobile-photo-frame group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-3xl text-left motion-safe:transition-transform motion-safe:active:scale-[0.98]"
                  aria-label={`View ${item.title}`}
                >
                  <div className="desktop-gallery-media relative aspect-[4/3] w-full shrink-0 overflow-hidden md:aspect-auto">
                    {item.imageSrc ? (
                      <>
                          <img
                            src={item.imageSrc}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            style={{ objectPosition: item.imagePosition }}
                            className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.03]"
                          />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-leaf-50">
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_center,var(--color-ink-200)_1px,transparent_1px)] [background-size:18px_18px]"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 top-[40%] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-card ring-1 ring-line"
                        >
                          {item.icon}
                        </span>
                        <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-ink-500 ring-1 ring-line">
                          <Camera className="h-3 w-3" aria-hidden="true" /> Photo coming soon
                        </span>
                      </div>
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1.5 right-2 flex size-7 items-center justify-center rounded-full bg-white/95 text-ink-800 md:bottom-auto md:left-4 md:right-auto md:top-4 md:size-9 md:opacity-0 md:shadow-soft md:transition-opacity md:group-hover:opacity-100 md:group-focus-visible:opacity-100"
                    >
                      <Expand className="size-3.5 md:size-4" />
                    </span>
                  </div>
                  <div className="desktop-gallery-caption w-full p-2.5 text-ink-900">
                    <p className={cn('truncate text-xs font-medium', item.imageSrc ? 'text-ink-700' : 'text-leaf-700')}>{item.categoryLabel}</p>
                    <p className={cn('mt-1 text-sm font-bold leading-snug tracking-tight md:font-semibold', feature ? 'md:text-2xl' : 'md:text-[17px]')}>{item.title}</p>
                  </div>
                </button>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
        )}

        {category === 'all' && (
          <div id="little-smiles" className="mt-12 border-t border-line pt-10 md:mt-14 md:pt-12">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-[#fff2e6] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a4d1e] ring-1 ring-[#f0d8c3]">
                  <Heart className="h-3 w-3 fill-current text-rose-500" aria-hidden="true" />
                  Little smiles · Satya Pediatrics
                </p>
                <h2 className="display-2 mt-3">Tiny visits, happy memories</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-600">
                  Real photographs and a short Junior Doctor video from our pediatric chamber, growth checks, and recovery ward — framed cleanly so every smile shines.
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectCategory('children')}
                className="shrink-0 cursor-pointer self-start rounded-full border border-line-strong bg-white px-4 py-2 text-sm font-semibold text-ink-800 hover:bg-ink-50 sm:self-auto"
              >
                Focus on Little smiles ({allLittleSmilesItems.length})
              </button>
            </div>
            <LittleSmilesSection variant="grid" />
          </div>
        )}

        {category === 'all' && (
          <div id="community-press" className="mt-12 border-t border-line pt-10 md:mt-14 md:pt-12">
            <div className="grid grid-cols-1 gap-6 overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-7 lg:grid-cols-12 lg:items-center lg:gap-8">
              <button
                type="button"
                onClick={() => setPressOpen(true)}
                aria-label="Inspect newspaper article: 45 patients were examined in the free health camp"
                className="group relative overflow-hidden rounded-2xl border border-line bg-ink-50 p-2 text-left cursor-pointer lg:col-span-5"
              >
                <img
                  src="/images/press/shivkuti-health-camp.jpg"
                  alt="Newspaper clipping: 45 patients were examined in the free health camp at Shivkuti Police Station by Satya Hospital Teliarganj and Satya Care Foundation"
                  className="mx-auto max-h-80 w-full rounded-xl object-contain motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.02]"
                  loading="lazy"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-ink-900/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm"
                >
                  <Expand className="size-3.5" /> Read clipping
                </span>
              </button>

              <div className="lg:col-span-7">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-800 ring-1 ring-brand-200/70">
                  <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
                  In the news · Community outreach
                </p>
                <h2 className="mt-3 text-2xl font-semibold leading-snug tracking-tight text-ink-900 sm:text-[1.75rem]">
                  45 patients were examined in the free health camp
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
                  A free health camp was organized on Tuesday at <strong className="font-semibold text-ink-900">Shivkuti Police Station</strong> by <strong className="font-semibold text-ink-900">Satya Hospital Teliarganj</strong> (run by <strong className="font-semibold text-ink-900">Satya Care Foundation</strong>). Policemen from nearby stations and outposts received free sugar, breathing, blood, and heart checkups along with free blood tests and diet/medicine guidance.
                </p>
                <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm text-ink-700 sm:grid-cols-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />
                    <span>45 policemen examined (8:00 AM – 12:00 noon)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />
                    <span>Free sugar, blood, breathing &amp; heart checks</span>
                  </li>
                  <li className="flex items-start gap-2 sm:col-span-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />
                    <span>Team: Dr. Malvika Singh (Dental Surgeon), Dr. Ajeet Singh, dietician Swati Singh, Krishna Sharma &amp; Sunil Yadav</span>
                  </li>
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to="/news"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full bg-brand-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
                  >
                    Read full article <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPressOpen(true)}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-white px-4 text-sm font-semibold text-ink-800 hover:bg-ink-50"
                  >
                    Zoom clipping
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </Section>

      {createPortal(
        <AnimatePresence>
          {pressOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] flex items-center justify-center bg-ink-950/85 p-4 backdrop-blur-sm sm:p-6"
              onClick={() => setPressOpen(false)}
              onKeyDown={e => {
                if (e.key === 'Escape') setPressOpen(false);
              }}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Free health camp newspaper article"
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
                onClick={e => e.stopPropagation()}
                className="relative max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-4 shadow-float sm:p-6"
              >
                <button
                  type="button"
                  autoFocus
                  onClick={() => setPressOpen(false)}
                  className="absolute right-4 top-4 z-10 flex size-10 items-center justify-center rounded-full bg-white/95 text-ink-800 shadow-soft hover:bg-ink-100 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
                <img
                  src="/images/press/shivkuti-health-camp.jpg"
                  alt="Newspaper clipping: 45 patients were examined in the free health camp at Shivkuti Police Station"
                  className="mx-auto w-full rounded-2xl object-contain"
                />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
                  <p className="text-sm font-medium text-ink-700">Shivkuti Police Station · Satya Care Foundation</p>
                  <Link
                    to="/news"
                    onClick={() => setPressOpen(false)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
                  >
                    Open in News <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {createPortal(
        <AnimatePresence>
          {active && index !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] flex items-end justify-center bg-ink-950/80 backdrop-blur-sm sm:items-center sm:p-6"
              onClick={() => setIndex(null)}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={active.title}
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={e => e.stopPropagation()}
                className="relative max-h-[94dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-float max-md:bg-(--mobile-canvas) sm:rounded-3xl"
              >
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setIndex(null)}
                  className="absolute right-4 top-4 z-10 flex size-11 items-center justify-center rounded-full bg-white/90 text-ink-800 shadow-soft hover:bg-white cursor-pointer md:size-10"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
                {active.imageSrc ? (
                  <img src={active.imageSrc} alt={active.imageAlt ?? active.title} className="h-[min(54dvh,34rem)] w-full bg-ink-100 object-contain" />
                ) : (
                  <div className="flex aspect-[16/7] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-brand-50 to-leaf-50">
                    <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-card ring-1 ring-line" aria-hidden="true">
                      {active.icon}
                    </span>
                    <span className="text-xs font-medium text-ink-500">Photograph coming soon</span>
                  </div>
                )}
                <div className="p-6 sm:p-8">
                  <p className="text-sm font-medium text-leaf-700">
                    {active.categoryLabel} · {active.roomInfo}
                  </p>
                  <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink-900">{active.title}</h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-600">{active.description}</p>
                  {active.id === 'gal-directory' && (
                    <Link to="/doctors" className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">
                      Check current doctor availability
                    </Link>
                  )}
                  {active.equipment && (
                    <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {active.equipment.map(eq => (
                        <li key={eq} className="flex items-center gap-2.5 text-sm text-ink-700">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />
                          {eq}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIndex((index - 1 + items.length) % items.length)}
                        className="flex size-11 items-center justify-center rounded-full bg-brand-100 text-brand-900 hover:border-ink-400 cursor-pointer md:size-10 md:border md:border-line-strong md:bg-white md:text-ink-700"
                        aria-label="Previous"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIndex((index + 1) % items.length)}
                        className="flex size-11 items-center justify-center rounded-full bg-brand-100 text-brand-900 hover:border-ink-400 cursor-pointer md:size-10 md:border md:border-line-strong md:bg-white md:text-ink-700"
                        aria-label="Next"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>
                    <span className="text-sm tabular-nums text-ink-500">
                      {index + 1} of {items.length}
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      <CtaBand />
    </>
  );
};
