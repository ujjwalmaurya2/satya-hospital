export type ServiceCareMode = 'OPD' | 'IPD' | '24×7' | 'O.T.' | 'NICU/PICU' | 'Lab' | 'Procedure';

export interface DepartmentServiceItem {
  name: string;
  mode: ServiceCareMode;
  scope: string;
}

export interface DepartmentServicesChart {
  subtitle: string;
  items: DepartmentServiceItem[];
}

export const DEPARTMENT_SERVICES_CHART: Record<string, DepartmentServicesChart> = {
  medicine: {
    subtitle: 'Adult outpatient, chronic care & inpatient medicine',
    items: [
      { name: 'General Medicine OPD', mode: 'OPD', scope: 'Routine adult check-ups & medical advice' },
      { name: 'Fever & Infectious Diseases', mode: 'OPD', scope: 'Viral, typhoid, dengue & seasonal illnesses' },
      { name: 'Diabetes, BP & Thyroid Care', mode: 'OPD', scope: 'Long-term monitoring & medication plans' },
      { name: 'Adult IPD & ICU Admissions', mode: 'IPD', scope: 'Inpatient observation & continuous vitals' },
      { name: 'IV Fluids & Nebulization', mode: 'Procedure', scope: 'Day-care hydration & respiratory relief' },
      { name: '24×7 Medical Emergency', mode: '24×7', scope: 'Immediate triage & stabilisation support' },
    ],
  },
  pediatrics: {
    subtitle: 'Infant, child & adolescent medical services',
    items: [
      { name: 'Pediatric Consultation OPD', mode: 'OPD', scope: 'Gentle check-ups for infants to teens' },
      { name: 'Immunisation & Vaccines', mode: 'Procedure', scope: 'Routine schedule & overdue dose guidance' },
      { name: 'Growth & Development Tracking', mode: 'OPD', scope: 'Height, weight & milestone reviews' },
      { name: 'Childhood Fever & Infections', mode: 'OPD', scope: 'Cough, cold, stomach & ear infections' },
      { name: 'PICU & Critical Monitoring', mode: 'NICU/PICU', scope: 'Supervised care for acutely unwell kids' },
      { name: '24×7 Child Emergency', mode: '24×7', scope: 'Round-the-clock pediatric urgent support' },
    ],
  },
  neonatology: {
    subtitle: 'Dedicated newborn care & intensive stabilisation',
    items: [
      { name: 'Newborn Wellness Check-ups', mode: 'OPD', scope: 'Postnatal assessments & baby weight checks' },
      { name: 'NICU Monitoring', mode: 'NICU/PICU', scope: 'Continuous vital tracking for newborns' },
      { name: 'Radiant Warmer & Thermal Care', mode: 'NICU/PICU', scope: 'Temperature regulation for pre-term babies' },
      { name: 'Phototherapy Support', mode: 'NICU/PICU', scope: 'Safe management of neonatal jaundice' },
      { name: 'CPAP / BiPAP & Ventilator', mode: '24×7', scope: 'Assisted breathing for respiratory distress' },
      { name: 'Feeding & Lactation Guidance', mode: 'OPD', scope: 'Parent counselling on infant nutrition' },
    ],
  },
  'gyne-obs': {
    subtitle: 'Maternity, obstetrics & women’s health services',
    items: [
      { name: 'Antenatal (Pregnancy) OPD', mode: 'OPD', scope: 'Routine check-ups across all trimesters' },
      { name: 'Postnatal & Maternal Care', mode: 'OPD', scope: 'Post-delivery recovery & follow-up' },
      { name: 'Gynecological Consultations', mode: 'OPD', scope: 'PCOS, infections & pelvic health care' },
      { name: 'Menstrual & Hormonal Care', mode: 'OPD', scope: 'Cycle disorders & endocrine evaluation' },
      { name: 'Obstetric & Gyne Procedures', mode: 'O.T.', scope: 'Supported by sterile O.T. complex' },
      { name: 'Inpatient Maternity Support', mode: 'IPD', scope: 'Clean wards with 24×7 nursing care' },
    ],
  },
  dentistry: {
    subtitle: 'Preventive, restorative & surgical oral care',
    items: [
      { name: 'Dental Check-up & Consultation', mode: 'OPD', scope: 'Oral exams & preventive care guidance' },
      { name: 'Scaling & Polishing', mode: 'Procedure', scope: 'Plaque removal & gum health care' },
      { name: 'Fillings & Restorations', mode: 'Procedure', scope: 'Cavity treatment & tooth repair' },
      { name: 'Root Canal & Pain Relief', mode: 'Procedure', scope: 'Toothache evaluation & endodontic care' },
      { name: 'Extractions & Minor Surgery', mode: 'O.T.', scope: 'Safe removal with sterilized instruments' },
      { name: 'Pediatric & Orthodontic Advice', mode: 'OPD', scope: 'Child teeth care & alignment guidance' },
    ],
  },
  'tb-chest': {
    subtitle: 'Respiratory, TB, pulmonary & diabetes care',
    items: [
      { name: 'Chest & Pulmonary OPD', mode: 'OPD', scope: 'Chronic cough, wheezing & breathlessness' },
      { name: 'TB Evaluation & Follow-Up', mode: 'OPD', scope: 'Screening, treatment & recovery review' },
      { name: 'Asthma, COPD & Allergy Care', mode: 'OPD', scope: 'Inhaler guidance & flare-up prevention' },
      { name: 'Diabetes & Metabolic Care', mode: 'OPD', scope: 'CCEBDM-guided glycemic management' },
      { name: 'Nebulization & Oxygen Support', mode: 'Procedure', scope: 'Quick relief for acute breathing issues' },
      { name: 'CPAP / BiPAP & Airway Care', mode: '24×7', scope: 'Non-invasive & ventilator respiratory care' },
    ],
  },
  dermatology: {
    subtitle: 'Skin, hair, allergy & aesthetic consultations',
    items: [
      { name: 'General Dermatology OPD', mode: 'OPD', scope: 'Skin, nail & scalp diagnostic exams' },
      { name: 'Acne & Pigmentation Care', mode: 'OPD', scope: 'Targeted treatment & skin routines' },
      { name: 'Eczema, Rash & Fungal Care', mode: 'OPD', scope: 'Itching, urticaria & infection control' },
      { name: 'Hair & Scalp Evaluation', mode: 'OPD', scope: 'Hair fall, dandruff & scalp therapy' },
      { name: 'Pediatric Skin & Allergy', mode: 'OPD', scope: 'Gentle skin care for infants & children' },
      { name: 'Aesthetic Consultations', mode: 'OPD', scope: 'Clinical skincare & cosmetic advice' },
    ],
  },
  'clinical-nutrition': {
    subtitle: 'Evidence-based diet charts & nutrition therapy',
    items: [
      { name: 'Obesity & Weight Management', mode: 'OPD', scope: 'Sustainable, balanced meal planning' },
      { name: 'Diabetes Diet Counseling', mode: 'OPD', scope: 'Glycemic control & HbA1c-focused plans' },
      { name: 'Child & Growth Nutrition', mode: 'OPD', scope: 'Age-wise nutrition for healthy milestones' },
      { name: 'Heart-Healthy (CHD) Diets', mode: 'OPD', scope: 'Low-sodium, lipid-friendly meal charts' },
      { name: 'Recovery & Therapeutic Diets', mode: 'IPD', scope: 'Tailored nutrition for admitted patients' },
      { name: 'Lifestyle & Follow-Up Review', mode: 'OPD', scope: 'Practical habit & progress check-ins' },
    ],
  },
  'pathology-lab': {
    subtitle: '24×7 certified clinical pathology & diagnostics',
    items: [
      { name: 'Hematology (CBC, ESR, Blood Group)', mode: 'Lab', scope: 'Automated CBC analyzer reports' },
      { name: 'Blood Sugar & HbA1c Panels', mode: 'Lab', scope: 'Fasting, PP & 3-month glucose control' },
      { name: 'LFT & KFT Organ Panels', mode: 'Lab', scope: 'Liver & kidney biochemistry profiles' },
      { name: 'Thyroid, Lipid & Vitamin Panels', mode: 'Lab', scope: 'TSH, cholesterol, Vitamin D & B12' },
      { name: 'Urine & Clinical Pathology', mode: 'Lab', scope: 'Routine microscopy & infection screens' },
      { name: '24×7 Free Home Collection', mode: '24×7', scope: 'WhatsApp / call booking · Reg. RMEE2341492' },
    ],
  },
};
