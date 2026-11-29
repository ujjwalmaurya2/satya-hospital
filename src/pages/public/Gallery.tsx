import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Baby, Bed, Building, Camera, CheckCircle2, ChevronLeft, ChevronRight, Expand, Microscope, Sparkles, Stethoscope, X } from 'lucide-react';
import { StaggerContainer, StaggerItem } from '../../components/motion';
import { PageHero, Section } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';
import { cn } from '../../lib/cn';

export interface GalleryItem {
  id: string;
  title: string;
  category: 'chambers' | 'pathology' | 'daycare' | 'reception';
  categoryLabel: string;
  roomInfo: string;
  description: string;
  equipment: string[];
  icon: React.ReactNode;
  imageSrc?: string;
}

export const hospitalGalleryItems: GalleryItem[] = [
  {
    id: 'gal-campus',
    title: 'Satya Hospital & Pathology main campus',
    category: 'reception',
    categoryLabel: 'Hospital campus',
    roomInfo: 'B130/138/1, Mehendauri Colony, Teliarganj, Prayagraj',
    description:
      'Exterior of Satya Hospital & Pathology: multi-storey hospital facility offering 24×7 emergency services, OPD & IPD care, NICU/PICU, ICU, O.T., Dentistry, and Pathology Laboratory.',
    equipment: ['24×7 Emergency & Ambulance Drop-off', 'Step-free Ramp Access', 'OPD, IPD & Critical Care Campus'],
    icon: <Building className="h-6 w-6" />,
    imageSrc: '/images/satya-hospital-building.jpg',
  },
  {
    id: 'gal-pediatric',
    title: 'Pediatric consultation with Dr. Ajit Singh',
    category: 'chambers',
    categoryLabel: 'Pediatrics & Neonatology',
    roomInfo: 'Pediatric Consultation Suite',
    description:
      'Dr. Ajit Singh (M.B.B.S., DNB Pediatrics SDMH Jaipur, PGPN, MIAP) — Consultant Pediatrician & Neonatologist — making young children feel comfortable during outpatient visits.',
    equipment: ['Child-friendly consultation approach', 'Growth, development & immunisation care', 'Direct PICU & NICU support'],
    icon: <Baby className="h-6 w-6" />,
    imageSrc: '/images/dr-ajit-singh.jpg',
  },
  {
    id: 'gal-nicu',
    title: 'NICU & PICU Intensive Care Ward',
    category: 'daycare',
    categoryLabel: 'NICU, PICU & ICU',
    roomInfo: '24×7 Intensive Care Wing',
    description: 'Multi-bed neonatal and pediatric intensive care unit with radiant warmers, phototherapy lamps, CPAP/BiPAP, ventilator readiness, and round-the-clock monitoring.',
    equipment: ['NICU & PICU Radiant Warmers', 'CPAP, BiPAP & Ventilator Support', '24×7 Continuous Vital Monitoring'],
    icon: <Bed className="h-6 w-6" />,
    imageSrc: '/images/satya-nicu-ward.jpg',
  },
  {
    id: 'gal-pediatric-exam',
    title: 'Child & family consultation suite',
    category: 'chambers',
    categoryLabel: 'OPD suites',
    roomInfo: 'Pediatric OPD Suite',
    description:
      'A warm, child-friendly consultation chamber where doctors examine gently and unhurriedly, with parents seated alongside.',
    equipment: ['Calibrated pediatric stethoscope', 'Child-safe examination mat', 'Gentle examination lighting'],
    icon: <Baby className="h-6 w-6" />,
    imageSrc: '/images/pediatric-hero.jpg',
  },
  {
    id: 'gal-newborn',
    title: 'Newborn & infant examination suite',
    category: 'chambers',
    categoryLabel: 'Newborn care',
    roomInfo: 'Neonatal & Infant Suite',
    description:
      'A clean, climate-regulated examination area with digital baby scales, length-measuring mats and natural daylight.',
    equipment: ['Digital infant scale', 'Infant length-measuring mat', 'Sanitised disposable bed rolls'],
    icon: <Sparkles className="h-6 w-6" />,
    imageSrc: '/images/newborn-care.jpg',
  },
  {
    id: 'gal-5',
    title: 'Central reception & outpatient corridor',
    category: 'reception',
    categoryLabel: 'Reception & waiting',
    roomInfo: 'B130/138/1, Mehendauri Colony, Teliarganj',
    description: 'Main hospital reception counter, outpatient consultation corridor, staircase access and patient registration desk for unified daily OPD tokens.',
    equipment: ['Unified queue terminal', '24×7 emergency enquiry desk', 'Ground-floor reception & pharmacy access'],
    icon: <Building className="h-6 w-6" />,
    imageSrc: '/images/satya-reception-corridor.jpg',
  },
  {
    id: 'gal-2',
    title: 'Advanced CBC Analyzer & Testing Setup at Satya Pathology',
    category: 'pathology',
    categoryLabel: 'Pathology lab',
    roomInfo: 'B 130/138/1 Mehendauri Colony, Teliarganj',
    description: 'Calibrated Advanced CBC Analyzer and clinical laboratory testing setup at Satya Pathology (A Unit of Satya Care Foundation · Reg. No. RMEE2341492), operating 24×7 with Lab Technologist Mr. Krishna Murat under Consultant Pathologist Dr. B. S. Chauhan.',
    equipment: ['Advanced CBC Analyzer', 'Clinical Bio-Chemistry & Hematology Setup', '24×7 Laboratory & Free Home Collection'],
    icon: <Microscope className="h-6 w-6" />,
    imageSrc: '/images/satya-pathology-facility.jpg',
  },
  {
    id: 'gal-1',
    title: 'Consultation suite — Medicine & Gyne/Obs',
    category: 'chambers',
    categoryLabel: 'OPD chambers',
    roomInfo: 'Outpatient Consultation Wing',
    description: 'Private outpatient examination suites for General Medicine (Dr. C. S. Singh) and Gynecology & Obstetrics (Dr. Deepika Notiyal, Dr. Shivagni Yadav), alongside our Dentistry Care Suite (Dr. Malvika Singh).',
    equipment: ['Diagnostic wall set', 'Digital sphygmomanometer', 'Queue terminal link'],
    icon: <Stethoscope className="h-6 w-6" />,
  },
  {
    id: 'gal-4',
    title: 'Operation Theatre (O.T.) & IPD Support',
    category: 'daycare',
    categoryLabel: 'NICU, ICU & OT',
    roomInfo: 'Clinical Procedure Wing',
    description: 'Sterile Operation Theatre (O.T.), Inpatient Department (IPD) beds and adult ICU observation setup with oxygen, airway and post-procedure care.',
    equipment: ['Operation Theatre (O.T.)', 'Inpatient Wards (IPD) & Adult ICU', 'Oxygen, CPAP, BiPAP & Ventilator Readiness'],
    icon: <Building className="h-6 w-6" />,
  },
];

const tabs = [
  { id: 'all', label: 'All areas' },
  { id: 'chambers', label: 'Consultation suites' },
  { id: 'pathology', label: 'Pathology lab' },
  { id: 'daycare', label: 'NICU, ICU & OT' },
  { id: 'reception', label: 'Reception & campus' },
];

export const Gallery: React.FC = () => {
  const [category, setCategory] = useState('all');
  const [index, setIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  const items = category === 'all' ? hospitalGalleryItems : hospitalGalleryItems.filter(i => i.category === category);
  const active = index !== null ? items[index] : null;
  const isOpen = index !== null;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIndex(null);
      if (e.key === 'ArrowRight') setIndex(i => (i === null ? 0 : (i + 1) % items.length));
      if (e.key === 'ArrowLeft') setIndex(i => (i === null ? 0 : (i - 1 + items.length) % items.length));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      lastTrigger.current?.focus();
    };
  }, [isOpen, items.length]);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Gallery' }]}
        eyebrow="Visual tour"
        title="Inside Satya Hospital"
        description="Reception, pediatric consultation with Dr. Ajit Singh, NICU & PICU wards, inpatient areas and the pathology laboratory in Mehendauri Colony, Teliarganj, Prayagraj."
      />

      <Section size="md">
        <div role="tablist" aria-label="Gallery areas" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {tabs.map(t => {
            const on = t.id === category;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setCategory(t.id);
                  setIndex(null);
                }}
                className={cn(
                  'relative h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors cursor-pointer',
                  on ? 'text-white' : 'border border-line bg-white text-ink-700 hover:border-ink-300'
                )}
              >
                {on && <motion.span layoutId="gal-pill" className="absolute inset-0 rounded-full bg-ink-800" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </div>

        <StaggerContainer key={category} className="mt-10 grid grid-cols-1 auto-rows-[240px] gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:auto-rows-[260px]" staggerDelay={0.05}>
          {items.map((item, i) => {
            const feature = Boolean(item.imageSrc) && i === 0;
            return (
              <StaggerItem key={item.id} distance={10} className={cn('h-full', feature && 'sm:col-span-2 sm:row-span-2')}>
                <button
                  type="button"
                  onClick={e => {
                    lastTrigger.current = e.currentTarget;
                    setIndex(i);
                  }}
                  className="group relative block h-full w-full overflow-hidden rounded-3xl text-left ring-1 ring-ink-900/5 cursor-pointer"
                  aria-label={`View ${item.title}`}
                >
                  {item.imageSrc ? (
                    <>
                      <img
                        src={item.imageSrc}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/5 to-transparent" />
                    </>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-leaf-50">
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_center,var(--color-ink-200)_1px,transparent_1px)] [background-size:18px_18px]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute left-1/2 top-[40%] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-card ring-1 ring-line"
                      >
                        {item.icon}
                      </span>
                      <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-ink-500 ring-1 ring-line">
                        <Camera className="h-3 w-3" aria-hidden="true" /> Photo coming soon
                      </span>
                    </div>
                  )}
                  <div className={cn('absolute inset-x-0 bottom-0 p-5 sm:p-6', item.imageSrc ? 'text-white' : 'text-ink-900')}>
                    <p className={cn('text-xs font-medium', item.imageSrc ? 'text-white/75' : 'text-leaf-700')}>{item.categoryLabel}</p>
                    <p className={cn('mt-1 font-semibold tracking-tight', feature ? 'text-2xl' : 'text-[17px]')}>{item.title}</p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-800 opacity-0 shadow-soft transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <Expand className="h-4 w-4" />
                  </span>
                </button>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </Section>

      {createPortal(
        <AnimatePresence>
          {active && index !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] flex items-end justify-center bg-ink-950/80 backdrop-blur-sm sm:items-center sm:p-6"
              onClick={() => setIndex(null)}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={active.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={e => e.stopPropagation()}
                className="relative max-h-[94dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-float sm:rounded-3xl"
              >
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setIndex(null)}
                  className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink-800 shadow-soft hover:bg-white cursor-pointer"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
                {active.imageSrc ? (
                  <img src={active.imageSrc} alt={active.title} className="aspect-[16/9] w-full bg-ink-100 object-cover" />
                ) : (
                  <div className="flex aspect-[16/7] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-brand-50 to-leaf-50">
                    <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-card ring-1 ring-line" aria-hidden="true">
                      {active.icon}
                    </span>
                    <span className="text-xs font-medium text-ink-500">Photograph coming soon</span>
                  </div>
                )}
                <div className="p-6 sm:p-8">
                  <p className="text-sm font-medium text-leaf-700">
                    {active.categoryLabel} · {active.roomInfo}
                  </p>
                  <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink-900">{active.title}</h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-600">{active.description}</p>
                  <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {active.equipment.map(eq => (
                      <li key={eq} className="flex items-center gap-2.5 text-sm text-ink-700">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />
                        {eq}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIndex((index - 1 + items.length) % items.length)}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink-700 hover:border-ink-400 cursor-pointer"
                        aria-label="Previous"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIndex((index + 1) % items.length)}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink-700 hover:border-ink-400 cursor-pointer"
                        aria-label="Next"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>
                    <span className="text-sm tabular-nums text-ink-500">
                      {index + 1} of {items.length}
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      <CtaBand />
    </>
  );
};
