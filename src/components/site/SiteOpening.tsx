import { useEffect, useState } from 'react';
import { BrandLogoMark } from './BrandMark';
import './SiteOpening.css';

const sessionKey = 'satya-opening-seen';
let hasPlayed = false;

function shouldPlay() {
  if (hasPlayed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return window.sessionStorage.getItem(sessionKey) !== '1';
  } catch {
    return true;
  }
}

/** A decorative homepage reveal. The page stays mounted and interactive underneath. */
export function SiteOpening() {
  const [visible, setVisible] = useState(shouldPlay);

  useEffect(() => {
    if (!visible) return;
    hasPlayed = true;
    try {
      window.sessionStorage.setItem(sessionKey, '1');
    } catch {
      // The in-memory flag still prevents a replay during navigation.
    }

    const finish = () => setVisible(false);
    const timer = window.setTimeout(finish, 1200);
    window.addEventListener('pointerdown', finish, true);
    window.addEventListener('keydown', finish, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', finish, true);
      window.removeEventListener('keydown', finish, true);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="site-opening" aria-hidden="true">
      <div className="site-opening-lockup">
        <span className="site-opening-emblem"><BrandLogoMark className="h-14 w-auto sm:h-16" /></span>
        <span className="site-opening-name">Satya <span>Hospital</span></span>
        <span className="site-opening-rule" />
      </div>
    </div>
  );
}
