import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { homePathForRole } from '../../lib/access';
import { canSpeculate, preloadRoute } from '../../lib/routePreload';

/** Warm route code on navigation intent. This never fetches staff or patient records. */
export function RoutePreloader() {
  const { isAuthenticated, role } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onIntent = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!anchor || anchor.target === '_blank' || anchor.download || anchor.origin !== location.origin ||
          anchor.pathname === location.pathname || !navigator.onLine) return;
      clearTimeout(timer);
      if (event.type !== 'pointerover') {
        void preloadRoute(anchor.pathname);
      } else if (canSpeculate() && (event as PointerEvent).pointerType !== 'touch') {
        timer = setTimeout(() => { void preloadRoute(anchor.pathname); }, 80);
      }
    };
    const cancel = () => clearTimeout(timer);
    document.addEventListener('pointerover', onIntent, { passive: true });
    document.addEventListener('pointerout', cancel, { passive: true });
    document.addEventListener('pointerdown', onIntent, { passive: true });
    document.addEventListener('focusin', onIntent);
    return () => {
      cancel();
      document.removeEventListener('pointerover', onIntent);
      document.removeEventListener('pointerout', cancel);
      document.removeEventListener('pointerdown', onIntent);
      document.removeEventListener('focusin', onIntent);
    };
  }, []);

  useEffect(() => {
    if (pathname !== '/') return;
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const warm = async () => {
      const pathology = matchMedia('(min-width: 768px)').matches ? '/pathology-lab' : '/lab-tests';
      for (const route of [pathology, '/book-appointment', isAuthenticated ? homePathForRole(role) : '/patient/login']) {
        if (!active || !canSpeculate() || document.hidden) break;
        await preloadRoute(route);
      }
    };
    const afterLoad = () => { timer = setTimeout(() => { void warm(); }, 750); };
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, { once: true });
    return () => { active = false; clearTimeout(timer); window.removeEventListener('load', afterLoad); };
  }, [pathname, isAuthenticated, role]);

  return null;
}
