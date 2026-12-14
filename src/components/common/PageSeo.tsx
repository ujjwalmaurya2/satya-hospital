import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageSeo } from '../../lib/seo';

export function PageSeo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const preview = document.documentElement.dataset.preview === 'true';
    const { title, canonical, tags, social, schema } = getPageSeo(pathname, preview);
    document.title = title;
    document.head.querySelectorAll('[data-site-seo]').forEach(element => element.remove());
    const add = (element: HTMLElement) => {
      element.dataset.siteSeo = '';
      document.head.append(element);
    };
    for (const [key, values] of [['name', tags], ['property', social]] as const) {
      for (const [field, value] of Object.entries(values)) {
        const meta = document.createElement('meta');
        meta.setAttribute(key, field);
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
