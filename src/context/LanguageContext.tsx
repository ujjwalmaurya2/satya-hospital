import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type AppLanguage = 'en' | 'hi';

interface LanguageContextValue {
  lang: AppLanguage;
  isTranslating: boolean;
  setLanguage: (next: AppLanguage) => void;
  preloadTranslate: () => void;
}

const STORAGE_KEY = 'satya_lang';
const SCRIPT_ID = 'satya-google-translate-script';
const CONTAINER_ID = 'google_translate_element';

declare global {
  interface Window {
    satyaGoogleTranslateInit?: () => void;
    __satyaTranslateLoaded?: boolean;
    __satyaDomPatched?: boolean;
    google?: {
      translate?: {
        TranslateElement: new (
          options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean; layout?: unknown },
          elementId: string
        ) => unknown;
      };
    };
  }
}

/**
 * Guards React 19 DOM reconciliation against NotFoundError when Google Translate
 * wraps text nodes inside <font> tags during route transitions or re-renders.
 */
function patchDomForReactTranslate() {
  if (typeof Node === 'undefined' || window.__satyaDomPatched) return;
  window.__satyaDomPatched = true;

  const origRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) {
      return child;
    }
    return origRemoveChild.call(this, child) as T;
  };

  const origInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, newNode: T, referenceNode: Node | null): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      return newNode;
    }
    return origInsertBefore.call(this, newNode, referenceNode) as T;
  };
}

function domainVariants(): string[] {
  const host = window.location.hostname;
  if (!host || host === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(host)) return [''];
  const bare = host.replace(/^www\./, '');
  return ['', host, `.${bare}`];
}

function setGoogTransCookie(value: string | null) {
  const maxAge = value ? '; max-age=31536000' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  const encoded = value ? value : '';
  for (const domain of domainVariants()) {
    const domainAttr = domain ? `; domain=${domain}` : '';
    document.cookie = `googtrans=${encoded}; path=/${domainAttr}${maxAge}`;
  }
}

function readStoredLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'hi') return 'hi';
    if (saved === 'en') return 'en';
  } catch {
    /* ignore storage errors */
  }
  return /(?:^|;\s*)googtrans=\/en\/hi(?:;|$)/.test(document.cookie) ? 'hi' : 'en';
}

function applyTranslateCombo(target: AppLanguage): boolean {
  const combo = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
  if (!combo) return false;
  if (combo.value !== target) {
    combo.value = target;
    combo.dispatchEvent(new Event('change', { bubbles: true }));
  } else if (target === 'hi' && !document.documentElement.classList.contains('translated-ltr')) {
    combo.dispatchEvent(new Event('change', { bubbles: true }));
  }
  return true;
}

function ensureContainer() {
  let el = document.getElementById(CONTAINER_ID);
  if (!el) {
    el = document.createElement('div');
    el.id = CONTAINER_ID;
    el.setAttribute('aria-hidden', 'true');
    el.className = 'notranslate';
    el.style.position = 'fixed';
    el.style.left = '-9999px';
    el.style.top = '-9999px';
    el.style.width = '1px';
    el.style.height = '1px';
    el.style.overflow = 'hidden';
    document.body.appendChild(el);
  }
  return el;
}

type ReadyWaiter = { onReady: () => void; onError: () => void };
const pendingWaiters: ReadyWaiter[] = [];

function flushWaiters(ok: boolean) {
  while (pendingWaiters.length) {
    const w = pendingWaiters.shift()!;
    if (ok) w.onReady();
    else w.onError();
  }
}

function loadGoogleTranslate(onReady?: () => void, onError?: () => void) {
  patchDomForReactTranslate();
  ensureContainer();

  if (window.__satyaTranslateLoaded && document.querySelector('select.goog-te-combo')) {
    onReady?.();
    return;
  }

  if (onReady || onError) {
    pendingWaiters.push({ onReady: onReady ?? (() => undefined), onError: onError ?? (() => undefined) });
  }

  if (document.getElementById(SCRIPT_ID)) {
    if (window.__satyaTranslateLoaded) flushWaiters(true);
    return;
  }

  window.satyaGoogleTranslateInit = () => {
    try {
      if (window.google?.translate?.TranslateElement) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            includedLanguages: 'en,hi',
            autoDisplay: false,
          },
          CONTAINER_ID
        );
        window.__satyaTranslateLoaded = true;
      }
      flushWaiters(true);
    } catch {
      flushWaiters(false);
    }
  };

  const script = document.createElement('script');
  script.id = SCRIPT_ID;
  script.src = 'https://translate.google.com/translate_a/element.js?cb=satyaGoogleTranslateInit';
  script.async = true;
  script.defer = true;
  script.onerror = () => flushWaiters(false);
  document.head.appendChild(script);
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  isTranslating: false,
  setLanguage: () => undefined,
  preloadTranslate: () => undefined,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<AppLanguage>(readStoredLanguage);
  const [isTranslating, setIsTranslating] = useState(false);
  const observerRef = useRef<MutationObserver | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopTracking = useCallback(() => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const preloadTranslate = useCallback(() => {
    loadGoogleTranslate();
  }, []);

  const triggerHindi = useCallback(() => {
    stopTracking();
    setIsTranslating(true);
    setGoogTransCookie('/en/hi');

    const watchCompletion = () => {
      if (document.documentElement.classList.contains('translated-ltr')) {
        setIsTranslating(false);
        return;
      }
      const obs = new MutationObserver(() => {
        if (document.documentElement.classList.contains('translated-ltr')) {
          stopTracking();
          setIsTranslating(false);
        }
      });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      observerRef.current = obs;
      timerRef.current = window.setTimeout(() => {
        stopTracking();
        setIsTranslating(false);
      }, 2500);
    };

    // Fast-path: if already preloaded, switch instantly with 0ms script wait.
    if (applyTranslateCombo('hi')) {
      watchCompletion();
      return;
    }

    let attempts = 0;
    const poll = () => {
      if (applyTranslateCombo('hi')) {
        watchCompletion();
        return;
      }
      attempts += 1;
      if (attempts < 100) {
        window.setTimeout(poll, 40);
      } else {
        setIsTranslating(false);
      }
    };

    loadGoogleTranslate(poll, () => {
      stopTracking();
      setIsTranslating(false);
    });
  }, [stopTracking]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.body.dataset.lang = lang;
  }, [lang]);

  // Apply saved Hindi right away, or silently warm up Google Translate during
  // idle time so clicking "हिंदी" translates instantaneously without cold download lag.
  useEffect(() => {
    if (lang === 'hi') {
      triggerHindi();
      return;
    }
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => loadGoogleTranslate(), { timeout: 1500 });
      return () => {
        win.cancelIdleCallback?.(id);
        stopTracking();
      };
    }
    const id = window.setTimeout(() => loadGoogleTranslate(), 800);
    return () => {
      window.clearTimeout(id);
      stopTracking();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setLanguage = useCallback(
    (next: AppLanguage) => {
      if (next === lang) return;
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* ignore storage errors */
      }

      if (next === 'hi') {
        setLang('hi');
        triggerHindi();
      } else {
        setLang('en');
        setGoogTransCookie(null);
        stopTracking();
        // Reload cleanly so React restores 100% original English text nodes without leftover <font> wrappers.
        if (window.__satyaTranslateLoaded && document.documentElement.classList.contains('translated-ltr')) {
          window.location.reload();
        }
      }
    },
    [lang, triggerHindi, stopTracking]
  );

  return (
    <LanguageContext.Provider value={{ lang, isTranslating, setLanguage, preloadTranslate }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
