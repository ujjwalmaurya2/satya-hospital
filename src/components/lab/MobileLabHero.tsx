import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, Clock, FlaskConical } from 'lucide-react';
import { LinkButton } from '../common/Button';

export const MobileLabHero: React.FC<{ catalogue?: boolean }> = ({ catalogue = false }) => (
  <header className="rounded-br-[3.5rem] bg-(--mobile-sage) md:hidden">
    <div className="container-page py-5">
      <h1 className="text-balance text-[clamp(2rem,8.2vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.045em] text-leaf-900 motion-safe:animate-rise">
        {catalogue ? 'Lab tests & prices' : 'Satya Pathology'}
      </h1>
      <p className="mt-2 max-w-[36ch] text-[15px] leading-snug text-ink-800 motion-safe:animate-rise motion-safe:[animation-delay:60ms]">
        {catalogue ? 'Add tests to your cart, then book directly on WhatsApp or Call.' : '24×7 diagnostics and free home sample collection in Teliarganj, Prayagraj.'}
      </p>

      <div className="relative mt-4 motion-safe:animate-fade motion-safe:[animation-delay:120ms]">
        {catalogue ? (
          <Link to="/pathology-lab" className="mobile-photo-frame group grid min-h-24 grid-cols-[minmax(0,1fr)_40%] overflow-hidden bg-leaf-900 text-white motion-safe:transition-transform motion-safe:active:scale-[0.98]">
            <div className="flex flex-col justify-center gap-1 py-3 pl-3.5 pr-2">
              <span className="flex items-center gap-1.5 text-[13px] font-medium text-leaf-100"><Clock className="size-3.5 shrink-0" aria-hidden="true" /> 24×7 laboratory</span>
              <span className="flex items-center gap-1.5 text-sm font-bold leading-tight">
                Lab &amp; home pickup <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </span>
            </div>
            <img src="/images/pathology/analyzer.webp" alt="" width={800} height={600} className="h-24 w-full object-cover object-[65%_center] sm:h-28" />
          </Link>
        ) : (
          <img src="/images/pathology/analyzer.webp" alt="Analyzers and sample racks at Satya Pathology" width={800} height={600} className="mobile-photo-frame aspect-[1.95] w-full object-cover object-[center_65%]" />
        )}
        <img src="/images/pathology/microscope.webp" alt="" width={256} height={256} className="mobile-care-mascot pointer-events-none absolute -bottom-1 right-1 w-[clamp(3.5rem,19vw,5.5rem)]" />
      </div>

      {!catalogue && (
        <div className="mt-3">
          <LinkButton to="/lab-tests" className="w-full bg-leaf-900" leftIcon={<FlaskConical className="size-4" />} rightIcon={<ArrowRight className="size-4" />}>
            View prices &amp; book on WhatsApp
          </LinkButton>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3">
            <a href="#tests" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-leaf-900 underline underline-offset-4">
              See test prices <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <Link to="/patient/lab-orders" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-leaf-900 underline underline-offset-4">
              Orders &amp; reports <ClipboardList className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  </header>
);
