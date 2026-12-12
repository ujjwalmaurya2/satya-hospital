import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * ScrollToTop ensures that navigating to any new route automatically
 * resets the scroll position to the top of the page.
 */
export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const anchor = hash.slice(1);
    if (anchor) {
      const jump = () => {
        const section = document.getElementById(anchor);
        if (!section) return false;
        section.scrollIntoView({ block: 'start', behavior: 'instant' });
        return true;
      };
      if (jump()) return;
      const observer = new MutationObserver(() => { if (jump()) observer.disconnect(); });
      observer.observe(document.body, { childList: true, subtree: true });
      const timer = window.setTimeout(() => observer.disconnect(), 3000);
      return () => { window.clearTimeout(timer); observer.disconnect(); };
    }
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    });
  }, [pathname, hash]);

  return null;
};
