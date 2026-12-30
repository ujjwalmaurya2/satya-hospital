import { HOSPITAL_PROFILE_INFO as hospital } from '../data/hospitalProfile';
import { HOSPITAL_FAQS } from '../data/faqs';

export const siteUrl = 'https://www.satyahospital.org.in';
const ogImage = `${siteUrl}/images/satya-hospital-building-800.webp`;

/** Verified Google Maps rating summary kept in sync with src/data/googleReviews.ts (tested in seo.test.ts). */
export const SEO_RATING_SUMMARY = {
  ratingValue: 4.8,
  reviewCount: 304,
} as const;

type PageMeta = {
  title: string;
  description: string;
  breadcrumb?: string;
};

/**
 * Canonical public indexable routes for Satya Hospital & Pathology, Prayagraj.
 * Titles & descriptions are written naturally for patients searching in Prayagraj / Teliarganj.
 */
export const searchPages: Record<string, PageMeta> = {
  '/': {
    title: 'Satya Hospital & Pathology | Best Hospital & Pediatric Care in Prayagraj',
    description:
      'Satya Hospital & Pathology in Teliarganj, Prayagraj — 24×7 emergency, Pediatrics, Neonatology (NICU/PICU), General Medicine, Gynecology, Dentistry & Pathology lab. Rated 4.8★ (304 reviews). Book OPD online.',
  },
  '/book-appointment': {
    title: 'Book OPD Appointment Online | Satya Hospital Prayagraj',
    description:
      'Reserve your OPD token online at Satya Hospital, Teliarganj, Prayagraj for Pediatrics, Medicine, Gynecology, TB Chest, Dermatology & Dentistry.',
    breadcrumb: 'Book OPD Appointment',
  },
  '/doctors': {
    title: 'Doctors & Specialists in Prayagraj | Satya Hospital',
    description:
      'Consult Dr. Ajeet Singh (MBBS, DNB Pediatrics, Neonatologist) and specialist physicians at Satya Hospital, Teliarganj, Prayagraj. View qualifications & OPD timings.',
    breadcrumb: 'Doctors',
  },
  '/services': {
    title: 'Departments & Medical Services in Prayagraj | Satya Hospital',
    description:
      'Multi-specialty hospital care in Prayagraj: Pediatrics, Neonatology, General Medicine, Gyne & Obs, TB Chest, Dermatology, Dentistry, O.T. & 24×7 Pathology.',
    breadcrumb: 'Services',
  },
  '/pediatric-care': {
    title: 'Best Children Hospital & Pediatrician in Prayagraj | Satya Hospital',
    description:
      'Trusted child specialist & pediatric hospital in Teliarganj, Prayagraj led by Dr. Ajeet Singh (DNB Pediatrics). OPD, growth tracking, vaccination, PICU & 24×7 child emergency.',
    breadcrumb: 'Pediatric Care',
  },
  '/newborn-care': {
    title: 'Newborn Care & NICU in Prayagraj | Satya Hospital',
    description:
      'Dedicated Neonatal Intensive Care Unit (NICU) in Prayagraj with radiant warmers, Bubble CPAP, neonatal ventilator, phototherapy & newborn wellness consultations.',
    breadcrumb: 'Newborn Care & NICU',
  },
  '/pathology-lab': {
    title: '24×7 Pathology Lab in Teliarganj, Prayagraj | Satya Pathology',
    description:
      'Certified 24×7 clinical pathology laboratory in Prayagraj offering CBC, Thyroid, Lipid, LFT, KFT, HbA1c, Vitamin D & B12 tests with FREE home sample collection.',
    breadcrumb: 'Pathology Lab',
  },
  '/lab-tests': {
    title: 'Pathology Test Prices & WhatsApp Booking in Prayagraj | Satya Pathology',
    description:
      'View verified rates for 33 blood, serum & urine tests at Satya Pathology, Teliarganj, Prayagraj. Add tests to cart and book directly on WhatsApp or Call with free home sample collection.',
    breadcrumb: 'Lab Tests',
  },
  '/facilities': {
    title: 'Hospital Facilities: NICU, PICU, ICU, O.T. & Pharmacy | Satya Hospital Prayagraj',
    description:
      'Explore 12 hospital facilities at Satya Hospital, Prayagraj: OPD, IPD, Operation Theatre (O.T.), NICU, PICU, ICU, CPAP, BiPAP, Ventilator, Lab, Pharmacy & Dentistry.',
    breadcrumb: 'Facilities',
  },
  '/gallery': {
    title: 'Hospital Photos, NICU, OT & Little Smiles Gallery | Satya Hospital Prayagraj',
    description:
      'Take a visual tour inside Satya Hospital & Pathology, Teliarganj, Prayagraj — reception, OPD chambers, dental suite, NICU, Operation Theatre & happy pediatric visits.',
    breadcrumb: 'Gallery',
  },
  '/testimonials': {
    title: 'Patient Reviews (4.8★ on Google Maps) | Satya Hospital Prayagraj',
    description:
      'Read verified 4★ & 5★ Google Maps reviews from Prayagraj families about Satya Hospital, Dr. Ajeet Singh, NICU care, nursing staff & pathology services.',
    breadcrumb: 'Testimonials',
  },
  '/about': {
    title: 'About Satya Hospital & Pathology | Teliarganj, Prayagraj',
    description:
      'Learn about Satya Hospital & Pathology — our mission, calibrated diagnostic standards, ethical care & family-first approach in Mehdauri Colony, Teliarganj, Prayagraj.',
    breadcrumb: 'About',
  },
  '/journey': {
    title: 'Our Journey & Milestones | Satya Hospital Prayagraj',
    description:
      'The story of Satya Hospital in Teliarganj, Prayagraj — from founding an accessible OPD & pediatric centre to building 24×7 NICU, ICU, O.T. & pathology care.',
    breadcrumb: 'Our Journey',
  },
  '/news': {
    title: 'Hospital Updates & Health Advisories | Satya Hospital Prayagraj',
    description:
      'Latest announcements, seasonal health advisories, immunization updates & diagnostic notices from Satya Hospital & Pathology, Prayagraj.',
    breadcrumb: 'News & Advisories',
  },
  '/contact': {
    title: 'Contact, Address & Directions | Satya Hospital Teliarganj, Prayagraj',
    description:
      'Visit Satya Hospital at B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj 211004. Call +91 75258 63035 or 0532 40 30 111. Google Maps directions inside.',
    breadcrumb: 'Contact',
  },
  '/faq': {
    title: 'Frequently Asked Questions (FAQs) | Satya Hospital & Pathology',
    description:
      'Answers to common questions about OPD booking, shared token queue, doctors, 24×7 emergency care, NICU/PICU, WhatsApp pathology booking, reports, privacy and payments at Satya Hospital, Prayagraj.',
    breadcrumb: 'FAQs',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Satya Hospital & Pathology',
    description: 'How Satya Hospital & Pathology protects patient records, contact details and portal data.',
    breadcrumb: 'Privacy Policy',
  },
  '/terms-and-conditions': {
    title: 'Terms & Conditions | Satya Hospital & Pathology',
    description: 'Terms governing online OPD token bookings, lab test orders and use of the Satya Hospital website.',
    breadcrumb: 'Terms & Conditions',
  },
  '/cancellation-policy': {
    title: 'Cancellation Policy | Satya Hospital & Pathology',
    description: 'Appointment and pathology booking cancellation terms for Satya Hospital & Pathology, Prayagraj.',
    breadcrumb: 'Cancellation Policy',
  },
  '/refund-policy': {
    title: 'Refund Policy | Satya Hospital & Pathology',
    description: 'Refund eligibility and processing timelines for online payments at Satya Hospital & Pathology.',
    breadcrumb: 'Refund Policy',
  },
  '/accessibility': {
    title: 'Accessibility Statement | Satya Hospital & Pathology',
    description: 'Digital and physical step-free ramp accessibility commitments at Satya Hospital, Prayagraj.',
    breadcrumb: 'Accessibility',
  },
  '/disclaimer': {
    title: 'Medical Disclaimer | Satya Hospital & Pathology',
    description: 'Medical information disclaimer for Satya Hospital & Pathology website content and online services.',
    breadcrumb: 'Disclaimer',
  },
};

const HOME_FAQS = [
  {
    q: 'What time does online OPD booking close?',
    a: 'Online booking for a given day closes before morning OPD starts so the token list can be finalised. Walk-in registration at reception continues once OPD begins at 09:30 AM.',
  },
  {
    q: 'How does the shared token queue work?',
    a: 'Online bookings and walk-ins share one sequential daily queue. No token is issued twice, and patients are called strictly in order.',
  },
  {
    q: 'What should I bring to an appointment?',
    a: 'Bring any previous reports, prescriptions and a list of current medicines. For a child’s visit, bring vaccination records if available.',
  },
  {
    q: 'When can I see my pathology report?',
    a: 'After processing, every report is reviewed and signed off by the pathologist. It is then published to your patient portal as a downloadable PDF.',
  },
  {
    q: 'Does Satya Hospital provide 24×7 emergency and pathology services?',
    a: 'Yes. Satya Hospital & Pathology in Teliarganj, Prayagraj operates 24×7 emergency services, NICU/PICU/ICU support, and in-house clinical pathology with free home sample collection.',
  },
] as const;

const aliasRedirects: Record<string, string> = {
  '/departments': '/services',
  '/pathology': '/pathology-lab',
};

function buildHospitalNode() {
  return {
    '@type': ['Hospital', 'MedicalOrganization', 'LocalBusiness'],
    '@id': `${siteUrl}/#hospital`,
    name: hospital.hospitalName,
    alternateName: ['Satya Hospital Prayagraj', 'Satya Children Hospital', 'Satya Pathology Teliarganj'],
    description:
      'Multi-specialty hospital & 24×7 pathology laboratory in Teliarganj, Prayagraj offering Pediatrics, Neonatology (NICU/PICU), General Medicine, Gynecology & Obstetrics, TB Chest, Dermatology, Dentistry, Operation Theatre (O.T.), ICU, and online OPD token booking.',
    url: `${siteUrl}/`,
    telephone: hospital.mobileHref.slice(4),
    email: hospital.email,
    image: [
      ogImage,
      `${siteUrl}/images/hospital-clean/nicu-ward-overview-clean.jpg`,
      `${siteUrl}/images/hospital-clean/reception-corridor-clean.jpg`,
    ],
    logo: `${siteUrl}/icon-512.png`,
    hasMap: hospital.mapDirectionsUrl,
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
    isAcceptingNewPatients: true,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj',
      addressLocality: 'Prayagraj',
      addressRegion: 'Uttar Pradesh',
      postalCode: '211004',
      addressCountry: 'IN',
    },
    areaServed: [
      { '@type': 'City', name: 'Prayagraj' },
      { '@type': 'Place', name: 'Teliarganj, Prayagraj' },
      { '@type': 'Place', name: 'Mehdauri Colony, Prayagraj' },
      { '@type': 'Place', name: 'Rasulabad, Prayagraj' },
      { '@type': 'State', name: 'Uttar Pradesh' },
    ],
    medicalSpecialty: [
      'Pediatric',
      'Neonatal',
      'PrimaryCare',
      'Gynecologic',
      'Obstetric',
      'Pulmonary',
      'Dermatology',
      'Dentistry',
      'Pathology',
      'Emergency',
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '00:00',
        closes: '23:59',
        description: '24×7 Emergency Services, NICU/PICU/ICU & Pathology Laboratory',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:30',
        closes: '20:00',
        description: 'Outpatient Department (OPD)',
      },
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: hospital.mobileHref.slice(4),
        contactType: 'customer service',
        areaServed: 'IN',
        availableLanguage: ['en', 'hi'],
      },
      {
        '@type': 'ContactPoint',
        telephone: hospital.landlineHref.slice(4),
        contactType: 'reservations',
        areaServed: 'IN',
        availableLanguage: ['en', 'hi'],
      },
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: SEO_RATING_SUMMARY.ratingValue,
      reviewCount: SEO_RATING_SUMMARY.reviewCount,
      bestRating: 5,
      worstRating: 1,
    },
    availableService: hospital.facilitiesList.map(facility => ({
      '@type': 'MedicalProcedure',
      name: facility,
    })),
    sameAs: [hospital.mapDirectionsUrl],
  };
}

function buildPageSchema(canonicalPath: string) {
  const page = searchPages[canonicalPath];
  const graph: Record<string, unknown>[] = [];

  if (canonicalPath === '/' || canonicalPath === '/contact' || canonicalPath === '/about' || canonicalPath === '/testimonials') {
    graph.push(buildHospitalNode());
  }

  if (canonicalPath === '/') {
    graph.push({
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: hospital.hospitalName,
      inLanguage: 'en-IN',
      publisher: { '@id': `${siteUrl}/#hospital` },
    });
    graph.push({
      '@type': 'FAQPage',
      '@id': `${siteUrl}/#faq`,
      mainEntity: HOME_FAQS.map(item => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  if (canonicalPath === '/faq') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${siteUrl}/faq#faq`,
      mainEntity: HOSPITAL_FAQS.map(item => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  if (canonicalPath === '/doctors' || canonicalPath === '/pediatric-care' || canonicalPath === '/newborn-care') {
    graph.push({
      '@type': 'Physician',
      name: 'Dr. Ajeet Singh',
      medicalSpecialty: ['Pediatrics', 'Neonatology'],
      jobTitle: 'Consultant Pediatrician & Neonatologist',
      description: 'M.B.B.S., DNB Pediatrics (SDMH Jaipur), PGPN, MIAP — leading pediatric, newborn, NICU & PICU care at Satya Hospital, Teliarganj, Prayagraj.',
      image: `${siteUrl}/images/dr-ajit-singh.jpg`,
      worksFor: { '@id': `${siteUrl}/#hospital` },
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj',
        addressLocality: 'Prayagraj',
        addressRegion: 'Uttar Pradesh',
        postalCode: '211004',
        addressCountry: 'IN',
      },
    });
  }

  if (canonicalPath === '/pathology-lab' || canonicalPath === '/lab-tests') {
    graph.push({
      '@type': 'DiagnosticLab',
      '@id': `${siteUrl}/#pathology`,
      name: 'Satya Pathology',
      url: `${siteUrl}${canonicalPath}`,
      telephone: hospital.mobileHref.slice(4),
      parentOrganization: { '@id': `${siteUrl}/#hospital` },
      availableTest: [
        { '@type': 'MedicalTest', name: 'CBC (Complete Blood Count)' },
        { '@type': 'MedicalTest', name: 'Thyroid Profile' },
        { '@type': 'MedicalTest', name: 'LFT (Liver Function Test)' },
        { '@type': 'MedicalTest', name: 'KFT (Kidney Function Test)' },
        { '@type': 'MedicalTest', name: 'Lipid Profile' },
        { '@type': 'MedicalTest', name: 'HbA1c' },
        { '@type': 'MedicalTest', name: 'Vitamin D' },
        { '@type': 'MedicalTest', name: 'Vitamin B12' },
      ],
    });
  }

  if (page?.breadcrumb && canonicalPath !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: page.breadcrumb, item: `${siteUrl}${canonicalPath}` },
      ],
    });
  }

  if (graph.length === 0) return undefined;
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function getPageSeo(pathname: string, preview = false) {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const canonicalPath = aliasRedirects[normalized] ?? normalized;
  const page = Object.hasOwn(searchPages, canonicalPath) ? searchPages[canonicalPath] : undefined;
  const indexable = Boolean(page) && !preview;

  const title = page?.title ?? `${hospital.hospitalName} | Teliarganj, Prayagraj`;
  const canonical = page && !preview ? `${siteUrl}${canonicalPath}` : '';

  const tags: Record<string, string> = {
    robots: indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow',
    'geo.region': 'IN-UP',
    'geo.placename': 'Prayagraj',
  };
  const social: Record<string, string> = {};

  if (page) {
    tags.description = page.description;
    tags['twitter:card'] = 'summary_large_image';
    tags['twitter:title'] = title;
    tags['twitter:description'] = page.description;
    tags['twitter:image'] = ogImage;
    Object.assign(social, {
      'og:type': 'website',
      'og:site_name': hospital.hospitalName,
      'og:locale': 'en_IN',
      'og:title': title,
      'og:description': page.description,
      'og:url': `${siteUrl}${canonicalPath}`,
      'og:image': ogImage,
    });
  }

  const schema = indexable ? buildPageSchema(canonicalPath) : undefined;
  return { title, canonical, tags, social, schema };
}
