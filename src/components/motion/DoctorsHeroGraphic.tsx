import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Stethoscope } from 'lucide-react';
import type { DoctorProfile } from '../../types';

/**
 * Lightweight animated specialist constellation shown in the /doctors hero
 * banner. Uses real consultant portraits orbiting a pulsing medical core.
 */
export const DoctorsHeroGraphic: React.FC<{ doctors: DoctorProfile[] }> = ({ doctors }) => {
  const reduce = useReducedMotion();
  const avatars = doctors.filter(d => d.photoUrl).slice(0, 8);

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex w-full max-w-[400px] flex-col items-center justify-center rounded-3xl border border-white/80 bg-white/75 p-5 shadow-lift backdrop-blur-md"
    >
      {/* Orbital constellation */}
      <div className="relative h-[220px] w-[220px] sm:h-[248px] sm:w-[248px]">
        {/* Outer rotating dashed ring */}
        <motion.div
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border border-dashed border-brand-300/80"
        />
        {/* Inner gentle ring */}
        <motion.div
          animate={reduce ? undefined : { rotate: -360 }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-7 rounded-full border border-leaf-300/70"
        />

        {/* Soft center pulse aura */}
        {!reduce && (
          <motion.span
            animate={{ scale: [1, 1.35, 1], opacity: [0.35, 0, 0.35] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeOut' }}
            className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-300/40"
          />
        )}

        {/* Center badge */}
        <div className="absolute left-1/2 top-1/2 z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-brand-200 bg-white shadow-card">
          <motion.span
            animate={reduce ? undefined : { scale: [1, 1.08, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="text-brand-700"
          >
            <Stethoscope className="h-5 w-5" />
          </motion.span>
          <span className="mt-0.5 text-sm font-bold leading-none text-ink-900">{doctors.length}</span>
          <span className="text-[9.5px] font-semibold uppercase tracking-wide text-ink-500">Doctors</span>
        </div>

        {/* Orbiting real doctor avatars */}
        {avatars.map((doc, idx) => {
          const angle = (idx / Math.max(1, avatars.length)) * Math.PI * 2 - Math.PI / 2;
          const radiusPct = 42;
          const x = 50 + Math.cos(angle) * radiusPct;
          const y = 50 + Math.sin(angle) * radiusPct;
          return (
            <motion.div
              key={doc.id}
              initial={reduce ? undefined : { opacity: 0, scale: 0.6 }}
              animate={
                reduce
                  ? undefined
                  : {
                      opacity: 1,
                      scale: 1,
                      y: [0, idx % 2 === 0 ? -4 : 4, 0],
                    }
              }
              transition={{
                opacity: { duration: 0.4, delay: idx * 0.06 },
                scale: { duration: 0.4, delay: idx * 0.06 },
                y: { duration: 3.2 + (idx % 3) * 0.4, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.15 },
              }}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="absolute z-20 h-11 w-11 -translate-x-1/2 -translate-y-1/2 sm:h-12 sm:w-12"
            >
              <img
                src={doc.photoUrl}
                alt=""
                className="h-full w-full aspect-square rounded-full border-2 border-white object-cover object-top shadow-card ring-1 ring-brand-200/80"
                loading="eager"
              />
            </motion.div>
          );
        })}
      </div>

      {/* Subtle animated ECG heartbeat line */}
      <div className="mt-3 w-full border-t border-line/80 pt-3">
        <svg viewBox="0 0 260 28" className="h-6 w-full" fill="none">
          <path
            d="M0 15 H78 L88 15 L95 4 L104 24 L112 9 L118 15 H165 L173 15 L179 7 L186 22 L193 12 L198 15 H260"
            stroke="#E5ECEF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <motion.path
            d="M0 15 H78 L88 15 L95 4 L104 24 L112 9 L118 15 H165 L173 15 L179 7 L186 22 L193 12 L198 15 H260"
            stroke="#1E78A4"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? { pathLength: 1 } : { pathLength: 0, opacity: 0.4 }}
            animate={reduce ? { pathLength: 1 } : { pathLength: [0, 1, 1], opacity: [0.4, 1, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
        <div className="mt-1 flex items-center justify-between text-[11px] font-semibold text-ink-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-leaf-500" />
            Multi-specialty team
          </span>
          <span className="text-brand-700">24×7 Emergency care</span>
        </div>
      </div>
    </div>
  );
};
