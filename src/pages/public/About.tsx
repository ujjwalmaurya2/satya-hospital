import React from 'react';
import { ArrowRight, Baby, ListOrdered, ShieldCheck } from 'lucide-react';
import { LinkButton } from '../../components/common/Button';
import { ClinicalStandardsMotion, ScrollReveal, StaggerContainer, StaggerItem } from '../../components/motion';
import { IconTile, PageHero, Section, SectionHeading } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';

const principles = [
  {
    icon: <Baby className="h-5 w-5" />,
    tone: 'leaf' as const,
    title: 'Child and family centred',
    text: 'Gentle examinations and clear explanations. Doctors take time to listen to parents, review symptoms and explain treatment plans simply.',
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    tone: 'brand' as const,
    title: 'Honest, verified information',
    text: "Every laboratory report is verified by a pathologist before release, and patient records are protected in line with India's DPDP Act.",
  },
  {
    icon: <ListOrdered className="h-5 w-5" />,
    tone: 'ink' as const,
    title: 'A transparent queue',
    text: 'Online bookings and reception walk-ins share one predictable token sequence — fewer crowds and more respect for family time.',
  },
];

const standards = [
  { title: 'Consultation chambers', text: 'Private examination rooms equipped for outpatient consultations.' },
  { title: 'Calibrated analysers', text: 'Automated biochemistry and haematology analysers with daily internal quality control.' },
  { title: 'Digital health records', text: 'Prescriptions are scanned and reports delivered as PDFs through the patient portal.' },
  { title: 'Step-free access', text: 'A ramped entrance and accessible reception desk for wheelchairs and baby strollers.' },
  { title: 'Comfortable waiting areas', text: 'Air-conditioned seating with token display screens so families know when their turn is near.' },
  { title: 'Helpful reception', text: 'Staff to register walk-in patients and infants and answer questions about your token.' },
];

export const About: React.FC = () => (
  <>
    <PageHero
      crumbs={[{ label: 'About' }]}
      desktopTone="sage"
      title="A hospital for the whole family"
      description="Satya Hospital in Teliarganj, Prayagraj brings together general medicine, pediatric and newborn care, women’s health, dentistry, in-house pathology and 24×7 emergency services."
      image={{ src: '/images/satya-hospital-building-800.webp', alt: 'Satya Hospital building, Teliarganj, Prayagraj', position: '55% 40%' }}
      actions={
        <>
          <LinkButton to="/facilities" rightIcon={<ArrowRight className="h-4 w-4" />}>
            Explore facilities
          </LinkButton>
          <LinkButton to="/journey" variant="outline">
            Our journey
          </LinkButton>
        </>
      }
    />

    <Section size="lg">
      <ScrollReveal distance={14}>
        <SectionHeading eyebrow="What guides us" title="Three principles behind every visit" />
      </ScrollReveal>
      <StaggerContainer className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-3" staggerDelay={0.07}>
        {principles.map(p => (
          <StaggerItem key={p.title} distance={12} className="bg-white p-8">
            <IconTile tone={p.tone}>{p.icon}</IconTile>
            <h3 className="heading-3 mt-6">{p.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-500">{p.text}</p>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </Section>

    <Section size="sm" tone="mint" className="py-9 sm:py-11">
      <ClinicalStandardsMotion standards={standards} />
    </Section>

    <CtaBand title="Questions, or ready to book?" />
  </>
);
