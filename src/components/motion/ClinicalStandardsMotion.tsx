import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Accessibility,
  Activity,
  Armchair,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { LinkButton } from '../common/Button';
import { cn } from '../../lib/cn';

export interface ClinicalStandardItem {
  title: string;
  text: string;
}

const STANDARD_ICONS = [
  Stethoscope,
  Activity,
  FileCheck2,
  Accessibility,
  Armchair,
  UserCheck,
];

/** Dedicated animated motion-graphics canvas for each of the 6 campus standards. */
const StandardVisualizerScene: React.FC<{ index: number; reduce: boolean | null }> = ({ index, reduce }) => {
  switch (index) {
    case 0: // Consultation chambers
      return (
        <svg viewBox="0 0 360 190" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="22" width="304" height="146" rx="20" fill="#FFFFFF" stroke="#D6DFE4" strokeWidth="1.5" />
          {/* Private consultation suite partition */}
          <rect x="46" y="40" width="124" height="110" rx="14" fill="#F3FAFE" stroke="#BCE1F5" />
          <motion.circle
            cx="108"
            cy="78"
            r="22"
            fill="#EBF6FC"
            stroke="#3DA9DF"
            strokeWidth="2"
            animate={reduce ? {} : { scale: [1, 1.07, 1] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '108px 78px' }}
          />
          <path d="M99 78 h18 M108 69 v18" stroke="#185578" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="74" y="114" width="68" height="16" rx="8" fill="#185578" />
          <text x="108" y="125" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="700">
            PRIVATE OPD
          </text>

          {/* Animated heartbeat acoustic wave */}
          <rect x="190" y="40" width="124" height="110" rx="14" fill="#F9FCF5" stroke="#D5E8BA" />
          <motion.path
            d="M204 95 L226 95 L236 72 L248 118 L260 80 L270 95 L300 95"
            fill="none"
            stroke="#5F8526"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0.15 }}
            animate={{ pathLength: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 1.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          />
          <text x="252" y="135" textAnchor="middle" fill="#245945" fontSize="9.5" fontWeight="700">
            CALM CONSULTATION
          </text>
        </svg>
      );

    case 1: // Calibrated analysers
      return (
        <svg viewBox="0 0 360 190" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="22" width="304" height="146" rx="20" fill="#FFFFFF" stroke="#D6DFE4" strokeWidth="1.5" />
          {/* Analyzer screen */}
          <rect x="48" y="38" width="176" height="114" rx="14" fill="#112332" />
          <motion.path
            d="M64 110 C82 110, 88 64, 108 64 C128 64, 134 114, 152 114 C168 114, 174 78, 208 82"
            fill="none"
            stroke="#3DA9DF"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0.2 }}
            animate={{ pathLength: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M64 126 L208 126"
            stroke="#91BB40"
            strokeWidth="2"
            strokeDasharray="6 4"
            animate={reduce ? {} : { strokeDashoffset: [0, -20] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
          />
          <text x="64" y="56" fill="#8ACBEE" fontSize="9" fontWeight="700">
            HEMATOLOGY &amp; BIOCHEM QC
          </text>

          {/* Daily QC Check Dial */}
          <circle cx="278" cy="86" r="32" fill="#F3F8EC" stroke="#D5E8BA" strokeWidth="3" />
          <motion.circle
            cx="278"
            cy="86"
            r="32"
            fill="none"
            stroke="#5F8526"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="201"
            initial={{ strokeDashoffset: 180 }}
            animate={{ strokeDashoffset: 16 }}
            transition={reduce ? { duration: 0 } : { duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            transform="rotate(-90 278 86)"
          />
          <text x="278" y="90" textAnchor="middle" fill="#245945" fontSize="12" fontWeight="800">
            99.8%
          </text>
          <rect x="242" y="130" width="72" height="18" rx="9" fill="#5F8526" />
          <text x="278" y="142" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700">
            DAILY QC PASS
          </text>
        </svg>
      );

    case 2: // Digital health records
      return (
        <svg viewBox="0 0 360 190" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="22" width="304" height="146" rx="20" fill="#FFFFFF" stroke="#D6DFE4" strokeWidth="1.5" />
          {/* Prescription card being scanned */}
          <rect x="48" y="42" width="90" height="106" rx="12" fill="#FFFDF7" stroke="#CBD7DD" strokeWidth="1.5" />
          <text x="62" y="64" fill="#185578" fontSize="11" fontWeight="800">
            Rx
          </text>
          <rect x="62" y="74" width="60" height="4" rx="2" fill="#647785" opacity="0.45" />
          <rect x="62" y="85" width="50" height="4" rx="2" fill="#647785" opacity="0.45" />
          <rect x="62" y="96" width="56" height="4" rx="2" fill="#647785" opacity="0.45" />
          {/* Animated scanner laser bar */}
          <motion.rect
            x="48"
            width="90"
            height="4"
            rx="2"
            fill="#3DA9DF"
            animate={reduce ? { y: 80 } : { y: [46, 138, 46] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Data transfer dots */}
          {[162, 180, 198].map((cx, i) => (
            <motion.circle
              key={cx}
              cx={cx}
              cy="95"
              r="4"
              fill="#3DA9DF"
              animate={reduce ? { opacity: 0.8 } : { opacity: [0.2, 1, 0.2], scale: [0.8, 1.25, 0.8] }}
              transition={{ duration: 1.2, delay: i * 0.2, repeat: Infinity }}
            />
          ))}

          {/* Patient portal PDF card */}
          <motion.g
            initial={reduce ? {} : { x: 10, opacity: 0.4 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <rect x="220" y="42" width="92" height="106" rx="14" fill="#EBF6FC" stroke="#3DA9DF" strokeWidth="1.5" />
            <rect x="236" y="60" width="60" height="36" rx="8" fill="#FFFFFF" />
            <text x="266" y="82" textAnchor="middle" fill="#185578" fontSize="11" fontWeight="800">
              PDF
            </text>
            <rect x="236" y="108" width="60" height="22" rx="11" fill="#245945" />
            <text x="266" y="122" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700">
              PORTAL READY
            </text>
          </motion.g>
        </svg>
      );

    case 3: // Step-free access
      return (
        <svg viewBox="0 0 360 190" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="22" width="304" height="146" rx="20" fill="#FFFFFF" stroke="#D6DFE4" strokeWidth="1.5" />
          {/* Gentle ramp path */}
          <path d="M52 138 L220 96 L306 96" fill="none" stroke="#185578" strokeWidth="5" strokeLinecap="round" />
          <path d="M52 138 L220 96 L306 96 L306 144 L52 144 Z" fill="#EBF6FC" opacity="0.6" />
          {/* Animated smooth wheelchair / stroller glider */}
          <motion.g
            animate={reduce ? { x: 110, y: -26 } : { x: [0, 145, 0], y: [0, -36, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="88" cy="116" r="10" fill="#FFFFFF" stroke="#245945" strokeWidth="3" />
            <path d="M84 96 L94 96 L98 109 L106 109" fill="none" stroke="#245945" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="88" cy="86" r="5" fill="#3DA9DF" />
          </motion.g>
          <rect x="218" y="44" width="90" height="28" rx="14" fill="#F3F8EC" stroke="#91BB40" strokeWidth="1.5" />
          <text x="263" y="62" textAnchor="middle" fill="#245945" fontSize="9.5" fontWeight="700">
            STEP-FREE RAMP
          </text>
        </svg>
      );

    case 4: // Comfortable waiting areas
      return (
        <svg viewBox="0 0 360 190" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="22" width="304" height="146" rx="20" fill="#FFFFFF" stroke="#D6DFE4" strokeWidth="1.5" />
          {/* Live Token Screen */}
          <rect x="54" y="38" width="144" height="92" rx="12" fill="#193247" />
          <text x="126" y="58" textAnchor="middle" fill="#8ACBEE" fontSize="8.5" fontWeight="700">
            NOW SERVING · OPD 1
          </text>
          <motion.text
            x="126"
            y="96"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="28"
            fontWeight="800"
            animate={reduce ? {} : { opacity: [1, 0.45, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            TOKEN 14
          </motion.text>
          <rect x="78" y="108" width="96" height="12" rx="6" fill="#91BB40" />

          {/* Gentle AC cooling airflow waves */}
          {[56, 74, 92].map((y, idx) => (
            <motion.path
              key={y}
              d={`M226 ${y} Q248 ${y - 8} 270 ${y} T308 ${y}`}
              fill="none"
              stroke="#3DA9DF"
              strokeWidth="2.5"
              strokeLinecap="round"
              animate={reduce ? {} : { x: [0, 8, 0], opacity: [0.35, 0.9, 0.35] }}
              transition={{ duration: 2.2, delay: idx * 0.25, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
          <text x="268" y="128" textAnchor="middle" fill="#185578" fontSize="9.5" fontWeight="700">
            AC LOUNGE
          </text>
        </svg>
      );

    default: // Helpful reception
      return (
        <svg viewBox="0 0 360 190" className="h-full w-full" aria-hidden="true">
          <rect x="28" y="22" width="304" height="146" rx="20" fill="#FFFFFF" stroke="#D6DFE4" strokeWidth="1.5" />
          {/* Online & Walk-in chips merging */}
          <motion.g
            animate={reduce ? {} : { x: [0, 8, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="46" y="44" width="92" height="32" rx="10" fill="#EBF6FC" stroke="#3DA9DF" />
            <text x="92" y="64" textAnchor="middle" fill="#185578" fontSize="9" fontWeight="700">
              ONLINE SLOT
            </text>
            <rect x="46" y="94" width="92" height="32" rx="10" fill="#F3F8EC" stroke="#91BB40" />
            <text x="92" y="114" textAnchor="middle" fill="#245945" fontSize="9" fontWeight="700">
              WALK-IN DESK
            </text>
          </motion.g>
          <path d="M144 60 C166 60, 166 85, 192 85 M144 110 C166 110, 166 85, 192 85" fill="none" stroke="#185578" strokeWidth="2.5" strokeLinecap="round" />

          {/* Unified token desk */}
          <motion.g
            animate={reduce ? {} : { scale: [1, 1.03, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '254px 86px' }}
          >
            <rect x="198" y="46" width="114" height="80" rx="16" fill="#185578" />
            <text x="255" y="78" textAnchor="middle" fill="#8ACBEE" fontSize="8.5" fontWeight="700">
              SINGLE QUEUE
            </text>
            <text x="255" y="102" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="800">
              T-01 → T-02
            </text>
          </motion.g>
        </svg>
      );
  }
};

export const ClinicalStandardsMotion: React.FC<{ standards: ClinicalStandardItem[] }> = ({ standards }) => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || reduce || standards.length <= 1) return;
    const timer = window.setInterval(() => {
      setActive(prev => (prev + 1) % standards.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [paused, reduce, standards.length]);

  const current = standards[active] ?? standards[0];
  const ActiveIcon = STANDARD_ICONS[active % STANDARD_ICONS.length];

  return (
    <div
      className="space-y-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Compact top heading row so the animation card sits right in view */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow">Our campus</p>
          <h2 className="mt-1 text-[1.65rem] font-extrabold leading-tight tracking-[-0.03em] text-ink-900 sm:text-[2.1rem]">
            Clinical facilities and standards
          </h2>
          <p className="mt-1 text-sm text-ink-600">Designed for pediatric hygiene, patient comfort and efficient diagnostic workflows.</p>
        </div>
        <LinkButton to="/facilities" size="sm" variant="outline" className="shrink-0" rightIcon={<ArrowRight className="h-4 w-4" />}>
          See all facilities
        </LinkButton>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Left: Live Animated Storyboard Visualizer positioned prominently at top */}
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <div className="overflow-hidden rounded-3xl border border-leaf-200/80 bg-white p-3.5 shadow-card">
            <div className="flex items-center justify-between gap-2 px-1.5 pb-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-brand-800">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <ActiveIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                {current.title}
              </span>
              <span className="rounded-full bg-leaf-50 px-2.5 py-0.5 text-[11px] font-semibold text-leaf-700">
                {active + 1} / {standards.length}
              </span>
            </div>

            <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-ink-50/60">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full"
                >
                  <StandardVisualizerScene index={active} reduce={reduce} />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-2.5 px-1.5">
              <p className="text-xs leading-relaxed text-ink-600">{current.text}</p>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 px-1.5">
              {standards.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  aria-label={`Visualize ${s.title}`}
                  onClick={() => setActive(idx)}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
                    idx === active ? 'w-7 bg-brand-700' : 'w-2 bg-ink-200 hover:bg-brand-300'
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Interactive 6 Clinical Standard Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
          {standards.map((item, idx) => {
            const isSelected = active === idx;
            const Icon = STANDARD_ICONS[idx % STANDARD_ICONS.length];
            return (
              <motion.button
                key={item.title}
                type="button"
                onClick={() => setActive(idx)}
                onMouseEnter={() => setActive(idx)}
                whileHover={reduce ? undefined : { y: -2 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-[background-color,border-color,box-shadow] duration-200 cursor-pointer',
                  isSelected
                    ? 'border-brand-300 bg-white shadow-lift ring-1 ring-brand-500/15'
                    : 'border-white/70 bg-white/75 hover:border-leaf-300 hover:bg-white'
                )}
              >
                <motion.span
                  animate={
                    reduce || !isSelected
                      ? { scale: 1 }
                      : { scale: [1, 1.12, 1] }
                  }
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className={cn(
                    'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors',
                    isSelected ? 'bg-brand-700 text-white' : 'bg-leaf-100 text-leaf-700'
                  )}
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </motion.span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-ink-900">{item.title}</h3>
                    {isSelected && <CheckCircle2 className="h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />}
                  </div>
                  <p className="mt-0.5 text-[13px] leading-snug text-ink-600">{item.text}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
