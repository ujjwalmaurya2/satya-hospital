/**
 * Verified Satya Hospital profile constants from the official Satya Hospital brochure
 * and doctor directory boards (English transliterations/text only).
 */

export const HOSPITAL_PROFILE_INFO = {
  hospitalName: 'Satya Hospital & Pathology',
  shortName: 'Satya Hospital',
  localityShort: 'Teliarganj, Prayagraj',
  address: 'B130/138/1, Mehendauri Colony, Teliarganj, Prayagraj, 211004 (UP)',
  mobile: '7525863035',
  mobileDisplay: '+91 75258 63035',
  mobileHref: 'tel:+917525863035',
  landline: '0532-4030111',
  landlineHref: 'tel:05324030111',
  email: 'satya.hospital23@gmail.com',
  emergencyBanner: '24×7 Hour Emergency Services',
  facilitiesList: [
    'OPD',
    'IPD',
    'O.T.',
    'NICU',
    'ICU',
    'PICU',
    'CPAP',
    'BiPAP',
    'LAB',
    'Ventilator',
    'Pharmacy',
    'Dentistry',
  ] as const,
  clinicalSpecialties: [
    'Medicine',
    'Pediatrics',
    'Neonatology',
    'Gyne & Obs',
    'TB Chest',
    'Dermatology',
    'Dentistry',
  ] as const,
} as const;
