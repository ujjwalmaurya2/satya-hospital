import React, { createContext, useContext, useEffect, useState } from 'react';
import { Download, RefreshCw, WifiOff } from 'lucide-react';
import { Link, Routes, useLocation } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { offlinePublicPaths } from './publicPaths';

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const standalone = () => matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const PwaContext = createContext({ online: true, installed: false, install: () => {} });
export const usePwa = () => useContext(PwaContext);

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [online, setOnline] = useState(navigator.onLine);
  const [installed, setInstalled] = useState(standalone);
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [instructions, setInstructions] = useState(false);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [updateError, setUpdateError] = useState(false);

  useEffect(() => {
    const connection = () => setOnline(navigator.onLine);
    const display = matchMedia('(display-mode: standalone)');
    const displayChanged = () => setInstalled(standalone());
    const beforeInstall = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const afterInstall = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener('online', connection);
    window.addEventListener('offline', connection);
    window.addEventListener('beforeinstallprompt', beforeInstall);
    window.addEventListener('appinstalled', afterInstall);
    display.addEventListener('change', displayChanged);

    let disposed = false;
    let registration: ServiceWorkerRegistration | undefined;
    let installTimer: number | undefined;
    let lastUpdateCheck = 0;
    const inspect = () => { if (!disposed && registration?.waiting && navigator.serviceWorker.controller) setWaiting(registration.waiting); };
    const inspectInstall = () => {
      registration?.installing?.addEventListener('statechange', inspect);
      inspect();
    };
    const checkUpdate = () => {
      const now = Date.now();
      if (navigator.onLine && registration && now - lastUpdateCheck > 60_000) {
        lastUpdateCheck = now;
        void registration.update().catch(() => {});
      }
    };
    const register = () => {
      installTimer = window.setTimeout(() => {
        if (disposed) return;
        void navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(reg => {
          if (disposed) return;
          registration = reg;
          reg.addEventListener('updatefound', inspectInstall);
          inspectInstall();
        }).catch(() => { /* Installation guidance remains available. */ });
      }, 1200);
    };
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      if (document.readyState === 'complete') register();
      else window.addEventListener('load', register, { once: true });
      window.addEventListener('online', checkUpdate);
      window.addEventListener('focus', checkUpdate);
    }
    return () => {
      disposed = true;
      window.clearTimeout(installTimer);
      window.removeEventListener('load', register);
      registration?.removeEventListener('updatefound', inspectInstall);
      window.removeEventListener('online', connection);
      window.removeEventListener('offline', connection);
      window.removeEventListener('beforeinstallprompt', beforeInstall);
      window.removeEventListener('appinstalled', afterInstall);
      window.removeEventListener('online', checkUpdate);
      window.removeEventListener('focus', checkUpdate);
      display.removeEventListener('change', displayChanged);
    };
  }, []);

  const install = async () => {
    if (installed) return;
    if (!prompt) { setInstructions(true); return; }
    setPrompt(null);
    try {
      await prompt.prompt();
      if ((await prompt.userChoice).outcome === 'accepted') setInstalled(true);
    } catch {
      setInstructions(true);
    }
  };

  const update = () => {
    if (!waiting || !online) return;
    if (!window.confirm('Reload to apply the update? Save any work in progress first.')) return;
    const reload = () => { clearTimeout(timeout); window.location.reload(); };
    const timeout = window.setTimeout(() => {
      navigator.serviceWorker.removeEventListener('controllerchange', reload);
      setUpdateError(true);
    }, 10000);
    navigator.serviceWorker.addEventListener('controllerchange', reload, { once: true });
    waiting.postMessage('SATYA_APPLY_UPDATE');
  };

  const ios = /iPad|iPhone|iPod/i.test(navigator.userAgent) || (/Mac/i.test(navigator.platform) && navigator.maxTouchPoints > 1);
  return (
    <PwaContext.Provider value={{ online, installed, install: () => { void install(); } }}>
      {!online && <div role="status" className="border-b border-warning-200 bg-warning-50 px-4 py-2 text-sm text-ink-900 print:hidden">
        <div className="container-page flex flex-wrap items-center gap-x-3 gap-y-1">
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          <p>You’re offline. Bookings, payments and medical records need an internet connection.</p>
          <button type="button" className="link" onClick={() => window.location.reload()}>Retry connection</button>
        </div>
      </div>}
      {waiting && online && <div role="status" className="border-b border-line bg-brand-50 px-4 py-2 text-sm print:hidden">
        <div className="container-page flex flex-wrap items-center gap-3">
          <p>{updateError ? 'Update could not finish. Reopen the app or try again.' : 'A new app version is ready.'}</p>
          <Button size="sm" variant="outline" onClick={update} leftIcon={<RefreshCw className="h-4 w-4" />}>Update app</Button>
        </div>
      </div>}
      {children}
      <Modal isOpen={instructions} title="Install Satya Hospital" onClose={() => setInstructions(false)}>
        <div className="space-y-3 text-sm text-ink-700">
          <p>{ios
            ? 'Open this website in Safari. Tap Share, then Add to Home Screen and confirm.'
            : 'Open your browser menu and choose Install app or Add to Home screen. On desktop, the install icon may also appear in the address bar.'}</p>
          <p>If your browser does not offer installation, you can continue using the website here.</p>
          <Button onClick={() => setInstructions(false)}>Close</Button>
        </div>
      </Modal>
    </PwaContext.Provider>
  );
}

export function InstallAppButton({ compact = false }: { compact?: boolean }) {
  const { installed, install, online } = usePwa();
  if (installed || !online) return null;
  return (
    <button type="button" onClick={install} aria-label="Install app" title="Install app"
      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 text-sm font-semibold text-brand-900 hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-brand-700">
      <Download className="h-4 w-4" aria-hidden="true" />
      <span className={compact ? 'hidden min-[420px]:inline' : undefined}>Install app</span>
    </button>
  );
}

export function ConnectedRoutes({ children }: { children: React.ReactNode }) {
  const { online } = usePwa();
  const { pathname, search } = useLocation();
  const publicPath = pathname.replace(/\/$/, '') || '/';
  if (online || (!search && offlinePublicPaths.includes(publicPath))) return <Routes>{children}</Routes>;
  return (
    <main className="container-page max-w-xl space-y-4 py-16">
      <WifiOff className="h-7 w-7 text-brand-700" aria-hidden="true" />
      <h1 className="text-2xl font-bold text-ink-900">This page needs an internet connection</h1>
      <p className="text-ink-700">Reconnect to use bookings, payments, the patient portal or staff desks.</p>
      <Link className="link" to="/">Open the cached hospital home</Link>
    </main>
  );
}
