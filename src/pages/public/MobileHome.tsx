import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, CalendarPlus, ChevronRight, ClipboardList, Clock, FlaskConical, MapPin, PhoneCall, Stethoscope } from 'lucide-react';
import { ScrollReveal } from '../../components/motion';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { hospitalPhotos } from '../../data/hospitalPhotos';
import { cleanSettingText, phoneDisplay, phoneHref, to12h } from '../../lib/contact';
import { cn } from '../../lib/cn';
import './MobileHome.css';

const tap = 'motion-safe:transition-transform motion-safe:active:scale-[0.98]';
const quickLinks = [
  { label: 'My visits', to: '/patient/appointments', icon: CalendarDays, color: 'bg-brand-100 text-brand-900' },
  { label: 'Lab orders', to: '/patient/lab-orders', icon: ClipboardList, color: 'bg-[#eaf4df] text-leaf-900' },
  { label: 'Doctors', to: '/doctors', icon: Stethoscope, color: 'bg-[#fff0d4] text-[#714114]' },
];

const care = [
  {
    title: 'Pediatric care',
    description: 'Checkups and vaccinations',
    to: '/pediatric-care',
    src: '/images/pediatric-hero-800.webp',
    color: 'bg-[#e8f4fb]',
    position: 'object-[59%_center]',
  },
  {
    title: 'Newborn care',
    description: 'Visits for babies and infants',
    to: '/newborn-care',
    src: '/images/newborn-care-800.webp',
    color: 'bg-[#fff0d4]',
    position: 'object-[61%_center]',
  },
];

const tour = [
  { label: 'Waiting room', ...hospitalPhotos.waitingRoom },
  { label: 'Consultation', ...hospitalPhotos.consultationRoom },
  { label: 'Dental suite', ...hospitalPhotos.dentalSuite },
];

function shortDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
}

/** The mobile home shares the desktop site's booking routes and hospital settings. */
export const MobileHome: React.FC<{ nextEligibleDate: string }> = ({ nextEligibleDate }) => {
  const { settings } = useHospital();
  const { user, patientProfile, isAuthenticated } = useAuth();
  const [tourIndex, setTourIndex] = useState(0);
  const firstName = isAuthenticated ? (patientProfile?.fullName || user?.fullName || '').trim().split(/\s+/)[0] : '';
  const tourPhoto = tour[tourIndex];

  return (
    <div className="bg-(--mobile-canvas) pb-8 md:hidden">
      <section aria-labelledby="m-home-title" className="rounded-br-[3.5rem] bg-(--mobile-sky)">
        <div className="container-page pt-3 pb-6 sm:pt-4 sm:pb-8">
          <a
            href={phoneHref(settings.emergencyPhone)}
            className={cn('flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-0.5 rounded-full bg-[#ffe8e3] px-4 py-1.5 text-[13px] font-bold text-danger-700', tap)}
          >
            <span className="flex items-center gap-2"><PhoneCall className="size-4 shrink-0" aria-hidden="true" /> 24×7 Emergency</span>
            <span className="tabular-nums">{phoneDisplay(settings.emergencyPhone)}</span>
          </a>

          <div className="mt-5 grid items-center gap-4 sm:grid-cols-[0.95fr_1.05fr] sm:gap-x-6">
            <header className="motion-safe:animate-rise">
              {firstName && <p className="mb-1 text-sm font-semibold text-brand-900">Hello, {firstName}</p>}
              <h1 id="m-home-title" className="text-balance text-[clamp(2rem,8.7vw,3rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-ink-900">
                Care for little ones
              </h1>
              <p className="mt-2 max-w-[32ch] text-[15px] leading-snug text-ink-800">Pediatric and newborn care in Teliarganj, Prayagraj.</p>
            </header>

            <div className="relative sm:col-start-2 sm:row-span-2 sm:row-start-1">
              <picture className="mobile-home-photo block aspect-[1.75] overflow-hidden bg-brand-100 motion-safe:animate-fade motion-safe:[animation-delay:80ms] sm:aspect-[1.25]">
                <source media="(max-width: 767px)" srcSet="/images/mobile-home/pediatric-visit.webp" />
                <img
                  src="/images/pediatric-hero.jpg"
                  alt="A smiling child with a pediatrician"
                  width={800}
                  height={598}
                  fetchPriority="high"
                  className="mobile-home-hero-image size-full object-cover object-[center_32%]"
                />
              </picture>
              <img
                src="/images/mobile-home/doctor-bear.webp"
                alt=""
                width={256}
                height={256}
                loading="lazy"
                className="mobile-care-mascot pointer-events-none absolute -bottom-1 right-1 w-[clamp(4.75rem,25vw,7rem)]"
              />
            </div>

            <div className="motion-safe:animate-rise motion-safe:[animation-delay:130ms]">
              <Link
                to="/book-appointment"
                className={cn('group flex min-h-12 items-center gap-2.5 rounded-full bg-brand-800 py-2 pr-4 pl-4 text-[15px] font-bold text-white', tap)}
              >
                <CalendarPlus className="size-5 shrink-0" aria-hidden="true" />
                <span className="flex-1">Book doctor appointment</span>
                <ArrowRight className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-active:translate-x-1" aria-hidden="true" />
              </Link>
              <p className="mt-2.5 flex items-start gap-2 text-[13px] leading-snug font-semibold text-brand-900">
                <Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span>Next OPD {shortDate(nextEligibleDate)} · {to12h(settings.opdStartTime)}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page mt-6" aria-labelledby="m-shortcuts">
        <h2 id="m-shortcuts" className="sr-only">Appointments, lab and contacts</h2>
        <Link to="/lab-tests" className={cn('group flex min-h-16 items-center gap-3 rounded-[1.25rem] bg-[#eaf4df] px-3.5 py-3 text-leaf-900', tap)}>
          <FlaskConical className="size-6 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold leading-tight">Book lab tests</span>
            <span className="mt-0.5 block text-[13px] leading-snug">24×7 lab · Free home sample collection</span>
          </span>
          <ChevronRight className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-active:translate-x-1" aria-hidden="true" />
        </Link>

        <ul className="mt-4 grid grid-cols-4 gap-2">
          {quickLinks.map(({ label, to, icon: Icon, color }) => (
            <li key={to}>
              <Link to={to} className={cn('flex min-h-16 flex-col items-center gap-1.5 rounded-xl text-center text-xs leading-snug font-semibold text-ink-900', tap)}>
                <span className={cn('grid size-11 place-items-center rounded-full', color)}><Icon className="size-5" aria-hidden="true" /></span>
                {label}
              </Link>
            </li>
          ))}
          <li>
            <a href={phoneHref(settings.phone)} className={cn('flex min-h-16 flex-col items-center gap-1.5 rounded-xl text-center text-xs leading-snug font-semibold text-ink-900', tap)}>
              <span className="grid size-11 place-items-center rounded-full bg-[#ffe8e3] text-danger-700"><PhoneCall className="size-5" aria-hidden="true" /></span>
              Call us
            </a>
          </li>
        </ul>
      </section>

      <section className="container-page mt-8" aria-labelledby="m-care">
        <ScrollReveal distance={12} viewportMargin="0px">
          <h2 id="m-care" className="text-[1.5rem] font-extrabold leading-tight tracking-tight text-ink-900">Care at every age</h2>
        </ScrollReveal>
        <ul className="mt-3 grid grid-cols-2 gap-3">
          {care.map(({ title, description, src, color, position, to }, index) => (
            <li key={to} className="flex">
              <ScrollReveal distance={12} delay={0.06 + 0.07 * index} viewportMargin="0px" className="flex w-full">
                <Link to={to} className={cn('mobile-home-photo block w-full overflow-hidden text-ink-900', color, tap)}>
                  <img src={src} alt="" width={800} height={446} loading="lazy" decoding="async" className={cn('aspect-[1.44] w-full object-cover', position)} />
                  <div className="p-3">
                    <p className="flex items-center justify-between gap-1 text-sm leading-tight font-bold">
                      {title} <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
                    </p>
                    <p className="mt-1 text-[13px] leading-snug text-ink-800">{description}</p>
                  </div>
                </Link>
              </ScrollReveal>
            </li>
          ))}
        </ul>
        <ScrollReveal distance={12} delay={0.07} viewportMargin="0px" className="mt-3">
          <Link to="/pathology-lab" className={cn('mobile-home-photo group grid min-h-24 grid-cols-[minmax(0,1fr)_34%] items-stretch overflow-hidden bg-[#eaf4df] text-leaf-900', tap)}>
            <div className="flex flex-col justify-center p-3.5">
              <p className="flex items-center gap-1.5 text-sm leading-tight font-bold">
                Pathology lab <ChevronRight className="size-4 shrink-0 motion-safe:transition-transform motion-safe:group-active:translate-x-1" aria-hidden="true" />
              </p>
              <p className="mt-1 text-[13px] leading-snug">Test information and home collection</p>
            </div>
            <img src="/images/google-maps/gm-03.jpg" alt="" loading="lazy" decoding="async" className="h-full min-h-24 w-full object-cover object-[60%_center]" />
          </Link>
        </ScrollReveal>
      </section>

      <section className="mt-8 rounded-tr-[3.5rem] bg-[#eaf4df]" aria-labelledby="m-tour">
        <div className="container-page py-6">
          <ScrollReveal distance={12} viewportMargin="0px">
            <h2 id="m-tour" className="text-[1.5rem] font-extrabold leading-tight tracking-tight text-ink-900">Take a look around</h2>
            <p className="mt-1 text-sm leading-snug text-leaf-900">Get familiar with Satya Hospital before your visit.</p>
          </ScrollReveal>
          <ScrollReveal distance={12} delay={0.07} viewportMargin="0px">
            <div className="mobile-home-photo mt-4 aspect-[1.9] overflow-hidden bg-leaf-200" aria-live="polite">
              <img
                key={tourPhoto.src}
                src={tourPhoto.src}
                alt={tourPhoto.alt}
                loading="lazy"
                decoding="async"
                className="size-full object-cover object-[center_52%] motion-safe:animate-fade"
              />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Choose a hospital photo">
              {tour.map(({ label }, index) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setTourIndex(index)}
                  aria-pressed={tourIndex === index}
                  className={cn('min-h-11 rounded-full px-3 text-[13px] font-bold leading-tight', tap, tourIndex === index ? 'bg-leaf-900 text-white' : 'bg-white/80 text-leaf-900')}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4">
              <Link to="/gallery" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-leaf-900 underline underline-offset-4">
                View gallery <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link to="/facilities" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-leaf-900 underline underline-offset-4">
                Explore facilities <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="container-page mt-7" aria-labelledby="m-visit">
        <ScrollReveal distance={12} viewportMargin="0px">
          <h2 id="m-visit" className="text-[1.5rem] font-extrabold leading-tight tracking-tight text-ink-900">Visit us</h2>
          <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-ink-800">
            <MapPin className="mt-1 size-4 shrink-0 text-brand-800" aria-hidden="true" />
            {cleanSettingText(settings.address)}
          </p>
          <p className="mt-1 flex items-start gap-2 text-sm leading-relaxed text-ink-800">
            <Clock className="mt-1 size-4 shrink-0 text-brand-800" aria-hidden="true" />
            <span>OPD from {to12h(settings.opdStartTime)}, Mon–Sat · Online booking closes {to12h(settings.onlineCutoffTime)}</span>
          </p>
          <Link to="/contact" className={cn('mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-800 px-4 text-sm font-bold text-white', tap)}>
            Directions <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </ScrollReveal>
      </section>
    </div>
  );
};
