import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GOOGLE_MAPS_RATING_SUMMARY } from '../data/googleReviews';
import { getPageSeo, searchPages, SEO_RATING_SUMMARY, siteUrl } from '../lib/seo';

describe('Satya Hospital SEO configuration', () => {
  it('uses the official primary domain https://www.satyahospital.org.in', () => {
    expect(siteUrl).toBe('https://www.satyahospital.org.in');
  });

  it('keeps JSON-LD aggregateRating synced with verified Google Maps data', () => {
    expect(SEO_RATING_SUMMARY.ratingValue).toBe(GOOGLE_MAPS_RATING_SUMMARY.rating);
    expect(SEO_RATING_SUMMARY.reviewCount).toBe(GOOGLE_MAPS_RATING_SUMMARY.totalReviews);
  });

  it('covers every URL listed in public/sitemap.xml', () => {
    const xml = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
    expect(locs.length).toBe(Object.keys(searchPages).length);
    for (const loc of locs) {
      expect(loc.startsWith(siteUrl)).toBe(true);
      const path = loc.slice(siteUrl.length) || '/';
      expect(searchPages[path]).toBeDefined();
    }
  });

  it('emits Hospital + FAQPage schema on home and Physician schema on doctors', () => {
    const home = getPageSeo('/');
    expect(home.canonical).toBe(`${siteUrl}/`);
    expect(home.tags.robots).toContain('index, follow');
    const homeTypes = (home.schema?.['@graph'] as { '@type': string | string[] }[]).flatMap(n =>
      Array.isArray(n['@type']) ? n['@type'] : [n['@type']]
    );
    expect(homeTypes).toContain('Hospital');
    expect(homeTypes).toContain('LocalBusiness');
    expect(homeTypes).toContain('FAQPage');

    const docs = getPageSeo('/doctors');
    const docTypes = (docs.schema?.['@graph'] as { '@type': string | string[] }[]).flatMap(n =>
      Array.isArray(n['@type']) ? n['@type'] : [n['@type']]
    );
    expect(docTypes).toContain('Physician');
    expect(docTypes).toContain('BreadcrumbList');
  });

  it('marks private, staff, and preview pages as noindex, nofollow', () => {
    expect(getPageSeo('/admin').tags.robots).toBe('noindex, nofollow');
    expect(getPageSeo('/patient/dashboard').tags.robots).toBe('noindex, nofollow');
    expect(getPageSeo('/', true).tags.robots).toBe('noindex, nofollow');
  });
});
