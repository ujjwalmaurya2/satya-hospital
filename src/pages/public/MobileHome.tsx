import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
  Clock,
  FileText,
  FlaskConical,
  MapPin,
  PhoneCall,
  Star,
  Stethoscope,
} from 'lucide-react';
import { ScrollReveal } from '../../components/motion';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { HospitalPhotoCarousel } from '../../components/site/HospitalPhotoCarousel';
import { useHospitalGallery } from '../../hooks/useHospitalGallery';
import { LittleSmilesSection } from '../../components/site/LittleSmilesSection';
import { HowToUseStories } from '../../components/mobile/HowToUseStories';
import { MobileTestimonialsStrip } from '../../components/mobile/MobileTestimonialsStrip';
import {
  GOOGLE_MAPS_RATING_SUMMARY,
  googleMapsPositiveReviews,
} from '../../data/googleReviews';
import { cleanSettingText, phoneHref, to12h } from '../../lib/contact';
import { cn } from '../../lib/cn';

const tap = 'motion-safe:transition-transform motion-safe:active:scale-[0.97]';

const quickLinks = [
  { label: 'My visits', to: '/patient/appointments', icon: CalendarDays, color: 'bg-brand-100 text-brand-900' },
  { label: 'Reports', to: '/patient/reports', icon: FileText, color: 'bg-[#eaf4df] text-leaf-900' },
  { label: 'Doctors', to: '/doctors', icon: Stethoscope, color: 'bg-[#fff0d4] text-[#714114]' },
];

function shortDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Kolkata',
  });
}

const POSITIVE_PCT = Math.round(
  (GOOGLE_MAPS_RATING_SUMMARY.positiveReviews / GOOGLE_MAPS_RATING_SUMMARY.totalReviews) * 100
);

/** Clean, minimal, app-style mobile home (desktop uses Home.tsx at md+). */
export const MobileHome: React.FC<{ nextEligibleDate: string }> = ({ nextEligibleDate }) => {
  const { settings, pathologyTests } = useHospital();
  const { user, patientProfile, isAuthenticated } = useAuth();
  const gallery = useHospitalGallery();
  const reduce = useReducedMotion();
  const firstName = isAuthenticated
    ? (patientProfile?.fullName || user?.fullName || '').trim().split(/\s+/)[0]
    : '';
  const testCount = pathologyTests.length || 33;

  return (
    <div className="bg-(--mobile-canvas) pb-8 md:hidden">
      {/* ------------------------------------------------ MINIMAL APP HEADER */}
      <section className="rounded-b-[2rem] bg-gradient-to-b from-[#e5f4fa] to-[#f4fbfe] pb-5 pt-4">
        <div className="container-page">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-brand-800">
                {firstName ? `Hello, ${firstName}` : 'Teliarganj · Prayagraj'}
              </p>
              <h1 className="mt-0.5 text-[1.45rem] font-extrabold leading-tight tracking-tight text-ink-900">
                Satya Hospital
              </h1>
            </div>
            <a
              href={phoneHref(settings.emergencyPhone)}
              aria-label="Call 24×7 Emergency"
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#ffe8e3] px-3 py-2 text-[11.5px] font-bold text-[#9f2c34] ring-1 ring-[#f6cfc7]',
                tap
              )}
            >
              <PhoneCall className="size-3.5" aria-hidden="true" />
              24×7
            </a>
          </div>

          {/* 1-line next OPD pill */}
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[12px] font-semibold text-ink-800 ring-1 ring-brand-200/70">
            <span className="size-1.5 rounded-full bg-leaf-600" aria-hidden="true" />
            Next OPD: {shortDate(nextEligibleDate)} · {to12h(settings.opdStartTime)}
          </p>

          {/* 2 crisp primary actions */}
          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
            <Link
              to="/book-appointment"
              className={cn(
                'flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#185578] px-3 text-[13.5px] font-bold text-white shadow-soft',
                tap
              )}
            >
              <CalendarCheck className="size-4 shrink-0" aria-hidden="true" />
              Book OPD
            </Link>
            <Link
              to="/lab-tests"
              className={cn(
                'flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#e7f3df] px-3 text-[13.5px] font-bold text-[#224d2b] ring-1 ring-[#cbe0bc]',
                tap
              )}
            >
              <FlaskConical className="size-4 shrink-0" aria-hidden="true" />
              Lab Tests
            </Link>
          </div>
        </div>
      </section>

      {/* -------------------------------------- INSTA/WHATSAPP STYLE STORIES */}
      <HowToUseStories
        opdStartTime={settings.opdStartTime}
        cutoffTime={settings.onlineCutoffTime}
        emergencyPhone={settings.emergencyPhone}
      />

      {/* ----------------------------------- PATIENT TRUST & RESPONSE METER */}
      <section className="container-page mt-5" aria-labelledby="m-meter-title">
        <div className="rounded-3xl border border-line bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 ring-1 ring-amber-200/80">
                <Star className="size-4.5 fill-current" aria-hidden="true" />
              </span>
              <div>
                <h2 id="m-meter-title" className="text-[13.5px] font-extrabold leading-tight text-ink-900">
                  {GOOGLE_MAPS_RATING_SUMMARY.rating} / 5 Patient Rating
                </h2>
                <p className="text-[11px] font-medium text-ink-500">
                  Google Maps · {GOOGLE_MAPS_RATING_SUMMARY.totalReviews} ratings
                </p>
              </div>
            </div>
            <a
              href={GOOGLE_MAPS_RATING_SUMMARY.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-[11px] font-bold text-brand-700"
            >
              Maps <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          </div>

          {/* Animated response meter bar */}
          <div className="mt-3.5">
            <div className="flex items-center justify-between text-[11.5px] font-semibold">
              <span className="text-ink-700">Positive response (4★–5★)</span>
              <span className="tabular-nums text-leaf-700">{POSITIVE_PCT}%</span>
            </div>
            <div
              className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-ink-100"
              role="meter"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={POSITIVE_PCT}
              aria-label="Positive patient response percentage on Google Maps"
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#2e856e] via-[#4ea572] to-[#74c476]"
                initial={{ width: reduce ? `${POSITIVE_PCT}%` : '0%' }}
                whileInView={{ width: `${POSITIVE_PCT}%` }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: reduce ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>

          {/* Compact 3-stat breakdown */}
          <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
            <div className="rounded-xl bg-[#f4f8fa] py-2">
              <p className="text-[15px] font-extrabold tabular-nums text-ink-900">
                {GOOGLE_MAPS_RATING_SUMMARY.positiveReviews}
              </p>
              <p className="text-[10.5px] font-medium text-ink-500">Happy ratings</p>
            </div>
            <div className="rounded-xl bg-[#f4f8fa] py-2">
              <p className="text-[15px] font-extrabold tabular-nums text-ink-900">
                {googleMapsPositiveReviews.length}
              </p>
              <p className="text-[10.5px] font-medium text-ink-500">Reviews</p>
            </div>
            <div className="rounded-xl bg-[#f4f8fa] py-2">
              <p className="text-[15px] font-extrabold tabular-nums text-ink-900">{testCount}</p>
              <p className="text-[10.5px] font-medium text-ink-500">Lab tests</p>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- QUICK SHORTCUTS */}
      <section className="container-page mt-5" aria-labelledby="m-shortcuts">
        <h2 id="m-shortcuts" className="sr-only">Quick actions</h2>
        <ul className="grid grid-cols-4 gap-2">
          {quickLinks.map(({ label, to, icon: Icon, color }) => (
            <li key={to}>
              <Link
                to={to}
                className={cn(
                  'flex min-h-16 flex-col items-center gap-1.5 rounded-xl text-center text-[11.5px] leading-snug font-semibold text-ink-900',
                  tap
                )}
              >
                <span className={cn('grid size-11 place-items-center rounded-full', color)}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          ))}
          <li>
            <a
              href={phoneHref(settings.phone)}
              className={cn(
                'flex min-h-16 flex-col items-center gap-1.5 rounded-xl text-center text-[11.5px] leading-snug font-semibold text-ink-900',
                tap
              )}
            >
              <span className="grid size-11 place-items-center rounded-full bg-[#ffe8e3] text-danger-700">
                <PhoneCall className="size-5" aria-hidden="true" />
              </span>
              Call us
            </a>
          </li>
        </ul>
      </section>

      {/* ------------------------------------------------ HOSPITAL CAROUSEL */}
      <section className="mt-7 rounded-tr-[3rem] bg-[#eaf4df]" aria-labelledby="m-tour">
        <div className="container-page py-5">
          <ScrollReveal distance={12} viewportMargin="0px">
            <h2 id="m-tour" className="text-[1.35rem] font-extrabold leading-tight tracking-tight text-ink-900">
              Inside Satya Hospital
            </h2>
          </ScrollReveal>
          <ScrollReveal distance={12} delay={0.05} viewportMargin="0px">
            <HospitalPhotoCarousel items={gallery} className="mobile-home-photo mt-3.5 rounded-3xl" />
            <div className="mt-1.5 flex flex-wrap gap-x-4">
              <Link to="/gallery" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-leaf-900 underline underline-offset-4">
                Gallery <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link to="/facilities" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-leaf-900 underline underline-offset-4">
                Facilities <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ---------------------------------------------------- LITTLE SMILES */}
      <LittleSmilesSection variant="strip" />

      {/* --------------------------------------- AUTO-SCROLLING TESTIMONIALS */}
      <MobileTestimonialsStrip />

      {/* ---------------------------------------------------------- VISIT US */}
      <section className="container-page mt-7" aria-labelledby="m-visit">
        <ScrollReveal distance={12} viewportMargin="0px">
          <div className="rounded-3xl border border-line bg-white p-4 shadow-soft">
            <h2 id="m-visit" className="text-[1.2rem] font-extrabold leading-tight tracking-tight text-ink-900">
              Visit us
            </h2>
            <p className="mt-2 flex items-start gap-2 text-[13px] leading-relaxed text-ink-700">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-800" aria-hidden="true" />
              {cleanSettingText(settings.address)}
            </p>
            <p className="mt-1 flex items-start gap-2 text-[13px] leading-relaxed text-ink-700">
              <Clock className="mt-0.5 size-4 shrink-0 text-brand-800" aria-hidden="true" />
              <span>OPD {to12h(settings.opdStartTime)}, Mon–Sat · Online cutoff {to12h(settings.onlineCutoffTime)}</span>
            </p>
            <Link
              to="/contact"
              className={cn(
                'mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-brand-800 px-4 text-xs font-bold text-white',
                tap
              )}
            >
              Directions <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
