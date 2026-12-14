import React, { Suspense, useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Activity, Bell, ClipboardCheck, Settings, ShieldCheck, Users, IndianRupee, ExternalLink, FolderOpen, ListOrdered, LogOut, LucideIcon, Menu, Stethoscope, X, FlaskConical, PanelsTopLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { homePathForRole, ROLE_LABEL } from '../../lib/access';
import { cn } from '../../lib/cn';
import { PageFallback } from '../common/MedicalLoader';
import { Avatar } from '../dashboard/Dashboard';
import { BrandLogoMark } from '../site/BrandMark';

interface NavItem {
  label: string;
  /** Label under the icon in the phone tab bar. */
  short: string;
  path: string;
  icon: LucideIcon;
}

const NAV: Record<Exclude<UserRole, 'patient'>, NavItem[]> = {
  developer: [
    { label: 'Developer Panel', short: 'Website', path: '/developer', icon: PanelsTopLeft },
  ],
  reception: [
    { label: 'Today’s queue', short: 'OPD queue', path: '/staff', icon: ListOrdered },
    { label: 'Appointments & patients', short: 'Appointments', path: '/reception', icon: FolderOpen },
    { label: 'Pathology orders', short: 'Lab orders', path: '/lab-orders', icon: FlaskConical },
    { label: 'OPD collections', short: 'Collections', path: '/sales', icon: IndianRupee },
  ],
  doctor: [
    { label: 'Today’s patients', short: 'Patients', path: '/doctor', icon: Stethoscope },
    { label: 'Consultation queue', short: 'Consults', path: '/doctor#consultations', icon: ListOrdered },
    { label: 'Documents to verify', short: 'Verify', path: '/doctor#documents-to-verify', icon: ClipboardCheck },
  ],
  pathology: [
    { label: 'Pathology dashboard', short: 'Pathology', path: '/lab-orders', icon: FlaskConical },
    { label: 'Lab orders & samples', short: 'Samples', path: '/lab-orders?filter=collection', icon: ListOrdered },
    { label: 'Reports & verification', short: 'Reports', path: '/lab-orders?filter=verify', icon: ClipboardCheck },
    { label: 'Lab collections', short: 'Collections', path: '/sales', icon: IndianRupee },
    { label: 'Tests & packages', short: 'Catalogue', path: '/lab-orders?view=catalogue', icon: FolderOpen },
  ],
  admin: [
    { label: 'Overview', short: 'Overview', path: '/admin', icon: Activity },
    { label: 'Reception & queue', short: 'OPD queue', path: '/staff', icon: ListOrdered },
    { label: 'Pathology', short: 'Pathology', path: '/lab-orders', icon: FlaskConical },
    { label: 'Sales & payments', short: 'Sales', path: '/sales', icon: IndianRupee },
    { label: 'OPD & appointments', short: 'Appointments', path: '/reception', icon: FolderOpen },
    { label: 'Doctor workspace', short: 'Consults', path: '/doctor', icon: Stethoscope },
    { label: 'Notifications', short: 'Notifications', path: '/admin/notifications', icon: Bell },
    { label: 'Staff & access', short: 'Staff', path: '/admin?tab=staff', icon: Users },
    { label: 'Reports & audit', short: 'Audit', path: '/admin?tab=audit', icon: ShieldCheck },
    { label: 'Settings & integrations', short: 'Settings', path: '/admin?tab=settings', icon: Settings },
    { label: 'Developer Panel', short: 'Website', path: '/developer', icon: PanelsTopLeft },
  ],
};

function todayLabel() {
  return new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
}

export const StaffLayout: React.FC = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const { user, role, logout, updateRole, isLiveSession } = useAuth();
  // Demo role switching is a development aid only; real staff keep their assigned role.
  const showRoleSwitcher = import.meta.env.DEV && !isLiveSession;

  const items = role === 'patient' ? [] : NAV[role];
  const tabs = items.slice(0, 4);

  const current = location.pathname + location.search + location.hash;
  const activePath = items.find(item => item.path === current)?.path ?? location.pathname;
  const activeClass = (path: string, base: string, on: string, off: string) => cn(base, path === activePath ? on : off);
  useEffect(() => setOpen(false), [current]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleLogout = async () => {
    await logout();
    navigate('/staff/login');
  };

  const sidebar = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      <Link to={homePathForRole(role)} className="flex items-center gap-3 px-5 pt-6 pb-5" onClick={onNavigate}>
        <BrandLogoMark className="h-9 w-auto shrink-0" />
        <span className="leading-tight">
          <span className="block text-[15px] font-bold tracking-tight text-ink-900">Satya Hospital</span>
          <span className="block text-xs text-ink-600">Staff workspace</span>
        </span>
      </Link>

      <nav aria-label="Workspace" className="flex-1 overflow-y-auto px-3 py-2">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-500">Workspace</p>
        <ul className="space-y-0.5">
          {items.map(item => (
            <li key={item.path}>
              <Link
                to={item.path}
                aria-current={activePath === item.path ? 'page' : undefined}
                onClick={onNavigate}
                className={activeClass(item.path, 'flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-brand-700',
                  'bg-brand-50 text-brand-900', 'text-ink-700 hover:bg-ink-50 hover:text-ink-900')}
              >
                <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {showRoleSwitcher && (
          <div className="mt-8 px-3">
            <p className="pb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-500">Demo role</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(['reception', 'doctor', 'pathology', 'admin'] as UserRole[]).map(r => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={role === r}
                  onClick={() => {
                    updateRole(r);
                    navigate(homePathForRole(r));
                    onNavigate?.();
                  }}
                  className={cn(
                    'h-8 rounded-lg text-xs font-medium transition-colors cursor-pointer',
                    role === r ? 'bg-brand-100 text-brand-900 ring-1 ring-inset ring-brand-200' : 'bg-ink-50 text-ink-700 hover:text-ink-900'
                  )}
                >
                  {ROLE_LABEL[r]}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      <div className="border-t border-line p-3">
        <Link to="/" className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-[13px] text-ink-600 hover:text-ink-900" onClick={onNavigate}>
          <ExternalLink className="h-4 w-4" aria-hidden="true" /> Public website
        </Link>
        <div className="mt-2 flex items-center gap-3 rounded-xl bg-ink-50 p-3">
          <Avatar name={user?.fullName || 'Staff'} size="sm" className="from-brand-400/30 to-leaf-400/30 text-ink-900" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink-900">{user?.fullName || 'Staff member'}</p>
            <p className="truncate text-xs text-ink-600">{ROLE_LABEL[role]}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-600 hover:bg-ink-100 hover:text-ink-900 cursor-pointer"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8F9] lg:pl-56">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 border-r border-line bg-white lg:block">{sidebar()}</aside>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-ink-950/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Workspace menu"
              className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-white shadow-float"
              initial={reduce ? { opacity: 0 } : { x: '-100%' }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute right-3 top-5 flex h-9 w-9 items-center justify-center rounded-lg text-ink-600 hover:bg-ink-100 hover:text-ink-900 cursor-pointer"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
              {sidebar(() => setOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur-md">
        <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="-ml-2 flex h-10 w-10 items-center justify-center rounded-lg text-ink-700 hover:bg-ink-50 lg:hidden cursor-pointer"
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-sm text-ink-500">{todayLabel()}</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-ink-50 px-3 py-1 text-xs font-medium text-ink-600">
            <span className={cn('h-1.5 w-1.5 rounded-full', isLiveSession ? 'bg-leaf-500' : 'bg-ink-300')} aria-hidden="true" />
            <span className="hidden sm:inline">{isLiveSession ? 'Signed in' : 'Demo session'} · </span>
            {ROLE_LABEL[role]}
          </span>
        </div>
      </header>

      <main className={cn('mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 sm:py-6 lg:px-6', tabs.length > 1 && 'max-md:pb-[calc(var(--tabbar-space)+1.5rem)]')}>
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Phones: the role's main desks one tap away (the rest stay in the menu). */}
      {tabs.length > 1 && (
        <nav aria-label="Workspace shortcuts" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden print:hidden">
          <ul className="mx-auto grid h-16 max-w-md px-2" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
            {tabs.map(t => (
              <li key={t.path} className="flex">
                <Link to={t.path} aria-current={activePath === t.path ? 'page' : undefined}
                  className={activeClass(t.path, 'flex flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold',
                    'text-brand-800', 'text-ink-600')}>
                  <span className={cn('flex h-8 w-12 items-center justify-center rounded-full', activePath === t.path && 'bg-brand-100')}>
                    <t.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {t.short}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
};
