import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Baby, Clock, HeartPulse, Microscope, ShieldCheck } from 'lucide-react';
import { cn } from '../../lib/cn';

const STEPS = [
  { label: 'Foundation', detail: 'Teliarganj OPD & 24×7 care', icon: HeartPulse, tone: 'brand' },
  { label: 'Pediatric suite', detail: 'Dedicated child wellness', icon: Baby, tone: 'leaf' },
  { label: 'Pathology lab', detail: 'In-house diagnostics', icon: Microscope, tone: 'brand' },
  { label: 'Fair token queue', detail: 'One sequence for all', icon: Clock, tone: 'leaf' },
  { label: 'Digital portal', detail: 'Private online records', icon: ShieldCheck, tone: 'brand' },
] as const;

/**
 * Animated step-by-step milestone card shown in the /journey hero banner.
 */
export const JourneyHeroGraphic: React.FC = () => {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-[390px] rounded-3xl border border-white/80 bg-white/80 p-5 shadow-lift backdrop-blur-md"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-700">
          Growth timeline
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-leaf-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-leaf-800">
          5 milestones
        </span>
      </div>

      <div className="relative space-y-2.5 pl-1">
        {/* Background vertical connector */}
        <span className="absolute bottom-4 left-[19px] top-4 w-0.5 bg-line" />
        {/* Animated progress fill line */}
        <motion.span
          initial={reduce ? { scaleY: 1 } : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute bottom-4 left-[19px] top-4 w-0.5 origin-top rounded-full bg-gradient-to-b from-brand-500 via-leaf-500 to-brand-600"
        />

        {STEPS.map((step, i) => {
          const Icon = step.icon;
          const isLeaf = step.tone === 'leaf';
          return (
            <motion.div
              key={step.label}
              initial={reduce ? undefined : { opacity: 0, x: -10 }}
              animate={reduce ? undefined : { opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.12 * i, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex items-center gap-3 rounded-2xl bg-white/90 px-2.5 py-2 ring-1 ring-inset ring-line/90 transition-colors"
            >
              <motion.span
                animate={
                  reduce
                    ? undefined
                    : {
                        scale: [1, 1.09, 1],
                      }
                }
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  repeatDelay: 1.4,
                  delay: i * 0.45,
                  ease: 'easeInOut',
                }}
                className={cn(
                  'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset',
                  isLeaf
                    ? 'bg-leaf-50 text-leaf-700 ring-leaf-200'
                    : 'bg-brand-50 text-brand-700 ring-brand-200/80'
                )}
              >
                <Icon className="h-4 w-4" />
              </motion.span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold leading-tight text-ink-900">
                  <span className="mr-1.5 font-mono text-[10.5px] text-ink-400">0{i + 1}</span>
                  {step.label}
                </p>
                <p className="truncate text-[11px] text-ink-500">{step.detail}</p>
              </div>
              {!reduce && (
                <motion.span
                  animate={{ opacity: [0.25, 1, 0.25], scale: [0.9, 1.2, 0.9] }}
                  transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.35 }}
                  className={cn('h-1.5 w-1.5 shrink-0 rounded-full', isLeaf ? 'bg-leaf-500' : 'bg-brand-500')}
                />
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
