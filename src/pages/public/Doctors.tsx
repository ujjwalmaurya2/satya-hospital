import React from 'react';
import { CalendarCheck, Clock, DoorOpen, Info } from 'lucide-react';
import { LinkButton } from '../../components/common/Button';
import { ScrollReveal, StaggerContainer, StaggerItem } from '../../components/motion';
import { PageHero, Section } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';
import { useHospital } from '../../context/HospitalContext';
import { cn } from '../../lib/cn';

const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function initials(name: string) {
  return name
    .replace(/^Dr\.?\s*/i, '')
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(n => n[0])
    .join('');
}

export const Doctors: React.FC = () => {
  const { doctors } = useHospital();

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Doctors' }]}
        desktopTone="peach"
        eyebrow="Consulting doctors"
        title="Physicians and consultant specialists"
        description="Consulting specialists across Pediatrics, Neonatology, Medicine, Gynecology & Obstetrics, and Dentistry in Teliarganj, Prayagraj."
      />

      <Section size="md" className="md:pt-9">
        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-sm text-ink-700 max-md:border-transparent max-md:bg-(--mobile-peach) md:mb-8 md:border-[#f2debc] md:bg-(--desktop-peach) md:px-5 md:py-4">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
          <p>Consultation days and hours can change for leave or emergencies. Please confirm with reception before travelling. 24×7 emergency services remain available.</p>
        </div>

        {doctors.filter(d => d.photoUrl).map((featured, index) => (
          <ScrollReveal key={featured.id} distance={12} viewportMargin="0px" className="mb-5 md:mb-8">
            <article className="desktop-doctor-feature mobile-photo-frame overflow-hidden rounded-3xl border border-line bg-white max-md:border-transparent max-md:bg-(--mobile-sky) md:grid md:grid-cols-12">
              <picture className="relative block bg-brand-50 md:col-span-5">
                {featured.photoUrl === '/images/dr-ajit-singh.jpg' && (
                  <source media="(max-width: 767px)" srcSet="/images/mobile-home/pediatric-visit.webp" />
                )}
                <img
                  src={featured.photoUrl}
                  alt={`${featured.fullName}, ${featured.designation}`}
                  className="aspect-[1.65] h-full w-full object-cover object-[50%_18%] md:absolute md:inset-0 md:aspect-auto md:object-[50%_22%]"
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </picture>
              <div className="flex flex-col justify-between p-4 md:col-span-7 md:p-8">
                <div>
                  <span className="inline-flex items-center rounded-full bg-leaf-100 px-3 py-1 text-xs font-semibold text-leaf-800">
                    Lead Consultant · {featured.department}
                  </span>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink-900 sm:text-[1.75rem]">
                    {featured.fullName}
                  </h2>
                  <p className="mt-1 text-base font-medium text-brand-700">{featured.designation}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-700">{featured.qualifications}</p>

                  <dl className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div className="flex items-center gap-2.5 text-ink-700">
                      <DoorOpen className="h-4 w-4 text-ink-400" aria-hidden="true" />
                      <dt className="sr-only">Consultation suite</dt>
                      <dd>{featured.consultationRoom}</dd>
                    </div>
                    <div className="flex items-center gap-2.5 text-ink-700">
                      <Clock className="h-4 w-4 text-ink-400" aria-hidden="true" />
                      <dt className="sr-only">OPD hours</dt>
                      <dd>{featured.opdTimings}</dd>
                    </div>
                  </dl>

                  <div className="mt-5">
                    <p className="text-xs font-medium text-ink-500">Consultation days</p>
                    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={`Available ${featured.availableDays.join(', ')}`}>
                      {WEEK.map(day => {
                        const on = featured.availableDays.includes(day);
                        return (
                          <li
                            key={day}
                            aria-hidden="true"
                            className={cn(
                              'flex h-8 w-9 items-center justify-center rounded-lg text-[11.5px] font-semibold',
                              on ? 'bg-leaf-100 text-leaf-800 ring-1 ring-inset ring-leaf-200' : 'bg-ink-50 text-ink-300'
                            )}
                          >
                            {day.slice(0, 2)}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 pt-2">
                  <LinkButton to={`/book-appointment?doctor=${featured.id}`} className="max-md:w-full max-md:rounded-full" leftIcon={<CalendarCheck className="h-4 w-4" />}>
                    Book with {featured.fullName}
                  </LinkButton>
                </div>
              </div>
            </article>
          </ScrollReveal>
        ))}

        <StaggerContainer className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6" staggerDelay={0.07} viewportMargin="0px">
          {doctors.filter(d => !d.photoUrl).map((doc, index) => (
            <StaggerItem key={doc.id} distance={12} className="h-full">
              <article className="desktop-roster-card mobile-photo-frame flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white md:shadow-soft">
                <div data-tone={['sage', 'sky', 'peach', 'rose'][index % 4]} className="desktop-roster-heading relative bg-(--mobile-sage) px-4 py-4 md:px-6 md:pt-6 md:pb-5">
                  <div className="flex items-center gap-4">
                    <span
                      className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-lg font-semibold text-brand-800 md:size-16 md:text-xl md:shadow-card md:ring-1 md:ring-line"
                      aria-hidden="true"
                    >
                      {initials(doc.fullName)}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold tracking-tight text-ink-900">{doc.fullName}</h2>
                      <p className="text-sm font-medium text-brand-700">{doc.designation}</p>
                      <p className="mt-0.5 text-[13px] text-ink-500">{doc.department}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-1 flex-col px-4 py-4 md:px-6 md:py-5">
                  <p className="text-sm leading-relaxed text-ink-700">{doc.qualifications}</p>

                  <dl className="mt-5 space-y-2.5 text-sm">
                    <div className="flex items-center gap-2.5 text-ink-700">
                      <DoorOpen className="h-4 w-4 text-ink-400" aria-hidden="true" />
                      <dt className="sr-only">Consultation room</dt>
                      <dd>{doc.consultationRoom}</dd>
                    </div>
                    <div className="flex items-center gap-2.5 text-ink-700">
                      <Clock className="h-4 w-4 text-ink-400" aria-hidden="true" />
                      <dt className="sr-only">OPD hours</dt>
                      <dd>{doc.opdTimings}</dd>
                    </div>
                  </dl>

                  <div className="mt-5">
                    <p className="text-xs font-medium text-ink-500">Consultation days</p>
                    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={`Available ${doc.availableDays.join(', ')}`}>
                      {WEEK.map(day => {
                        const on = doc.availableDays.includes(day);
                        return (
                          <li
                            key={day}
                            aria-hidden="true"
                            className={cn(
                              'flex h-8 w-9 items-center justify-center rounded-lg text-[11.5px] font-semibold',
                              on ? 'bg-leaf-100 text-leaf-800 ring-1 ring-inset ring-leaf-200' : 'bg-ink-50 text-ink-300'
                            )}
                          >
                            {day.slice(0, 2)}
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="mt-auto pt-6">
                    <LinkButton to={`/book-appointment?doctor=${doc.id}`} className="w-full max-md:rounded-full" leftIcon={<CalendarCheck className="h-4 w-4" />}>
                      Book a consultation
                    </LinkButton>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </Section>

      <CtaBand />
    </>
  );
};
