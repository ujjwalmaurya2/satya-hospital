import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, CalendarCheck, ChevronLeft, ChevronRight, Clock, Pause, PhoneCall, Play } from 'lucide-react';
import { ScrollReveal } from '../../components/motion';
import { hospitalPhotos } from '../../data/hospitalPhotos';
import { phoneHref } from '../../lib/contact';
import './HomeCare.css';

interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  tag: string;
  title: string;
  position?: string;
}

const heroSlides: HeroSlide[] = [
  {
    id: 'hero-pediatrics',
    src: '/images/dr-ajit-singh.jpg',
    alt: 'Dr. Ajeet Singh smiling with a young child dressed as a junior doctor at Satya Hospital',
    tag: 'Pediatrics & Neonatology',
    title: 'Warm care for every young smile',
    position: '50% 22%',
  },
  {
    id: 'hero-campus',
    src: '/images/satya-hospital-building.jpg',
    alt: 'Exterior facade of Satya Hospital & Pathology in Teliarganj, Prayagraj',
    tag: 'Our Campus',
    title: 'Satya Hospital & Pathology, Teliarganj',
    position: 'center 35%',
  },
  {
    id: 'hero-corridor',
    src: '/images/hospital-clean/reception-corridor-clean.jpg',
    alt: 'Clean marble reception desk and well-lit outpatient corridor at Satya Hospital',
    tag: 'Reception & Lobby',
    title: 'Calm, spotless outpatient wing',
    position: 'center 45%',
  },
  {
    id: 'hero-team',
    src: '/images/hospital-clean/reception-desk-team.jpg',
    alt: 'Friendly reception coordinators behind the helpdesk counter at Satya Hospital',
    tag: 'Patient Helpdesk',
    title: 'Helpful guidance from your first step',
    position: 'center 25%',
  },
  {
    id: 'hero-nicu',
    src: '/images/hospital-clean/nicu-ward-overview-clean.jpg',
    alt: 'Overview of the Neonatal Intensive Care Unit with radiant warmers at Satya Hospital',
    tag: 'NICU Wing',
    title: 'Dedicated neonatal intensive care',
    position: 'center 45%',
  },
  {
    id: 'hero-nicu-warmers',
    src: '/images/hospital-clean/nicu-twin-warmers-clean.jpg',
    alt: 'Active twin neonatal radiant warmers with ventilators and monitors in the NICU',
    tag: 'Critical Care',
    title: 'Radiant warmers & continuous monitoring',
    position: 'center 42%',
  },
  {
    id: 'hero-cpap',
    src: '/images/hospital-clean/nicu-bubble-cpap-unit.jpg',
    alt: 'Bubble CPAP respiratory support system beside neonatal warmers at Satya Hospital',
    tag: 'Respiratory Support',
    title: 'Gentle Bubble CPAP & infant support',
    position: 'center 45%',
  },
  {
    id: 'hero-dental',
    src: '/images/hospital-clean/dental-care-suite-clean.jpg',
    alt: 'Clean dental care suite with yellow dental chair and overhead light at Satya Hospital',
    tag: 'Dentistry',
    title: 'Modern dental care suite',
    position: 'center 50%',
  },
  {
    id: 'hero-ward',
    src: '/images/hospital-clean/ipd-general-ward-clean.jpg',
    alt: 'Clean 4-bed inpatient ward with sky-blue privacy curtains and oxygen panels',
    tag: 'Inpatient Care',
    title: 'Peaceful, hygienic recovery wards',
    position: 'center 45%',
  },
  {
    id: 'hero-pathology',
    src: '/images/satya-pathology-facility.jpg',
    alt: 'Automated analyzers and diagnostic testing setup inside Satya Pathology',
    tag: '24×7 Diagnostics',
    title: 'In-house pathology & trusted reports',
    position: 'center 45%',
  },
];

const HERO_INTERVAL_MS = 4200;

function HeroShowcaseCarousel() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );
  const dragStartX = useRef<number | null>(null);
  const total = heroSlides.length;
  const active = heroSlides[index];
  const isAutoPlaying = !reduce && !paused && !hovered && !focused && tabVisible && total > 1;

  const go = useCallback(
    (nextIndex: number, dir: 1 | -1) => {
      setDirection(dir);
      setIndex((nextIndex + total) % total);
    },
    [total]
  );

  useEffect(() => {
    const onVisibility = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setIndex(i => (i + 1) % total);
    }, HERO_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, total, index]);

  // Preload next slide for instant smooth transitions.
  useEffect(() => {
    const next = heroSlides[(index + 1) % total];
    if (!next) return;
    const img = new Image();
    img.src = next.src;
  }, [index, total]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const deltaX = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(deltaX) >= 48) {
      if (deltaX < 0) go(index + 1, 1);
      else go(index - 1, -1);
    }
  };

  return (
    <div
      className="family-hero-visual group"
      role="region"
      aria-roledescription="carousel"
      aria-label="Satya Hospital highlights"
      tabIndex={0}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => { setHovered(false); dragStartX.current = null; }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { dragStartX.current = null; }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1, -1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1, 1); }
      }}
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.img
          key={active.id}
          src={active.src}
          alt={active.alt}
          custom={direction}
          draggable={false}
          fetchPriority={index === 0 ? 'high' : 'auto'}
          decoding="async"
          style={{ objectPosition: active.position || 'center' }}
          variants={
            reduce
              ? {
                  enter: { opacity: 0 },
                  center: { opacity: 1 },
                  exit: { opacity: 0 },
                }
              : {
                  enter: (dir: 1 | -1) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0.6, scale: 1.05 }),
                  center: { x: 0, opacity: 1, scale: 1 },
                  exit: (dir: 1 | -1) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0.45, scale: 1.02 }),
                }
          }
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: reduce ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="family-hero-slide"
        />
      </AnimatePresence>

      {/* Soft edge scrim for crisp typography & glass controls */}
      <div className="family-hero-scrim" aria-hidden="true" />

      {/* Top-left subtle counter pill */}
      <div className="family-hero-top">
        <span className="family-hero-counter">
          <span className="family-hero-dot" data-playing={isAutoPlaying} aria-hidden="true" />
          <span className="tabular-nums">{index + 1} / {total}</span>
        </span>
      </div>

      {/* Bottom caption + frosted controls */}
      <div className="family-hero-overlay">
        <Link to="/gallery" className="family-hero-caption">
          <span className="family-hero-tag">{active.tag}</span>
          <strong className="family-hero-title">{active.title}</strong>
        </Link>

        <div className="family-hero-controls">
          {!reduce && (
            <button
              type="button"
              onClick={() => setPaused(p => !p)}
              aria-label={paused ? 'Play hero slideshow' : 'Pause hero slideshow'}
              className="family-hero-ctrl"
            >
              {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => go(index - 1, -1)}
            aria-label="Previous hero photo"
            className="family-hero-ctrl"
          >
            <ChevronLeft size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1, 1)}
            aria-label="Next hero photo"
            className="family-hero-ctrl"
          >
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 10 clickable segmented progress bars along the bottom */}
      <div className="family-hero-segments" role="tablist" aria-label="Choose a highlight photo">
        {heroSlides.map((slide, i) => {
          const isCurrent = i === index;
          const isDone = i < index;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`Show slide ${i + 1}: ${slide.title}`}
              onClick={() => go(i, i >= index ? 1 : -1)}
              className="family-hero-seg"
            >
              <span className="family-hero-seg-track">
                {isDone && <span className="family-hero-seg-fill w-full" />}
                {isCurrent && (
                  <motion.span
                    key={`${slide.id}-${isAutoPlaying ? 'run' : 'hold'}`}
                    className="family-hero-seg-fill"
                    initial={{ scaleX: isAutoPlaying ? 0 : 1 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: isAutoPlaying ? HERO_INTERVAL_MS / 1000 : 0.15,
                      ease: 'linear',
                    }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const careAreas = [
  {
    title: 'General medicine',
    description: 'Consultations for adults and older patients, from common illnesses to ongoing care.',
    photo: hospitalPhotos.consultationRoom,
    to: '/services#department-medicine',
    action: 'Explore general medicine',
  },
  {
    title: 'Children & newborns',
    description: 'Pediatric checkups, immunisation and dedicated care for newborns.',
    photo: { src: '/images/dr-ajit-singh.jpg', alt: 'Dr. Ajeet Singh, Consultant Pediatrician and Neonatologist, smiling with a young child at Satya Hospital' },
    to: '/pediatric-care',
    action: 'Explore pediatrics',
    extra: { to: '/newborn-care', label: 'Newborn care' },
  },
  {
    title: 'Women’s health',
    description: 'Gynecology, antenatal visits and maternity consultations.',
    photo: hospitalPhotos.examinationRoom,
    to: '/services#department-gyne-obs',
    action: 'Explore women’s health',
  },
  {
    title: 'Pathology & tests',
    description: 'In-house testing for children and adults, with free home sample collection.',
    photo: { src: '/images/pathology/analyzer.webp', alt: 'Analyzers and sample racks at Satya Pathology' },
    to: '/pathology-lab',
    action: 'Explore pathology',
    extra: { to: '/lab-tests', label: 'Book lab tests' },
  },
];

export function FamilyHero({ nextOpd, emergencyPhone, firstName }: { nextOpd: string; emergencyPhone: string; firstName?: string }) {
  return (
    <section aria-labelledby="family-hero-title" className="family-hero">
      <div className="container-page family-hero-grid">
        <div className="family-hero-copy">
          <h1 id="family-hero-title">Care for<br />everyone</h1>
          <p className="family-hero-lead">General medicine, pediatric care and specialist services at Satya Hospital in Teliarganj, Prayagraj.</p>
          <div className="family-hero-actions">
            <Link to="/book-appointment" className="family-primary">
              <CalendarCheck size={20} aria-hidden="true" />
              Book an appointment
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <a href="#family-care" className="family-text-link">
              Explore care <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
          <div className="family-hero-meta">
            {firstName && <p className="family-greeting">Hello, {firstName}</p>}
            <p><Clock size={16} aria-hidden="true" /> <span>Next OPD {nextOpd}</span></p>
            <a href={phoneHref(emergencyPhone)}><PhoneCall size={16} aria-hidden="true" /> 24×7 emergency</a>
          </div>
        </div>
        <HeroShowcaseCarousel />
      </div>
    </section>
  );
}

export function CareDirectory() {
  const [selected, setSelected] = useState(0);
  const area = careAreas[selected];

  return (
    <section id="family-care" aria-labelledby="family-care-title" className="container-page family-care">
      <ScrollReveal distance={12} className="family-care-heading">
        <h2 id="family-care-title">Find the right care</h2>
        <Link to="/services" className="family-text-link">All departments <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </ScrollReveal>
      <div className="family-care-grid">
        <ScrollReveal distance={12} delay={0.06}>
          <div className="family-care-options" role="group" aria-label="Choose a type of care">
            {careAreas.map((item, index) => (
              <button
                key={item.title}
                type="button"
                aria-pressed={index === selected}
                aria-controls="family-care-detail"
                onClick={() => setSelected(index)}
              >
                <span>{item.title}</span>
                <ArrowRight size={19} aria-hidden="true" />
              </button>
            ))}
          </div>
        </ScrollReveal>
        <ScrollReveal distance={12} delay={0.12}>
          <article id="family-care-detail" className="family-care-detail" aria-live="polite">
            <div className="family-care-picture">
              <img key={area.photo.src} src={area.photo.src} alt={area.photo.alt} loading="lazy" decoding="async" />
            </div>
            <div className="family-care-description">
              <h3>{area.title}</h3>
              <p>{area.description}</p>
              <div className="family-care-actions">
                <Link to={area.to} className="family-text-link">{area.action} <ArrowUpRight size={16} aria-hidden="true" /></Link>
                {area.extra && <Link to={area.extra.to} className="family-text-link">{area.extra.label} <ArrowUpRight size={16} aria-hidden="true" /></Link>}
              </div>
            </div>
          </article>
        </ScrollReveal>
      </div>
    </section>
  );
}
