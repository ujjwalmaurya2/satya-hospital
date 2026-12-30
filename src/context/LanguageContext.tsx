import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'en' | 'hi';

interface LanguageContextValue {
  lang: AppLanguage;
  isTranslating: boolean;
  setLanguage: (next: AppLanguage) => void;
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

function loadGoogleTranslate(onReady: () => void, onError: () => void) {
  patchDomForReactTranslate();
  ensureContainer();

  if (window.__satyaTranslateLoaded && document.querySelector('select.goog-te-combo')) {
    onReady();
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
      onReady();
    } catch {
      onError();
    }
  };

  const existing = document.getElementById(SCRIPT_ID);
  if (existing) {
    if (window.__satyaTranslateLoaded) onReady();
    return;
  }

  const script = document.createElement('script');
  script.id = SCRIPT_ID;
  script.src = 'https://translate.google.com/translate_a/element.js?cb=satyaGoogleTranslateInit';
  script.async = true;
  script.onerror = onError;
  document.head.appendChild(script);
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  isTranslating: false,
  setLanguage: () => undefined,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<AppLanguage>(readStoredLanguage);
  const [isTranslating, setIsTranslating] = useState(false);

  const triggerHindi = useCallback(() => {
    setIsTranslating(true);
    setGoogTransCookie('/en/hi');

    let attempts = 0;
    const poll = () => {
      if (applyTranslateCombo('hi')) {
        window.setTimeout(() => setIsTranslating(false), 350);
        return;
      }
      attempts += 1;
      if (attempts < 40) {
        window.setTimeout(poll, 150);
      } else {
        setIsTranslating(false);
      }
    };

    loadGoogleTranslate(poll, () => setIsTranslating(false));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.body.dataset.lang = lang;
  }, [lang]);

  // If the visitor previously chose Hindi, re-apply Google Translate automatically on load.
  useEffect(() => {
    if (lang === 'hi') {
      triggerHindi();
    }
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
        // Reload cleanly so React restores 100% original English text nodes without leftover <font> wrappers.
        if (window.__satyaTranslateLoaded || document.documentElement.classList.contains('translated-ltr')) {
          window.location.reload();
        }
      }
    },
    [lang, triggerHindi]
  );

  return (
    <LanguageContext.Provider value={{ lang, isTranslating, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
