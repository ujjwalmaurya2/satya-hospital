import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Barcode, Clock, Cpu, FileLock2, FileText, FlaskConical, Mail, MapPin, MessageCircle, Microscope, PhoneCall, UserCheck } from 'lucide-react';
import { AnchorButton, LinkButton } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { FreeHomeCollectionStrip } from '../../components/lab/FreeHomeCollectionStrip';
import { LabCategorySelect, LabSearch } from '../../components/lab/LabFilters';
import { MobileLabHero } from '../../components/lab/MobileLabHero';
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
  const reduceMotion = useReducedMotion();
  const activeTests = useMemo(() => pathologyTests.filter(test => test.isActive), [pathologyTests]);

  const categories = useMemo(
    () => ['All', ...sortPathologyCategories(Array.from(new Set(activeTests.map(t => t.category))))],
    [activeTests]
  );

  const activeCategory = categories.includes(category) ? category : 'All';
  const q = query.trim().toLowerCase();
  const tests = activeTests.filter(t => {
    const matchesQuery =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.testCode.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q);
    return matchesQuery && (activeCategory === 'All' || t.category === activeCategory);
  });

  const hasPrepDetails = tests.some(t => Boolean(t.specimenType) || t.fastingRequired || t.turnaroundHours != null);
  const bookSearch = new URLSearchParams();
  if (q) bookSearch.set('q', query.trim());
  if (activeCategory !== 'All') bookSearch.set('category', activeCategory);
  const bookTestsHref = bookSearch.size ? `/lab-tests?${bookSearch}` : '/lab-tests';

  return (
    <>
      <MobileLabHero />
      <div className="hidden md:block">
        <PageHero
          crumbs={[{ label: 'Pathology lab' }]}
          mobileTone="sage"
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
                  <dd className="mt-0.5 text-lg font-semibold text-ink-900">{activeTests.length}</dd>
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
      </div>

      <Section size="sm" className="md:hidden" aria-label="Home sample collection">
        <FreeHomeCollectionStrip />
        <TuesdaySugarBanner className="mt-3" />
      </Section>

      <Section size="md" id="about-lab" className="max-md:pt-1">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 md:space-y-6 lg:col-span-7">
            <div className="mobile-photo-frame overflow-hidden rounded-3xl border border-line bg-white md:shadow-card">
              <img
                src={PATHOLOGY_LAB_INFO.facilityImageSrc}
                alt={PATHOLOGY_LAB_INFO.facilityCaption}
                className="aspect-[16/9] w-full object-cover"
                loading="lazy"
              />
              <div className="flex flex-col gap-1 border-t border-line px-4 py-3 max-md:bg-(--mobile-sky) md:px-6 md:py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-semibold text-ink-900">{PATHOLOGY_LAB_INFO.facilityCaption}</p>
                <span className="hidden text-xs font-medium text-ink-500 md:inline">Laboratory Facility Preview</span>
              </div>
            </div>

            <div className="mobile-photo-frame rounded-3xl border border-line bg-white p-4 max-md:border-transparent max-md:bg-(--mobile-sage) md:p-6 md:shadow-soft">
              <h2 className="font-bold text-ink-900 md:text-[13px] md:font-semibold md:text-brand-700">Pathology team &amp; departments</h2>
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

          <div className="mobile-photo-frame rounded-3xl border border-line bg-white p-4 max-md:bg-(--mobile-canvas) md:p-6 md:shadow-card lg:col-span-5">
            <p className="eyebrow hidden md:inline-flex">Lab &amp; contact information</p>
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
        <StaggerContainer className="relative mt-5 grid grid-cols-2 gap-3 md:mt-14 md:gap-8 lg:grid-cols-4" staggerDelay={0.07} viewportMargin="0px">
          {steps.map((s, i) => (
            <StaggerItem key={s.title} distance={12} className={cn('mobile-photo-frame relative max-md:p-3', i % 2 === 0 ? 'max-md:bg-(--mobile-sky)' : 'max-md:bg-(--mobile-peach)')}>
              {i < steps.length - 1 && (
                <div aria-hidden="true" className="absolute left-14 right-0 top-6 hidden h-px bg-gradient-to-r from-line-strong to-transparent lg:block" />
              )}
              <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-card ring-1 ring-line" aria-hidden="true">
                {s.icon}
              </span>
              <p className="mt-5 hidden text-xs font-semibold text-leaf-700 md:block">Step {i + 1}</p>
              <h3 className="mt-2 text-sm font-bold leading-tight text-ink-900 md:mt-1 md:text-lg md:font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-700 md:text-sm md:text-ink-500">{s.text}</p>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </Section>

      <Section size="md" tone="tint" id="tests" className="scroll-mt-20 max-md:border-0 max-md:bg-(--mobile-canvas)">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6">
          <div>
            <p className="eyebrow hidden md:inline-flex">Test catalogue</p>
            <h2 className="display-2 md:mt-3">Tests and in-house rates</h2>
            <p className="mt-2 text-sm text-ink-700 md:mt-3 md:text-base md:leading-relaxed">
              {activeTests.length} diagnostic and pathology tests across {categories.length - 1} categories.
            </p>
          </div>
          <LabSearch id="test-search" query={query} onChange={setQuery} className="w-full md:w-80" />
        </div>
        <div className="mt-2.5 md:hidden">
          <LabCategorySelect categories={categories} value={activeCategory} onChange={setCategory} />
        </div>
        <FreeHomeCollectionStrip className="mt-8 hidden md:block" />
        <TuesdaySugarBanner className="mt-4 hidden md:block" />

        <div role="tablist" aria-label="Test categories" className="mt-8 hidden flex-wrap gap-2 md:flex">
          {categories.map(c => {
            const active = c === activeCategory;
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
                {active && <motion.span layoutId={reduceMotion ? undefined : 'test-cat'} className="absolute inset-0 rounded-full bg-ink-800" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <span className="relative">{c}</span>
              </button>
            );
          })}
        </div>

        <p role="status" className="mt-3 text-[13px] font-semibold text-ink-700 md:sr-only">{tests.length} {tests.length === 1 ? 'test' : 'tests'} found</p>
        <div className="mt-2 overflow-hidden rounded-3xl md:mt-6 md:border md:border-line md:bg-white md:shadow-soft">
          {tests.length === 0 ? (
            <EmptyState
              title="No tests match your search"
              description="Try a test name or code, or select a different category."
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
              <ul className="space-y-2.5 md:space-y-0 md:divide-y md:divide-line">
                {tests.map((t, index) => (
                  <li
                    key={t.id}
                    className={cn(
                      'grid grid-cols-1 gap-x-6 gap-y-2 px-3.5 py-3 max-md:rounded-2xl max-md:border max-md:border-line max-md:bg-white md:items-center md:px-6 md:py-4',
                      hasPrepDetails ? 'md:grid-cols-[minmax(0,2fr)_1.2fr_1.1fr_auto]' : 'md:grid-cols-[minmax(0,2.2fr)_1.2fr_auto]'
                    )}
                  >
                    <div className="flex items-start justify-between gap-4 md:block">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2.5">
                          <span className="hidden w-6 shrink-0 text-xs font-medium tabular-nums text-ink-400 md:block">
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
                      <div className="flex flex-wrap items-center gap-2 text-xs max-md:empty:hidden">
                        {t.fastingRequired && (
                          <span className="rounded-full bg-warning-50 px-2.5 py-0.5 font-medium text-warning-700 ring-1 ring-inset ring-warning-200">
                            Fasting required
                          </span>
                        )}
                        {t.specimenType && <span className="text-ink-600">{t.specimenType}</span>}
                        {t.turnaroundHours != null && <span className="text-ink-500">~{t.turnaroundHours}h</span>}
                      </div>
                    )}
                    <LinkButton to={`/lab-tests?q=${encodeURIComponent(t.name)}`} size="sm" variant="ghost" className="h-11 justify-start px-0 text-brand-800 md:hidden" rightIcon={<ArrowRight className="size-4" />}>
                      Find this test
                    </LinkButton>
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
          <LinkButton to={bookTestsHref} size="sm" variant="soft" className="max-md:h-11" leftIcon={<FlaskConical className="h-4 w-4" />}>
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
