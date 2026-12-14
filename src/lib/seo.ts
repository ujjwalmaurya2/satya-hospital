import { HOSPITAL_PROFILE_INFO as hospital } from '../data/hospitalProfile';

export const siteUrl = 'https://satya-hospital-zeta.vercel.app';
const image = siteUrl + '/images/satya-hospital-building-800.webp';

export const searchPages = {
  '/': ['Satya Hospital & Pathology in Prayagraj | OPD & Lab Tests', 'Visit Satya Hospital & Pathology in Rasulabad, Teliarganj, Prayagraj for general medicine, child and newborn care, gynecology, dentistry and lab tests.'],
  '/services': ['Hospital Departments in Prayagraj | Satya Hospital', 'Explore general medicine, pediatrics, neonatology, gynecology, dentistry, dermatology and chest medicine at Satya Hospital in Teliarganj.'],
  '/doctors': ['Doctors in Teliarganj, Prayagraj | Satya Hospital', 'Meet the general physicians, pediatricians, gynecologists and dentist at Satya Hospital in Prayagraj and find OPD consultation details.'],
  '/pathology-lab': ['Pathology Lab in Teliarganj, Prayagraj | Satya Pathology', 'Explore diagnostic tests, home sample collection and online lab reports from Satya Pathology in Teliarganj, Prayagraj.'],
  '/lab-tests': ['Book Lab Tests in Prayagraj | Satya Pathology', 'Browse individual tests and health packages, check prices and book sample collection with Satya Pathology in Prayagraj.'],
  '/pediatric-care': ['Pediatric Care in Prayagraj | Satya Hospital', 'Find pediatric consultations, child checkups, vaccination and follow-up care at Satya Hospital in Rasulabad, Teliarganj.'],
  '/newborn-care': ['Newborn & NICU Care in Prayagraj | Satya Hospital', 'Explore newborn consultations, neonatal care and NICU facilities at Satya Hospital in Teliarganj, Prayagraj.'],
  '/about': ['About Satya Hospital & Pathology | Prayagraj', 'Get to know Satya Hospital & Pathology, a family hospital in Rasulabad, Teliarganj, Prayagraj.'],
  '/facilities': ['Hospital Facilities in Prayagraj | Satya Hospital', 'Explore consultation rooms, emergency care, hospital wards, NICU, dental care and the pathology lab at Satya Hospital.'],
  '/gallery': ['Hospital Gallery | Satya Hospital in Prayagraj', 'See photos of the hospital, reception, consultation rooms, dental suite, NICU and lab in Teliarganj, Prayagraj.'],
  '/journey': ['Our Journey | Satya Hospital in Prayagraj', 'Explore the history of Satya Hospital & Pathology and its care for families in Prayagraj.'],
  '/testimonials': ['Patient Testimonials | Satya Hospital, Prayagraj', 'Read patient testimonials and Google Maps reviews for Satya Hospital & Pathology in Prayagraj.'],
  '/news': ['Hospital News & Advisories | Satya Hospital, Prayagraj', 'Read Satya Hospital news and notices for patients and families in Prayagraj.'],
  '/contact': ['Satya Hospital Prayagraj | Phone, Address & Directions', 'Find Satya Hospital in Rasulabad, Teliarganj, Prayagraj. Get directions, reception and emergency numbers, and OPD timings.'],
} as const;
const aliases: Record<string, string> = { '/departments': '/services', '/pathology': '/pathology-lab' };

export function getPageSeo(pathname: string, preview = false) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const canonicalPath = aliases[path] || path;
  const page = Object.hasOwn(searchPages, canonicalPath) ? searchPages[canonicalPath as keyof typeof searchPages] : undefined;
  const title = page?.[0] || 'Satya Hospital & Pathology';
  const description = page?.[1];
  const canonical = page ? siteUrl + canonicalPath : undefined;
  const tags: Record<string, string> = { robots: page && !preview ? 'index, follow' : 'noindex, follow' };
  const social: Record<string, string> = {};
  if (description && canonical) {
    tags.description = description;
    tags['twitter:card'] = 'summary_large_image';
    Object.assign(social, { 'og:type': 'website', 'og:site_name': hospital.hospitalName, 'og:locale': 'en_IN',
      'og:title': title, 'og:description': description, 'og:url': canonical, 'og:image': image });
  }
  const schema = canonicalPath === '/' || canonicalPath === '/contact' ? {
    '@context': 'https://schema.org',
    '@type': ['Hospital', 'LocalBusiness'],
    '@id': siteUrl + '/#hospital',
    name: hospital.hospitalName,
    url: siteUrl + '/',
    telephone: hospital.mobileHref.slice(4),
    email: hospital.email,
    image,
    hasMap: hospital.mapDirectionsUrl,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj',
      addressLocality: 'Prayagraj',
      addressRegion: 'Uttar Pradesh',
      postalCode: '211004',
      addressCountry: 'IN',
    },
  } : undefined;
  return { title, canonical, tags, social, schema };
}
