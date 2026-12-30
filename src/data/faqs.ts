export type FaqCategoryId =
  | 'appointments'
  | 'doctors'
  | 'emergency'
  | 'pathology'
  | 'portal'
  | 'payments';

export interface FaqCategory {
  id: FaqCategoryId;
  label: string;
}

export interface FaqItem {
  id: string;
  category: FaqCategoryId;
  q: string;
  a: string;
  featuredOnHome?: boolean;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  { id: 'appointments', label: 'OPD & Appointments' },
  { id: 'doctors', label: 'Doctors & Departments' },
  { id: 'emergency', label: 'Emergency & Facilities' },
  { id: 'pathology', label: 'Pathology & Lab Tests' },
  { id: 'portal', label: 'Patient Portal & Records' },
  { id: 'payments', label: 'Payments & Cancellations' },
];

export const HOSPITAL_FAQS: FaqItem[] = [
  {
    id: 'opd-cutoff',
    category: 'appointments',
    featuredOnHome: true,
    q: 'What time does OPD start and when does same-day online booking close?',
    a: 'Routine OPD begins at 09:30 AM (Mon–Sat). Same-day online booking closes at 09:00 AM IST so the morning token list can be finalised. Walk-in registration at reception continues once OPD starts.',
  },
  {
    id: 'token-queue',
    category: 'appointments',
    featuredOnHome: true,
    q: 'How does the shared token queue work?',
    a: 'Online bookings and walk-in registrations share one sequential daily queue. No token is issued twice, and patients are called strictly in token order for fair, predictable waiting.',
  },
  {
    id: 'advance-walkin',
    category: 'appointments',
    q: 'Can I book an OPD token in advance or simply walk in?',
    a: 'Both options are available. You can reserve an OPD token online ahead of your visit through the Book Appointment page, or register directly as a walk-in patient at the reception counter.',
  },
  {
    id: 'what-to-bring',
    category: 'appointments',
    featuredOnHome: true,
    q: 'What should I bring to my appointment?',
    a: 'Bring any previous lab reports, prescriptions, and a list of current medicines. For a child’s visit, also bring the immunisation booklet or vaccination records if available.',
  },
  {
    id: 'specialists-available',
    category: 'doctors',
    featuredOnHome: true,
    q: 'Which doctors and departments are available at Satya Hospital?',
    a: 'Satya Hospital has 8 consultants across Medicine, Pediatrics, Neonatology (NICU), Gynecology & Obstetrics, Dentistry, TB & Chest (with Diabetes care), Dermatology, and Clinical Nutrition & Dietetics — supported by our 24×7 Pathology & Diagnostic Laboratory.',
  },
  {
    id: 'choose-department',
    category: 'doctors',
    q: 'How do I choose the right department while booking online?',
    a: 'When booking online, simply select the clinical department relevant to your concern (for example, Pediatrics for children, Medicine for adult consultations, or Gyne & Obs for women’s health). If unsure, our reception team can guide you at 0532 40 30 111.',
  },
  {
    id: 'pediatric-nicu-nutrition',
    category: 'doctors',
    q: 'Do you provide dedicated newborn (NICU), pediatric, and diet counseling services?',
    a: 'Yes. We have dedicated Pediatric and Newborn consultation suites, Level-II NICU and PICU monitoring with radiant warmers, phototherapy, CPAP/BiPAP and ventilator support, plus personalized Clinical Nutrition & Dietetics counseling for obesity, diabetes, child nutrition, and heart health.',
  },
  {
    id: 'emergency-24x7',
    category: 'emergency',
    featuredOnHome: true,
    q: 'Does Satya Hospital provide 24×7 emergency services?',
    a: 'Yes. Satya Hospital & Pathology operates 24×7 Hour Emergency Services in Teliarganj, Prayagraj. For urgent medical needs, please come directly to the hospital or call our emergency number +91 75258 63035 immediately instead of booking a routine online OPD token.',
  },
  {
    id: 'facilities-list',
    category: 'emergency',
    q: 'What hospital facilities are available under one roof?',
    a: 'Our 12 facilities include OPD, IPD (inpatient wards), Operation Theatre (O.T.), NICU, ICU, PICU, CPAP, BiPAP, Ventilator support, 24×7 Pathology Laboratory, in-house Pharmacy, and Dentistry.',
  },
  {
    id: 'location-contact',
    category: 'emergency',
    q: 'Where is Satya Hospital located and how can I contact reception?',
    a: 'We are located at B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj, Uttar Pradesh 211004. Reach reception on 0532 40 30 111 or +91 75258 63035, or email satya.hospital23@gmail.com.',
  },
  {
    id: 'pathology-booking',
    category: 'pathology',
    featuredOnHome: true,
    q: 'How do I book a pathology blood test or diagnostic panel?',
    a: 'You can browse all 33 verified tests and transparent rates on our Lab Tests page, add tests to your cart, and book directly on WhatsApp (7376484830) or by phone (9026890891). Pathology tests are booked via WhatsApp or call — no online checkout is required.',
  },
  {
    id: 'home-collection',
    category: 'pathology',
    q: 'Is home sample collection available for pathology tests?',
    a: 'Yes. Satya Pathology offers 24×7 FREE home sample collection across nearby areas of Prayagraj. Share your test list and address on WhatsApp (7376484830) or call 9026890891 to schedule a pickup.',
  },
  {
    id: 'pathology-report-time',
    category: 'pathology',
    featuredOnHome: true,
    q: 'When and how can I download my pathology report?',
    a: 'After automated testing and verification by the consultant pathologist, every report is published as a downloadable PDF in your secure patient portal so you don’t have to wait for printouts.',
  },
  {
    id: 'portal-access',
    category: 'portal',
    q: 'How do I view my prescriptions and uploaded medical records online?',
    a: 'Sign in through Patient Login using the account linked to your visit. Prescriptions and medical records uploaded at reception or after consultation are published directly to your portal as private PDFs or images.',
  },
  {
    id: 'privacy-security',
    category: 'portal',
    q: 'Are my medical records and personal details kept private?',
    a: 'Yes. Every patient can access only their own records through role-based security and short-lived private download links. Data handling is designed in line with India’s Digital Personal Data Protection (DPDP) Act.',
  },
  {
    id: 'previous-records',
    category: 'portal',
    q: 'Can reception scan and attach my previous prescriptions or external reports?',
    a: 'Yes. During your visit, reception staff can scan and attach handwritten prescriptions, discharge summaries, or external diagnostic reports (PDF, JPG, or PNG) directly to your patient file so they stay organised online.',
  },
  {
    id: 'opd-payment',
    category: 'payments',
    featuredOnHome: true,
    q: 'How are OPD consultation fees paid?',
    a: 'When online payment is enabled for OPD bookings, the consultation fee is paid securely via Razorpay during booking and your token is confirmed once payment is verified. Otherwise, fees are paid at the reception desk upon arrival (cash or UPI).',
  },
  {
    id: 'cancel-refund',
    category: 'payments',
    q: 'What if I need to cancel an appointment or face a payment issue?',
    a: 'Please contact reception at 0532 40 30 111 or +91 75258 63035 with your booking reference ID. For failed, duplicate, or disputed online payments, our administration team reviews the transaction directly. You can also read our Cancellation Policy and Refund Policy pages.',
  },
];
