import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Images,
  MapPin,
  Microscope,
  PhoneCall,
  Plus,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { Button, LinkButton } from '../../components/common/Button';
import { ScrollReveal, StaggerContainer, StaggerItem } from '../../components/motion';
import { IconTile, Section, SectionHeading } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';
import { useHospital } from '../../context/HospitalContext';
import { HOSPITAL_PROFILE_INFO } from '../../data/hospitalProfile';
import { formatInr, PATHOLOGY_LAB_INFO } from '../../data/pathologyRateList';
import { checkOnlineBookingCutoff, getHospitalDateWithOffset, getHospitalTodayDate, getNextEligibleOpdDate } from '../../lib/tokens';
import { cleanSettingText, phoneDisplay, phoneHref, to12h } from '../../lib/contact';
import { hospitalPhotos } from '../../data/hospitalPhotos';
import { cn } from '../../lib/cn';
import { CareDirectory, FamilyHero } from './HomeCare';

function prettyDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Kolkata',
  });
}

function initials(name: string) {
  return name
    .replace(/^Dr\.?\s*/i, '')
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(n => n[0])
    .join('');
}

export const Home: React.FC = () => {
  const { settings, departments, doctors, pathologyTests } = useHospital();
  const navigate = useNavigate();

  const nextEligibleDate = getNextEligibleOpdDate({
    cutoffTimeStr: settings.onlineCutoffTime,
    operatingDays: settings.operatingDays,
    holidays: settings.holidays,
  });

  // Quick booking: pick a date, then sign in and complete details on /book-appointment.
  const [date, setDate] = useState(nextEligibleDate);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const maxDays = settings.maxAdvanceBookingDays || 30;

  const cutoff = checkOnlineBookingCutoff(date, {
    cutoffTimeStr: settings.onlineCutoffTime,
    operatingDays: settings.operatingDays,
    holidays: settings.holidays,
    maxAdvanceDays: maxDays,
  });

  const submitQuickBooking = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/book-appointment?date=${encodeURIComponent(date)}`);
  };

  const opd = to12h(settings.opdStartTime);
  const cutoffTime = to12h(settings.onlineCutoffTime);
  const shortcuts = [
    { title: 'Find a doctor', detail: 'Specialists and consultation hours', to: '/doctors', icon: Stethoscope, tone: 'sky' },
    { title: 'Book lab tests', detail: 'Browse tests and home collection', to: '/lab-tests', icon: Microscope, tone: 'sage' },
    { title: 'Explore the hospital', detail: 'See our rooms and facilities', to: '/gallery', icon: Images, tone: 'peach' },
  ];

  const guidance = [
    { title: 'Before the visit', text: "Bring any previous reports, a list of current medicines and vaccination records for children." },
    { title: 'At the hospital', text: 'Check in at reception with your OPD token. Online bookings and walk-ins use the same queue.' },
    { title: 'Reports online', text: 'Verified pathology reports can be downloaded as PDFs from the patient portal — no waiting for printouts.' },
  ];

  const faqs = [
    {
      q: 'What time does online OPD booking close?',
      a: `Online booking for a given day closes at ${cutoffTime} IST on that day, so the morning list can be finalised. Walk-in registration at reception continues once OPD begins at ${opd}.`,
    },
    {
      q: 'How does the shared token queue work?',
      a: 'Online bookings and walk-ins share one sequential daily queue. No token is issued twice, and patients are called strictly in order.',
    },
    {
      q: "What should I bring to an appointment?",
      a: 'Bring any previous reports, prescriptions and a list of current medicines. For a child’s visit, bring vaccination records if available.',
    },
    {
      q: 'When can I see my pathology report?',
      a: 'After processing, every report is reviewed and signed off by the pathologist. It is then published to your patient portal as a downloadable PDF.',
    },
    {
      q: 'Do I need to pay online to book a token?',
      a:
        settings.isOnlinePaymentEnabled && settings.isPolicyApprovedByHospital && settings.consultationFee
          ? `Yes. The OPD consultation fee is paid securely online when you book, and your token is issued once the payment is verified.`
          : 'No online payment is required at present. Consultation fees are paid at the reception desk when you arrive.',
    },
  ];

  return (
    <div className="overflow-x-clip">
      {/* Phones get an app-style home; the desktop sections below start at md. */}

      <div className="hidden md:block">
      <FamilyHero nextOpd={`${prettyDate(nextEligibleDate)} at ${opd}`} emergencyPhone={settings.emergencyPhone} />
      <CareDirectory />

      {/* ----------------------------------------------------- QUICK BOOKING */}
      <div className="container-page mt-5 lg:mt-6">
        <ScrollReveal distance={12}>
          <form
            onSubmit={submitQuickBooking}
            className="desktop-quick-booking"
            aria-labelledby="quick-booking-title"
          >
            <div className="desktop-quick-booking-row">
              <div className="flex items-center gap-3.5">
                <span className="desktop-book-icon" aria-hidden="true"><CalendarDays size={24} /></span>
                <div>
                  <h2 id="quick-booking-title" className="text-lg font-semibold tracking-tight text-ink-900">
                    Book an OPD appointment
                  </h2>
                  <p className="mt-0.5 text-sm text-ink-700">Same-day online booking closes at {cutoffTime}.</p>
                </div>
              </div>
              <div className="desktop-quick-booking-fields">
                <div>
                  <label htmlFor="qb-date" className="field-label">Appointment date</label>
                  <input
                    id="qb-date"
                    type="date"
                    className="field-control"
                    min={getHospitalTodayDate()}
                    max={getHospitalDateWithOffset(maxDays)}
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" size="md" className="desktop-primary-action h-[46px] shrink-0" disabled={!cutoff.allowed} rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Book OPD
                </Button>
              </div>
            </div>
            <AnimatePresence initial={false}>
              {!cutoff.allowed && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 flex flex-col gap-2 rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 text-[13px] text-warning-700 sm:flex-row sm:items-center sm:justify-between">
                    <span className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      {cutoff.reason}
                    </span>
                    {cutoff.nextEligibleDate && cutoff.nextEligibleDate !== date && (
                      <button type="button" onClick={() => setDate(cutoff.nextEligibleDate!)} className="link shrink-0 text-left cursor-pointer">
                        Use {prettyDate(cutoff.nextEligibleDate)}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </ScrollReveal>
      </div>

      <nav className="container-page mt-5 lg:mt-6" aria-label="Explore care at Satya">
        <div className="desktop-shortcuts">
          {shortcuts.map(({ title, detail, to, icon: Icon, tone }) => (
            <Link key={to} to={to} data-tone={tone} className="desktop-shortcut">
              <span className="desktop-shortcut-icon"><Icon size={21} aria-hidden="true" /></span>
              <span>
                <strong>{title}</strong>
                <small>{detail}</small>
              </span>
              <ArrowUpRight size={18} className="desktop-shortcut-arrow" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </nav>

      {/* ----------------------------------------------------- ABOUT (authentic photo) */}
      <Section size="lg" tone="tint">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <ScrollReveal className="lg:col-span-6" direction="right" distance={16}>
            <div>
              <div className="family-hospital-photo overflow-hidden">
                <img
                  src={hospitalPhotos.waitingRoom.src}
                  alt={hospitalPhotos.waitingRoom.alt}
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <Link to="/contact" className="mt-4 flex w-fit items-center gap-3 text-sm font-semibold text-brand-800 hover:underline">
                <img src="/images/satya-hospital-building-800.webp" alt="" width={80} height={54} className="family-hospital-photo h-[54px] w-20 object-cover" />
                <span>Visit Satya Hospital</span><ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </ScrollReveal>
          <ScrollReveal className="lg:col-span-6" direction="left" distance={16}>
            <h2 className="display-2">Care close to home</h2>
            <p className="lead mt-5">
              Satya Hospital in Teliarganj, Prayagraj brings together general medicine, pediatric and newborn care,
              gynecology, dentistry, 24×7 emergency services and in-house diagnostics.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                ['Comprehensive departments & 24×7 emergency', 'Medicine, Pediatrics, Neonatology, Gyne & Obs, TB Chest, Dermatology, Dentistry, OPD/IPD, O.T., Ventilator, CPAP/BiPAP & Pharmacy.'],
                ['One fair queue', 'Online appointments and walk-in patients are called strictly in token order.'],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-3.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-leaf-600" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink-900">{t}</p>
                    <p className="mt-0.5 text-sm text-ink-500">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <LinkButton to="/about" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Our story
              </LinkButton>
              <LinkButton to="/facilities" variant="ghost">
                View facilities
              </LinkButton>
              <LinkButton to="/gallery" variant="ghost">
                View gallery
              </LinkButton>
            </div>
          </ScrollReveal>
        </div>
      </Section>

      {/* ----------------------------------------------------- DOCTORS */}
      <Section size="lg">
        <ScrollReveal distance={14}>
          <SectionHeading
            title="Meet the medical team"
            description="Each profile lists the doctor’s qualifications, department and consultation room."
            action={
              <LinkButton to="/doctors" variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
                All doctors
              </LinkButton>
            }
          />
        </ScrollReveal>
        <StaggerContainer className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" staggerDelay={0.06}>
          {doctors.map(doc => (
            <StaggerItem key={doc.id} distance={12} className="h-full">
              <article className="flex h-full flex-col rounded-3xl border border-line bg-white p-6 shadow-soft">
                <div className="flex items-center gap-4">
                  {doc.photoUrl ? (
                    <img
                      src={doc.photoUrl}
                      alt={`${doc.fullName}, ${doc.designation}`}
                      className="h-16 w-20 shrink-0 rounded-2xl object-cover object-[50%_18%] shadow-soft ring-1 ring-line"
                      loading="lazy"
                    />
                  ) : (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-100 to-leaf-100 text-lg font-semibold text-brand-800" aria-hidden="true">
                      {initials(doc.fullName)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-semibold tracking-tight text-ink-900">{doc.fullName}</h3>
                    <p className="text-sm text-brand-700">{doc.designation}</p>
                  </div>
                </div>
                <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
                  <div className="flex gap-3">
                    <dt className="w-24 shrink-0 text-ink-500">Qualifications</dt>
                    <dd className="font-medium text-ink-800">{doc.qualifications}</dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="w-24 shrink-0 text-ink-500">Department</dt>
                    <dd className="font-medium text-ink-800">{doc.department}</dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="w-24 shrink-0 text-ink-500">OPD</dt>
                    <dd className="font-medium text-ink-800">{doc.opdTimings}</dd>
                  </div>
                </dl>
                <div className="mt-auto pt-6">
                  <LinkButton to={`/book-appointment?doctor=${doc.id}`} variant="soft" className="w-full" leftIcon={<CalendarCheck className="h-4 w-4" />}>
                    Book with {doc.fullName.replace(/^Dr\.?\s*/, 'Dr. ').split(' ').slice(0, 3).join(' ')}
                  </LinkButton>
                </div>
              </article>
            </StaggerItem>
          ))}

          <StaggerItem distance={12} className="h-full">
            <article className="flex h-full flex-col justify-between rounded-3xl border border-line bg-gradient-to-br from-brand-50/80 via-white to-leaf-50/70 p-6 shadow-soft">
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-ink-900">Full specialist directory</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  Consultations across Medicine, Pediatrics, Neonatology, Gyne &amp; Obs, TB Chest, Dermatology &amp; Dentistry, backed by 24×7 Emergency, ICU, NICU, PICU, O.T. &amp; Laboratory.
                </p>
              </div>
              <div className="mt-6 space-y-2.5 pt-4">
                <LinkButton to="/doctors" className="w-full" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  View doctors &amp; days
                </LinkButton>
                <LinkButton to="/facilities" variant="outline" className="w-full">
                  Explore all 12 facilities
                </LinkButton>
              </div>
            </article>
          </StaggerItem>
        </StaggerContainer>
      </Section>

      {/* ----------------------------------------------------- PATHOLOGY */}
      <Section size="lg" tone="navy" className="desktop-home-lab relative overflow-hidden">
        <div className="relative grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <ScrollReveal className="lg:col-span-5" distance={14}>
            <h2 className="display-2 text-white">Lab tests for every age</h2>
            <p className="mt-5 text-[1.0625rem] leading-relaxed text-white/70">
              Blood, serum and urine diagnostics are processed on-site, with fine-needle sampling for young patients and verification by a
              qualified pathologist before any report is released.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                ['24×7 diagnostic services & FREE home collection', `Call ${PATHOLOGY_LAB_INFO.homeCollectionPhone} or WhatsApp ${PATHOLOGY_LAB_INFO.whatsappNumber} for free sample pickup.`],
                ['Verified by Consultant Pathologist', `${PATHOLOGY_LAB_INFO.departments.join(', ')} signed off by ${PATHOLOGY_LAB_INFO.consultantPathologist} (Reg. No. ${PATHOLOGY_LAB_INFO.registrationNo}).`],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-3.5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-leaf-400" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-white">{t}</p>
                    <p className="mt-0.5 text-sm text-white/60">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <LinkButton to="/pathology-lab" className="bg-white text-ink-900 hover:bg-brand-50" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Explore tests
              </LinkButton>
              <LinkButton
                to="/patient/reports"
                variant="outline"
                className="border-white/25 bg-transparent text-white hover:border-white/50 hover:text-white"
                leftIcon={<FileText className="h-4 w-4" />}
              >
                My reports
              </LinkButton>
            </div>
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-7" distance={14} delay={0.06}>
            <div className="overflow-hidden rounded-3xl bg-white text-ink-800 shadow-float">
              <div className="flex items-center justify-between border-b border-line px-6 py-4">
                <p className="text-sm font-semibold text-ink-900">Frequently requested tests</p>
                <p className="text-xs text-ink-500">In-house rates</p>
              </div>
              <ul className="divide-y divide-line">
                {pathologyTests.slice(0, 5).map(t => (
                  <li key={t.id} className="flex items-center justify-between gap-4 px-6 py-4">
                    <div className="min-w-0">
                      <p className="font-medium text-ink-900">{t.name}</p>
                      <p className="mt-0.5 text-[13px] text-ink-500">
                        {t.category}{t.specimenType ? ` · ${t.specimenType}` : ''}
                        {t.fastingRequired ? ' · Fasting' : ''}
                      </p>
                    </div>
                    <p className="shrink-0 text-base font-semibold tabular-nums text-ink-900">{formatInr(t.price)}</p>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-1 border-t border-line bg-ink-50/60 px-6 py-4 text-[13px] text-ink-500 sm:flex-row sm:items-center sm:justify-between">
                <span>24×7 Open · Free Home Collection: {PATHOLOGY_LAB_INFO.homeCollectionPhone}</span>
                <Link to="/pathology-lab" className="link">
                  All {pathologyTests.length} tests
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </Section>

      {/* ----------------------------------------------------- PARENT GUIDANCE */}
      <Section size="lg">
        <ScrollReveal distance={14}>
          <SectionHeading title="Plan your visit" align="center" />
        </ScrollReveal>
        <div className="relative mt-14">
          <div aria-hidden="true" className="absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-transparent via-line-strong to-transparent md:block" />
          <ol className="relative grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
            {guidance.map((g, i) => (
              <li key={g.title} className="text-center">
                <ScrollReveal delay={i * 0.06} distance={12}>
                  <span className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-base font-semibold text-brand-700 shadow-card ring-1 ring-line">
                    {i + 1}
                  </span>
                  <h3 className="heading-3 mt-5">{g.title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-500">{g.text}</p>
                </ScrollReveal>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      </div>

      {/* ----------------------------------------------------- FAQ */}
      <Section size="md" className="border-t border-line">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2 className="display-2">Frequently asked questions</h2>
            <p className="lead mt-4 hidden sm:block">OPD timings, the token queue and pathology reports.</p>
            <LinkButton to="/contact" variant="outline" className="mt-7 hidden lg:inline-flex" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Ask the reception desk
            </LinkButton>
          </div>
          <div className="lg:col-span-8 divide-y divide-line border-y border-line">
            {faqs.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={f.q}>
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${i}`}
                      aria-expanded={open}
                      aria-controls={`faq-a-${i}`}
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="flex w-full items-center justify-between gap-6 py-5 text-left text-[16px] font-semibold text-ink-900 cursor-pointer"
                    >
                      {f.q}
                      <span
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 transition-[transform,background-color]',
                          open ? 'rotate-45 bg-brand-700 text-white ring-brand-700' : 'text-ink-500 ring-line-strong'
                        )}
                        aria-hidden="true"
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        id={`faq-a-${i}`}
                        role="region"
                        aria-labelledby={`faq-q-${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-6 pr-12 text-[15px] leading-relaxed text-ink-600">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </Section>

      {/* ----------------------------------------------------- VISIT */}
      <Section size="sm" className="hidden pb-0 md:block">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: <Clock className="h-5 w-5" />,
              title: 'OPD hours',
              body: (
                <>
                  From {opd}, Monday to Saturday. Same-day online booking closes {cutoffTime}.
                </>
              ),
            },
            {
              icon: <MapPin className="h-5 w-5" />,
              title: 'Address',
              body: <>{cleanSettingText(settings.address)}</>,
              link: { to: '/contact', label: 'Directions' },
            },
            {
              icon: <PhoneCall className="h-5 w-5" />,
              title: 'Phone',
              body: (
                <>
                  Reception{' '}
                  <a href={phoneHref(settings.phone)} className="font-semibold text-ink-900 hover:underline">
                    {phoneDisplay(settings.phone)}
                  </a>
                  <br />
                  Emergency{' '}
                  <a href={phoneHref(settings.emergencyPhone)} className="font-semibold text-danger-700 hover:underline">
                    {phoneDisplay(settings.emergencyPhone)}
                  </a>
                </>
              ),
            },
          ].map(c => (
            <div key={c.title} className="rounded-3xl border border-line bg-white p-6">
              <IconTile tone="ink">{c.icon}</IconTile>
              <h3 className="heading-3 mt-4 text-base">{c.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{c.body}</p>
              {c.link && (
                <Link to={c.link.to} className="link mt-3 inline-flex items-center gap-1 text-sm">
                  {c.link.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-white">
          <div className="flex flex-col gap-3 border-b border-line px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink-900">How to reach Satya Hospital</h3>
                <p className="text-xs text-ink-500">{cleanSettingText(settings.address)}</p>
              </div>
            </div>
            <a
              href={HOSPITAL_PROFILE_INFO.mapDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link inline-flex shrink-0 items-center gap-1 text-sm font-medium"
            >
              Open in Google Maps <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
          <iframe
            title="Satya Hospital location map — B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj"
            src={HOSPITAL_PROFILE_INFO.mapEmbedUrl}
            className="h-[260px] w-full border-0"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </Section>

      <div className="hidden md:block">
        <CtaBand />
      </div>
    </div>
  );
};
