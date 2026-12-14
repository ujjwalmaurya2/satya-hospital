import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarCheck, Clock, PhoneCall } from 'lucide-react';
import { ScrollReveal } from '../../components/motion';
import { hospitalPhotos } from '../../data/hospitalPhotos';
import { phoneHref } from '../../lib/contact';
import { useHospital } from '../../context/HospitalContext';
import './HomeCare.css';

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
    photo: { src: '/images/pediatric-hero-800.webp', alt: 'A child during a pediatric consultation' },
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
  const { settings } = useHospital();
  return (
    <section aria-labelledby="family-hero-title" className="family-hero">
      <div className="container-page family-hero-grid">
        <div className="family-hero-copy">
          <h1 id="family-hero-title">{settings.websiteCopy?.homeTitle || <>Care for<br />everyone</>}</h1>
          <p className="family-hero-lead">{settings.websiteCopy?.homeIntro || 'General medicine, pediatric care and specialist services at Satya Hospital in Teliarganj, Prayagraj.'}</p>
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
        <div className="family-hero-visual">
          <img
            src="/images/family-consultation-1200.webp"
            srcSet="/images/family-consultation-640.webp 640w, /images/family-consultation-1200.webp 1200w"
            sizes="(min-width: 80rem) 650px, (min-width: 48rem) 52vw, 100vw"
            alt="A doctor speaking with a grandmother, an adult and a child during a consultation"
            width={1200}
            height={800}
            fetchPriority="high"
          />
        </div>
      </div>
      {settings.websiteCopy && settings.noticeBanner && (
        <p className="container-page py-3 text-sm font-medium text-brand-900">{settings.noticeBanner}</p>
      )}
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
