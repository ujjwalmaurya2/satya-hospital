import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, FileText, ShieldCheck, Thermometer } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface GuidanceStep {
  title: string;
  text: string;
}

/** Animated motion-graphics illustration for "Before the visit" (fever notes & booklet). */
const BeforeVisitScene: React.FC<{ active: boolean; reduce: boolean | null }> = ({ active, reduce }) => (
  <div className="relative mx-auto flex h-32 w-full max-w-[230px] items-center justify-center overflow-hidden rounded-2xl border border-brand-100/80 bg-gradient-to-br from-brand-50 via-white to-leaf-50/70 p-3">
    <svg viewBox="0 0 200 104" className="h-full w-full" aria-hidden="true">
      {/* Booklet card */}
      <rect x="24" y="14" width="96" height="76" rx="10" fill="#FFFFFF" stroke="#BCE1F5" strokeWidth="1.5" />
      <rect x="24" y="14" width="16" height="76" rx="4" fill="#EBF6FC" />
      {/* Animated fever note lines */}
      <motion.rect
        x="48"
        y="28"
        height="5"
        rx="2.5"
        fill="#1E78A4"
        initial={false}
        animate={reduce ? { width: 52 } : { width: active ? [18, 52] : 44 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.rect
        x="48"
        y="42"
        height="4"
        rx="2"
        fill="#647785"
        opacity="0.45"
        initial={false}
        animate={reduce ? { width: 58 } : { width: active ? [24, 58] : 48 }}
        transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.rect
        x="48"
        y="54"
        height="4"
        rx="2"
        fill="#647785"
        opacity="0.45"
        initial={false}
        animate={reduce ? { width: 42 } : { width: active ? [14, 42] : 36 }}
        transition={{ duration: 0.9, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Medicine droplets / schedule dots */}
      {[48, 66, 84].map((cx, idx) => (
        <motion.circle
          key={cx}
          cx={cx + 5}
          cy="72"
          r="5"
          fill={idx === 2 ? '#91BB40' : '#3DA9DF'}
          initial={false}
          animate={
            reduce || !active
              ? { scale: 1, opacity: 0.85 }
              : { scale: [0.85, 1.15, 1], opacity: [0.6, 1, 0.9] }
          }
          transition={{ duration: 1.4, delay: idx * 0.2, repeat: Infinity, repeatDelay: 1.8 }}
        />
      ))}

      {/* Thermometer badge floating on the right */}
      <motion.g
        initial={false}
        animate={reduce ? {} : active ? { y: [0, -4, 0] } : { y: 0 }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="132" y="20" width="44" height="64" rx="12" fill="#FFFFFF" stroke="#D5E8BA" strokeWidth="1.5" />
        <rect x="150" y="31" width="8" height="32" rx="4" fill="#F3F6F8" stroke="#CBD7DD" strokeWidth="1" />
        <motion.rect
          x="151.5"
          width="5"
          rx="2.5"
          fill="#3DA9DF"
          initial={false}
          animate={
            reduce || !active
              ? { y: 42, height: 20 }
              : { y: [50, 38, 42], height: [12, 24, 20] }
          }
          transition={{ duration: 2.2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        />
        <circle cx="154" cy="68" r="6" fill="#3DA9DF" />
      </motion.g>
    </svg>
    <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-brand-700 shadow-soft ring-1 ring-brand-100">
      <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  </div>
);

/** Animated motion-graphics illustration for "Keep vaccine records". */
const VaccineRecordScene: React.FC<{ active: boolean; reduce: boolean | null }> = ({ active, reduce }) => (
  <div className="relative mx-auto flex h-32 w-full max-w-[230px] items-center justify-center overflow-hidden rounded-2xl border border-leaf-200/80 bg-gradient-to-br from-leaf-50 via-white to-brand-50/70 p-3">
    <svg viewBox="0 0 200 104" className="h-full w-full" aria-hidden="true">
      {/* Record card */}
      <rect x="22" y="16" width="112" height="72" rx="10" fill="#FFFFFF" stroke="#D5E8BA" strokeWidth="1.5" />
      {[32, 50, 68].map((y, idx) => (
        <g key={y}>
          <motion.circle
            cx="38"
            cy={y}
            r="6"
            fill={idx < 2 ? '#91BB40' : '#3DA9DF'}
            initial={false}
            animate={
              reduce || !active
                ? { scale: 1 }
                : { scale: [0.9, 1.15, 1] }
            }
            transition={{ duration: 1.5, delay: idx * 0.25, repeat: Infinity, repeatDelay: 1.6 }}
          />
          <path d={`M35.5 ${y} l2 2 l3.5 -4`} stroke="#FFFFFF" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="52" y={y - 3} width={idx === 1 ? 66 : 54} height="5" rx="2.5" fill="#193247" opacity={idx === 2 ? 0.35 : 0.72} />
        </g>
      ))}

      {/* Shield badge */}
      <motion.g
        initial={false}
        animate={reduce ? {} : active ? { scale: [1, 1.06, 1], y: [0, -3, 0] } : { scale: 1, y: 0 }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '156px 52px' }}
      >
        <path
          d="M156 22 L178 31 V52 C178 66 168 77 156 83 C144 77 134 66 134 52 V31 Z"
          fill="#F3F8EC"
          stroke="#7EA631"
          strokeWidth="2"
        />
        <motion.path
          d="M147 52 L153.5 58.5 L166 45"
          fill="none"
          stroke="#5F8526"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={reduce ? { pathLength: 1 } : { pathLength: active ? [0.2, 1] : 1 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </motion.g>
    </svg>
    <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-leaf-700 shadow-soft ring-1 ring-leaf-200">
      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  </div>
);

/** Animated motion-graphics illustration for "Reports online". */
const ReportsOnlineScene: React.FC<{ active: boolean; reduce: boolean | null }> = ({ active, reduce }) => (
  <div className="relative mx-auto flex h-32 w-full max-w-[230px] items-center justify-center overflow-hidden rounded-2xl border border-brand-200/70 bg-gradient-to-br from-brand-50 via-white to-brand-100/60 p-3">
    <svg viewBox="0 0 200 104" className="h-full w-full" aria-hidden="true">
      {/* Smartphone frame */}
      <rect x="64" y="10" width="72" height="84" rx="12" fill="#193247" />
      <rect x="69" y="17" width="62" height="70" rx="8" fill="#FFFFFF" />
      <rect x="90" y="12.5" width="20" height="2.5" rx="1.25" fill="#445E71" />

      {/* Sliding verified PDF sheet */}
      <motion.g
        initial={false}
        animate={reduce ? { y: 0, opacity: 1 } : active ? { y: [10, 0], opacity: [0.3, 1] } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <rect x="76" y="24" width="48" height="54" rx="6" fill="#F3FAFE" stroke="#BCE1F5" strokeWidth="1.2" />
        <rect x="82" y="31" width="22" height="5" rx="2.5" fill="#1E78A4" />
        <rect x="82" y="40" width="36" height="3.5" rx="1.75" fill="#647785" opacity="0.45" />
        <rect x="82" y="47" width="30" height="3.5" rx="1.75" fill="#647785" opacity="0.45" />
        {/* Verified pill */}
        <rect x="82" y="57" width="36" height="14" rx="7" fill="#5F8526" />
        <text x="100" y="66.5" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="700">
          PDF READY
        </text>
      </motion.g>

      {/* Pulse download arc */}
      {!reduce && active && (
        <motion.circle
          cx="154"
          cy="52"
          r="12"
          fill="none"
          stroke="#3DA9DF"
          strokeWidth="2"
          initial={{ scale: 0.7, opacity: 0.8 }}
          animate={{ scale: 1.45, opacity: 0 }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <circle cx="154" cy="52" r="10" fill="#EBF6FC" stroke="#3DA9DF" strokeWidth="1.5" />
      <path d="M154 47 V56 M150 53 L154 57 L158 53" stroke="#1E78A4" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-brand-700 shadow-soft ring-1 ring-brand-100">
      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  </div>
);

export const ParentGuidanceMotion: React.FC<{ steps: GuidanceStep[] }> = ({ steps }) => {
  const reduce = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || reduce || steps.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIdx(prev => (prev + 1) % steps.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [paused, reduce, steps.length]);

  const scenes = [BeforeVisitScene, VaccineRecordScene, ReportsOnlineScene];

  return (
    <div
      className="relative mt-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Animated timeline connector on desktop */}
      <div aria-hidden="true" className="absolute left-[16.5%] right-[16.5%] top-6 hidden h-0.5 overflow-hidden rounded-full bg-line md:block">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 via-leaf-500 to-brand-600"
          initial={false}
          animate={{ width: `${((activeIdx + 1) / steps.length) * 100}%` }}
          transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <ol className="relative grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-7">
        {steps.map((step, i) => {
          const isActive = activeIdx === i;
          const Scene = scenes[i % scenes.length];
          return (
            <li key={step.title}>
              <motion.div
                role="button"
                tabIndex={0}
                onClick={() => setActiveIdx(i)}
                onMouseEnter={() => setActiveIdx(i)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveIdx(i);
                  }
                }}
                whileHover={reduce ? undefined : { y: -4 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'group relative flex h-full cursor-pointer flex-col items-center rounded-3xl border bg-white p-6 text-center transition-[border-color,box-shadow] duration-300',
                  isActive
                    ? 'border-brand-300 shadow-lift ring-1 ring-brand-500/15'
                    : 'border-line shadow-soft hover:border-brand-200'
                )}
              >
                <div className="relative flex h-12 w-12 items-center justify-center">
                  {isActive && !reduce && (
                    <motion.span
                      layoutId="guidance-ring"
                      className="absolute inset-0 rounded-full bg-brand-100 ring-2 ring-brand-500/40"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    />
                  )}
                  <span
                    className={cn(
                      'relative flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-colors',
                      isActive ? 'bg-brand-700 text-white' : 'bg-ink-50 text-brand-700 ring-1 ring-line'
                    )}
                  >
                    {isActive && i < activeIdx ? <Check className="h-4 w-4" /> : i + 1}
                  </span>
                </div>

                <div className="mt-5 w-full">
                  <Scene active={isActive} reduce={reduce} />
                </div>

                <h3 className="heading-3 mt-5">{step.title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-500">{step.text}</p>
              </motion.div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
