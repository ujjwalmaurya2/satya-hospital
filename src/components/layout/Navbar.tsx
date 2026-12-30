import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Baby,
  Building2,
  CalendarCheck,
  ChevronDown,
  ChevronRight,
  Clock,
  FlaskConical,
  HeartHandshake,
  Home,
  Images,
  LayoutDashboard,
  MapPin,
  Menu,
  MessageSquareQuote,
  Newspaper,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserRound,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { homePathForRole } from '../../lib/access';
import { phoneDisplay, phoneHref, to12h } from '../../lib/contact';
import { HOSPITAL_PROFILE_INFO } from '../../data/hospitalProfile';
import { cn } from '../../lib/cn';
import { LinkButton } from '../common/Button';
import { LanguageToggle } from '../common/LanguageToggle';
import { BrandMark } from '../site/BrandMark';
import { InstallAppButton } from '../../pwa/Pwa';

export interface PrimaryNavItem {
  label: string;
  path: string;
}

/** The 10 primary sections, in the approved order (see navigation test). */
export const primaryNavItems: PrimaryNavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Doctor', path: '/doctors' },
  { label: 'Services', path: '/services' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Facilities', path: '/facilities' },
  { label: 'Journey', path: '/journey' },
  { label: 'Testimonials', path: '/testimonials' },
  { label: 'Contact', path: '/contact' },
  { label: 'Pathology', path: '/pathology-lab' },
];

const careLinks = [
  { label: 'General medicine', path: '/services#department-medicine' },
  { label: 'Pediatric care', path: '/pediatric-care' },
  { label: 'Newborn & infant care', path: '/newborn-care' },
  { label: 'Hospital news', path: '/news' },
  { label: 'FAQs', path: '/faq' },
];

const patientLinks = [
  { label: 'My appointments', path: '/patient/appointments' },
  { label: 'Lab reports', path: '/patient/reports' },
  { label: 'Prescriptions', path: '/patient/prescriptions' },
];

interface NavDropdownEntry {
  label: string;
  description: string;
  path: string;
  icon: React.ReactNode;
  tone?: 'brand' | 'leaf';
}

interface NavDropdownConfig {
  heading: string;
  items: NavDropdownEntry[];
  footerLabel: string;
  footerPath: string;
}

const navDropdowns: Record<string, NavDropdownConfig> = {
  '/': {
    heading: 'Satya Hospital & Pathology',
    items: [
      { label: 'Hospital overview', description: 'Live OPD token desk & 24×7 care', path: '/', icon: <Home className="w-4 h-4" />, tone: 'brand' },
      { label: 'Book OPD appointment', description: 'Reserve your same-day or advance slot', path: '/book-appointment', icon: <CalendarCheck className="w-4 h-4" />, tone: 'leaf' },
      { label: 'News & advisories', description: 'Hospital updates & seasonal notices', path: '/news', icon: <Newspaper className="w-4 h-4" />, tone: 'brand' },
      { label: 'Patient portal', description: 'Appointments, reports & prescriptions', path: '/patient/login', icon: <UserRound className="w-4 h-4" />, tone: 'leaf' },
    ],
    footerLabel: 'Book appointment now',
    footerPath: '/book-appointment',
  },
  '/about': {
    heading: 'About Satya Hospital',
    items: [
      { label: 'Our mission & leadership', description: 'Ethical, family-first care in Prayagraj', path: '/about', icon: <Building2 className="w-4 h-4" />, tone: 'brand' },
      { label: 'Our journey', description: 'Milestones & community trust', path: '/journey', icon: <Sparkles className="w-4 h-4" />, tone: 'leaf' },
      { label: 'Patient testimonials', description: 'Stories from Prayagraj families', path: '/testimonials', icon: <MessageSquareQuote className="w-4 h-4" />, tone: 'brand' },
      { label: 'Contact & Google Map', description: 'B113, Bishanpur, Teliarganj', path: '/contact', icon: <MapPin className="w-4 h-4" />, tone: 'leaf' },
    ],
    footerLabel: 'Explore our story',
    footerPath: '/about',
  },
  '/doctors': {
    heading: 'Specialist Medical Team',
    items: [
      { label: 'All consultant doctors', description: 'View qualifications & OPD schedules', path: '/doctors', icon: <Stethoscope className="w-4 h-4" />, tone: 'brand' },
      { label: 'Pediatrics & Neonatology', description: 'Dr. Ajeet Singh · MBBS, DNB, PGPN', path: '/doctors', icon: <Baby className="w-4 h-4" />, tone: 'leaf' },
      { label: 'Gynecology & Obstetrics', description: 'Dr. Deepika Nautiyal & Dr. Shivangini Yadav', path: '/doctors', icon: <HeartHandshake className="w-4 h-4" />, tone: 'brand' },
      { label: 'Medicine, TB Chest, Derm & Nutrition', description: 'Dr. C. S. Singh, Dr. K. Rao, Dr. Anil Kumar, Dr. Swati Singh & Dr. Malvika Singh', path: '/doctors', icon: <UserRound className="w-4 h-4" />, tone: 'leaf' },
    ],
    footerLabel: 'Meet all doctors',
    footerPath: '/doctors',
  },
  '/services': {
    heading: 'Clinical Departments & Care',
    items: [
      { label: 'General medicine', description: 'Consultations for adults and older patients', path: '/services#department-medicine', icon: <Stethoscope className="w-4 h-4" />, tone: 'brand' },
      { label: 'Pediatric care', description: 'Infant, child & adolescent OPD', path: '/pediatric-care', icon: <Baby className="w-4 h-4" />, tone: 'leaf' },
      { label: 'Newborn & infant care', description: 'NICU, radiant warmers & monitoring', path: '/newborn-care', icon: <Sparkles className="w-4 h-4" />, tone: 'brand' },
      { label: '24×7 Pathology lab', description: '33 verified diagnostic tests & transparent rates', path: '/pathology-lab', icon: <FlaskConical className="w-4 h-4" />, tone: 'leaf' },
    ],
    footerLabel: 'View all services',
    footerPath: '/services',
  },
  '/journey': {
    heading: 'Growth & Milestones',
    items: [
      { label: 'Hospital timeline', description: 'Building trusted care in Teliarganj', path: '/journey', icon: <Sparkles className="w-4 h-4" />, tone: 'brand' },
      { label: 'Inside Satya gallery', description: 'Visual tour of wards, OPD & lab', path: '/gallery', icon: <Images className="w-4 h-4" />, tone: 'leaf' },
      { label: 'Family testimonials', description: 'Real experiences from our patients', path: '/testimonials', icon: <MessageSquareQuote className="w-4 h-4" />, tone: 'brand' },
    ],
    footerLabel: 'Read our journey',
    footerPath: '/journey',
  },
  '/facilities': {
    heading: '24×7 Hospital Facilities',
    items: [
      { label: 'Emergency, ICU, NICU & PICU', description: 'Ventilator, CPAP & BiPAP readiness', path: '/facilities', icon: <Activity className="w-4 h-4" />, tone: 'brand' },
      { label: 'O.T., IPD & Dentistry', description: 'Operation theatre, wards & dental suite', path: '/facilities', icon: <Building2 className="w-4 h-4" />, tone: 'leaf' },
      { label: '24×7 Lab & Pharmacy', description: 'In-house diagnostics & medicines', path: '/pathology-lab', icon: <FlaskConical className="w-4 h-4" />, tone: 'brand' },
      { label: 'Photo tour', description: 'See every clinical wing up close', path: '/gallery', icon: <Images className="w-4 h-4" />, tone: 'leaf' },
    ],
    footerLabel: 'Explore all facilities',
    footerPath: '/facilities',
  },
  '/gallery': {
    heading: 'Visual Tour',
    items: [
      { label: 'Full photo gallery', description: 'Campus, reception, OPD, NICU & lab', path: '/gallery', icon: <Images className="w-4 h-4" />, tone: 'brand' },
      { label: 'Hospital facilities', description: '12 clinical & emergency amenities', path: '/facilities', icon: <Building2 className="w-4 h-4" />, tone: 'leaf' },
    ],
    footerLabel: 'Open visual tour',
    footerPath: '/gallery',
  },
  '/testimonials': {
    heading: 'Patient Trust',
    items: [
      { label: 'Verified reviews', description: 'Feedback from families we serve', path: '/testimonials', icon: <MessageSquareQuote className="w-4 h-4" />, tone: 'brand' },
      { label: 'Send an enquiry', description: 'Connect with our reception desk', path: '/contact', icon: <PhoneCall className="w-4 h-4" />, tone: 'leaf' },
    ],
    footerLabel: 'Read all testimonials',
    footerPath: '/testimonials',
  },
  '/contact': {
    heading: 'Reach Satya Hospital',
    items: [
      { label: 'Location & Google Map', description: 'B113, Bishanpur, Mehdauri Colony', path: '/contact', icon: <MapPin className="w-4 h-4" />, tone: 'brand' },
      { label: 'Book OPD token', description: 'Schedule your visit online', path: '/book-appointment', icon: <CalendarCheck className="w-4 h-4" />, tone: 'leaf' },
      { label: 'Pathology home collection', description: '24×7 lab & sample pickup', path: '/pathology-lab', icon: <FlaskConical className="w-4 h-4" />, tone: 'brand' },
    ],
    footerLabel: 'Get directions & contact',
    footerPath: '/contact',
  },
  '/pathology-lab': {
    heading: 'Satya Pathology',
    items: [
      { label: '33-test official rate list', description: 'Transparent INR pricing · WhatsApp & Call booking', path: '/pathology-lab', icon: <FlaskConical className="w-4 h-4" />, tone: 'brand' },
      { label: 'Download lab reports', description: 'Access verified reports in patient portal', path: '/patient/reports', icon: <UserRound className="w-4 h-4" />, tone: 'leaf' },
    ],
    footerLabel: 'Explore pathology lab',
    footerPath: '/pathology-lab',
  },
};

/** The last four links move into "More" on narrower desktop headers. */
const OVERFLOW_FROM = 6;

function isActive(pathname: string, path: string) {
  if (path === '/') return pathname === '/';
  if (path === '/pathology-lab') return pathname === '/pathology-lab' || pathname === '/pathology';
  if (path === '/services') return pathname === '/services' || pathname === '/departments';
  return pathname.startsWith(path);
}

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const reduce = useReducedMotion();
  const { isAuthenticated, role, user } = useAuth();
  const { settings } = useHospital();
  const moreRef = useRef<HTMLDivElement>(null);
  const closeNavTimer = useRef<number | null>(null);
  const closeMoreTimer = useRef<number | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const openNavMenu = (path: string) => {
    if (closeNavTimer.current) {
      window.clearTimeout(closeNavTimer.current);
      closeNavTimer.current = null;
    }
    setMoreOpen(false);
    setHoveredNav(path);
  };

  const scheduleCloseNavMenu = () => {
    if (closeNavTimer.current) window.clearTimeout(closeNavTimer.current);
    closeNavTimer.current = window.setTimeout(() => setHoveredNav(null), 130);
  };

  const openMoreMenu = () => {
    if (closeMoreTimer.current) {
      window.clearTimeout(closeMoreTimer.current);
      closeMoreTimer.current = null;
    }
    setHoveredNav(null);
    setMoreOpen(true);
  };

  const scheduleCloseMoreMenu = () => {
    if (closeMoreTimer.current) window.clearTimeout(closeMoreTimer.current);
    closeMoreTimer.current = window.setTimeout(() => setMoreOpen(false), 130);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
    setHoveredNav(null);
  }, [location.pathname]);

  useEffect(() => {
    return () => {
      if (closeNavTimer.current) window.clearTimeout(closeNavTimer.current);
      if (closeMoreTimer.current) window.clearTimeout(closeMoreTimer.current);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMoreOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [moreOpen]);

  // Move focus into the drawer on open and back to the menu button on close.
  useEffect(() => {
    if (!mobileOpen) return;
    const id = window.setTimeout(() => closeButtonRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    document.addEventListener('keydown', onKey);
    const trigger = menuButtonRef.current;
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('keydown', onKey);
      trigger?.focus();
    };
  }, [mobileOpen]);

  const account =
    isAuthenticated && role === 'patient'
      ? { label: user?.fullName?.split(' ')[0] || 'My portal', to: '/patient/dashboard', icon: <UserRound className="w-3.5 h-3.5" /> }
      : isAuthenticated
        ? { label: 'Staff workspace', to: homePathForRole(role), icon: <LayoutDashboard className="w-3.5 h-3.5" /> }
        : { label: 'Patient login', to: '/patient/login', icon: <UserRound className="w-3.5 h-3.5" /> };

  const overflowActive = primaryNavItems.slice(OVERFLOW_FROM).some(i => isActive(location.pathname, i.path));

  const navLinkClass = (active: boolean) =>
    cn(
      'desktop-nav-link relative rounded-lg px-2 py-2 text-[14px] font-medium whitespace-nowrap transition-colors',
      active && 'desktop-nav-link-current'
    );

  const Indicator = () => (
    <motion.span
      layoutId="nav-active"
      className="desktop-nav-current absolute inset-x-2.5 bottom-0.5 h-0.5 rounded-full"
      aria-hidden="true"
      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 40 }}
    />
  );

  return (
    <header className="sticky top-0 z-50">
      {/* Utility bar */}
      <div className="desktop-utility hidden md:block overflow-x-clip bg-ink-800 text-[12.5px] text-white/70 whitespace-nowrap">
        <div className="container-page xl:max-w-[1360px] min-[1680px]:max-w-[1660px] flex min-h-10 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3 2xl:gap-5">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-brand-300" aria-hidden="true" />
              OPD from <strong className="font-semibold text-white">{to12h(settings.opdStartTime)}</strong>, Mon–Sat
            </span>
            <span className="hidden min-[1440px]:block h-3 w-px bg-white/15" aria-hidden="true" />
            <span className="hidden min-[1440px]:inline">
              Same-day online booking closes <strong className="font-semibold text-white">{to12h(settings.onlineCutoffTime)}</strong>
            </span>
            <span className="hidden min-[1360px]:block h-3 w-px bg-white/15" aria-hidden="true" />
            <span className="hidden min-[1360px]:inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-leaf-400" aria-hidden="true" />
              Teliarganj, Prayagraj
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2 lg:gap-2.5 2xl:gap-4">
            {(() => {
              const primaryRaw = phoneDisplay(settings.phone) || HOSPITAL_PROFILE_INFO.landline;
              const secondaryRaw = phoneDisplay(settings.emergencyPhone) || HOSPITAL_PROFILE_INFO.mobileDisplay;
              const primaryDigits = primaryRaw.replace(/\D/g, '');
              const secondaryDigits = secondaryRaw.replace(/\D/g, '');
              const first = primaryDigits === secondaryDigits ? HOSPITAL_PROFILE_INFO.landline : primaryRaw;
              const second = secondaryRaw;
              return (
                <div className="inline-flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-leaf-400 shrink-0" aria-hidden="true" />
                  <span className="hidden 2xl:inline">Reception</span>
                  <a href={phoneHref(first)} translate="no" className="notranslate font-semibold text-white hover:text-brand-200 transition-colors">
                    {first}
                  </a>
                  {first.replace(/\D/g, '') !== second.replace(/\D/g, '') && (
                    <>
                      <span className="hidden lg:inline text-white/35" aria-hidden="true">·</span>
                      <a href={phoneHref(second)} translate="no" className="hidden lg:inline notranslate font-semibold text-white hover:text-brand-200 transition-colors">
                        {second}
                      </a>
                    </>
                  )}
                </div>
              );
            })()}
            <LanguageToggle tone="dark" />
            <span className="inline-flex 2xl:hidden"><InstallAppButton compact /></span>
            <span className="hidden 2xl:inline-flex [&_button]:h-8"><InstallAppButton /></span>
            <nav aria-label="Account access" className="flex items-center gap-2.5 lg:gap-3">
              {(!isAuthenticated || role === 'patient') && (
                <Link
                  to={account.to}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-white/15 px-3 font-semibold ring-1 ring-inset ring-white/30 transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                  {isAuthenticated ? 'Patient profile' : 'Patient login'}
                </Link>
              )}
              <Link
                to={isAuthenticated && role !== 'patient' ? account.to : '/staff/login'}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg hover:underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {isAuthenticated && role !== 'patient' ? 'Staff workspace' : 'Staff login'}
              </Link>
            </nav>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div
        data-scrolled={scrolled}
        className={cn(
          'desktop-navbar border-b transition-[background-color,border-color,box-shadow] duration-200',
          scrolled ? 'bg-white/92 backdrop-blur-md border-line shadow-[0_6px_20px_-12px_rgba(25,50,71,0.18)]' : 'bg-white border-transparent'
        )}
      >
        <div className="container-page xl:max-w-[1360px] min-[1680px]:max-w-[1660px] flex h-16 items-center justify-between gap-2 max-[359px]:px-2.5 sm:gap-4 lg:max-xl:gap-3">
          <BrandMark compact hospitalName={settings.hospitalName} className="desktop-navbar-brand xl:hidden" />
          <BrandMark hospitalName={settings.hospitalName} className="desktop-navbar-brand hidden xl:inline-flex" />

          {/* Desktop navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5">
            {primaryNavItems.map((item, i) => {
              const active = isActive(location.pathname, item.path);
              const dropdown = navDropdowns[item.path];
              const isOpen = hoveredNav === item.path;
              const alignRight = i >= 5;
              return (
                <div
                  key={item.path}
                  className={cn('relative', i >= OVERFLOW_FROM && 'hidden min-[1680px]:block')}
                  onMouseEnter={() => openNavMenu(item.path)}
                  onMouseLeave={scheduleCloseNavMenu}
                  onFocusCapture={() => openNavMenu(item.path)}
                  onBlurCapture={e => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      scheduleCloseNavMenu();
                    }
                  }}
                >
                  <NavLink
                    to={item.path}
                    className={cn(navLinkClass(active), 'inline-flex items-center gap-1')}
                    aria-current={active ? 'page' : undefined}
                    aria-haspopup={dropdown ? 'true' : undefined}
                    aria-expanded={dropdown ? isOpen : undefined}
                  >
                    {item.label}
                    {dropdown && (
                      <ChevronDown
                        className={cn(
                          'h-3.5 w-3.5 text-current opacity-75 transition-transform duration-200',
                          isOpen && 'rotate-180'
                        )}
                        aria-hidden="true"
                      />
                    )}
                    {active && <Indicator />}
                  </NavLink>

                  <AnimatePresence>
                    {dropdown && isOpen && (
                      <motion.div
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className={cn(
                          'desktop-nav-menu absolute top-full z-50 mt-2.5 w-80 overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-float ring-1 ring-ink-900/5',
                          alignRight ? 'right-0' : 'left-0'
                        )}
                      >
                        <p className="px-3 pt-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-600">
                          {dropdown.heading}
                        </p>
                        <div className="space-y-0.5">
                          {dropdown.items.map(sub => (
                            <Link
                              key={`${sub.path}-${sub.label}`}
                              to={sub.path}
                              onClick={() => setHoveredNav(null)}
                              className="group/item flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-brand-50/70"
                            >
                              <span
                                className={cn(
                                  'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset transition-colors',
                                  sub.tone === 'leaf'
                                    ? 'bg-leaf-50 text-leaf-700 ring-leaf-200/70 group-hover/item:bg-leaf-100'
                                    : 'bg-brand-50 text-brand-700 ring-brand-100 group-hover/item:bg-brand-100'
                                )}
                                aria-hidden="true"
                              >
                                {sub.icon}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-[13.5px] font-semibold text-ink-900 group-hover/item:text-brand-800">
                                  {sub.label}
                                </span>
                                <span className="mt-0.5 block text-[12px] leading-snug text-ink-500">
                                  {sub.description}
                                </span>
                              </span>
                              <ChevronRight
                                className="mt-2 h-3.5 w-3.5 shrink-0 text-ink-300 opacity-0 transition-all group-hover/item:translate-x-0.5 group-hover/item:text-brand-600 group-hover/item:opacity-100"
                                aria-hidden="true"
                              />
                            </Link>
                          ))}
                        </div>
                        <div className="mt-1.5 border-t border-line/80 bg-ink-50/50 px-3 py-2">
                          <Link
                            to={dropdown.footerPath}
                            onClick={() => setHoveredNav(null)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
                          >
                            {dropdown.footerLabel}
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            <div
              ref={moreRef}
              className="relative min-[1680px]:hidden"
              onMouseEnter={openMoreMenu}
              onMouseLeave={scheduleCloseMoreMenu}
            >
              <button
                type="button"
                onClick={() => setMoreOpen(o => !o)}
                aria-expanded={moreOpen}
                aria-haspopup="true"
                className={cn(navLinkClass(overflowActive), 'inline-flex items-center gap-1 cursor-pointer')}
              >
                More
                <ChevronDown className={cn('w-4 h-4 transition-transform', moreOpen && 'rotate-180')} aria-hidden="true" />
                {overflowActive && <Indicator />}
              </button>
              <AnimatePresence>
                {moreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="desktop-nav-menu absolute right-0 top-full mt-3 w-60 rounded-2xl border border-line bg-white p-2 shadow-float"
                  >
                    {primaryNavItems.slice(OVERFLOW_FROM).map(item => (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={cn(
                          'flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                          isActive(location.pathname, item.path) ? 'bg-brand-50 text-brand-800' : 'text-ink-700 hover:bg-ink-50'
                        )}
                      >
                        {item.label}
                        <ChevronRight className="w-4 h-4 text-ink-300" aria-hidden="true" />
                      </Link>
                    ))}
                    <div className="my-2 h-px bg-line" />
                    {careLinks.map(item => (
                      <Link key={item.path} to={item.path} className="block rounded-xl px-3 py-2 text-[13px] text-ink-500 hover:bg-ink-50 hover:text-ink-900">
                        {item.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1 max-[359px]:gap-0.5 sm:gap-2">
            <LinkButton to="/lab-tests" size="sm" variant="outline" className="hidden md:inline-flex lg:hidden xl:inline-flex h-10 px-4 xl:bg-(--desktop-sage) xl:border-transparent" leftIcon={<FlaskConical className="w-4 h-4" />}>
              Lab tests &amp; prices
            </LinkButton>
            <motion.div
              whileHover={reduce ? undefined : { scale: 1.03, y: -1 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              className="hidden sm:inline-flex"
            >
              <LinkButton
                to="/book-appointment"
                size="sm"
                className="book-cta-animated group relative h-10 overflow-hidden px-4 shadow-[0_6px_18px_-6px_rgba(24,85,120,0.45)]"
                leftIcon={
                  <motion.span
                    className="inline-flex"
                    animate={
                      reduce
                        ? undefined
                        : { rotate: [0, -8, 8, -4, 0], scale: [1, 1.12, 1] }
                    }
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      repeatDelay: 2.8,
                      ease: 'easeInOut',
                    }}
                  >
                    <CalendarCheck className="w-4 h-4" />
                  </motion.span>
                }
              >
                <span className="relative z-10">Book appointment</span>
              </LinkButton>
            </motion.div>
            <span className="inline-flex md:hidden"><InstallAppButton compact /></span>
            <a
              href={phoneHref(settings.phone)}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700 hover:bg-brand-100 transition-colors"
              aria-label={`Call reception ${phoneDisplay(settings.phone)}`}
            >
              <PhoneCall className="w-[18px] h-[18px]" />
            </a>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-800 hover:bg-ink-50 transition-colors cursor-pointer"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              <Menu className="w-[22px] h-[22px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {createPortal(<AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[60] lg:hidden" id="mobile-menu">
            <motion.div
              className="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              initial={reduce ? { opacity: 0 } : { x: '100%' }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-0 flex h-[100dvh] w-[88%] max-w-sm flex-col overflow-y-auto overscroll-contain bg-white shadow-float"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
                <BrandMark compact hospitalName={settings.hospitalName} />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink-50 cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4">
                <nav aria-label="Primary mobile">
                  <ul>
                    {primaryNavItems.map(item => {
                      const active = isActive(location.pathname, item.path);
                      return (
                        <li key={item.path}>
                          <Link
                            to={item.path}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'flex min-h-12 items-center justify-between rounded-xl px-3 text-[15px] font-medium transition-colors',
                              active ? 'bg-brand-50 text-brand-800' : 'text-ink-800 hover:bg-ink-50'
                            )}
                          >
                            {item.label}
                            {active ? (
                              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-ink-300" aria-hidden="true" />
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                <p className="mt-6 mb-1 px-3 text-xs font-semibold text-ink-400">Care for all ages</p>
                {careLinks.map(item => (
                  <Link key={item.path} to={item.path} className="flex min-h-11 items-center rounded-xl px-3 text-sm text-ink-600 hover:bg-ink-50">
                    {item.label}
                  </Link>
                ))}

                <p className="mt-5 mb-1 px-3 text-xs font-semibold text-ink-400">Patient portal</p>
                {patientLinks.map(item => (
                  <Link key={item.path} to={item.path} className="flex min-h-11 items-center rounded-xl px-3 text-sm text-ink-600 hover:bg-ink-50">
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="shrink-0 space-y-2.5 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div className="flex items-center justify-between rounded-2xl bg-brand-50/70 px-3.5 py-2">
                  <span className="text-xs font-semibold text-ink-700">Language / भाषा</span>
                  <LanguageToggle tone="light" />
                </div>
                <LinkButton to="/book-appointment" size="lg" className="w-full" leftIcon={<CalendarCheck className="w-[18px] h-[18px]" />}>
                  Book appointment
                </LinkButton>
                <LinkButton to="/lab-tests" size="lg" variant="outline" className="w-full" leftIcon={<FlaskConical className="w-4 h-4" />}>
                  Lab tests &amp; prices
                </LinkButton>
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={phoneHref(settings.phone)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line-strong text-sm font-semibold text-ink-800"
                  >
                    <PhoneCall className="w-4 h-4 text-brand-600" /> Call
                  </a>
                  <Link
                    to={account.to}
                    className="inline-flex h-11 min-w-0 items-center justify-center gap-2 rounded-full border border-line-strong px-2 text-sm font-semibold text-ink-800 [&>svg]:shrink-0"
                  >
                    {account.icon} <span className="truncate">{account.label}</span>
                  </Link>
                </div>
                <p className="pt-1 text-center text-xs text-ink-500">
                  OPD from {to12h(settings.opdStartTime)} · <Link to="/staff/login" className="underline underline-offset-2">Staff portal</Link>
                </p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>, document.body)}
    </header>
  );
};
