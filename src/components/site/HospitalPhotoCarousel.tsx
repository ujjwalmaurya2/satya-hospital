import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { GalleryItem } from '../../data/hospitalGallery';
import { cn } from '../../lib/cn';

export function HospitalPhotoCarousel({ items, className }: { items: GalleryItem[]; className?: string }) {
  const photos = items.filter(photo => photo.imageSrc);
  const total = photos.length;
  const [index, setIndex] = useState(() => Math.max(0, photos.findIndex(photo => photo.id === 'gal-waiting-room')));
  const [visible, setVisible] = useState(false);
  const [onlinePage, setOnlinePage] = useState(() => document.visibilityState === 'visible');
  const [pointerInside, setPointerInside] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const current = photos[index % total];
  const nextSrc = photos[(index + 1) % total]?.imageSrc;
  const canRotate = total > 1 && !reduce && !paused;

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(el);
    const updateVisibility = () => setOnlinePage(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!visible || !onlinePage || !canRotate || pointerInside || focusInside) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % total), 5000);
    return () => window.clearInterval(timer);
  }, [canRotate, visible, onlinePage, pointerInside, focusInside, total]);

  useEffect(() => {
    if (!visible || !nextSrc) return;
    const next = new Image();
    next.src = nextSrc;
  }, [visible, nextSrc]);

  if (!current) return null;

  const controlClass = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-white/25 bg-ink-900/65 text-white backdrop-blur-md hover:bg-ink-900 focus-visible:outline-white';

  return (
    <div
      ref={frameRef}
      className={cn('relative aspect-[16/10] isolate overflow-hidden bg-ink-900', className)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Inside Satya Hospital photos"
      onPointerEnter={e => { if (e.pointerType === 'mouse') setPointerInside(true); }}
      onPointerLeave={() => setPointerInside(false)}
      onFocusCapture={() => setFocusInside(true)}
      onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusInside(false); }}
    >
      <AnimatePresence initial={false}>
        <motion.img
          key={current.id}
          src={current.imageSrc}
          alt={current.imageAlt || current.title}
          loading="lazy"
          decoding="async"
          initial={reduce ? false : { opacity: 0, scale: 1.035 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.65, ease: 'easeOut' }}
          className="absolute inset-0 size-full object-cover"
          style={{ objectPosition: current.imagePosition || 'center' }}
        />
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-900/95 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 sm:p-4">
        <div className="min-w-0 text-white" aria-live={canRotate && !focusInside ? 'off' : 'polite'}>
          <p className="text-xs tabular-nums text-white/85">{index % total + 1} / {total}</p>
          <p className="text-sm font-semibold leading-tight sm:text-base">{current.title}</p>
        </div>
        {total > 1 && (
          <div className="flex gap-1 sm:gap-2">
            {!reduce && (
              <button type="button" className={controlClass} aria-label={paused ? 'Play slides' : 'Pause slides'} onClick={() => setPaused(p => !p)}>
                {paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
              </button>
            )}
            <button type="button" className={controlClass} aria-label="Previous photo" onClick={() => setIndex(i => (i - 1 + total) % total)}>
              <ChevronLeft size={21} aria-hidden="true" />
            </button>
            <button type="button" className={controlClass} aria-label="Next photo" onClick={() => setIndex(i => (i + 1) % total)}>
              <ChevronRight size={21} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
