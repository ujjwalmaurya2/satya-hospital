/**
 * Verified Satya Hospital profile constants from the official Satya Hospital brochure
 * and doctor directory boards (English transliterations/text only).
 */

export const HOSPITAL_PROFILE_INFO = {
  hospitalName: 'Satya Hospital & Pathology',
  shortName: 'Satya Hospital',
  localityShort: 'Rasulabad, Teliarganj, Prayagraj',
  address: 'B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj, Uttar Pradesh 211004',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Satya%20Hospital%2C%20B113%2C%20Bishanpur%2C%20Mehdauri%20Colony%2C%20Rasulabad%2C%20Teliarganj%2C%20Prayagraj%2C%20Uttar%20Pradesh%20211004&t=&z=16&ie=UTF8&iwloc=&output=embed',
  mapDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Satya+Hospital,+B113,+Bishanpur,+Mehdauri+Colony,+Rasulabad,+Teliarganj,+Prayagraj,+Uttar+Pradesh+211004',
  mobile: '7525863035',
  mobileDisplay: '+91 75258 63035',
  mobileHref: 'tel:+917525863035',
  landline: '0532 40 30 111',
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
    'Clinical Nutrition & Dietetics',
  ] as const,
} as const;
