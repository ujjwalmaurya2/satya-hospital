import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, ChevronRight, ClipboardList, Clock, FlaskConical, MapPin, PhoneCall, Stethoscope } from 'lucide-react';
import { ScrollReveal } from '../../components/motion';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { hospitalPhotos } from '../../data/hospitalPhotos';
import { cleanSettingText, phoneHref, to12h } from '../../lib/contact';
import { cn } from '../../lib/cn';
import { CareDirectory, FamilyHero } from './HomeCare';

const tap = 'motion-safe:transition-transform motion-safe:active:scale-[0.98]';
const quickLinks = [
  { label: 'My visits', to: '/patient/appointments', icon: CalendarDays, color: 'bg-brand-100 text-brand-900' },
  { label: 'Lab orders', to: '/patient/lab-orders', icon: ClipboardList, color: 'bg-[#eaf4df] text-leaf-900' },
  { label: 'Doctors', to: '/doctors', icon: Stethoscope, color: 'bg-[#fff0d4] text-[#714114]' },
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
      <FamilyHero nextOpd={`${shortDate(nextEligibleDate)} · ${to12h(settings.opdStartTime)}`} emergencyPhone={settings.emergencyPhone} firstName={firstName} />
      <CareDirectory />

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
