import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Baby, Bed, CheckCircle2, Clock, HeartPulse, MapPin, Microscope, Pill, ShieldAlert, Smile, Stethoscope, Syringe } from 'lucide-react';
import { StaggerContainer, StaggerItem } from '../../components/motion';
import { PageHero, Section } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';
import { hospitalPhotos } from '../../data/hospitalPhotos';
import { HOSPITAL_PROFILE_INFO } from '../../data/hospitalProfile';
import { useHospital } from '../../context/HospitalContext';
import { phoneDisplay, phoneHref } from '../../lib/contact';
import { cn } from '../../lib/cn';

export interface HospitalFacility {
  id: string;
  category: 'emergency' | 'opd' | 'lab' | 'tech';
  title: string;
  badge: string;
  location: string;
  timing: string;
  description: string;
  features: string[];
  icon: React.ReactNode;
  photo?: { src: string; alt: string; position?: string };
}

export const hospitalFacilities: HospitalFacility[] = [
  {
    id: 'fac-emergency-icu',
    category: 'emergency',
    title: '24×7 Emergency, ICU & Ventilator Care',
    badge: '24×7 Hour Emergency Services · ICU · Ventilator',
    location: 'Ground Floor, Emergency & Intensive Care Wing',
    timing: '24×7 Hours Open',
    description: 'Round-the-clock emergency triage and Intensive Care Unit (ICU) equipped with continuous multi-parameter monitoring, oxygen delivery, and mechanical ventilator support.',
    features: [
      '24×7 Hour Emergency Services with immediate clinician stabilisation',
      'Adult & critical care ICU beds with Ventilator, CPAP, and BiPAP support',
    ],
    icon: <HeartPulse className="h-5 w-5" />,
  },
  {
    id: 'fac-nicu-picu',
    category: 'emergency',
    title: 'NICU, PICU, CPAP & BiPAP Critical Care',
    badge: 'NICU · PICU · CPAP · BiPAP',
    location: 'Pediatric & Neonatal Intensive Care Unit',
    timing: '24×7 Hours Open',
    description: 'Dedicated Neonatal Intensive Care Unit (NICU) and Pediatric Intensive Care Unit (PICU) supervised under Dr. Ajeet Singh for newborns and acutely unwell children.',
    features: [
      'Neonatal radiant warmers, phototherapy units, and temperature control',
      'Non-invasive and invasive airway support including CPAP, BiPAP & Ventilator',
      '24×7 vital monitoring and pediatric emergency preparedness'
    ],
    icon: <Baby className="h-5 w-5" />,
    photo: hospitalPhotos.nicuWard,
  },
  {
    id: 'fac-ipd-ot',
    category: 'emergency',
    title: 'Inpatient Department (IPD) & Operation Theatre (O.T.)',
    badge: 'IPD · O.T.',
    location: 'Inpatient Wards & Sterile O.T. Complex',
    timing: '24×7 Inpatient Care',
    description: 'Clean Inpatient Department (IPD) wards and a well-equipped Operation Theatre (O.T.) supporting surgical, gynecological, and obstetric procedures.',
    features: [
      'Sterile Operation Theatre (O.T.) with surgical lighting and monitoring',
      'Clean inpatient (IPD) beds with dedicated round-the-clock nursing care',
      'Day-care observation, IV therapy, and post-procedure recovery support'
    ],
    icon: <Syringe className="h-5 w-5" />,
  },
  {
    id: 'fac-opd-chambers',
    category: 'opd',
    title: 'Outpatient Consultation Suites (OPD)',
    badge: 'OPD · Multispecialty Clinics',
    location: 'Ground & First Floor OPD Wing',
    timing: 'OPD slots vary by consultant (Mon–Sat)',
    description: 'Dedicated OPD consultation suites across Pediatrics, Neonatology, Medicine, Gynecology & Obstetrics, TB Chest, Dermatology, and Clinical Nutrition & Dietetics.',
    features: [
      'Child-friendly Pediatric & Newborn consultation rooms',
      'Private Medicine and Gynecology & Obstetrics examination suites',
      'Synchronized online & walk-in daily token queue at reception'
    ],
    icon: <Stethoscope className="h-5 w-5" />,
    photo: hospitalPhotos.consultationRoom,
  },
  {
    id: 'fac-dentistry',
    category: 'opd',
    title: 'Dentistry & Oral Care Unit',
    badge: 'Dentistry · BDS, MIDA',
    location: 'Dental Care Suite, Satya Hospital',
    timing: '10:00 AM – 12:00 PM · 06:00 PM – 08:30 PM (Mon–Sat)',
    description: 'Complete dental consultation and procedure suite led by Dr. Malvika Singh (Dental Surgeon) for pediatric and adult dental care.',
    features: [
      'Routine dental examination, scaling, and preventive oral hygiene care',
      'Restorative dentistry, orthodontic evaluation, and minor dental procedures',
      'Autoclave-sterilized dental handpieces and examination instruments'
    ],
    icon: <Smile className="h-5 w-5" />,
    photo: { ...hospitalPhotos.dentalSuite, position: '70% center' },
  },
  {
    id: 'fac-path-lab',
    category: 'lab',
    title: 'Satya Pathology & Diagnostic Laboratory (LAB)',
    badge: 'LAB · Reg. No. RMEE2341492 · 24×7 Open',
    location: 'B 130/138/1 Mehendauri Colony, Teliarganj, Prayagraj - 211004',
    timing: '24 Hours Open (24×7 Diagnostic Services)',
    description: 'In-house 24×7 laboratory (A Unit of Satya Care Foundation) equipped with an Advanced CBC Analyzer across Clinical Bio-Chemistry, Clinical Pathology, and Hematology.',
    features: [
      'FREE Home Sample Collection (Helpline: 9026890891 / WhatsApp: 7376484830)',
      'Advanced CBC Analyzer & automated testing setup (Lab Tech: Mr. Krishna Murat)',
      'Reports reviewed by Consultant Pathologist Dr. B. S. Chauhan'
    ],
    icon: <Microscope className="h-5 w-5" />,
  },
  {
    id: 'fac-pharmacy',
    category: 'lab',
    title: 'In-House Pharmacy',
    badge: 'PHARMACY · Genuine Medicines',
    location: 'Ground Floor, Hospital Entrance',
    timing: 'Daily Support Hours',
    description: 'Accessible hospital pharmacy counter stocked with pediatric, general medicine, maternity, emergency, and post-operative prescriptions.',
    features: [
      'Pediatric syrups, vaccines, sterile disposables, and acute care medicines',
      'Convenient access directly beside the OPD and emergency exit',
      'Cold-chain storage for temperature-sensitive medications and biologicals'
    ],
    icon: <Pill className="h-5 w-5" />,
  },
  {
    id: 'fac-reception-kiosk',
    category: 'tech',
    title: 'Central Reception & Unified Token Kiosk',
    badge: 'Single Sequential Queue',
    location: 'B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj',
    timing: '08:30 AM – 08:00 PM Daily',
    description: 'Central reception desk synchronizing online appointment tokens with walk-in registrations onto the single sequential daily token queue.',
    features: [
      'Real-time queue assistance and digital medical records support',
      'Step-free ramp access from street entrance to consultation corridors',
      'Clear helpdesk guidance for OPD, IPD admissions, and lab tests'
    ],
    icon: <Activity className="h-5 w-5" />,
    photo: hospitalPhotos.waitingRoom,
  },
];

const categories = [
  { id: 'all', label: 'All facilities' },
  { id: 'emergency', label: 'Emergency, ICU, NICU & OT' },
  { id: 'opd', label: 'OPD & Dentistry' },
  { id: 'lab', label: 'Lab & Pharmacy' },
  { id: 'tech', label: 'Reception & queue' },
] as const;

type CategoryId = (typeof categories)[number]['id'];

export const Facilities: React.FC = () => {
  const { settings } = useHospital();
  const [active, setActive] = useState<CategoryId>('all');
  const list = active === 'all' ? hospitalFacilities : hospitalFacilities.filter(f => f.category === active);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Facilities' }]}
        desktopTone="sage"
        mobileTone="sage"
        eyebrow="Facilities & amenities"
        title="24×7 Emergency, critical care and outpatient facilities"
        description="OPD, IPD, O.T., NICU, ICU, PICU, CPAP, BiPAP, Ventilator, 24×7 Pathology Lab, Pharmacy and Dentistry at B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj."
        image={{ src: '/images/satya-hospital-building.jpg', mobileSrc: '/images/satya-hospital-building-800.webp', alt: 'Satya Hospital building and entrance, Teliarganj, Prayagraj', position: '55% 45%' }}
      />

      <Section size="md">
        <div className="mb-8 rounded-3xl border border-brand-200/70 bg-gradient-to-br from-brand-50/70 via-white to-leaf-50/60 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-danger-50 text-danger-600 ring-1 ring-danger-200" aria-hidden="true">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-danger-700">Available round the clock</p>
                <p className="text-base font-semibold text-ink-900">{HOSPITAL_PROFILE_INFO.emergencyBanner}</p>
              </div>
            </div>
            <a
              href={phoneHref(settings.emergencyPhone)}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-4 py-2 text-xs font-semibold text-white hover:bg-ink-800 transition-colors"
            >
              Emergency Helpline: {phoneDisplay(settings.emergencyPhone)}
            </a>
          </div>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Hospital facilities directory">
            {HOSPITAL_PROFILE_INFO.facilitiesList.map(item => (
              <li
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink-800 shadow-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-leaf-600" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div role="tablist" aria-label="Facility categories" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {categories.map(c => {
            const on = c.id === active;
            return (
              <button
                key={c.id}
                role="tab"
                aria-selected={on}
                onClick={() => setActive(c.id)}
                className={cn(
                  'relative h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors cursor-pointer',
                  on ? 'text-white' : 'border border-line bg-white text-ink-700 hover:border-ink-300'
                )}
              >
                {on && <motion.span layoutId="fac-pill" className="absolute inset-0 rounded-full bg-ink-800" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <span className="relative">{c.label}</span>
              </button>
            );
          })}
        </div>

        <StaggerContainer key={active} className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2" staggerDelay={0.05}>
          {list.map((f, i) => (
            <StaggerItem key={f.id} distance={10} className="h-full">
              <article className="flex h-full flex-col rounded-3xl border border-line bg-white p-7 shadow-soft">
                <div className="flex items-start gap-4">
                  <span
                    className={cn(
                      'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset',
                      i % 2 ? 'bg-leaf-50 text-leaf-700 ring-leaf-200/70' : 'bg-brand-50 text-brand-700 ring-brand-100'
                    )}
                    aria-hidden="true"
                  >
                    {f.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-leaf-700">{f.badge}</p>
                    <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink-900">{f.title}</h2>
                  </div>
                </div>
                <div className="mt-5 flex items-start gap-4">
                  <p className="text-[15px] leading-relaxed text-ink-600">{f.description}</p>
                  {f.photo && (
                    <img
                      src={f.photo.src}
                      alt={f.photo.alt}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: f.photo.position }}
                      className="aspect-[4/3] w-24 shrink-0 rounded-xl bg-ink-100 object-cover sm:w-32"
                    />
                  )}
                </div>
                <ul className="mt-5 space-y-2.5">
                  {f.features.map(ft => (
                    <li key={ft} className="flex items-start gap-2.5 text-sm text-ink-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />
                      {ft}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 mt-auto flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-[13px] text-ink-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-ink-400" aria-hidden="true" />
                    {f.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-ink-400" aria-hidden="true" />
                    {f.timing}
                  </span>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </Section>

      <CtaBand />
    </>
  );
};
