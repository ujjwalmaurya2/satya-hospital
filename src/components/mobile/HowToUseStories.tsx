import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  FileText,
  FlaskConical,
  HeartPulse,
  Pause,
  PhoneCall,
  Play,
  X,
} from 'lucide-react';
import { cn } from '../../lib/cn';
import { phoneDisplay, phoneHref, to12h } from '../../lib/contact';

interface StorySlide {
  id: string;
  label: string;
  badge: string;
  title: string;
  description: string;
  tip: string;
  icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }>;
  ring: string;
  iconBg: string;
  bgGradient: string;
  ctaLabel: string;
  ctaTo?: string;
  ctaHref?: string;
}

const STORY_DURATION_MS = 5200;

export const HowToUseStories: React.FC<{
  opdStartTime: string;
  cutoffTime: string;
  emergencyPhone: string;
}> = ({ opdStartTime, cutoffTime, emergencyPhone }) => {
  const reduce = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [seenIds, setSeenIds] = useState<Set<string>>(() => new Set());
  const [paused, setPaused] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const isHoldingRef = useRef(false);

  const stories = useMemo<StorySlide[]>(
    () => [
      {
        id: 'story-opd',
        label: 'Book OPD',
        badge: 'Step 1 · 1 min',
        title: 'Book your OPD token online',
        description: `Tap "OPD" in the bottom bar, pick a date before ${to12h(cutoffTime)}, and fill basic patient details.`,
        tip: 'Your token number is generated instantly after booking.',
        icon: CalendarCheck,
        ring: 'from-[#1f78a8] via-[#2ea0b8] to-[#6ec49c]',
        iconBg: 'bg-[#e6f4fb] text-[#145577]',
        bgGradient: 'from-[#0d3b54] via-[#125372] to-[#1a7a8f]',
        ctaLabel: 'Book OPD now',
        ctaTo: '/book-appointment',
      },
      {
        id: 'story-queue',
        label: 'Queue',
        badge: 'Step 2 · Fair order',
        title: 'One shared daily queue',
        description: `OPD starts at ${to12h(opdStartTime)}. Online bookings and reception walk-ins are called strictly in token order.`,
        tip: 'Just show your booking reference at reception when you arrive.',
        icon: Clock,
        ring: 'from-[#2f7d4e] via-[#5fa76f] to-[#9cd186]',
        iconBg: 'bg-[#eaf5e2] text-[#285f33]',
        bgGradient: 'from-[#173f2c] via-[#20593d] to-[#2e7a52]',
        ctaLabel: 'Check my visits',
        ctaTo: '/patient/appointments',
      },
      {
        id: 'story-lab',
        label: 'Lab Tests',
        badge: 'Step 3 · 24×7',
        title: 'Book lab tests on WhatsApp or Call',
        description: 'Browse all 33 certified pathology tests with transparent rates, add to cart, and tap WhatsApp or Call for FREE home sample collection.',
        tip: 'Every test is verified by our Consultant Pathologist.',
        icon: FlaskConical,
        ring: 'from-[#6b53b5] via-[#926cc9] to-[#d688b5]',
        iconBg: 'bg-[#f1ecfb] text-[#533899]',
        bgGradient: 'from-[#2f2352] via-[#453178] to-[#644499]',
        ctaLabel: 'Browse lab tests',
        ctaTo: '/lab-tests',
      },
      {
        id: 'story-reports',
        label: 'Reports',
        badge: 'Step 4 · PDF',
        title: 'Get reports on your phone',
        description: 'Signed pathology PDFs and prescriptions appear directly inside your Profile portal — no waiting in line.',
        tip: 'Allow notifications in Profile to get instant report alerts.',
        icon: FileText,
        ring: 'from-[#1f6f99] via-[#4298c4] to-[#7dc3de]',
        iconBg: 'bg-[#e6f3fa] text-[#155070]',
        bgGradient: 'from-[#103247] via-[#174d6b] to-[#236f94]',
        ctaLabel: 'Open my reports',
        ctaTo: '/patient/reports',
      },
      {
        id: 'story-emergency',
        label: '24×7 Care',
        badge: 'Urgent help',
        title: '24×7 Emergency & NICU',
        description: 'Immediate pediatric, newborn (NICU/PICU), ICU and emergency care available round the clock in Teliarganj.',
        tip: 'In urgent cases, do not wait for an online slot — call directly.',
        icon: HeartPulse,
        ring: 'from-[#c9414a] via-[#e2625e] to-[#f39a7d]',
        iconBg: 'bg-[#fdeceb] text-[#9f2c34]',
        bgGradient: 'from-[#591a21] via-[#7f262e] to-[#a6343c]',
        ctaLabel: `Call ${phoneDisplay(emergencyPhone)}`,
        ctaHref: phoneHref(emergencyPhone),
      },
    ],
    [opdStartTime, cutoffTime, emergencyPhone]
  );

  const openStory = (index: number) => {
    setOpenIndex(index);
    setPaused(false);
    setSeenIds(prev => {
      const next = new Set(prev);
      next.add(stories[index].id);
      return next;
    });
  };

  const closeStory = useCallback(() => {
    setOpenIndex(null);
    setPaused(false);
  }, []);

  const go = useCallback(
    (delta: 1 | -1) => {
      setOpenIndex(prev => {
        if (prev === null) return null;
        const nextIdx = prev + delta;
        if (nextIdx >= stories.length) {
          return null; // End of stories closes naturally like Instagram/WhatsApp
        }
        if (nextIdx < 0) return 0;
        setSeenIds(s => {
          const updated = new Set(s);
          updated.add(stories[nextIdx].id);
          return updated;
        });
        return nextIdx;
      });
    },
    [stories]
  );

  const isOpen = openIndex !== null;
  const active = openIndex !== null ? stories[openIndex] : null;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeStory();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ') {
        e.preventDefault();
        setPaused(p => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, closeStory, go]);

  useEffect(() => {
    if (!isOpen || paused || reduce || openIndex === null) return;
    const timer = window.setTimeout(() => go(1), STORY_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen, paused, reduce, openIndex, go]);

  const handlePressStart = () => {
    isHoldingRef.current = false;
    holdTimerRef.current = window.setTimeout(() => {
      isHoldingRef.current = true;
      setPaused(true);
    }, 180);
  };

  const handlePressEnd = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (isHoldingRef.current) {
      setPaused(false);
    }
  };

  const handleTapZone = (delta: 1 | -1) => {
    if (isHoldingRef.current) {
      isHoldingRef.current = false;
      return;
    }
    go(delta);
  };

  return (
    <section aria-labelledby="m-how-to-use" className="mt-5">
      <div className="container-page flex items-center justify-between">
        <h2 id="m-how-to-use" className="text-[12px] font-bold uppercase tracking-[0.12em] text-ink-600">
          How to use
        </h2>
        <span className="text-[11px] font-medium text-ink-500">Tap a circle</span>
      </div>

      <div className="mt-2.5 flex gap-3.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {stories.map((story, idx) => {
          const Icon = story.icon;
          const seen = seenIds.has(story.id);
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => openStory(idx)}
              className="group flex w-[68px] shrink-0 cursor-pointer flex-col items-center gap-1.5 text-center focus-visible:outline-none"
              aria-label={`Open guide: ${story.label}`}
            >
              <span
                className={cn(
                  'rounded-full p-[2.5px] transition-transform duration-150 group-active:scale-95',
                  seen
                    ? 'bg-ink-200'
                    : `bg-gradient-to-tr ${story.ring}`
                )}
              >
                <span className="flex size-[58px] items-center justify-center rounded-full bg-white p-[3px]">
                  <span className={cn('flex size-full items-center justify-center rounded-full', story.iconBg)}>
                    <Icon className="size-6" aria-hidden={true} />
                  </span>
                </span>
              </span>
              <span className="w-full truncate text-[11.5px] font-semibold leading-tight text-ink-800">
                {story.label}
              </span>
            </button>
          );
        })}
      </div>

      {createPortal(
        <AnimatePresence>
          {active && openIndex !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-label={`How to use: ${active.title}`}
              className={cn(
                'fixed inset-0 z-[80] flex flex-col bg-gradient-to-b text-white select-none',
                active.bgGradient
              )}
              style={{
                paddingTop: 'max(0.9rem, env(safe-area-inset-top))',
                paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
              }}
            >
              {/* Segmented IG/WhatsApp-style progress bars */}
              <div className="flex gap-1.5 px-3.5" aria-hidden="true">
                {stories.map((s, i) => (
                  <div key={s.id} className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
                    {i < openIndex && <span className="absolute inset-0 bg-white" />}
                    {i === openIndex && (
                      <motion.span
                        key={`${s.id}-${paused ? 'p' : 'r'}`}
                        className="absolute inset-0 origin-left bg-white"
                        initial={{ scaleX: reduce ? 1 : 0 }}
                        animate={{ scaleX: paused ? 0.5 : 1 }}
                        transition={{
                          duration: reduce || paused ? 0.15 : STORY_DURATION_MS / 1000,
                          ease: 'linear',
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Header */}
              <div className="relative z-20 mt-3 flex items-center justify-between px-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-full shadow-soft', active.iconBg)}>
                    <active.icon className="size-4.5" aria-hidden={true} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold leading-tight">{active.label}</p>
                    <p className="text-[11px] font-medium text-white/75">
                      {active.badge} · {openIndex + 1}/{stories.length}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {!reduce && (
                    <button
                      type="button"
                      onClick={() => setPaused(p => !p)}
                      aria-label={paused ? 'Play guide' : 'Pause guide'}
                      className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md active:bg-white/25"
                    >
                      {paused ? <Play className="ml-0.5 size-4" aria-hidden={true} /> : <Pause className="size-4" aria-hidden={true} />}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closeStory}
                    aria-label="Close guide"
                    className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md active:bg-white/25"
                  >
                    <X className="size-5" aria-hidden={true} />
                  </button>
                </div>
              </div>

              {/* Interactive tap left/right zones + press-to-pause */}
              <div
                className="relative flex flex-1 items-center justify-center px-6"
                onPointerDown={handlePressStart}
                onPointerUp={handlePressEnd}
                onPointerCancel={handlePressEnd}
              >
                <button
                  type="button"
                  onClick={() => handleTapZone(-1)}
                  aria-label="Previous step"
                  className="absolute inset-y-0 left-0 z-10 w-[34%] cursor-pointer bg-transparent"
                />
                <button
                  type="button"
                  onClick={() => handleTapZone(1)}
                  aria-label="Next step"
                  className="absolute inset-y-0 right-0 z-10 w-[66%] cursor-pointer bg-transparent"
                />

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active.id}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: -8 }}
                    transition={{ duration: reduce ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none relative w-full max-w-sm text-center"
                  >
                    <span className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-white/15 ring-1 ring-white/25 backdrop-blur-md">
                      <active.icon className="size-10 text-white" aria-hidden={true} />
                    </span>
                    <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-white/75">
                      {active.badge}
                    </p>
                    <h3 className="mt-2 text-[1.75rem] font-extrabold leading-tight tracking-tight text-white">
                      {active.title}
                    </h3>
                    <p className="mt-3 text-[15.5px] leading-relaxed text-white/90">
                      {active.description}
                    </p>
                    <p className="mt-4 inline-block rounded-2xl bg-black/20 px-4 py-2 text-[12.5px] font-medium text-white/85 ring-1 ring-white/10">
                      {active.tip}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom CTA button */}
              <div className="relative z-20 mx-auto w-full max-w-sm px-5">
                {active.ctaTo ? (
                  <Link
                    to={active.ctaTo}
                    onClick={closeStory}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-ink-900 shadow-lift active:scale-[0.98]"
                  >
                    {active.ctaLabel}
                    <ArrowRight className="size-4" aria-hidden={true} />
                  </Link>
                ) : (
                  <a
                    href={active.ctaHref}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-danger-700 shadow-lift active:scale-[0.98]"
                  >
                    <PhoneCall className="size-4" aria-hidden={true} />
                    {active.ctaLabel}
                  </a>
                )}
                <p className="mt-2.5 text-center text-[11px] text-white/60">
                  Tap left/right to navigate · Hold to pause
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
};
