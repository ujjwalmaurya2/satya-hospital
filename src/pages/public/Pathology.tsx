import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Barcode, Clock, Cpu, FileLock2, FileText, FlaskConical, Mail, MapPin, MessageCircle, Microscope, PhoneCall, Search, UserCheck } from 'lucide-react';
import { AnchorButton, LinkButton } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { FreeHomeCollectionStrip } from '../../components/lab/FreeHomeCollectionStrip';
import { SpecialPackagesSection } from '../../components/lab/SpecialPackagesSection';
import { TuesdaySugarBanner } from '../../components/lab/TuesdaySugarBanner';
import { ScrollReveal, StaggerContainer, StaggerItem } from '../../components/motion';
import { PageHero, Section, SectionHeading } from '../../components/site/Section';
import { useHospital } from '../../context/HospitalContext';
import { formatInr, PATHOLOGY_LAB_INFO, pathologyWhatsAppHref, sortPathologyCategories } from '../../data/pathologyRateList';
import { cn } from '../../lib/cn';

const steps = [
  { icon: <Barcode className="h-5 w-5" />, title: 'Labelled collection', text: 'Each sample gets a unique accession number at collection or home pickup to prevent mix-ups.' },
  { icon: <Cpu className="h-5 w-5" />, title: 'Automated analysis', text: 'Processed 24×7 on our Advanced CBC Analyzer and clinical biochemistry systems.' },
  { icon: <UserCheck className="h-5 w-5" />, title: 'Pathologist sign-off', text: `Consultant Pathologist ${PATHOLOGY_LAB_INFO.consultantPathologist} reviews results before authorisation.` },
  { icon: <FileLock2 className="h-5 w-5" />, title: 'Secure PDF access', text: 'Reports open in your patient portal through private, time-limited links.' },
];

export const Pathology: React.FC = () => {
  const { pathologyTests } = useHospital();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...sortPathologyCategories(Array.from(new Set(pathologyTests.map(t => t.category))))],
    [pathologyTests]
  );

  const tests = pathologyTests.filter(t => {
    if (!t.isActive) return false;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.testCode.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q);
    return matchesQuery && (category === 'All' || t.category === category);
  });

  const hasPrepDetails = tests.some(t => Boolean(t.specimenType) || t.fastingRequired || t.turnaroundHours != null);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Pathology lab' }]}
        eyebrow={`${PATHOLOGY_LAB_INFO.fullName} · Reg. No. ${PATHOLOGY_LAB_INFO.registrationNo}`}
        title="24×7 Diagnostic & Pathology Services"
        description="Clinical Bio-Chemistry, Clinical Pathology and Hematology processed on our Advanced CBC Analyzer setup — with FREE Home Sample Collection and Consultant Pathologist verification."
        actions={
          <>
            <LinkButton to="/lab-tests" leftIcon={<FlaskConical className="h-4 w-4" />}>
              Book lab tests
            </LinkButton>
            <AnchorButton href={PATHOLOGY_LAB_INFO.homeCollectionHref} variant="outline" leftIcon={<PhoneCall className="h-4 w-4 text-brand-600" />}>
              Free home collection: {PATHOLOGY_LAB_INFO.homeCollectionPhone}
            </AnchorButton>
            <AnchorButton
              href={pathologyWhatsAppHref()}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              leftIcon={<MessageCircle className="h-4 w-4 text-leaf-700" />}
            >
              WhatsApp {PATHOLOGY_LAB_INFO.whatsappNumber}
            </AnchorButton>
            <LinkButton to="/patient/lab-orders" variant="ghost" leftIcon={<FileText className="h-4 w-4" />}>
              My orders & reports
            </LinkButton>
          </>
        }
        aside={
          <div className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line">
            <img
              src={PATHOLOGY_LAB_INFO.logoImageSrc}
              alt="Satya Pathology — A Unit of Satya Care Foundation"
              className="h-14 w-auto object-contain"
              loading="eager"
            />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-leaf-50 px-2.5 py-1 text-xs font-semibold text-leaf-700 ring-1 ring-inset ring-leaf-200">
                FREE Home Sample Collection
              </span>
              <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800 ring-1 ring-inset ring-brand-200">
                24×7 Open
              </span>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
              <div>
                <dt className="text-ink-500">Tests listed</dt>
                <dd className="mt-0.5 text-lg font-semibold text-ink-900">{pathologyTests.filter(t => t.isActive).length}</dd>
              </div>
              <div>
                <dt className="text-ink-500">Registration No.</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-ink-900">{PATHOLOGY_LAB_INFO.registrationNo}</dd>
              </div>
              <div>
                <dt className="text-ink-500">Consultant Pathologist</dt>
                <dd className="mt-0.5 font-semibold text-ink-900">{PATHOLOGY_LAB_INFO.consultantPathologist}</dd>
              </div>
              <div>
                <dt className="text-ink-500">Lab Technologist</dt>
                <dd className="mt-0.5 font-semibold text-ink-900">{PATHOLOGY_LAB_INFO.laboratoryTechnologist}</dd>
              </div>
            </dl>
          </div>
        }
      />

      <Section size="md" id="about-lab">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
              <img
                src={PATHOLOGY_LAB_INFO.facilityImageSrc}
                alt={PATHOLOGY_LAB_INFO.facilityCaption}
                className="aspect-[16/9] w-full object-cover"
                loading="lazy"
              />
              <div className="flex flex-col gap-1 border-t border-line px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-semibold text-ink-900">{PATHOLOGY_LAB_INFO.facilityCaption}</p>
                <span className="text-xs font-medium text-ink-500">Laboratory Facility Preview</span>
              </div>
            </div>

            <div className="rounded-3xl border border-line bg-white p-6 shadow-soft">
              <p className="eyebrow">Pathology team &amp; departments</p>
              <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="text-ink-500">Consultant Pathologist</dt>
                    <dd className="mt-0.5 font-semibold text-ink-900">{PATHOLOGY_LAB_INFO.consultantPathologist}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-500">Laboratory Technologist</dt>
                    <dd className="mt-0.5 font-semibold text-ink-900">{PATHOLOGY_LAB_INFO.laboratoryTechnologist}</dd>
                  </div>
                </dl>
                <div>
                  <p className="text-sm text-ink-500">Laboratory Services</p>
                  <ul className="mt-2 space-y-1.5 text-sm font-medium text-ink-900">
                    {PATHOLOGY_LAB_INFO.departments.map(dep => (
                      <li key={dep} className="flex items-center gap-2">
                        <Microscope className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                        <span>{dep}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-white p-6 shadow-card lg:col-span-5">
            <p className="eyebrow">Lab &amp; contact information</p>
            <h2 className="mt-2 text-lg font-semibold text-ink-900">{PATHOLOGY_LAB_INFO.laboratoryName}</h2>
            <p className="text-sm text-ink-500">{PATHOLOGY_LAB_INFO.parentUnit} · Reg. No. {PATHOLOGY_LAB_INFO.registrationNo}</p>

            <dl className="mt-5 divide-y divide-line text-sm">
              <div className="flex gap-3 py-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <dt className="text-ink-500">Address</dt>
                  <dd className="mt-0.5 font-medium text-ink-900">{PATHOLOGY_LAB_INFO.address}</dd>
                </div>
              </div>
              <div className="flex gap-3 py-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-leaf-700" aria-hidden="true" />
                <div>
                  <dt className="text-ink-500">Timings</dt>
                  <dd className="mt-0.5 font-semibold text-ink-900">{PATHOLOGY_LAB_INFO.timings}</dd>
                </div>
              </div>
              <div className="flex gap-3 py-3">
                <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-leaf-700" aria-hidden="true" />
                <div>
                  <dt className="text-ink-500">Free Home Collection</dt>
                  <dd className="mt-0.5">
                    <a href={PATHOLOGY_LAB_INFO.homeCollectionHref} className="link font-semibold">
                      {PATHOLOGY_LAB_INFO.homeCollectionPhone}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3 py-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-leaf-700" aria-hidden="true" />
                <div>
                  <dt className="text-ink-500">WhatsApp Number</dt>
                  <dd className="mt-0.5">
                    <a
                      href={pathologyWhatsAppHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link font-semibold"
                    >
                      {PATHOLOGY_LAB_INFO.whatsappNumber}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3 py-3">
                <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <dt className="text-ink-500">Other Contact Numbers</dt>
                  <dd className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1 font-medium text-ink-900">
                    <a href={PATHOLOGY_LAB_INFO.landlineHref} className="link">{PATHOLOGY_LAB_INFO.landlinePhone}</a>
                    <span className="text-ink-300" aria-hidden="true">·</span>
                    <a href={PATHOLOGY_LAB_INFO.secondaryMobileHref} className="link">{PATHOLOGY_LAB_INFO.secondaryMobile}</a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3 pt-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <dt className="text-ink-500">Email ID</dt>
                  <dd className="mt-0.5">
                    <a href={`mailto:${PATHOLOGY_LAB_INFO.email}`} className="link break-all">
                      {PATHOLOGY_LAB_INFO.email}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </Section>

      <Section size="md">
        <ScrollReveal distance={14}>
          <SectionHeading eyebrow="Quality safeguards" title="From collection to your report" align="center" />
        </ScrollReveal>
        <StaggerContainer className="relative mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8" staggerDelay={0.07}>
          {steps.map((s, i) => (
            <StaggerItem key={s.title} distance={12} className="relative">
              {i < steps.length - 1 && (
                <div aria-hidden="true" className="absolute left-14 right-0 top-6 hidden h-px bg-gradient-to-r from-line-strong to-transparent lg:block" />
              )}
              <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-card ring-1 ring-line" aria-hidden="true">
                {s.icon}
              </span>
              <p className="mt-5 text-xs font-semibold text-leaf-700">Step {i + 1}</p>
              <h3 className="heading-3 mt-1">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{s.text}</p>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </Section>

      <Section size="md" tone="tint" id="tests">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Test catalogue</p>
            <h2 className="display-2 mt-3">Tests and in-house rates</h2>
            <p className="lead mt-3">
              {pathologyTests.filter(t => t.isActive).length} diagnostic and pathology tests across {Math.max(categories.length - 1, 1)} categories.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <label htmlFor="test-search" className="sr-only">Search tests</label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
            <input
              id="test-search"
              type="search"
              placeholder="Search by name, code or category"
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="field-control pl-10"
            />
          </div>
        </div>

        <FreeHomeCollectionStrip className="mt-8" />

        <TuesdaySugarBanner className="mt-4" />

        <div role="tablist" aria-label="Test categories" className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {categories.map(c => {
            const active = c === category;
            return (
              <button
                key={c}
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(c)}
                className={cn(
                  'relative h-9 shrink-0 rounded-full px-4 text-[13px] font-medium transition-colors cursor-pointer',
                  active ? 'text-white' : 'border border-line bg-white text-ink-700 hover:border-ink-300'
                )}
              >
                {active && <motion.span layoutId="test-cat" className="absolute inset-0 rounded-full bg-ink-800" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <span className="relative">{c}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
          {tests.length === 0 ? (
            <EmptyState
              title="No tests match your search"
              description={`Nothing found for “${query}”. Check the spelling or choose another category.`}
              actionLabel="Clear filters"
              onAction={() => {
                setQuery('');
                setCategory('All');
              }}
            />
          ) : (
            <>
              <div
                className={cn(
                  'hidden gap-6 border-b border-line bg-ink-50/60 px-6 py-3 text-xs font-semibold text-ink-500 md:grid',
                  hasPrepDetails ? 'grid-cols-[minmax(0,2fr)_1.2fr_1.1fr_auto]' : 'grid-cols-[minmax(0,2.2fr)_1.2fr_auto]'
                )}
              >
                <span>Test name</span>
                <span>Category</span>
                {hasPrepDetails && <span>Preparation</span>}
                <span className="w-24 text-right">Rate (₹)</span>
              </div>
              <ul className="divide-y divide-line">
                {tests.map((t, index) => (
                  <li
                    key={t.id}
                    className={cn(
                      'grid grid-cols-1 gap-x-6 gap-y-2 px-5 py-4 sm:px-6 md:items-center',
                      hasPrepDetails ? 'md:grid-cols-[minmax(0,2fr)_1.2fr_1.1fr_auto]' : 'md:grid-cols-[minmax(0,2.2fr)_1.2fr_auto]'
                    )}
                  >
                    <div className="flex items-start justify-between gap-4 md:block">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2.5">
                          <span className="w-6 shrink-0 text-xs font-medium tabular-nums text-ink-400">
                            {t.serialNumber ?? index + 1}.
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium text-ink-900">{t.name}</p>
                            <p className="mt-0.5 text-[13px] text-ink-500">
                              <span className="font-mono text-xs">{t.testCode}</span>
                              <span className="md:hidden"> · {t.category}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                      <p className="shrink-0 text-base font-semibold tabular-nums text-ink-900 md:hidden">{formatInr(t.price)}</p>
                    </div>
                    <p className="hidden text-sm text-ink-600 md:block">{t.category}</p>
                    {hasPrepDetails && (
                      <div className="flex flex-wrap items-center gap-2 pl-8 text-xs md:pl-0">
                        {t.fastingRequired && (
                          <span className="rounded-full bg-warning-50 px-2.5 py-0.5 font-medium text-warning-700 ring-1 ring-inset ring-warning-200">
                            Fasting required
                          </span>
                        )}
                        {t.specimenType && <span className="text-ink-600">{t.specimenType}</span>}
                        {t.turnaroundHours != null && <span className="text-ink-500">~{t.turnaroundHours}h</span>}
                      </div>
                    )}
                    <p className="hidden w-24 text-right text-base font-semibold tabular-nums text-ink-900 md:block">{formatInr(t.price)}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-500">
            Questions about fasting or free home collection? Call{' '}
            <a href={PATHOLOGY_LAB_INFO.homeCollectionHref} className="link font-semibold">
              {PATHOLOGY_LAB_INFO.homeCollectionPhone}
            </a>{' '}
            or WhatsApp{' '}
            <a href={pathologyWhatsAppHref()} target="_blank" rel="noopener noreferrer" className="link font-semibold">
              {PATHOLOGY_LAB_INFO.whatsappNumber}
            </a>{' '}
            (24×7).
          </p>
          <LinkButton to="/lab-tests" size="sm" variant="soft" leftIcon={<FlaskConical className="h-4 w-4" />}>
            Select &amp; book tests
          </LinkButton>
        </div>
      </Section>

      <Section size="md" id="packages">
        <SpecialPackagesSection />
      </Section>

      <div className="h-10 sm:h-16" />
    </>
  );
};
