-- ============================================================================
-- SATYA HOSPITAL & PATHOLOGY — OFFICIAL DOCTOR BOARD & SERVICES SYNC
-- Migration: 20261231000019_sync_doctors_board.sql
--
-- Idempotent update matching the official Satya Hospital doctors board:
--   1. Fixes spelling: Dr. Ajit Singh -> Dr. Ajeet Singh,
--      Dr. Shivagni Yadav -> Dr. Shivangini Yadav.
--   2. Updates verified qualifications & OPD timings for existing consultants
--      while preserving existing IDs and photo_url values.
--   3. Adds missing specialists: Dr. Anil Kumar (Dermatology, Tue & Sat),
--      Dr. K. Rao (TB Chest & Diabetes), and Dr. Swati Singh (Clinical
--      Nutrition & Dietetics).
--   4. Updates departments.head_of_department and adds Clinical Nutrition &
--      Dietetics so every service maps to its assigned doctor(s).
--   5. Updates gallery_items captions referencing Dr. Ajit Singh.
-- ============================================================================

-- 1. Update existing doctors (preserving IDs & photo_url)
UPDATE public.doctor_profiles
   SET full_name = 'Dr. Ajeet Singh',
       qualifications = 'M.B.B.S., DNB (Pediatrics) SDMH Jaipur, PGPN, MIAP',
       department = 'Pediatrics & Neonatology',
       designation = 'Consultant Pediatrician & Neonatologist',
       consultation_room = 'Pediatric Consultation Suite',
       opd_timings = '',
       available_days = ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
       is_active = true
 WHERE full_name IN ('Dr. Ajit Singh', 'Dr. Ajeet Singh');

UPDATE public.doctor_profiles
   SET qualifications = 'MBBS, MD (Medicine)',
       department = 'Medicine',
       designation = 'General Physician',
       consultation_room = 'Medicine Consultation Suite',
       opd_timings = '',
       available_days = ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
       is_active = true
 WHERE full_name = 'Dr. C. S. Singh';

UPDATE public.doctor_profiles
   SET qualifications = 'MBBS, MS (Gyne/Obs)',
       department = 'Gyne & Obs',
       designation = 'Gynecologist & Obstetrician',
       consultation_room = 'Gynecology Consultation Suite',
       opd_timings = '',
       available_days = ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
       is_active = true
 WHERE full_name IN ('Dr. Deepika Notiyal', 'Dr. Deepika Nautiyal');

UPDATE public.doctor_profiles
   SET full_name = 'Dr. Shivangini Yadav',
       qualifications = 'MBBS, DGO',
       department = 'Gyne & Obs',
       designation = 'Gynecologist & Obstetrician',
       consultation_room = 'Gynecology Consultation Suite',
       opd_timings = '',
       available_days = ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
       is_active = true
 WHERE full_name IN ('Dr. Shivagni Yadav', 'Dr. Shivangini Yadav');

UPDATE public.doctor_profiles
   SET qualifications = 'BDS, MIDA (Dental Surgeon)',
       department = 'Dentistry',
       designation = 'Dental Surgeon',
       consultation_room = 'Dental Care Suite',
       opd_timings = '',
       available_days = ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
       is_active = true
 WHERE full_name = 'Dr. Malvika Singh';

-- 2. Add missing specialists from the official doctors board (idempotent)
INSERT INTO public.doctor_profiles (
  full_name, qualifications, department, designation, consultation_room, available_days, opd_timings, photo_url, is_active
)
SELECT
  v.full_name, v.qualifications, v.department, v.designation, v.consultation_room, v.available_days, v.opd_timings, v.photo_url, true
FROM (
  VALUES
    ('Dr. Anil Kumar', 'MBBS, Aesthetic and Dermatologist', 'Dermatology', 'Dermatologist & Aesthetic Physician', 'Dermatology Consultation Suite', ARRAY['Tuesday','Saturday'], '', '/images/dr-anil-kumar.jpg'),
    ('Dr. K. Rao', 'MBBS, MD (Chest), CCEBDM (Diabetes), T.B.', 'TB Chest', 'Chest, TB & Diabetes Specialist', 'Chest & TB Consultation Suite', ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], '', '/images/dr-k-rao.jpg'),
    ('Dr. Swati Singh', 'M.Sc. Nutrition Science, HCAH Specialized in Obesity, Diabetes, Child Nutrition and CHD', 'Clinical Nutrition & Dietetics', 'Clinical Nutritionist', 'Nutrition Consultation Suite', ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], '', '/images/dr-swati-singh.jpg')
) AS v(full_name, qualifications, department, designation, consultation_room, available_days, opd_timings, photo_url)
WHERE NOT EXISTS (
  SELECT 1 FROM public.doctor_profiles d WHERE d.full_name = v.full_name
);

-- Keep newly added rows updated on re-run
UPDATE public.doctor_profiles
   SET qualifications = 'MBBS, Aesthetic and Dermatologist',
       department = 'Dermatology',
       designation = 'Dermatologist & Aesthetic Physician',
       consultation_room = 'Dermatology Consultation Suite',
       available_days = ARRAY['Tuesday','Saturday'],
       opd_timings = '',
       photo_url = '/images/dr-anil-kumar.jpg',
       is_active = true
 WHERE full_name = 'Dr. Anil Kumar';

UPDATE public.doctor_profiles
   SET qualifications = 'MBBS, MD (Chest), CCEBDM (Diabetes), T.B.',
       department = 'TB Chest',
       designation = 'Chest, TB & Diabetes Specialist',
       consultation_room = 'Chest & TB Consultation Suite',
       available_days = ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
       opd_timings = '',
       photo_url = '/images/dr-k-rao.jpg',
       is_active = true
 WHERE full_name = 'Dr. K. Rao';

UPDATE public.doctor_profiles
   SET qualifications = 'M.Sc. Nutrition Science, HCAH Specialized in Obesity, Diabetes, Child Nutrition and CHD',
       department = 'Clinical Nutrition & Dietetics',
       designation = 'Clinical Nutritionist',
       consultation_room = 'Nutrition Consultation Suite',
       available_days = ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
       opd_timings = '',
       photo_url = '/images/dr-swati-singh.jpg',
       is_active = true
 WHERE full_name = 'Dr. Swati Singh';

-- 3. Update departments & add Clinical Nutrition & Dietetics
INSERT INTO public.departments (name, slug, description, head_of_department, icon_name, is_active, display_order)
VALUES
  ('Pediatrics', 'pediatrics', 'Comprehensive infant, child, and adolescent healthcare, vaccination programs, growth monitoring, and PICU/OPD support.', 'Dr. Ajeet Singh (M.B.B.S., DNB Pediatrics SDMH Jaipur, PGPN, MIAP)', 'Baby', true, 1),
  ('Neonatology', 'neonatology', 'Dedicated newborn and neonatal intensive care (NICU), phototherapy, CPAP/BiPAP, and ventilator-supported infant stabilisation.', 'Dr. Ajeet Singh (Consultant Pediatrician & Neonatologist)', 'HeartPulse', true, 2),
  ('Medicine', 'medicine', 'General physician consultations, fever and infectious disease care, chronic illness management, and adult ICU/IPD admissions.', 'Dr. C. S. Singh (MBBS, MD Medicine)', 'Stethoscope', true, 3),
  ('Gyne & Obs', 'gyne-obs', 'Antenatal care, maternity and women’s health consultations, obstetric evaluation, and gynecological procedures with OT support.', 'Dr. Deepika Nautiyal (MBBS, MS Gyne/Obs) & Dr. Shivangini Yadav (MBBS, DGO)', 'Activity', true, 4),
  ('Dentistry', 'dentistry', 'Comprehensive oral and dental care including routine checkups, restorative dentistry, orthodontic guidance, and minor dental procedures.', 'Dr. Malvika Singh (BDS, MIDA, Dental Surgeon)', 'Smile', true, 5),
  ('TB Chest', 'tb-chest', 'Respiratory, pulmonary, tuberculosis, and diabetes evaluation supported by CPAP, BiPAP, and ventilator care.', 'Dr. K. Rao (MBBS, MD Chest, CCEBDM Diabetes, T.B.)', 'Wind', true, 6),
  ('Dermatology', 'dermatology', 'Outpatient skin, aesthetic, hair, and allergy consultations for pediatric and adult dermatological conditions.', 'Dr. Anil Kumar (MBBS, Aesthetic and Dermatologist)', 'Sparkles', true, 7),
  ('Clinical Nutrition & Dietetics', 'clinical-nutrition', 'Personalized clinical diet planning and nutrition counseling for obesity, diabetes, child nutrition, and coronary heart disease (CHD).', 'Dr. Swati Singh (Clinical Nutritionist, M.Sc. Nutrition Science, HCAH Specialized)', 'Apple', true, 8),
  ('Pathology & Diagnostic Laboratory', 'pathology-lab', '24×7 Clinical Bio-Chemistry, Clinical Pathology, and Hematology diagnostic unit with Advanced CBC Analyzer and FREE Home Sample Collection (Reg. No. RMEE2341492).', 'Dr. B. S. Chauhan', 'Microscope', true, 9)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  head_of_department = EXCLUDED.head_of_department,
  icon_name = EXCLUDED.icon_name,
  is_active = EXCLUDED.is_active,
  display_order = EXCLUDED.display_order;

-- 4. Fix Dr. Ajit Singh spelling inside gallery item captions
UPDATE public.gallery_items
   SET title = replace(title, 'Dr. Ajit Singh', 'Dr. Ajeet Singh'),
       description = replace(description, 'Dr. Ajit Singh', 'Dr. Ajeet Singh')
 WHERE title LIKE '%Dr. Ajit Singh%'
    OR description LIKE '%Dr. Ajit Singh%';
