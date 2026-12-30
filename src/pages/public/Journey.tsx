import React from 'react';
import { Baby, Clock, HeartPulse, Microscope, ShieldCheck } from 'lucide-react';
import { JourneyMotionTimeline } from '../../components/motion';
import { JourneyHeroGraphic } from '../../components/motion/JourneyHeroGraphic';
import { PageHero, Section } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';

export interface JourneyMilestone {
  period: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  icon: React.ReactNode;
}

export const journeyMilestones: JourneyMilestone[] = [
  {
    period: 'Foundation',
    title: 'Satya Hospital opens in Teliarganj',
    subtitle: 'A commitment to accessible, ethical hospital & outpatient care',
    description:
      'Satya Hospital was established in Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj to bring compassionate multi-specialty care, pediatric medicine and 24×7 emergency support together under one roof.',
    highlights: ['OPD & IPD outpatient and inpatient chambers', '24×7 hour emergency services & critical care', 'Pediatrics, medicine, gynecology and dentistry'],
    icon: <HeartPulse className="h-5 w-5" />,
  },
  {
    period: 'Pediatric focus',
    title: 'A consultation suite for children',
    subtitle: 'Care for newborns, infants and adolescents',
    description:
      'Children need gentle, calm medical spaces. Dedicated pediatric chambers were set up with sanitised examination mats, calibrated growth tracking and unhurried conversations with parents.',
    highlights: ['Child-appropriate equipment and examination spaces', 'Routine immunisation tracking', 'Infant wellness assessments and feeding guidance'],
    icon: <Baby className="h-5 w-5" />,
  },
  {
    period: 'Laboratory',
    title: 'An in-house pathology laboratory',
    subtitle: 'Automated analysers and pathologist verification',
    description:
      'Clinical decisions need prompt, accurate results. Calibrated haematology and biochemistry analysers were installed on the premises, with gentle micro-sampling for children.',
    highlights: ['Automated biochemistry and haematology testing', 'Pathologist sign-off before any report is released', 'Quick turnaround for routine outpatient blood panels'],
    icon: <Microscope className="h-5 w-5" />,
  },
  {
    period: 'Fair queue',
    title: 'One sequential token queue',
    subtitle: 'Predictable waits, with no queue-jumping',
    description:
      'Online reservations and walk-in patients now receive token numbers from the same daily sequence, without distinction — so waiting times are fair and predictable.',
    highlights: ['Online booking opens one day before the visit', `Same-day online booking closes at 09:00 AM`, 'No duplicate tokens'],
    icon: <Clock className="h-5 w-5" />,
  },
  {
    period: 'Digital records',
    title: 'A secure patient portal',
    subtitle: 'Paperless records and private report delivery',
    description:
      'Patients can view verified lab reports, scanned prescriptions and upcoming OPD tokens from any device, with access limited to their own records.',
    highlights: ["Designed in line with India's DPDP Act", 'Each patient sees only their own records', 'Verified pathology reports as downloadable PDFs'],
    icon: <ShieldCheck className="h-5 w-5" />,
  },
];

export const Journey: React.FC = () => (
  <>
    <PageHero
      crumbs={[{ label: 'Journey' }]}
      desktopTone="peach"
      eyebrow="Our journey"
      title="How Satya Hospital grew, step by step"
      description="From a community clinic to a multi-specialty hospital in Teliarganj, Prayagraj, with clinical care and diagnostics for the whole family."
      aside={<JourneyHeroGraphic />}
    />

    <Section size="lg">
      <JourneyMotionTimeline milestones={journeyMilestones} />
    </Section>

    <CtaBand title="Plan your visit to Satya Hospital" />
  </>
);
