import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { cn } from '../../lib/cn';

interface LanguageToggleProps {
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * English / Hindi segmented toggle. Marked notranslate so labels stay crisp
 * regardless of the active Google Translate state.
 */
export const LanguageToggle: React.FC<LanguageToggleProps> = ({ tone = 'dark', className }) => {
  const { lang, isTranslating, setLanguage, preloadTranslate } = useLanguage();
  const isDark = tone === 'dark';

  const btnBase =
    'cursor-pointer rounded-full px-2 py-0.5 text-[11.5px] font-semibold leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2';

  return (
    <div
      role="group"
      aria-label="Language"
      translate="no"
      className={cn(
        'notranslate inline-flex shrink-0 items-center gap-0.5 rounded-full p-0.5',
        isDark
          ? 'bg-white/10 ring-1 ring-inset ring-white/25'
          : 'bg-ink-50 ring-1 ring-inset ring-line-strong',
        className
      )}
    >
      <Globe
        className={cn(
          'ml-1.5 mr-0.5 h-3.5 w-3.5 shrink-0',
          isDark ? 'text-brand-300' : 'text-brand-700',
          isTranslating && 'animate-pulse'
        )}
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={lang === 'en'}
        aria-label="Switch language to English"
        className={cn(
          btnBase,
          isDark ? 'focus-visible:outline-white' : 'focus-visible:outline-brand-600',
          lang === 'en'
            ? isDark
              ? 'bg-white text-ink-900 shadow-xs'
              : 'bg-brand-700 text-white shadow-xs'
            : isDark
              ? 'text-white/80 hover:text-white'
              : 'text-ink-700 hover:text-ink-900'
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('hi')}
        onMouseEnter={preloadTranslate}
        onFocus={preloadTranslate}
        onTouchStart={preloadTranslate}
        aria-pressed={lang === 'hi'}
        aria-label="भाषा हिंदी में बदलें"
        className={cn(
          btnBase,
          isDark ? 'focus-visible:outline-white' : 'focus-visible:outline-brand-600',
          lang === 'hi'
            ? isDark
              ? 'bg-white text-ink-900 shadow-xs'
              : 'bg-brand-700 text-white shadow-xs'
            : isDark
              ? 'text-white/80 hover:text-white'
              : 'text-ink-700 hover:text-ink-900'
        )}
      >
        हिंदी
      </button>
    </div>
  );
};
