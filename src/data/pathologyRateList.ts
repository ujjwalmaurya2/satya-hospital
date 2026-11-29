import { PathologyTest } from '../types';

/**
 * Authoritative Satya Pathology diagnostic rate list and Tuesday special notice,
 * transcribed verbatim from the two official SATYA PATHOLOGY rate-list PDFs:
 *   1. Categorized Diagnostic & Pathology Test Rate List (8 categories, 33 tests)
 *   2. Master Tabular Pathology Lab Test Rate List (S. No. 1–33)
 */

export const PATHOLOGY_LAB_INFO = {
  laboratoryName: 'Satya Pathology',
  parentUnit: 'A Unit of Satya Care Foundation',
  fullName: 'Satya Pathology (A Unit of Satya Care Foundation)',
  registrationNo: 'RMEE2341492',
  highlightBanner: 'FREE Home Sample Collection Available | 24x7 Services Open',
  address: 'B 130/138/1 Mehendauri Colony, Teliarganj, Prayagraj - 211004',
  homeCollectionPhone: '9026890891',
  homeCollectionHref: 'tel:+919026890891',
  whatsappNumber: '7376484830',
  otherContactNumbers: ['0532-4030111', '7525863035'] as const,
  landlinePhone: '0532-4030111',
  landlineHref: 'tel:05324030111',
  secondaryMobile: '7525863035',
  secondaryMobileHref: 'tel:+917525863035',
  email: 'satya.hospital23@gmail.com',
  timings: '24 Hours Open (24x7 Diagnostic Services)',
  consultantPathologist: 'Dr. B. S. Chauhan',
  laboratoryTechnologist: 'Mr. Krishna Murat',
  departments: ['Clinical Bio-Chemistry', 'Clinical Pathology', 'Hematology'] as const,
  facilityImageSrc: '/images/satya-pathology-facility.jpg',
  facilityCaption: 'Advanced CBC Analyzer & Testing Setup at Satya Pathology',
  logoImageSrc: '/images/satya-pathology-logo.jpg',
} as const;

export interface SpecialHealthPackage {
  id: string;
  name: string;
  includedTests: string;
  priceNote: string;
}

export const SPECIAL_HEALTH_PACKAGES: SpecialHealthPackage[] = [
  {
    id: 'pkg-basic-health',
    name: 'Basic Health Checkup Package',
    includedTests: 'CBC, Blood Sugar Fasting, Lipid Profile, Urine Routine & Microscopy',
    priceNote: 'Call / WhatsApp for Best Price',
  },
  {
    id: 'pkg-full-body',
    name: 'Complete Full Body Checkup',
    includedTests: 'CBC, LFT (Liver), KFT (Kidney), Thyroid Profile (T3, T4, TSH), Lipid Profile, Blood Sugar (Fasting & PP), Urine Routine',
    priceNote: 'Call / WhatsApp for Best Price',
  },
  {
    id: 'pkg-fever-panel',
    name: 'Fever Panel Package',
    includedTests: 'CBC, Malaria Antigen / MP, Typhoid (Widal Test), Dengue (NS1 & IgG/IgM), Urine Routine',
    priceNote: 'Call / WhatsApp for Best Price',
  },
  {
    id: 'pkg-diabetes-care',
    name: 'Diabetes Care Package',
    includedTests: 'HbA1c, Blood Sugar (Fasting & PP), KFT, Lipid Profile, Urine Routine',
    priceNote: 'Call / WhatsApp for Best Price',
  },
];

export function pathologyWhatsAppHref(message = 'Hello Satya Pathology, I would like to enquire about diagnostic tests / home sample collection.'): string {
  return `https://wa.me/91${PATHOLOGY_LAB_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const TUESDAY_FREE_SUGAR_ANNOUNCEMENT = {
  badge: 'विशेष सुविधा',
  titleHindi: 'विशेष सुविधा: प्रत्येक मंगलवार FBS और PPBS शुगर टेस्ट मुफ्त।',
  sourceBannerHindi: 'विशेष सुविधा: प्रत्येक मंगलवार को FBS PPBS शुगर TEST फ्री',
  regularRateNote: 'केवल मंगलवार को मान्य · अन्य दिनों में FBS & PPBS नियमित शुल्क: ₹100',
  englishNote: 'Special facility: FBS & PPBS blood sugar tests are free every Tuesday (standard rate on other days: ₹100).',
} as const;

export const PATHOLOGY_CATEGORY_ORDER = [
  'Hematology & Coagulation',
  'Diabetes & Blood Sugar',
  'Organ & Hormone Profiles',
  'Vitamins & Iron Studies',
  'Liver & Kidney Biochemistry',
  'Electrolytes & Minerals',
  'Serology & Infectious Diseases',
  'Urine Examination',
] as const;

type OfficialTestEntry = {
  serialNumber: number;
  id: string;
  testCode: string;
  name: string;
  category: (typeof PATHOLOGY_CATEGORY_ORDER)[number];
  price: number;
};

const OFFICIAL_ENTRIES: OfficialTestEntry[] = [
  { serialNumber: 1, id: 'test-hb', testCode: 'HB', name: 'HB (Hemoglobin)', category: 'Hematology & Coagulation', price: 50 },
  { serialNumber: 2, id: 'test-cbc', testCode: 'CBC', name: 'CBC (Complete Blood Count)', category: 'Hematology & Coagulation', price: 300 },
  { serialNumber: 3, id: 'test-crp', testCode: 'CRP', name: 'CRP (C-Reactive Protein)', category: 'Serology & Infectious Diseases', price: 500 },
  { serialNumber: 4, id: 'test-lft', testCode: 'LFT', name: 'LFT (Liver Function Test)', category: 'Organ & Hormone Profiles', price: 600 },
  { serialNumber: 5, id: 'test-kft', testCode: 'KFT', name: 'KFT (Kidney Function Test)', category: 'Organ & Hormone Profiles', price: 700 },
  { serialNumber: 6, id: 'test-rft', testCode: 'RFT', name: 'RFT (Renal Function Test)', category: 'Organ & Hormone Profiles', price: 800 },
  { serialNumber: 7, id: 'test-sgot', testCode: 'SGOT', name: 'SGOT', category: 'Liver & Kidney Biochemistry', price: 150 },
  { serialNumber: 8, id: 'test-sgpt', testCode: 'SGPT', name: 'SGPT', category: 'Liver & Kidney Biochemistry', price: 150 },
  { serialNumber: 9, id: 'test-blood-group-rh', testCode: 'BLOOD-GROUP-RH', name: 'Blood Group RH', category: 'Hematology & Coagulation', price: 150 },
  { serialNumber: 10, id: 'test-fbs-ppbs', testCode: 'FBS-PPBS', name: 'FBS & PPBS (Fasting & Postprandial Blood Sugar)', category: 'Diabetes & Blood Sugar', price: 100 },
  { serialNumber: 11, id: 'test-thyroid-profile', testCode: 'THYROID-PROFILE', name: 'Thyroid Profile', category: 'Organ & Hormone Profiles', price: 500 },
  { serialNumber: 12, id: 'test-iron-profile', testCode: 'IRON-PROFILE', name: 'Iron Profile', category: 'Vitamins & Iron Studies', price: 500 },
  { serialNumber: 13, id: 'test-lipid', testCode: 'LIPID', name: 'Lipid Profile', category: 'Organ & Hormone Profiles', price: 550 },
  { serialNumber: 14, id: 'test-tibc-sat', testCode: 'TIBC-SAT', name: 'TIBC % Saturation', category: 'Vitamins & Iron Studies', price: 800 },
  { serialNumber: 15, id: 'test-s-calcium', testCode: 'S-CALCIUM', name: 'S. Calcium', category: 'Electrolytes & Minerals', price: 200 },
  { serialNumber: 16, id: 'test-s-potassium', testCode: 'S-POTASSIUM', name: 'S. Potassium', category: 'Electrolytes & Minerals', price: 200 },
  { serialNumber: 17, id: 'test-s-sodium', testCode: 'S-SODIUM', name: 'S. Sodium', category: 'Electrolytes & Minerals', price: 200 },
  { serialNumber: 18, id: 'test-s-electrolyte', testCode: 'S-ELECTROLYTE', name: 'S. Electrolyte', category: 'Electrolytes & Minerals', price: 600 },
  { serialNumber: 19, id: 'test-s-creatinine', testCode: 'S-CREATININE', name: 'S. Creatinine', category: 'Liver & Kidney Biochemistry', price: 150 },
  { serialNumber: 20, id: 'test-s-bilirubin', testCode: 'S-BILIRUBIN', name: 'S. Bilirubin (Total / Direct / Indirect)', category: 'Liver & Kidney Biochemistry', price: 240 },
  { serialNumber: 21, id: 'test-uric-acid', testCode: 'URIC-ACID', name: 'Uric Acid', category: 'Liver & Kidney Biochemistry', price: 100 },
  { serialNumber: 22, id: 'test-urine-cs', testCode: 'URINE-CS', name: 'Urine C/S (Culture & Sensitivity)', category: 'Urine Examination', price: 400 },
  { serialNumber: 23, id: 'test-urine-rm', testCode: 'URINE-RM', name: 'Urine R/M (Routine & Microscopy)', category: 'Urine Examination', price: 100 },
  { serialNumber: 24, id: 'test-vitamin-d', testCode: 'VITAMIN-D', name: 'Vitamin-D', category: 'Vitamins & Iron Studies', price: 1200 },
  { serialNumber: 25, id: 'test-vitamin-b12', testCode: 'VITAMIN-B12', name: 'Vitamin-B12', category: 'Vitamins & Iron Studies', price: 1200 },
  { serialNumber: 26, id: 'test-hba1c', testCode: 'HBA1C', name: 'HbA1c', category: 'Diabetes & Blood Sugar', price: 450 },
  { serialNumber: 27, id: 'test-hbeag', testCode: 'HBEAG', name: 'HBeAg I & II', category: 'Serology & Infectious Diseases', price: 2000 },
  { serialNumber: 28, id: 'test-hbsag', testCode: 'HBSAG', name: 'HBsAg', category: 'Serology & Infectious Diseases', price: 500 },
  { serialNumber: 29, id: 'test-hbv', testCode: 'HBV', name: 'HBV', category: 'Serology & Infectious Diseases', price: 1500 },
  { serialNumber: 30, id: 'test-hcv', testCode: 'HCV', name: 'HCV', category: 'Serology & Infectious Diseases', price: 500 },
  { serialNumber: 31, id: 'test-hiv', testCode: 'HIV', name: 'HIV I & II', category: 'Serology & Infectious Diseases', price: 600 },
  { serialNumber: 32, id: 'test-bt-ct', testCode: 'BT-CT', name: 'BT/CT (Bleeding Time / Clotting Time)', category: 'Hematology & Coagulation', price: 100 },
  { serialNumber: 33, id: 'test-rbs', testCode: 'RBS', name: 'RBS (Random Blood Sugar)', category: 'Diabetes & Blood Sugar', price: 50 },
];

export const OFFICIAL_PATHOLOGY_TESTS: PathologyTest[] = OFFICIAL_ENTRIES.map(entry => ({
  id: entry.id,
  testCode: entry.testCode,
  name: entry.name,
  category: entry.category,
  specimenType: null,
  fastingRequired: false,
  turnaroundHours: null,
  price: entry.price,
  isActive: true,
  isDemo: false,
  serialNumber: entry.serialNumber,
}));

const SERIAL_BY_CODE = new Map(OFFICIAL_ENTRIES.map(e => [e.testCode, e.serialNumber]));
const CATEGORY_RANK = new Map<string, number>(PATHOLOGY_CATEGORY_ORDER.map((c, idx) => [c, idx]));

/** Formats a rupee amount with Indian digit grouping (e.g. ₹50, ₹1,200, ₹2,000). */
export function formatInr(rupees: number): string {
  const hasFraction = Math.round(rupees * 100) % 100 !== 0;
  return `₹${rupees.toLocaleString('en-IN', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  })}`;
}

/** Orders tests by their master rate-list serial number (1–33), with custom staff additions after. */
export function sortPathologyTests<T extends { testCode?: string; test_code?: string; name: string }>(tests: T[]): T[] {
  return [...tests].sort((a, b) => {
    const codeA = a.testCode ?? a.test_code ?? '';
    const codeB = b.testCode ?? b.test_code ?? '';
    const sa = SERIAL_BY_CODE.get(codeA) ?? Number.MAX_SAFE_INTEGER;
    const sb = SERIAL_BY_CODE.get(codeB) ?? Number.MAX_SAFE_INTEGER;
    if (sa !== sb) return sa - sb;
    return a.name.localeCompare(b.name);
  });
}

/** Orders categories according to the official categorized rate list, with any custom categories after. */
export function sortPathologyCategories(categories: string[]): string[] {
  return [...categories].sort((a, b) => {
    const ra = CATEGORY_RANK.get(a) ?? Number.MAX_SAFE_INTEGER;
    const rb = CATEGORY_RANK.get(b) ?? Number.MAX_SAFE_INTEGER;
    if (ra !== rb) return ra - rb;
    return a.localeCompare(b);
  });
}
