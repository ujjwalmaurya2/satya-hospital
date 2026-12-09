import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Baby, Building, Camera, CheckCircle2, ChevronLeft, ChevronRight, Expand, Microscope, Sparkles, X } from 'lucide-react';
import { StaggerContainer, StaggerItem } from '../../components/motion';
import { PageHero, Section } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';
import { hospitalPhotos } from '../../data/hospitalPhotos';
import { cn } from '../../lib/cn';

export interface GalleryItem {
  id: string;
  title: string;
  category: 'chambers' | 'pathology' | 'daycare' | 'reception';
  categoryLabel: string;
  roomInfo: string;
  description: string;
  equipment?: string[];
  icon?: React.ReactNode;
  imageSrc?: string;
  imageAlt?: string;
  imagePosition?: string;
}

export const hospitalGalleryItems: GalleryItem[] = [
  {
    id: 'gal-campus',
    title: 'Satya Hospital & Pathology main campus',
    category: 'reception',
    categoryLabel: 'Hospital campus',
    roomInfo: 'B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj',
    description:
      'Exterior of Satya Hospital & Pathology: multi-storey hospital facility offering 24×7 emergency services, OPD & IPD care, NICU/PICU, ICU, O.T., Dentistry, and Pathology Laboratory.',
    equipment: ['24×7 Emergency & Ambulance Drop-off', 'Step-free Ramp Access', 'OPD, IPD & Critical Care Campus'],
    icon: <Building className="h-6 w-6" />,
    imageSrc: '/images/satya-hospital-building.jpg',
  },
  {
    id: 'gal-waiting-room',
    title: 'Patient waiting room',
    category: 'reception',
    categoryLabel: 'Reception & waiting',
    roomInfo: 'Ground floor',
    description: 'Patient and family seating near the reception desk and stairs.',
    imageSrc: hospitalPhotos.waitingRoom.src,
    imageAlt: hospitalPhotos.waitingRoom.alt,
  },
  {
    id: 'gal-5',
    title: 'Reception and outpatient corridor',
    category: 'reception',
    categoryLabel: 'Reception & waiting · Google Maps',
    roomInfo: 'Ground floor',
    description: 'The reception counter opens onto the corridor leading to the outpatient consultation rooms.',
    imageSrc: '/images/google-maps/gm-07.jpg',
    imageAlt: 'Reception counter, seating and outpatient corridor at Satya Hospital',
  },
  {
    id: 'gal-directory',
    title: 'Outpatient doctor directory',
    category: 'reception',
    categoryLabel: 'Reception & waiting',
    roomInfo: 'Outpatient corridor',
    description: 'The doctors’ directory posted beside the outpatient corridor.',
    imageSrc: hospitalPhotos.opdDirectory.src,
    imageAlt: hospitalPhotos.opdDirectory.alt,
    imagePosition: 'center 44%',
  },
  {
    id: 'gal-1',
    title: 'Outpatient consultation room',
    category: 'chambers',
    categoryLabel: 'OPD consultation',
    roomInfo: 'Outpatient consultation wing',
    description: 'A consultation room with a doctor’s desk and seating for patients and family members.',
    imageSrc: hospitalPhotos.consultationRoom.src,
    imageAlt: hospitalPhotos.consultationRoom.alt,
  },
  {
    id: 'gal-examination-room',
    title: 'Outpatient examination room',
    category: 'chambers',
    categoryLabel: 'OPD examination',
    roomInfo: 'Outpatient consultation wing',
    description: 'The examination room includes a consultation desk and a curtained examination area.',
    imageSrc: hospitalPhotos.examinationRoom.src,
    imageAlt: hospitalPhotos.examinationRoom.alt,
  },
  {
    id: 'gal-dentistry',
    title: 'Dental care suite',
    category: 'chambers',
    categoryLabel: 'Dentistry',
    roomInfo: 'Dental care suite',
    description: 'The dental chair, examination light and instruments used for dental consultations and procedures.',
    imageSrc: hospitalPhotos.dentalSuite.src,
    imageAlt: hospitalPhotos.dentalSuite.alt,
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
    id: 'gal-nicu',
    title: 'Neonatal intensive care unit (NICU)',
    category: 'daycare',
    categoryLabel: 'Neonatal intensive care',
    roomInfo: 'Intensive care wing',
    description: 'A view across the neonatal ward showing infant radiant warmers and bedside monitors.',
    imageSrc: hospitalPhotos.nicuWard.src,
    imageAlt: hospitalPhotos.nicuWard.alt,
  },
  {
    id: 'gal-nicu-warmers',
    title: 'Infant radiant warmers',
    category: 'daycare',
    categoryLabel: 'Neonatal intensive care',
    roomInfo: 'NICU ward',
    description: 'A closer view of two infant radiant warmers in the ward.',
    imageSrc: hospitalPhotos.nicuWarmers.src,
    imageAlt: hospitalPhotos.nicuWarmers.alt,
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
    id: 'gal-4',
    title: 'Operation Theatre (O.T.) & surgical suite',
    category: 'daycare',
    categoryLabel: 'NICU, ICU & OT',
    roomInfo: 'Sterile Operation Theatre Wing',
    description: 'Sterile Operation Theatre (O.T.) equipped with twin overhead LED shadowless surgical lights, multipara patient monitor, oxygen supply, and post-operative recovery readiness.',
    equipment: ['Operation Theatre (O.T.)', 'Twin Overhead LED Surgical Lamps', 'Anesthesia, Multipara & Ventilator Readiness'],
    icon: <Building className="h-6 w-6" />,
    imageSrc: '/images/google-maps/gm-17.jpg',
    imageAlt: 'Sterile Operation Theatre with green-draped operating table and overhead LED surgical lights at Satya Hospital',
    imagePosition: 'center 30%',
  },
  {
    id: 'gm-entrance-ramp',
    title: 'Main hospital entrance & OPD ramp',
    category: 'reception',
    categoryLabel: 'Hospital campus · Google Maps',
    roomInfo: 'B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj',
    description: 'Accessible front entrance and step-free ramp of Satya Hospital & Pathology, featuring OPD, IPD, NICU, PICU, ICU, Pathology, Pharmacy, and Dental OPD signage.',
    imageSrc: '/images/google-maps/gm-01.jpg',
    imageAlt: 'Front entrance facade of Satya Hospital with step-free ramp and hospital signage',
  },
  {
    id: 'gm-reception-team',
    title: 'Reception helpdesk staff',
    category: 'reception',
    categoryLabel: 'Reception & waiting · Google Maps',
    roomInfo: 'Ground floor reception',
    description: 'Front-desk coordinators assisting patients and families with OPD bookings, UPI billing, and enquiries.',
    imageSrc: '/images/google-maps/gm-09.jpg',
    imageAlt: 'Reception team behind the Satya Hospital helpdesk counter',
  },
  {
    id: 'gm-entrance-porch',
    title: 'Ground floor driveway & entrance lobby',
    category: 'reception',
    categoryLabel: 'Hospital campus · Google Maps',
    roomInfo: 'Main entrance',
    description: 'Ground-level entrance porch opening directly into the reception and waiting lounge.',
    imageSrc: '/images/google-maps/gm-23.jpg',
    imageAlt: 'Ground floor entrance doorway into Satya Hospital reception',
  },
  {
    id: 'gm-corridor-opd',
    title: 'Outpatient consultation corridor',
    category: 'reception',
    categoryLabel: 'Reception & waiting · Google Maps',
    roomInfo: 'OPD corridor',
    description: 'Clean, well-lit indoor corridor connecting the consultation suites and diagnostic rooms.',
    imageSrc: '/images/google-maps/gm-04.jpg',
    imageAlt: 'Clean indoor corridor leading to consultation rooms at Satya Hospital',
  },
  {
    id: 'gm-staircase-mural',
    title: 'Hospital staircase & lobby',
    category: 'reception',
    categoryLabel: 'Reception & waiting · Google Maps',
    roomInfo: 'Ground floor',
    description: 'Indoor staircase connecting outpatient consultation suites to the inpatient and critical care floors.',
    imageSrc: '/images/google-maps/gm-25.jpg',
    imageAlt: 'Staircase and lobby area inside Satya Hospital',
  },
  {
    id: 'gm-dr-ajit-opd',
    title: 'Dr. Ajit Singh in Pediatric OPD chamber',
    category: 'chambers',
    categoryLabel: 'OPD consultation · Google Maps',
    roomInfo: 'Pediatric consultation suite',
    description: 'Dr. Ajit Singh seated at the outpatient consultation desk welcoming parents and young patients.',
    imageSrc: '/images/google-maps/gm-18.jpg',
    imageAlt: 'Dr. Ajit Singh in his outpatient consultation room at Satya Hospital',
  },
  {
    id: 'gm-doctor-library',
    title: 'Consultation chamber medical reference wall',
    category: 'chambers',
    categoryLabel: 'OPD consultation · Google Maps',
    roomInfo: 'Senior consultant chamber',
    description: 'Pediatric reference textbooks, clinical awards, and patient education resources inside the consultation room.',
    imageSrc: '/images/google-maps/gm-44.jpg',
    imageAlt: 'Medical reference bookshelf and framed credentials in consultation chamber',
  },
  {
    id: 'gm-certifications-wall',
    title: 'Medical registrations & clinical certifications',
    category: 'chambers',
    categoryLabel: 'OPD consultation · Google Maps',
    roomInfo: 'OPD wing',
    description: 'Displayed medical degrees, neonatal training credentials, and clinical accreditations.',
    imageSrc: '/images/google-maps/gm-12.jpg',
    imageAlt: 'Framed medical certificates displayed on the wall at Satya Hospital',
  },
  {
    id: 'gm-cbc-analyzers',
    title: 'Automated Hematology (CBC) & Bio-Chemistry Analyzers',
    category: 'pathology',
    categoryLabel: 'Pathology lab · Google Maps',
    roomInfo: '24×7 Pathology Laboratory',
    description: 'AD-3200 Plus automated CBC hematology analyzer, blood roller mixer, photochem analyzer, and sample rack in the pathology lab.',
    imageSrc: '/images/google-maps/gm-13.jpg',
    imageAlt: 'Automated hematology CBC analyzer and biochemistry equipment at Satya Pathology',
  },
  {
    id: 'gm-lab-biochem',
    title: 'Bio-Chemistry analyzer & sample bench',
    category: 'pathology',
    categoryLabel: 'Pathology lab · Google Maps',
    roomInfo: '24×7 Pathology Laboratory',
    description: 'Clinical sample testing counter with biochemistry analyzer, tube racks, and digital reporting printer.',
    imageSrc: '/images/google-maps/gm-03.jpg',
    imageAlt: 'Pathology laboratory analyzer and blood collection tube racks',
  },
  {
    id: 'gm-lab-microscope',
    title: 'Binocular microscope & hematology mixer',
    category: 'pathology',
    categoryLabel: 'Pathology lab · Google Maps',
    roomInfo: '24×7 Pathology Laboratory',
    description: 'High-precision binocular microscope for peripheral blood smear, urine R/M, and microbiology evaluation.',
    imageSrc: '/images/google-maps/gm-32.jpg',
    imageAlt: 'Clinical binocular microscope on the Satya Pathology lab bench',
  },
  {
    id: 'gm-ipd-twin-ward',
    title: 'Inpatient Ward (IPD) twin-bed recovery bay',
    category: 'daycare',
    categoryLabel: 'NICU, ICU & OT · Google Maps',
    roomInfo: 'Inpatient wing',
    description: 'Clean twin inpatient beds with privacy curtains, IV stands, bedside lockers, and dedicated wall oxygen outlets.',
    imageSrc: '/images/google-maps/gm-31.jpg',
    imageAlt: 'Twin inpatient beds with privacy curtains and oxygen outlets at Satya Hospital',
  },
  {
    id: 'gm-ipd-general-ward',
    title: 'General Inpatient Ward & nursing desk',
    category: 'daycare',
    categoryLabel: 'NICU, ICU & OT · Google Maps',
    roomInfo: 'Inpatient wing',
    description: 'Spacious multi-bed general ward with individual privacy curtains and central nursing supervision desk.',
    imageSrc: '/images/google-maps/gm-14.jpg',
    imageAlt: 'Multi-bed inpatient ward with nursing desk at Satya Hospital',
  },
  {
    id: 'gm-nicu-warmers-pair',
    title: 'Neonatal radiant warmers & CPAP unit',
    category: 'daycare',
    categoryLabel: 'NICU, ICU & OT · Google Maps',
    roomInfo: 'NICU wing',
    description: 'Dual infant radiant warmers paired with phototherapy and ventilator support for critical newborn care.',
    imageSrc: '/images/google-maps/gm-22.jpg',
    imageAlt: 'Twin neonatal radiant warmers and ventilator unit in the NICU',
  },
  {
    id: 'gm-nicu-nursing-station',
    title: 'NICU central nursing station & warming bays',
    category: 'daycare',
    categoryLabel: 'NICU, ICU & OT · Google Maps',
    roomInfo: 'NICU wing',
    description: 'Dedicated neonatal intensive care station keeping every warmer and vital monitor within direct line of sight.',
    imageSrc: '/images/google-maps/gm-11.jpg',
    imageAlt: 'NICU nursing station and infant radiant warmers',
  },
  {
    id: 'gm-nicu-ventilator-bay',
    title: 'Neonatal warmer & respiratory support bay',
    category: 'daycare',
    categoryLabel: 'NICU, ICU & OT · Google Maps',
    roomInfo: 'NICU wing',
    description: 'Newborn resuscitation warmer paired with neonatal ventilator and multipara monitoring.',
    imageSrc: '/images/google-maps/gm-05.jpg',
    imageAlt: 'Neonatal radiant warmer with respiratory ventilator unit',
  },
  {
    id: 'gm-resuscitation-trolley',
    title: 'Pediatric warmer & emergency trolley',
    category: 'daycare',
    categoryLabel: 'NICU, ICU & OT · Google Maps',
    roomInfo: 'Critical care wing',
    description: 'Dedicated infant care station and sterile dressing drums kept ready for emergency stabilization.',
    imageSrc: '/images/google-maps/gm-28.jpg',
    imageAlt: 'Infant warmer and sterile drums inside Satya Hospital',
  },
  {
    id: 'gm-cssd-sterilization',
    title: 'CSSD & surgical instrument sterilization room',
    category: 'daycare',
    categoryLabel: 'NICU, ICU & OT · Google Maps',
    roomInfo: 'Operation Theatre support wing',
    description: 'Central Sterile Services area maintaining autoclaved stainless-steel dressing drums and sterile O.T. linen.',
    imageSrc: '/images/google-maps/gm-26.jpg',
    imageAlt: 'Sterile surgical drums and sterilization unit near the Operation Theatre',
  },
  {
    id: 'gm-autoclave-unit',
    title: 'Vertical steam autoclaves',
    category: 'daycare',
    categoryLabel: 'NICU, ICU & OT · Google Maps',
    roomInfo: 'CSSD room',
    description: 'Two vertical steam autoclaves used to sterilize surgical instruments and dressing packs.',
    imageSrc: '/images/google-maps/gm-30.jpg',
    imageAlt: 'Two stainless-steel steam autoclaves at Satya Hospital',
  },
  {
    id: 'gm-team-group',
    title: 'Satya Hospital medical & support team',
    category: 'reception',
    categoryLabel: 'Hospital team · Google Maps',
    roomInfo: 'Satya Hospital family',
    description: 'Doctors, nursing staff, and support coordinators of Satya Hospital & Pathology in Prayagraj.',
    imageSrc: '/images/google-maps/gm-37.jpg',
    imageAlt: 'Group photograph of the Satya Hospital doctors and staff team',
  },
];

const heroSlides = hospitalGalleryItems.filter((item): item is GalleryItem & { imageSrc: string } =>
  Boolean(item.imageSrc)
);

const HeroPhotoCarousel: React.FC<{ onOpenItem: (id: string, trigger: HTMLElement) => void; dialogOpen: boolean }> = ({ onOpenItem, dialogOpen }) => {
  const [slide, setSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [desktop, setDesktop] = useState(() => window.matchMedia('(min-width: 48rem)').matches);
  const prefersReducedMotion = useReducedMotion();

  const total = heroSlides.length;
  const current = heroSlides[slide];

  useEffect(() => {
    const query = window.matchMedia('(min-width: 48rem)');
    const sync = () => setDesktop(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const autoplay = desktop && !prefersReducedMotion;
  useEffect(() => {
    if (!autoplay || hovered || focused || dialogOpen || total <= 1) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setSlide(prev => (prev + 1) % total);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [autoplay, hovered, focused, dialogOpen, total]);

  const goTo = (nextIdx: number, dir: number) => {
    setDirection(dir);
    setSlide((nextIdx + total) % total);
  };

  return (
    <div
      className="mobile-photo-frame group relative h-[clamp(185px,54vw,290px)] w-full overflow-hidden rounded-3xl bg-ink-900 md:h-[310px] md:rounded-[28px] md:shadow-lift md:ring-1 md:ring-ink-900/10 lg:h-[clamp(290px,calc(100svh-210px),420px)]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Satya Hospital photo highlights"
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={current.id}
          custom={direction}
          variants={
            !desktop || prefersReducedMotion
              ? {
                  enter: { opacity: 0 },
                  center: { opacity: 1 },
                  exit: { opacity: 0 },
                }
              : {
                  enter: (dir: number) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0.4 }),
                  center: { x: 0, opacity: 1 },
                  exit: (dir: number) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0.4 }),
                }
          }
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: prefersReducedMotion ? 0 : desktop ? 0.55 : 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <img
            src={current.imageSrc}
            alt={current.imageAlt || current.title}
            loading={slide === 0 ? 'eager' : 'lazy'}
            decoding="async"
            style={{ objectPosition: current.imagePosition || 'center' }}
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-[4000ms] md:motion-safe:group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/25 to-ink-950/10"
          />
        </motion.div>
      </AnimatePresence>

      {/* Top bar: counter & expand button */}
      <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-950/55 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md ring-1 ring-white/15">
          <span className="h-1.5 w-1.5 rounded-full bg-leaf-400" aria-hidden="true" />
          {slide + 1} / {total}
        </span>
        <button
          type="button"
          onClick={event => onOpenItem(current.id, event.currentTarget)}
          aria-label={`Inspect ${current.title}`}
          className="flex size-11 items-center justify-center rounded-full bg-ink-950/70 text-white transition hover:bg-white hover:text-ink-900 cursor-pointer md:size-8"
        >
          <Expand className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Prev / Next arrows */}
      <button
        type="button"
        onClick={() => goTo(slide - 1, -1)}
        aria-label="Previous highlight photo"
        className="absolute left-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink-950/70 text-white transition-colors hover:bg-white hover:text-ink-900 cursor-pointer md:left-3 md:size-9 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => goTo(slide + 1, 1)}
        aria-label="Next highlight photo"
        className="absolute right-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink-950/70 text-white transition-colors hover:bg-white hover:text-ink-900 cursor-pointer md:right-3 md:size-9 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Bottom caption & slide indicators */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-6">
        <button
          type="button"
          onClick={event => onOpenItem(current.id, event.currentTarget)}
          className="block w-full text-left cursor-pointer"
        >
          <p className="hidden text-[11px] font-semibold uppercase tracking-wider text-brand-300 md:block">
            {current.categoryLabel}
          </p>
          <p className="mt-1 line-clamp-1 text-base font-semibold tracking-tight text-white sm:text-lg">
            {current.title}
          </p>
        </button>
        <div className="mt-3 hidden items-center gap-3 md:flex">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/25" aria-hidden="true">
            <div
              className="h-full rounded-full bg-white motion-safe:transition-[width] motion-safe:duration-300"
              style={{ width: `${((slide + 1) / total) * 100}%` }}
            />
          </div>
          {autoplay && <span className="shrink-0 text-[11px] font-medium text-white/80">Auto-sliding</span>}
        </div>
      </div>
    </div>
  );
};

const tabs = [
  { id: 'all', label: 'All areas' },
  { id: 'chambers', label: 'OPD & dentistry' },
  { id: 'pathology', label: 'Pathology lab' },
  { id: 'daycare', label: 'NICU, ICU & OT' },
  { id: 'reception', label: 'Reception & campus' },
];

const photoSurfaces: Record<GalleryItem['category'], string> = {
  reception: 'max-md:bg-(--mobile-sky)',
  chambers: 'max-md:bg-(--mobile-peach)',
  daycare: 'max-md:bg-(--mobile-sage)',
  pathology: 'max-md:bg-(--mobile-rose)',
};

export const Gallery: React.FC = () => {
  const [category, setCategory] = useState('all');
  const [index, setIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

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
        mobileTone="sage"
        eyebrow="Visual tour"
        title="Inside Satya Hospital"
        description="Explore the reception and waiting areas, outpatient consultation rooms, dental suite, NICU and pathology laboratory at Satya Hospital."
        asideWide
        aside={
          <HeroPhotoCarousel
            dialogOpen={isOpen}
            onOpenItem={(id, trigger) => {
              lastTrigger.current = trigger;
              setCategory('all');
              const idx = hospitalGalleryItems.findIndex(item => item.id === id);
              if (idx !== -1) setIndex(idx);
            }}
          />
        }
      />

      <Section size="md" className="max-md:pt-5">
        <div role="tablist" aria-label="Gallery areas" className="flex flex-wrap gap-1.5 md:gap-2">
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
                  'relative min-h-11 rounded-full px-3 text-[13px] font-semibold transition-colors cursor-pointer md:min-h-10 md:px-4 md:text-sm md:font-medium',
                  on ? 'text-white' : 'bg-brand-50 text-ink-700 md:border md:border-line md:bg-white hover:border-ink-300'
                )}
              >
                {on && <motion.span layoutId={prefersReducedMotion ? undefined : 'gal-pill'} className="absolute inset-0 rounded-full bg-brand-800 md:bg-ink-800" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </div>

        <StaggerContainer key={category} className="mt-4 grid grid-cols-2 gap-3 md:mt-10 md:auto-rows-[240px] md:gap-5 lg:grid-cols-3 lg:auto-rows-[260px]" staggerDelay={0.015} viewportMargin="0px">
          {items.map((item, i) => {
            const feature = Boolean(item.imageSrc) && i === 0;
            return (
              <StaggerItem key={item.id} distance={10} className={cn('min-w-0 h-full', feature && 'md:col-span-2 md:row-span-2')}>
                <button
                  type="button"
                  onClick={e => {
                    lastTrigger.current = e.currentTarget;
                    setIndex(i);
                  }}
                  className={cn('mobile-photo-frame group relative block h-full w-full overflow-hidden rounded-3xl text-left cursor-pointer md:ring-1 md:ring-ink-900/5 max-md:flex max-md:flex-col motion-safe:transition-transform motion-safe:active:scale-[0.98]', photoSurfaces[item.category])}
                  aria-label={`View ${item.title}`}
                >
                  <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden md:absolute md:inset-0 md:aspect-auto">
                    {item.imageSrc ? (
                      <>
                          <img
                            src={item.imageSrc}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            style={{ objectPosition: item.imagePosition }}
                            className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.03]"
                          />
                          <div aria-hidden="true" className="absolute inset-0 hidden bg-gradient-to-t from-ink-950/80 via-ink-950/5 to-transparent md:block" />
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
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1.5 right-2 flex size-7 items-center justify-center rounded-full bg-white/95 text-ink-800 md:bottom-auto md:left-4 md:right-auto md:top-4 md:size-9 md:opacity-0 md:shadow-soft md:transition-opacity md:group-hover:opacity-100 md:group-focus-visible:opacity-100"
                    >
                      <Expand className="size-3.5 md:size-4" />
                    </span>
                  </div>
                  <div className={cn('w-full p-2.5 md:absolute md:inset-x-0 md:bottom-0 md:p-6', item.imageSrc ? 'text-ink-900 md:text-white' : 'text-ink-900')}>
                    <p className={cn('truncate text-xs font-medium', item.imageSrc ? 'text-ink-700 md:text-white/75' : 'text-leaf-700')}>{item.categoryLabel}</p>
                    <p className={cn('mt-1 text-sm font-bold leading-snug tracking-tight md:font-semibold', feature ? 'md:text-2xl' : 'md:text-[17px]')}>{item.title}</p>
                  </div>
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
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={e => e.stopPropagation()}
                className="relative max-h-[94dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-float max-md:bg-(--mobile-canvas) sm:rounded-3xl"
              >
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setIndex(null)}
                  className="absolute right-4 top-4 z-10 flex size-11 items-center justify-center rounded-full bg-white/90 text-ink-800 shadow-soft hover:bg-white cursor-pointer md:size-10"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
                {active.imageSrc ? (
                  <img src={active.imageSrc} alt={active.imageAlt ?? active.title} className="h-[min(54dvh,34rem)] w-full bg-ink-100 object-contain" />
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
                  {active.id === 'gal-directory' && (
                    <Link to="/doctors" className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">
                      Check current doctor availability
                    </Link>
                  )}
                  {active.equipment && (
                    <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {active.equipment.map(eq => (
                        <li key={eq} className="flex items-center gap-2.5 text-sm text-ink-700">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />
                          {eq}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIndex((index - 1 + items.length) % items.length)}
                        className="flex size-11 items-center justify-center rounded-full bg-brand-100 text-brand-900 hover:border-ink-400 cursor-pointer md:size-10 md:border md:border-line-strong md:bg-white md:text-ink-700"
                        aria-label="Previous"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIndex((index + 1) % items.length)}
                        className="flex size-11 items-center justify-center rounded-full bg-brand-100 text-brand-900 hover:border-ink-400 cursor-pointer md:size-10 md:border md:border-line-strong md:bg-white md:text-ink-700"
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
