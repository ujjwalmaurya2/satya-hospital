import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Apple,
  ArrowRight,
  ArrowUpRight,
  Baby,
  Bone,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  HeartPulse,
  Microscope,
  Smile,
  Sparkles,
  Stethoscope,
  UserRound,
  Wind,
} from 'lucide-react';
import { LinkButton } from '../../components/common/Button';
import { StaggerContainer, StaggerItem } from '../../components/motion';
import { IconTile, PageHero, Section } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';
import { hospitalPhotos } from '../../data/hospitalPhotos';
import { DEPARTMENT_SERVICES_CHART, type ServiceCareMode } from '../../data/departmentServices';
import { useHospital } from '../../context/HospitalContext';
import { cleanSettingText, isPlaceholder } from '../../lib/contact';
import { doctorConsultsIn, isPathologyDepartment } from '../../lib/opdForm';
import { cn } from '../../lib/cn';

const deptIcon: Record<string, React.ReactNode> = {
  Stethoscope: <Stethoscope className="h-5 w-5" />,
  Activity: <Activity className="h-5 w-5" />,
  Apple: <Apple className="h-5 w-5" />,
  HeartPulse: <HeartPulse className="h-5 w-5" />,
  Bone: <Bone className="h-5 w-5" />,
  Baby: <Baby className="h-5 w-5" />,
  Smile: <Smile className="h-5 w-5" />,
  Wind: <Wind className="h-5 w-5" />,
  Sparkles: <Sparkles className="h-5 w-5" />,
  Microscope: <Microscope className="h-5 w-5" />,
};

const MODE_STYLE: Record<ServiceCareMode, string> = {
  OPD: 'bg-brand-50 text-brand-800 ring-brand-200/80',
  IPD: 'bg-ink-50 text-ink-800 ring-line-strong',
  '24×7': 'bg-leaf-100 text-leaf-800 ring-leaf-200',
  'O.T.': 'bg-warning-50 text-warning-700 ring-warning-200',
  'NICU/PICU': 'bg-leaf-50 text-leaf-800 ring-leaf-200',
  Lab: 'bg-brand-100/80 text-brand-900 ring-brand-200',
  Procedure: 'bg-ink-50 text-ink-700 ring-line',
};

const BAR_COLOR: Record<string, string> = {
  opd: 'bg-brand-500',
  acute: 'bg-leaf-500',
  support: 'bg-ink-700',
};

/** Subtle, role-tailored motion for every department icon (plus crisp spring lift on card hover). */
const AnimatedDeptIcon: React.FC<{ iconName: string; isLeaf: boolean }> = ({ iconName, isLeaf }) => {
  const reduce = useReducedMotion();
  const iconNode = deptIcon[iconName] ?? <Stethoscope className="h-5 w-5" />;

  const idleAnimation = (() => {
    if (reduce) return undefined;
    switch (iconName) {
      case 'HeartPulse':
        return { scale: [1, 1.14, 1, 1.1, 1] };
      case 'Baby':
        return { rotate: [-4, 4, -4], y: [0, -1.5, 0] };
      case 'Wind':
        return { x: [-1.5, 2, -1.5], opacity: [0.85, 1, 0.85] };
      case 'Sparkles':
        return { scale: [1, 1.12, 1], rotate: [0, 8, 0] };
      case 'Microscope':
        return { rotate: [0, -5, 0], y: [0, -1.5, 0] };
      case 'Smile':
        return { scale: [1, 1.09, 1], rotate: [-3, 3, -3] };
      default:
        return { y: [0, -2, 0], scale: [1, 1.05, 1] };
    }
  })();

  const idleTransition =
    iconName === 'HeartPulse'
      ? { duration: 1.9, repeat: Infinity, repeatDelay: 1.2, ease: 'easeInOut' as const }
      : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' as const };

  return (
    <motion.div
      whileHover={reduce ? undefined : { scale: 1.12, rotate: 4 }}
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      className="relative shrink-0"
    >
      {!reduce && (
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.22, 1], opacity: [0.35, 0, 0.35] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeOut' }}
          className={cn(
            'pointer-events-none absolute inset-0 rounded-xl ring-2',
            isLeaf ? 'ring-leaf-400/50' : 'ring-brand-400/50'
          )}
        />
      )}
      <IconTile tone={isLeaf ? 'leaf' : 'brand'} className="relative overflow-hidden transition-shadow duration-200 group-hover/dept:shadow-card">
        <motion.span
          className="inline-flex items-center justify-center"
          animate={idleAnimation}
          transition={idleTransition}
        >
          {iconNode}
        </motion.span>
      </IconTile>
    </motion.div>
  );
};

/** Compact horizontal mix bar showing care coverage inside the expanded services chart. */
const CoverageBar: React.FC<{ items: { mode: ServiceCareMode }[] }> = ({ items }) => {
  const total = Math.max(1, items.length);
  const opd = items.filter(i => i.mode === 'OPD').length;
  const acute = items.filter(i => i.mode === '24×7' || i.mode === 'NICU/PICU' || i.mode === 'Lab').length;
  const support = items.length - opd - acute;
  const segments = [
    { key: 'opd', label: 'OPD', count: opd },
    { key: 'acute', label: '24×7 / Critical / Lab', count: acute },
    { key: 'support', label: 'IPD / O.T. / Procedure', count: support },
  ].filter(s => s.count > 0);

  return (
    <div className="space-y-1.5">
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-line" aria-hidden="true">
        {segments.map(seg => (
          <motion.span
            key={seg.key}
            initial={{ width: 0 }}
            animate={{ width: `${(seg.count / total) * 100}%` }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={cn('h-full', BAR_COLOR[seg.key])}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-ink-500">
        {segments.map(seg => (
          <span key={seg.key} className="inline-flex items-center gap-1.5">
            <span className={cn('h-1.5 w-1.5 rounded-full', BAR_COLOR[seg.key])} aria-hidden="true" />
            <span>{seg.label} ({seg.count})</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export const Services: React.FC = () => {
  const { departments, doctors } = useHospital();
  const [selected, setSelected] = useState('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const ordered = [...departments].sort((a, b) => Number(b.slug === 'medicine') - Number(a.slug === 'medicine'));
  const visible = selected === 'all' ? ordered : ordered.filter(d => d.id === selected);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Services' }]}
        desktopTone="sky"
        title="Specialist care for all ages"
        description="Find general medicine, pediatric and newborn care, women’s health, TB & chest, dermatology, dentistry, clinical nutrition and in-house diagnostics at Satya Hospital."
        image={{ ...hospitalPhotos.consultationRoom, position: 'center 56%' }}
        actions={
          <>
            <LinkButton to="/book-appointment" leftIcon={<CalendarCheck className="h-4 w-4" />}>Book an appointment</LinkButton>
            <a href="#department-directory" className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand-800 underline underline-offset-4">
              Browse departments <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </>
        }
      />

      <Section size="md">
        <div id="department-directory" role="tablist" aria-label="Filter departments" className="scroll-mt-32 no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {[{ id: 'all', name: 'All departments' }, ...ordered].map(d => {
            const active = selected === d.id;
            return (
              <button
                key={d.id}
                role="tab"
                aria-selected={active}
                onClick={() => { setSelected(d.id); setPinnedId(null); }}
                className={cn(
                  'relative h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors cursor-pointer',
                  active ? 'text-white' : 'border border-line bg-white text-ink-700 hover:border-ink-300'
                )}
              >
                {active && (
                  <motion.span layoutId="dept-pill" className="absolute inset-0 rounded-full bg-ink-800" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />
                )}
                <span className="relative">{d.name}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-xs font-medium text-ink-500">
          Hover over (or tap) any department card to open its full services chart.
        </p>

        <StaggerContainer key={selected} className="mt-5 grid grid-cols-1 items-start gap-6 md:grid-cols-2" staggerDelay={0.05}>
          {visible.map(dept => {
            const head = cleanSettingText(dept.headOfDepartment);
            const matchedDoctors = doctors.filter(doc => doctorConsultsIn(doc, dept));
            const chart = DEPARTMENT_SERVICES_CHART[dept.slug];
            const isOpen =
              Boolean(chart) &&
              (pinnedId === dept.id || (hoveredId === dept.id && dismissedId !== dept.id));
            const isLeaf =
              dept.slug.includes('path') ||
              dept.slug.includes('paed') ||
              dept.slug.includes('pediatr') ||
              dept.slug.includes('neonat') ||
              dept.slug.includes('nutrition');

            return (
              <StaggerItem key={dept.id} distance={10}>
                <article
                  id={`department-${dept.slug}`}
                  onMouseEnter={() => setHoveredId(dept.id)}
                  onMouseLeave={() => {
                    setHoveredId(curr => (curr === dept.id ? null : curr));
                    setDismissedId(curr => (curr === dept.id ? null : curr));
                  }}
                  className={cn(
                    'scroll-mt-32 group/dept flex flex-col rounded-3xl border bg-white p-7 transition-[border-color,box-shadow,transform] duration-250',
                    isOpen
                      ? 'border-brand-300 shadow-lift ring-1 ring-brand-200/70'
                      : 'border-line shadow-soft hover:border-brand-200 hover:shadow-card'
                  )}
                >
                  <div className="flex items-start gap-4">
                    <AnimatedDeptIcon iconName={dept.iconName} isLeaf={isLeaf} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-xl font-semibold tracking-tight text-ink-900">{dept.name}</h2>
                        {chart && (
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={`services-chart-${dept.slug}`}
                            onClick={() => {
                              if (isOpen) {
                                setPinnedId(null);
                                setDismissedId(dept.id);
                              } else {
                                setDismissedId(null);
                                setPinnedId(dept.id);
                              }
                            }}
                            className={cn(
                              'inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-colors',
                              isOpen
                                ? 'bg-brand-700 text-white'
                                : 'bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-200/80 hover:bg-brand-100'
                            )}
                          >
                            <span>Services</span>
                            <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', isOpen && 'rotate-180')} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{dept.description}</p>
                    </div>
                  </div>

                  {/* Premium expandable services chart dropdown (hover on desktop, tap on mobile) */}
                  <AnimatePresence initial={false}>
                    {chart && isOpen && (
                      <motion.div
                        id={`services-chart-${dept.slug}`}
                        key="chart"
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginTop: 20 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="rounded-2xl border border-brand-200/70 bg-gradient-to-b from-brand-50/60 via-white to-ink-50/40 p-4 shadow-soft">
                          <div className="flex flex-wrap items-start justify-between gap-2 pb-3">
                            <div>
                              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-700">
                                {dept.name} Services Chart
                              </p>
                              <p className="mt-0.5 text-xs text-ink-500">{chart.subtitle}</p>
                            </div>
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-ink-700 ring-1 ring-line">
                              {chart.items.length} services
                            </span>
                          </div>

                          <CoverageBar items={chart.items} />

                          <div className="mt-3 overflow-hidden rounded-xl border border-line bg-white">
                            <table className="w-full text-left text-xs">
                              <thead className="border-b border-line bg-ink-50/80 text-[10.5px] font-semibold uppercase tracking-wide text-ink-500">
                                <tr>
                                  <th scope="col" className="px-3 py-2">Service</th>
                                  <th scope="col" className="px-2 py-2">Mode</th>
                                  <th scope="col" className="hidden px-3 py-2 sm:table-cell">Included Care</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-line">
                                {chart.items.map(item => (
                                  <tr key={item.name} className="transition-colors hover:bg-brand-50/45">
                                    <td className="px-3 py-2.5 font-semibold text-ink-900">
                                      <span className="inline-flex items-start gap-1.5">
                                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf-600" aria-hidden="true" />
                                        <span>
                                          {item.name}
                                          <span className="mt-0.5 block text-[11px] font-normal text-ink-500 sm:hidden">
                                            {item.scope}
                                          </span>
                                        </span>
                                      </span>
                                    </td>
                                    <td className="whitespace-nowrap px-2 py-2.5 align-top">
                                      <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ring-inset', MODE_STYLE[item.mode])}>
                                        {item.mode}
                                      </span>
                                    </td>
                                    <td className="hidden px-3 py-2.5 align-top text-ink-600 sm:table-cell">
                                      {item.scope}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {matchedDoctors.length > 0 ? (
                    <div className="mt-6 space-y-2.5 border-t border-line pt-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                        {matchedDoctors.length === 1 ? 'Assigned Doctor' : 'Assigned Doctors'}
                      </p>
                      <ul className="space-y-2.5">
                        {matchedDoctors.map(doc => (
                          <li key={doc.id} className="flex items-start gap-3 rounded-2xl bg-ink-50/70 px-3.5 py-2.5 ring-1 ring-inset ring-line">
                            {doc.photoUrl ? (
                              <img
                                src={doc.photoUrl}
                                alt={doc.fullName}
                                className="h-10 w-10 shrink-0 rounded-full object-cover object-top ring-1 ring-line"
                                loading="lazy"
                              />
                            ) : (
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700" aria-hidden="true">
                                <UserRound className="h-4 w-4" />
                              </span>
                            )}
                            <div className="min-w-0 flex-1 text-sm">
                              <p className="font-semibold text-ink-900">{doc.fullName}</p>
                              <p className="text-xs leading-snug text-ink-600">{doc.qualifications}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : head ? (
                    <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-5 text-sm">
                      <span className="text-ink-500">Consultant / Lead</span>
                      <span className="font-medium text-ink-900">{head}</span>
                      {isPlaceholder(dept.headOfDepartment) && (
                        <span className="rounded-full bg-ink-50 px-2 py-0.5 text-[11px] font-medium text-ink-500">To be confirmed</span>
                      )}
                    </div>
                  ) : null}

                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                    {isPathologyDepartment(dept) ? (
                      <Link to="/pathology-lab" className="link inline-flex items-center gap-1 text-sm">
                        View tests <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <LinkButton to={`/book-appointment?department=${encodeURIComponent(dept.slug)}`} variant="soft" size="sm" leftIcon={<CalendarCheck className="h-4 w-4" />}>
                        Book appointment
                      </LinkButton>
                    )}
                    {(dept.slug.includes('paed') || dept.slug.includes('pediatr')) && (
                      <Link to="/pediatric-care" className="link inline-flex items-center gap-1 text-sm">
                        Pediatric care <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}
                    {dept.slug.includes('neonat') && (
                      <Link to="/newborn-care" className="link inline-flex items-center gap-1 text-sm">
                        Newborn &amp; NICU care <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </Section>

      <CtaBand />
    </>
  );
};
