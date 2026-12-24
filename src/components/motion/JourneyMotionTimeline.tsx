import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface JourneyStageItem {
  period: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  icon: React.ReactNode;
}

/** Custom motion-graphics explainer scene for each of the 5 Satya Hospital milestones. */
export const MilestoneScene: React.FC<{ index: number; reduce: boolean | null; compact?: boolean }> = ({
  index,
  reduce,
  compact = false,
}) => {
  switch (index) {
    case 0: // 01 Foundation
      return (
        <svg viewBox="0 0 360 210" className="h-full w-full" aria-hidden="true">
          <rect x="16" y="14" width="328" height="182" rx="22" fill="#FFFFFF" stroke="#D6DFE4" strokeWidth="1.5" />
          {/* Sun / warm aura */}
          <motion.circle
            cx="286"
            cy="52"
            r="26"
            fill="#FFEDCF"
            animate={reduce ? {} : { scale: [1, 1.12, 1], opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '286px 52px' }}
          />
          {/* Growing hospital building silhouette */}
          <motion.g
            initial={reduce ? {} : { y: 12, opacity: 0.4 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <rect x="64" y="64" width="116" height="106" rx="12" fill="#EBF6FC" stroke="#185578" strokeWidth="2" />
            <rect x="108" y="42" width="28" height="22" rx="6" fill="#185578" />
            <path d="M115 53 h14 M122 46 v14" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
            {/* Windows lighting up */}
            {[80, 114, 148].map((wx, idx) => (
              <motion.rect
                key={wx}
                x={wx}
                y="84"
                width="16"
                height="20"
                rx="4"
                fill="#FFFFFF"
                stroke="#3DA9DF"
                animate={reduce ? {} : { opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 2, delay: idx * 0.3, repeat: Infinity }}
              />
            ))}
            <rect x="106" y="130" width="32" height="40" rx="6" fill="#185578" />
          </motion.g>

          {/* Department badges orbiting/connecting on right */}
          {[
            { y: 54, label: '24×7 EMERGENCY', bg: '#FBE5DF', fg: '#852B3D' },
            { y: 94, label: 'OPD & IPD CARE', bg: '#EBF6FC', fg: '#185578' },
            { y: 134, label: 'MULTI-SPECIALTY', bg: '#F3F8EC', fg: '#245945' },
          ].map((pill, idx) => (
            <motion.g
              key={pill.label}
              initial={reduce ? {} : { x: 14, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.45, delay: idx * 0.14, ease: [0.22, 1, 0.36, 1] }}
            >
              <line x1="180" y1="110" x2="206" y2={pill.y + 14} stroke="#BCE1F5" strokeWidth="1.5" strokeDasharray="4 3" />
              <rect x="206" y={pill.y} width="116" height="28" rx="14" fill={pill.bg} />
              <text x="264" y={pill.y + 17.5} textAnchor="middle" fill={pill.fg} fontSize={compact ? '8.5' : '9'} fontWeight="700">
                {pill.label}
              </text>
            </motion.g>
          ))}
        </svg>
      );

    case 1: // 02 Pediatric focus
      return (
        <svg viewBox="0 0 360 210" className="h-full w-full" aria-hidden="true">
          <rect x="16" y="14" width="328" height="182" rx="22" fill="#FFFFFF" stroke="#D5E8BA" strokeWidth="1.5" />
          {/* Pediatric growth tracking chart */}
          <rect x="38" y="36" width="166" height="136" rx="14" fill="#F9FCF5" stroke="#D5E8BA" />
          <text x="54" y="56" fill="#245945" fontSize="9.5" fontWeight="700">
            CHILD GROWTH &amp; WELLNESS
          </text>
          {/* Grid lines */}
          {[80, 108, 136].map(y => (
            <line key={y} x1="52" y1={y} x2="188" y2={y} stroke="#E5ECEF" strokeWidth="1" />
          ))}
          {/* Animated percentile curve */}
          <motion.path
            d="M54 146 C86 142, 112 118, 136 102 C156 88, 172 78, 188 70"
            fill="none"
            stroke="#5F8526"
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={{ pathLength: 0.15 }}
            animate={{ pathLength: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          />
          {[
            { cx: 54, cy: 146 },
            { cx: 120, cy: 112 },
            { cx: 188, cy: 70 },
          ].map((pt, i) => (
            <motion.circle
              key={pt.cx}
              cx={pt.cx}
              cy={pt.cy}
              r="5"
              fill="#3DA9DF"
              stroke="#FFFFFF"
              strokeWidth="2"
              animate={reduce ? {} : { scale: [1, 1.3, 1] }}
              transition={{ duration: 2, delay: i * 0.35, repeat: Infinity }}
              style={{ transformOrigin: `${pt.cx}px ${pt.cy}px` }}
            />
          ))}

          {/* Gentle infant wellness & vaccine card */}
          <motion.g
            animate={reduce ? {} : { y: [0, -5, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="220" y="42" width="104" height="124" rx="16" fill="#EBF6FC" stroke="#BCE1F5" />
            <circle cx="272" cy="76" r="18" fill="#FFFFFF" />
            <path d="M264 76 q8 8 16 0" fill="none" stroke="#185578" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="266" cy="72" r="2" fill="#185578" />
            <circle cx="278" cy="72" r="2" fill="#185578" />
            <rect x="230" y="106" width="84" height="20" rx="10" fill="#185578" />
            <text x="272" y="119" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="700">
              VACCINE ON TRACK
            </text>
            <rect x="242" y="134" width="60" height="18" rx="9" fill="#FFFFFF" />
            <text x="272" y="146" textAnchor="middle" fill="#245945" fontSize="8" fontWeight="700">
              GENTLE CARE
            </text>
          </motion.g>
        </svg>
      );

    case 2: // 03 Laboratory
      return (
        <svg viewBox="0 0 360 210" className="h-full w-full" aria-hidden="true">
          <rect x="16" y="14" width="328" height="182" rx="22" fill="#FFFFFF" stroke="#BCE1F5" strokeWidth="1.5" />
          {/* Automated analyzer monitor */}
          <rect x="38" y="34" width="174" height="140" rx="16" fill="#112332" />
          <text x="54" y="56" fill="#8ACBEE" fontSize="9" fontWeight="700">
            CALIBRATED ANALYSER · CBC
          </text>
          {/* Histogram waveforms */}
          <motion.path
            d="M52 132 Q68 82 86 132 T124 114 T162 130 L196 132"
            fill="none"
            stroke="#3DA9DF"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0.1 }}
            animate={{ pathLength: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M52 146 L196 146"
            stroke="#91BB40"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            animate={reduce ? {} : { strokeDashoffset: [0, -20] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          />
          <rect x="52" y="68" width="64" height="18" rx="9" fill="#1E78A4" />
          <text x="84" y="80" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700">
            MICRO-SAMPLE
          </text>

          {/* Pathologist Sign-off card */}
          <motion.g
            initial={reduce ? {} : { scale: 0.94, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <rect x="226" y="42" width="98" height="124" rx="16" fill="#F3F8EC" stroke="#91BB40" strokeWidth="1.5" />
            <motion.circle
              cx="275"
              cy="86"
              r="24"
              fill="#FFFFFF"
              stroke="#5F8526"
              strokeWidth="2.5"
              animate={reduce ? {} : { scale: [1, 1.07, 1] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '275px 86px' }}
            />
            <motion.path
              d="M265 86 L272 93 L286 78"
              fill="none"
              stroke="#5F8526"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0.2 }}
              animate={{ pathLength: 1 }}
              transition={reduce ? { duration: 0 } : { duration: 0.7, ease: 'easeOut' }}
            />
            <text x="275" y="130" textAnchor="middle" fill="#245945" fontSize="9" fontWeight="800">
              PATHOLOGIST
            </text>
            <text x="275" y="144" textAnchor="middle" fill="#5F8526" fontSize="8.5" fontWeight="700">
              SIGNED OFF
            </text>
          </motion.g>
        </svg>
      );

    case 3: // 04 Fair queue
      return (
        <svg viewBox="0 0 360 210" className="h-full w-full" aria-hidden="true">
          <rect x="16" y="14" width="328" height="182" rx="22" fill="#FFFFFF" stroke="#D6DFE4" strokeWidth="1.5" />
          {/* Two lanes merging */}
          <motion.g
            animate={reduce ? {} : { x: [0, 8, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="34" y="46" width="96" height="40" rx="12" fill="#EBF6FC" stroke="#3DA9DF" />
            <text x="82" y="64" textAnchor="middle" fill="#185578" fontSize="8.5" fontWeight="700">
              ONLINE BOOKING
            </text>
            <text x="82" y="77" textAnchor="middle" fill="#445E71" fontSize="7.5">
              Closes 09:00 AM
            </text>

            <rect x="34" y="118" width="96" height="40" rx="12" fill="#F3F8EC" stroke="#91BB40" />
            <text x="82" y="136" textAnchor="middle" fill="#245945" fontSize="8.5" fontWeight="700">
              RECEPTION WALK-IN
            </text>
            <text x="82" y="149" textAnchor="middle" fill="#445E71" fontSize="7.5">
              Begins 09:30 AM
            </text>
          </motion.g>

          {/* Animated flow arrows */}
          <motion.path
            d="M134 66 C164 66, 164 102, 198 102"
            fill="none"
            stroke="#3DA9DF"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            animate={reduce ? {} : { strokeDashoffset: [0, -20] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          />
          <motion.path
            d="M134 138 C164 138, 164 102, 198 102"
            fill="none"
            stroke="#91BB40"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            animate={reduce ? {} : { strokeDashoffset: [0, -20] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          />

          {/* Sequential Queue Sequence */}
          <rect x="202" y="42" width="122" height="124" rx="16" fill="#185578" />
          <text x="263" y="64" textAnchor="middle" fill="#8ACBEE" fontSize="8.5" fontWeight="700">
            SINGLE DAILY QUEUE
          </text>
          {['TOKEN #01', 'TOKEN #02', 'TOKEN #03'].map((tk, i) => (
            <motion.g
              key={tk}
              animate={
                reduce
                  ? {}
                  : {
                      opacity: [0.55, 1, 0.55],
                      x: [0, 3, 0],
                    }
              }
              transition={{ duration: 2.1, delay: i * 0.45, repeat: Infinity }}
            >
              <rect x="218" y={76 + i * 26} width="90" height="20" rx="8" fill={i === 0 ? '#91BB40' : '#FFFFFF'} />
              <text x="263" y={89.5 + i * 26} textAnchor="middle" fill={i === 0 ? '#FFFFFF' : '#185578'} fontSize="8.5" fontWeight="800">
                {tk}
              </text>
            </motion.g>
          ))}
        </svg>
      );

    default: // 05 Digital records
      return (
        <svg viewBox="0 0 360 210" className="h-full w-full" aria-hidden="true">
          <rect x="16" y="14" width="328" height="182" rx="22" fill="#FFFFFF" stroke="#D6DFE4" strokeWidth="1.5" />
          {/* DPDP Security Shield */}
          <motion.g
            animate={reduce ? {} : { scale: [1, 1.06, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '86px 104px' }}
          >
            <path
              d="M86 44 L126 58 V98 C126 125 108 148 86 158 C64 148 46 125 46 98 V58 Z"
              fill="#F3F8EC"
              stroke="#5F8526"
              strokeWidth="2.5"
            />
            <rect x="73" y="92" width="26" height="22" rx="5" fill="#245945" />
            <path d="M79 92 V85 A7 7 0 0 1 93 85 V92" fill="none" stroke="#245945" strokeWidth="2.5" />
            <rect x="48" y="128" width="76" height="16" rx="8" fill="#245945" />
            <text x="86" y="138.5" textAnchor="middle" fill="#FFFFFF" fontSize="7.2" fontWeight="800">
              DPDP PRIVATE
            </text>
          </motion.g>

          {/* Animated secure transmission */}
          {[148, 166, 184].map((cx, idx) => (
            <motion.circle
              key={cx}
              cx={cx}
              cy="104"
              r="4.5"
              fill="#3DA9DF"
              animate={reduce ? { opacity: 0.8 } : { opacity: [0.25, 1, 0.25], scale: [0.85, 1.25, 0.85] }}
              transition={{ duration: 1.2, delay: idx * 0.2, repeat: Infinity }}
            />
          ))}

          {/* Patient Portal Device */}
          <rect x="206" y="34" width="114" height="140" rx="18" fill="#193247" />
          <rect x="214" y="44" width="98" height="120" rx="12" fill="#F3FAFE" />
          <motion.g
            initial={reduce ? {} : { y: 8, opacity: 0.4 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.55 }}
          >
            <rect x="224" y="54" width="78" height="32" rx="8" fill="#FFFFFF" stroke="#BCE1F5" />
            <text x="234" y="70" fill="#185578" fontSize="8.5" fontWeight="800">
              LAB REPORT PDF
            </text>
            <text x="234" y="81" fill="#5F8526" fontSize="7.5" fontWeight="700">
              Ready to download
            </text>

            <rect x="224" y="94" width="78" height="32" rx="8" fill="#FFFFFF" stroke="#D5E8BA" />
            <text x="234" y="110" fill="#185578" fontSize="8.5" fontWeight="800">
              SCANNED Rx
            </text>
            <text x="234" y="121" fill="#647785" fontSize="7.5">
              Own records only
            </text>

            <rect x="224" y="134" width="78" height="20" rx="10" fill="#185578" />
            <text x="263" y="147" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700">
              PATIENT PORTAL
            </text>
          </motion.g>
        </svg>
      );
  }
};

export const JourneyMotionTimeline: React.FC<{ milestones: JourneyStageItem[] }> = ({ milestones }) => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const timelineRef = useRef<HTMLOListElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0.05, 1]);

  useEffect(() => {
    if (paused || reduce || milestones.length <= 1) return;
    const id = window.setInterval(() => {
      setActive(prev => (prev + 1) % milestones.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [paused, reduce, milestones.length]);

  const stage = milestones[active] ?? milestones[0];
  const go = (dir: 1 | -1) => setActive(prev => (prev + dir + milestones.length) % milestones.length);

  return (
    <div className="space-y-14">
      {/* Interactive Top Motion-Graphics Storyboard */}
      <div
        className="overflow-hidden rounded-[28px] border border-line bg-gradient-to-br from-brand-50/60 via-white to-leaf-50/50 p-5 shadow-card sm:p-8"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">Interactive timeline overview</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink-900 sm:text-2xl">
              How every milestone works for your family
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Journey milestones">
            {milestones.map((m, idx) => {
              const selected = active === idx;
              return (
                <button
                  key={m.period}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActive(idx)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    selected
                      ? 'bg-ink-800 text-white shadow-soft'
                      : 'border border-line bg-white text-ink-700 hover:border-brand-300'
                  )}
                >
                  <span className={cn('text-[11px]', selected ? 'text-brand-300' : 'text-ink-400')}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {m.period}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 items-center gap-7 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={stage.title}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: 10 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-leaf-100 px-3 py-1 text-xs font-semibold text-leaf-800">
                  {String(active + 1).padStart(2, '0')} · {stage.period}
                </span>
                <h3 className="mt-3 text-2xl font-bold tracking-tight text-ink-900">{stage.title}</h3>
                <p className="mt-1 text-sm font-semibold text-brand-700">{stage.subtitle}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-600">{stage.description}</p>
                <ul className="mt-4 space-y-2">
                  {stage.highlights.map(h => (
                    <li key={h} className="flex items-start gap-2 text-sm text-ink-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex items-center gap-2">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous milestone"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink-700 transition hover:border-brand-300 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next milestone"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink-700 transition hover:border-brand-300 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <span className="ml-2 text-xs font-medium text-ink-500">
                Chapter {active + 1} of {milestones.length}
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-[230px] sm:h-[260px] w-full overflow-hidden rounded-2xl bg-ink-50/40 p-2">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -8 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full"
                >
                  <MilestoneScene index={active} reduce={reduce} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll-Driven Full Detailed Vertical Timeline with Per-Milestone Motion Graphics */}
      <ol ref={timelineRef} className="relative mx-auto max-w-5xl">
        <div aria-hidden="true" className="absolute left-[23px] top-4 bottom-4 w-0.5 bg-line sm:left-[31px]" />
        <motion.div
          aria-hidden="true"
          style={reduce ? undefined : { scaleY: lineScaleY, transformOrigin: 'top' }}
          className="absolute left-[23px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-brand-500 via-leaf-500 to-brand-600 sm:left-[31px]"
        />

        {milestones.map((m, i) => {
          const isActive = active === i;
          return (
            <li key={m.title} className="relative pb-12 pl-16 last:pb-0 sm:pl-24">
              <motion.span
                animate={reduce ? undefined : isActive ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={{ duration: 2, repeat: isActive ? Infinity : 0, ease: 'easeInOut' }}
                className={cn(
                  'absolute left-0 top-1 flex h-12 w-12 items-center justify-center rounded-2xl shadow-card ring-1 transition-colors sm:h-16 sm:w-16',
                  isActive
                    ? 'bg-brand-700 text-white ring-brand-700'
                    : 'bg-white text-brand-700 ring-line'
                )}
                aria-hidden="true"
              >
                {m.icon}
              </motion.span>

              <motion.div
                initial={reduce ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => setActive(i)}
                onClick={() => setActive(i)}
                className={cn(
                  'grid cursor-pointer grid-cols-1 items-center gap-6 rounded-3xl border bg-white p-6 transition-[border-color,box-shadow] duration-200 lg:grid-cols-12 sm:p-7',
                  isActive ? 'border-brand-300 shadow-lift ring-1 ring-brand-500/15' : 'border-line shadow-soft hover:border-brand-200'
                )}
              >
                <div className="lg:col-span-7">
                  <p className="text-sm font-semibold text-leaf-700">
                    {String(i + 1).padStart(2, '0')} · {m.period}
                  </p>
                  <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-ink-900 sm:text-2xl">{m.title}</h3>
                  <p className="mt-1 text-[15px] font-medium text-brand-700">{m.subtitle}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-600">{m.description}</p>
                  <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {m.highlights.map(h => (
                      <li key={h} className="flex items-start gap-2 text-[13.5px] text-ink-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-5">
                  <div className="h-[175px] w-full overflow-hidden rounded-2xl bg-ink-50/40 p-1.5">
                    <MilestoneScene index={i} reduce={reduce} compact />
                  </div>
                </div>
              </motion.div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
