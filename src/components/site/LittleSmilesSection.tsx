import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  allLittleSmilesItems,
  littleSmilePhotos,
  littleSmileVideo,
  type LittleSmileItem,
} from '../../data/littleSmiles';
import { cn } from '../../lib/cn';
import { ScrollReveal } from '../motion';
import { Section } from './Section';

const toneClasses: Record<LittleSmileItem['tone'], { card: string; badge: string }> = {
  peach: { card: 'bg-[#fff2e6] ring-[#f1d5bc]', badge: 'bg-white/90 text-[#7c4318]' },
  sky: { card: 'bg-[#eaf4fb] ring-[#cbe0ef]', badge: 'bg-white/90 text-[#184c6b]' },
  sage: { card: 'bg-[#edf5e5] ring-[#cfe0bd]', badge: 'bg-white/90 text-[#2e5a23]' },
  rose: { card: 'bg-[#fbeff1] ring-[#ecd0d5]', badge: 'bg-white/90 text-[#743442]' },
};

const AUTO_SLIDE_MS = 4200;

interface LittleSmilesLightboxProps {
  items: LittleSmileItem[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
  returnFocusRef: React.MutableRefObject<HTMLElement | null>;
}

const LittleSmilesLightbox: React.FC<LittleSmilesLightboxProps> = ({
  items,
  index,
  onClose,
  onChangeIndex,
  returnFocusRef,
}) => {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const active = index !== null ? items[index] : null;
  const isOpen = index !== null;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      returnFocusRef.current?.focus();
    };
  }, [isOpen, returnFocusRef]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onChangeIndex((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, index, items.length, onClose, onChangeIndex]);

  return createPortal(
    <AnimatePresence>
      {active && index !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-ink-950/85 backdrop-blur-sm sm:items-center sm:p-5"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
            initial={{ opacity: 0, y: reduce ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 10 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={e => e.stopPropagation()}
            className="relative grid max-h-[92dvh] w-full max-w-4xl overflow-hidden rounded-t-3xl bg-white shadow-float sm:grid-cols-[minmax(0,1.25fr)_minmax(240px,0.85fr)] sm:rounded-3xl"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3.5 top-3.5 z-10 flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/95 text-ink-900 shadow-soft ring-1 ring-black/5 hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center justify-center bg-ink-950">
              {active.kind === 'video' && active.videoSrc ? (
                <video
                  key={active.id}
                  src={active.videoSrc}
                  poster={active.posterSrc}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[62dvh] w-full object-contain sm:max-h-[82dvh]"
                />
              ) : (
                <img
                  src={active.imageSrc}
                  alt={active.imageAlt}
                  className="max-h-[62dvh] w-full object-contain sm:max-h-[82dvh]"
                />
              )}
            </div>

            <div className="flex flex-col justify-between p-5 sm:p-7">
              <div>
                <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ring-inset', toneClasses[active.tone].card, 'text-ink-800')}>
                  <Heart className="h-3 w-3 text-rose-500 fill-current" aria-hidden="true" />
                  {active.tag}
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-ink-900 sm:text-2xl">
                  {active.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-600 sm:text-[15px]">
                  {active.caption}
                </p>
                <p className="mt-4 text-xs text-ink-400">
                  Captured at Satya Hospital &amp; Pathology, Teliarganj, Prayagraj.
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeIndex((index - 1 + items.length) % items.length)}
                    aria-label="Previous moment"
                    className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-white text-ink-800 hover:bg-ink-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeIndex((index + 1) % items.length)}
                    aria-label="Next moment"
                    className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-white text-ink-800 hover:bg-ink-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <span className="text-xs font-medium tabular-nums text-ink-500">
                  {index + 1} / {items.length}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

const JuniorDoctorVideoCard: React.FC<{
  onExpand: (trigger: HTMLElement) => void;
  className?: string;
}> = ({ onExpand, className }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  return (
    <div
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-[26px] bg-ink-900 shadow-card ring-1 ring-ink-900/10',
        className
      )}
    >
      <div className="relative aspect-[3/4] w-full flex-1 overflow-hidden bg-ink-900">
        <video
          ref={videoRef}
          src={littleSmileVideo.videoSrc}
          poster={littleSmileVideo.posterSrc}
          muted={muted}
          playsInline
          loop
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onClick={togglePlay}
          className="h-full w-full cursor-pointer object-cover object-top"
          aria-label="Junior doctor check-up video with Dr. Ajeet Singh"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink-950/90 via-ink-950/35 to-transparent"
        />

        {/* Top pills */}
        <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-950/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md ring-1 ring-white/15">
            <Heart className="h-3 w-3 text-rose-300 fill-current" aria-hidden="true" />
            OPD video · {littleSmileVideo.duration}
          </span>
          <button
            type="button"
            onClick={e => onExpand(e.currentTarget)}
            aria-label="Open junior doctor video in full view"
            className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-ink-950/60 text-white backdrop-blur-md ring-1 ring-white/15 transition hover:bg-white hover:text-ink-900"
          >
            <Expand className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Center play button when paused */}
        {!playing && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label="Play junior doctor check-up video"
            className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/95 text-brand-800 shadow-lift transition hover:scale-105"
          >
            <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
          </button>
        )}

        {/* Bottom caption & controls */}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-200">
              Featured moment
            </p>
            <p className="mt-0.5 text-base font-semibold leading-snug">
              {littleSmileVideo.title}
            </p>
            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-white/75">
              Our little visitor checks Dr. Ajeet Singh’s heartbeat.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {playing && (
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute video' : 'Mute video'}
                className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md ring-1 ring-white/25 hover:bg-white/25"
              >
                {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
              </button>
            )}
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Pause video' : 'Play video'}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md ring-1 ring-white/25 hover:bg-white/25"
            >
              {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="ml-0.5 h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface LittleSmilesSectionProps {
  variant?: 'spotlight' | 'grid' | 'compact' | 'strip';
  eyebrow?: string;
  title?: string;
  description?: string;
  highlightIds?: string[];
  showGalleryLink?: boolean;
  tone?: 'plain' | 'tint' | 'mint';
  className?: string;
}

export const LittleSmilesSection: React.FC<LittleSmilesSectionProps> = ({
  variant = 'spotlight',
  eyebrow = 'Little smiles · Satya Pediatrics',
  title = 'Tiny visits, happy memories',
  description = 'Real moments from our consultation room, growth checks, and recovery milestones — where every child is met with patience, gentle care, and a smile.',
  highlightIds,
  showGalleryLink = true,
  tone = 'plain',
  className,
}) => {
  const reduce = useReducedMotion();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const photos = useMemo(() => {
    if (!highlightIds || highlightIds.length === 0) return littleSmilePhotos;
    const byId = new Map(littleSmilePhotos.map(p => [p.id, p]));
    const picked = highlightIds.map(id => byId.get(id)).filter((p): p is LittleSmileItem => Boolean(p));
    return picked.length > 0 ? picked : littleSmilePhotos;
  }, [highlightIds]);

  const lightboxItems = useMemo(
    () => (variant === 'compact' ? photos : allLittleSmilesItems),
    [variant, photos]
  );

  // Spotlight desktop carousel shows 3 crisp portrait cards per slide (5 slides across 15 photos).
  const pageSize = 3;
  const totalPages = Math.ceil(photos.length / pageSize);
  const activePage = page % Math.max(totalPages, 1);
  const visiblePhotos = photos.slice(activePage * pageSize, activePage * pageSize + pageSize);

  const canRotate = variant === 'spotlight' && totalPages > 1 && !reduce && !paused && visible && !hovered && !focused && lightboxIndex === null;

  useEffect(() => {
    if (variant !== 'spotlight') return;
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [variant]);

  useEffect(() => {
    if (!canRotate) return;
    const id = window.setInterval(() => setPage(p => (p + 1) % totalPages), AUTO_SLIDE_MS);
    return () => window.clearInterval(id);
  }, [canRotate, totalPages, page]);

  const openPhoto = useCallback(
    (itemId: string, trigger: HTMLElement) => {
      lastTriggerRef.current = trigger;
      const idx = lightboxItems.findIndex(i => i.id === itemId);
      setLightboxIndex(idx === -1 ? 0 : idx);
    },
    [lightboxItems]
  );

  if (variant === 'strip') {
    return (
      <section className={cn('mt-8 rounded-tl-[3rem] bg-[#fff4e9]', className)} aria-labelledby="m-little-smiles">
        <div className="container-page py-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#8a4d1e]">
                <Heart className="h-3 w-3 fill-current text-rose-500" aria-hidden="true" />
                Little smiles
              </p>
              <h2 id="m-little-smiles" className="mt-1 text-[1.45rem] font-extrabold leading-tight tracking-tight text-ink-900">
                {title}
              </h2>
            </div>
          </div>
          <p className="mt-1 text-sm leading-snug text-ink-700">
            Real moments from our pediatric chamber &amp; growth checks.
          </p>

          <div className="-mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {allLittleSmilesItems.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={e => openPhoto(item.id, e.currentTarget)}
                className={cn(
                  'group relative w-[168px] shrink-0 snap-start overflow-hidden rounded-2xl text-left ring-1 transition-transform active:scale-[0.98] cursor-pointer',
                  toneClasses[item.tone].card
                )}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  <img
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: item.imagePosition }}
                    className="h-full w-full object-cover"
                  />
                  {item.kind === 'video' && (
                    <span className="absolute inset-0 flex items-center justify-center bg-ink-950/25">
                      <span className="flex size-10 items-center justify-center rounded-full bg-white/95 text-brand-800 shadow-soft">
                        <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                      </span>
                    </span>
                  )}
                </div>
                <div className="p-2.5">
                  <p className="truncate text-[11px] font-medium text-ink-600">{item.tag}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs font-bold text-ink-900">{item.title}</p>
                </div>
              </button>
            ))}
          </div>

          {showGalleryLink && (
            <Link
              to="/gallery?tab=children"
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[#7c4318] underline underline-offset-4"
            >
              See all {allLittleSmilesItems.length} moments in gallery
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        <LittleSmilesLightbox
          items={lightboxItems}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
          returnFocusRef={lastTriggerRef}
        />
      </section>
    );
  }

  if (variant === 'grid') {
    return (
      <>
        <div className={cn('grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:gap-5 lg:grid-cols-4', className)}>
          {allLittleSmilesItems.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={e => openPhoto(item.id, e.currentTarget)}
              className={cn(
                'group flex h-full cursor-pointer flex-col overflow-hidden rounded-[22px] text-left ring-1 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card',
                toneClasses[item.tone].card
              )}
              aria-label={`View ${item.title}`}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-white/60">
                <img
                  src={item.imageSrc}
                  alt={item.imageAlt}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: item.imagePosition }}
                  className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
                />
                {item.kind === 'video' ? (
                  <>
                    <span className="absolute inset-0 bg-ink-950/20" aria-hidden="true" />
                    <span className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-brand-800 shadow-lift transition group-hover:scale-105">
                      <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                    </span>
                    <span className="absolute right-2.5 top-2.5 rounded-full bg-ink-950/65 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                      Video · {item.duration}
                    </span>
                  </>
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute left-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/95 text-ink-800 opacity-0 shadow-soft transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <p className="truncate text-[11px] font-semibold text-ink-600">{item.tag}</p>
                <p className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-ink-900">
                  {item.title}
                </p>
              </div>
            </button>
          ))}
        </div>

        <LittleSmilesLightbox
          items={lightboxItems}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
          returnFocusRef={lastTriggerRef}
        />
      </>
    );
  }

  if (variant === 'compact') {
    return (
      <Section size="md" tone={tone} className={className}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
              <Heart className="h-3.5 w-3.5 fill-current text-rose-500" aria-hidden="true" />
              {eyebrow}
            </p>
            <h2 className="display-2 mt-2">{title}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{description}</p>
          </div>
          {showGalleryLink && (
            <Link
              to="/gallery?tab=children"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
            >
              See all {allLittleSmilesItems.length} moments
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {photos.slice(0, 4).map(item => (
            <button
              key={item.id}
              type="button"
              onClick={e => openPhoto(item.id, e.currentTarget)}
              className={cn(
                'group flex h-full cursor-pointer flex-col overflow-hidden rounded-[22px] text-left ring-1 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card',
                toneClasses[item.tone].card
              )}
              aria-label={`View ${item.title}`}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <img
                  src={item.imageSrc}
                  alt={item.imageAlt}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: item.imagePosition }}
                  className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-3.5">
                <p className="truncate text-[11px] font-semibold text-ink-600">{item.tag}</p>
                <p className="mt-0.5 line-clamp-1 text-sm font-semibold text-ink-900">{item.title}</p>
              </div>
            </button>
          ))}
        </div>

        <LittleSmilesLightbox
          items={lightboxItems}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
          returnFocusRef={lastTriggerRef}
        />
      </Section>
    );
  }

  // Default: 'spotlight' full editorial section with featured video + sliding portrait gallery of all 15 photos
  return (
    <Section size="lg" tone={tone} className={cn('relative overflow-x-clip', className)}>
      <div
        ref={sectionRef}
        onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
        className="rounded-[32px] border border-[#f0d8c3] bg-gradient-to-br from-[#fff8f1] via-[#fffdf9] to-[#f2f8ed] p-6 shadow-soft sm:p-9 lg:p-10"
      >
        <ScrollReveal distance={12}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a4d1e] ring-1 ring-[#f0d8c3]">
                <Heart className="h-3 w-3 fill-current text-rose-500" aria-hidden="true" />
                {eyebrow}
              </p>
              <h2 className="display-2 mt-3">{title}</h2>
              <p className="mt-2.5 text-[15.5px] leading-relaxed text-ink-600">{description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {showGalleryLink && (
                <Link
                  to="/gallery?tab=children"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink-900 shadow-soft ring-1 ring-line transition hover:bg-ink-50"
                >
                  All {allLittleSmilesItems.length} moments in Gallery
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Featured Junior Doctor video */}
          <div className="mx-auto w-full max-w-[340px] lg:col-span-4 lg:mx-0 lg:max-w-none">
            <JuniorDoctorVideoCard
              onExpand={trigger => openPhoto(littleSmileVideo.id, trigger)}
            />
          </div>

          {/* Right: Auto-sliding portrait carousel showing all 15 unique photos */}
          <div className="flex flex-col justify-between lg:col-span-8">
            <div className="relative flex-1" aria-live={canRotate ? 'off' : 'polite'}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activePage}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: -20 }}
                  transition={{ duration: reduce ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className="grid h-full grid-cols-2 gap-4 sm:grid-cols-3"
                >
                  {visiblePhotos.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={e => openPhoto(item.id, e.currentTarget)}
                      className={cn(
                        'group flex h-full cursor-pointer flex-col overflow-hidden rounded-[22px] text-left ring-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-card',
                        toneClasses[item.tone].card
                      )}
                      aria-label={`View ${item.title}`}
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-white/60">
                        <img
                          src={item.imageSrc}
                          alt={item.imageAlt}
                          loading="lazy"
                          decoding="async"
                          style={{ objectPosition: item.imagePosition }}
                          className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-white/95 text-ink-800 opacity-0 shadow-soft transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                        >
                          <Expand className="h-3.5 w-3.5" />
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <div>
                          <p className="truncate text-[11px] font-semibold text-ink-600">{item.tag}</p>
                          <p className="mt-1 line-clamp-1 text-sm font-semibold text-ink-900">{item.title}</p>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-600">
                          {item.caption}
                        </p>
                      </div>
                    </button>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Carousel bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e8d9c8] pt-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium tabular-nums text-ink-600">
                  Photos {activePage * pageSize + 1}–{Math.min((activePage + 1) * pageSize, photos.length)} of{' '}
                  <strong className="font-semibold text-ink-900">{photos.length}</strong>
                </span>
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Little smiles photo pages">
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      role="tab"
                      aria-selected={i === activePage}
                      aria-label={`Show photos set ${i + 1}`}
                      onClick={() => setPage(i)}
                      className={cn(
                        'h-2 cursor-pointer rounded-full transition-all',
                        i === activePage ? 'w-6 bg-[#8a4d1e]' : 'w-2 bg-[#dbc6b0] hover:bg-[#c2a488]'
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {!reduce && totalPages > 1 && (
                  <button
                    type="button"
                    onClick={() => setPaused(p => !p)}
                    aria-label={paused ? 'Play little smiles slideshow' : 'Pause little smiles slideshow'}
                    className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#dfc9b3] bg-white text-ink-800 hover:bg-[#fff2e6]"
                  >
                    {paused ? <Play className="ml-0.5 h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPage(p => (p - 1 + totalPages) % totalPages)}
                  aria-label="Previous photos"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#dfc9b3] bg-white text-ink-800 hover:bg-[#fff2e6]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setPage(p => (p + 1) % totalPages)}
                  aria-label="Next photos"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#dfc9b3] bg-white text-ink-800 hover:bg-[#fff2e6]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <LittleSmilesLightbox
        items={lightboxItems}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
        returnFocusRef={lastTriggerRef}
      />
    </Section>
  );
};
