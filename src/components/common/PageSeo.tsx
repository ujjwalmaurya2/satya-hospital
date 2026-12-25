import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageSeo } from '../../lib/seo';

/** Updates document title, meta tags, canonical link, and JSON-LD schema on client-side navigation. */
export function PageSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const preview = document.documentElement.dataset.preview === 'true';
    const { title, canonical, tags, social, schema } = getPageSeo(pathname, preview);
    document.title = title;
    document.head.querySelectorAll('[data-site-seo]').forEach(el => el.remove());

    const add = (el: HTMLElement) => {
      el.dataset.siteSeo = '';
      document.head.append(el);
    };

    for (const [attr, values] of [
      ['name', tags],
      ['property', social],
    ] as const) {
      for (const [key, value] of Object.entries(values)) {
        const meta = document.createElement('meta');
        meta.setAttribute(attr, key);
        meta.content = value;
        add(meta);
      }
    }

    if (canonical) {
      const link = document.createElement('link');
      link.rel = 'canonical';
      link.href = canonical;
      add(link);
    }

    if (schema) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      add(script);
    }
  }, [pathname]);

  return null;
}
