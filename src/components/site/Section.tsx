import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/cn';
import { useHospital } from '../../context/HospitalContext';
import { WEBSITE_PAGES } from '../../lib/websiteContent';

/* ---------------------------------------------------------------------------
   Section scaffolding for public pages. Keeps vertical rhythm, content widths
   and heading hierarchy consistent across the site.
   ------------------------------------------------------------------------- */

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  tone?: 'plain' | 'tint' | 'mint' | 'navy';
  size?: 'sm' | 'md' | 'lg';
  container?: boolean;
}

const tones = {
  plain: '',
  tint: 'bg-brand-50/60 border-y border-brand-100',
  mint: 'bg-leaf-50 border-y border-leaf-100',
  navy: 'bg-ink-800 text-white',
};
const pads = { sm: 'py-8 sm:py-14', md: 'py-8 sm:py-20', lg: 'py-12 sm:py-28' };

export const Section: React.FC<SectionProps> = ({ tone = 'plain', size = 'md', container = true, className, children, ...props }) => (
  <section className={cn(tones[tone], pads[size], className)} {...props}>
    {container ? <div className="container-page">{children}</div> : children}
  </section>
);

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: 'left' | 'center';
  action?: React.ReactNode;
  className?: string;
  as?: 'h1' | 'h2';
  invert?: boolean;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  description,
  align = 'left',
  action,
  className,
  as: Tag = 'h2',
  invert = false,
}) => (
  <div
    className={cn(
      'flex flex-col gap-6',
      align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between',
      className
    )}
  >
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
      {eyebrow && <p className={cn('eyebrow mb-3', invert && 'text-brand-300')}>{eyebrow}</p>}
      <Tag className={cn('display-2', invert && 'text-white')}>{title}</Tag>
      {description && <p className={cn('lead mt-4', invert && 'text-white/70')}>{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export interface Crumb {
  label: string;
  to?: string;
}

export const Breadcrumbs: React.FC<{ items: Crumb[]; className?: string }> = ({ items, className }) => (
  <nav aria-label="Breadcrumb" className={className}>
    <ol className="flex flex-wrap items-center gap-1 text-[13px] text-ink-500">
      <li>
        <Link to="/" className="hover:text-brand-700 transition-colors">
          Home
        </Link>
      </li>
      {items.map((c, i) => (
        <li key={c.label} className="flex items-center gap-1">
          <ChevronRight className="w-3.5 h-3.5 text-ink-300" aria-hidden="true" />
          {c.to && i < items.length - 1 ? (
            <Link to={c.to} className="hover:text-brand-700 transition-colors">
              {c.label}
            </Link>
          ) : (
            <span aria-current="page" className="font-medium text-ink-700">
              {c.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);

interface PageHeroProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  crumbs: Crumb[];
  actions?: React.ReactNode;
  /** Optional image shown on the right (desktop) / below (mobile). */
  image?: { src: string; mobileSrc?: string; alt: string; position?: string; desktopOnly?: boolean };
  /** Optional aside content instead of an image (e.g. an info card). */
  aside?: React.ReactNode;
  /** Give the aside 70% of the desktop hero width instead of the default 5/12 split. */
  asideWide?: boolean;
  mobileTone?: 'sky' | 'sage' | 'peach';
  desktopTone?: 'sky' | 'sage' | 'peach' | 'rose';
  /** Optional subtle ambient background layer behind hero content. */
  background?: React.ReactNode;
  children?: React.ReactNode;
}

/** Consistent header for inner pages. */
export const PageHero: React.FC<PageHeroProps> = ({ eyebrow, title, description, crumbs, actions, image, aside, asideWide, mobileTone = 'sky', desktopTone = mobileTone, background, children }) => {
  const { pathname } = useLocation();
  const { settings } = useHospital();
  const path = pathname.replace(/\/$/, '');
  const canonicalPath = path === '/departments' ? '/services' : path === '/pathology' ? '/pathology-lab' : path;
  const page = WEBSITE_PAGES.find(entry => entry.path === canonicalPath);
  const heading = (page && settings.websiteCopy?.[`${page.key}Title`]) || title;
  const intro = (page && settings.websiteCopy?.[`${page.key}Intro`]) || description;
  const hasVisual = Boolean(image || aside);
  return (
    <header data-mobile-tone={mobileTone} data-tone={desktopTone} className="desktop-page-hero mobile-public-hero relative overflow-hidden border-b border-line bg-gradient-to-b from-brand-50/70 via-canvas to-canvas">
      {background}
      <div className="desktop-page-hero-inner container-page relative pt-5 pb-7 sm:pt-6 sm:pb-10 lg:pt-7 lg:pb-12">
        <Breadcrumbs items={crumbs} className="hidden sm:block" />
        <div
          className={cn(
            'grid gap-4 items-center sm:mt-4 lg:mt-5 md:gap-8',
            hasVisual && (asideWide ? 'md:grid-cols-10' : 'md:grid-cols-12 lg:gap-12')
          )}
        >
          <div className={cn(hasVisual ? (asideWide ? 'md:col-span-4' : 'md:col-span-7') : 'max-w-3xl')}>
            {eyebrow && <p className="eyebrow mb-2.5 hidden sm:inline-flex">{eyebrow}</p>}
            <h1 className={cn('display-1 max-md:animate-rise max-md:[animation-delay:60ms]', asideWide && 'lg:text-[2.25rem] xl:text-[2.65rem]')}>{heading}</h1>
            {intro && (
              <p className="lead mt-2 max-w-2xl text-[15px] max-md:animate-rise max-md:[animation-delay:120ms] sm:mt-3 sm:text-[15.5px]">
                {intro}
              </p>
            )}
            {actions && <div className="mt-4 flex flex-wrap items-center gap-3 max-md:animate-rise max-md:[animation-delay:180ms] sm:mt-5">{actions}</div>}
            {children}
          </div>
          {image && (
            <div className={cn('min-w-0 max-md:animate-rise max-md:[animation-delay:160ms] md:col-span-5', image.desktopOnly && 'hidden md:block')}>
              <picture className="desktop-page-image mobile-photo-frame relative block overflow-hidden rounded-3xl aspect-[16/9] bg-ink-50 sm:aspect-[4/3] sm:rounded-[28px]">
                {image.desktopOnly
                  ? <source media="(min-width: 768px)" srcSet={image.src} />
                  : image.mobileSrc && <source media="(max-width: 767px)" srcSet={image.mobileSrc} />}
                <img
                  src={image.desktopOnly ? undefined : image.src}
                  alt={image.alt}
                  className="h-full w-full object-cover"
                  style={{ objectPosition: image.position || 'center' }}
                  loading="eager"
                />
              </picture>
            </div>
          )}
          {!image && aside && (
            <div className={cn('min-w-0 max-md:animate-rise max-md:[animation-delay:160ms]', asideWide ? 'md:col-span-6' : 'md:col-span-5')}>
              {aside}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

/** Icon tile used in feature lists. */
export const IconTile: React.FC<{ children: React.ReactNode; tone?: 'brand' | 'leaf' | 'ink'; className?: string }> = ({
  children,
  tone = 'brand',
  className,
}) => (
  <span
    className={cn(
      'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset',
      tone === 'brand' && 'bg-brand-50 text-brand-700 ring-brand-100',
      tone === 'leaf' && 'bg-leaf-50 text-leaf-700 ring-leaf-200/70',
      tone === 'ink' && 'bg-ink-50 text-ink-700 ring-ink-100',
      className
    )}
    aria-hidden="true"
  >
    {children}
  </span>
);
