import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, ArrowRight, ArrowUpRight, Baby, Bone, CalendarCheck, HeartPulse, Microscope, Smile, Sparkles, Stethoscope, Wind } from 'lucide-react';
import { LinkButton } from '../../components/common/Button';
import { StaggerContainer, StaggerItem } from '../../components/motion';
import { IconTile, PageHero, Section } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';
import { hospitalPhotos } from '../../data/hospitalPhotos';
import { useHospital } from '../../context/HospitalContext';
import { cleanSettingText, isPlaceholder } from '../../lib/contact';
import { isPathologyDepartment } from '../../lib/opdForm';
import { cn } from '../../lib/cn';

const deptIcon: Record<string, React.ReactNode> = {
  Stethoscope: <Stethoscope className="h-5 w-5" />,
  Activity: <Activity className="h-5 w-5" />,
  HeartPulse: <HeartPulse className="h-5 w-5" />,
  Bone: <Bone className="h-5 w-5" />,
  Baby: <Baby className="h-5 w-5" />,
  Smile: <Smile className="h-5 w-5" />,
  Wind: <Wind className="h-5 w-5" />,
  Sparkles: <Sparkles className="h-5 w-5" />,
  Microscope: <Microscope className="h-5 w-5" />,
};

export const Services: React.FC = () => {
  const { departments } = useHospital();
  const [selected, setSelected] = useState('all');
  const ordered = [...departments].sort((a, b) => Number(b.slug === 'medicine') - Number(a.slug === 'medicine'));
  const visible = selected === 'all' ? ordered : ordered.filter(d => d.id === selected);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Services' }]}
        desktopTone="sky"
        title="Specialist care for all ages"
        description="Find general medicine, pediatric and newborn care, women’s health, dentistry and in-house diagnostics at Satya Hospital."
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
                onClick={() => setSelected(d.id)}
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

        <StaggerContainer key={selected} className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2" staggerDelay={0.05}>
          {visible.map(dept => {
            const head = cleanSettingText(dept.headOfDepartment);
            return (
              <StaggerItem key={dept.id} distance={10} className="h-full">
                <article id={`department-${dept.slug}`} className="scroll-mt-32 group/dept flex h-full flex-col rounded-3xl border border-line bg-white p-7 shadow-soft transition-[border-color,box-shadow] duration-200 hover:border-brand-200 hover:shadow-card">
                  <div className="flex items-start gap-4">
                    <IconTile tone={dept.slug.includes('path') || dept.slug.includes('paed') || dept.slug.includes('pediatr') || dept.slug.includes('neonat') ? 'leaf' : 'brand'}>
                      {deptIcon[dept.iconName] ?? <Stethoscope className="h-5 w-5" />}
                    </IconTile>
                    <div>
                      <h2 className="text-xl font-semibold tracking-tight text-ink-900">{dept.name}</h2>
                      <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{dept.description}</p>
                    </div>
                  </div>
                  {head && (
                    <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-5 text-sm">
                      <span className="text-ink-500">Consultant / Lead</span>
                      <span className="font-medium text-ink-900">{head}</span>
                      {isPlaceholder(dept.headOfDepartment) && (
                        <span className="rounded-full bg-ink-50 px-2 py-0.5 text-[11px] font-medium text-ink-500">To be confirmed</span>
                      )}
                    </div>
                  )}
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
