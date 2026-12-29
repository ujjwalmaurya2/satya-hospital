import React from 'react';
import { BrandMark } from './BrandMark';
import { cn } from '../../lib/cn';

interface AuthShellProps {
  title: string;
  description: string;
  image: { src: string; alt: string; position?: string };
  quote?: { heading: string; text: string };
  mobileArt?: React.ReactNode;
  mobileTone?: 'sky' | 'sage';
  children: React.ReactNode;
}

/** Split-screen sign-in layout: photograph on large screens, form column always. */
export const AuthShell: React.FC<AuthShellProps> = ({ title, description, image, quote, mobileArt, mobileTone = 'sky', children }) => (
  <div className="container-page py-5 md:py-14 lg:py-16">
    <div data-tone={mobileTone} className="desktop-auth-shell mobile-photo-frame grid grid-cols-1 overflow-hidden rounded-[32px] border border-line bg-white md:shadow-card lg:grid-cols-2">
      <div className="relative hidden min-h-[640px] lg:block">
        <img src={image.src} alt={image.alt} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: image.position || 'center' }} />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/25 to-ink-950/60" />
        <div className="absolute left-8 top-8 rounded-2xl bg-ink-950/45 px-3.5 py-2 backdrop-blur-sm ring-1 ring-white/15">
          <BrandMark tone="dark" />
        </div>
        {quote && (
          <div className="absolute inset-x-8 bottom-8 text-white">
            <p className="text-2xl font-semibold leading-snug tracking-tight">{quote.heading}</p>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/70">{quote.text}</p>
          </div>
        )}
      </div>
      <div className="desktop-auth-form flex flex-col justify-center px-5 pb-6 md:px-12 md:py-14 xl:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className={cn('max-md:-mx-5 max-md:flex max-md:items-center max-md:gap-2 max-md:rounded-br-[2rem] max-md:px-5 max-md:py-5', mobileTone === 'sage' ? 'max-md:bg-(--mobile-sage)' : 'max-md:bg-(--mobile-sky)')}>
            <div className="min-w-0 flex-1">
              <h1 className="text-[1.75rem] font-bold leading-tight tracking-[-0.02em] text-ink-900 max-md:text-[clamp(1.5rem,6.4vw,1.875rem)] max-md:font-extrabold">{title}</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-600 md:text-ink-500">{description}</p>
            </div>
            {mobileArt && <div className="shrink-0 md:hidden" aria-hidden="true">{mobileArt}</div>}
          </div>
          <div className="mt-5 md:mt-8">{children}</div>
        </div>
      </div>
    </div>
  </div>
);
