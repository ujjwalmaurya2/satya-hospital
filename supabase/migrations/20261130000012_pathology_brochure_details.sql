-- ============================================================================
-- SATYA HOSPITAL & PATHOLOGY — PATHOLOGY BROCHURE PROFILE & TEAM UPDATE
-- Migration: 20261130000012_pathology_brochure_details.sql
-- Depends on: complete_satya_hospital_setup.sql, 20261023000002_gallery_and_testimonials.sql
--
-- Purpose:
--   Replaces placeholder Pathology department head ('Dr. N. Tandon'), sample email
--   ('contact@satyahospital.com'), and laboratory gallery card with verified details
--   from the official Satya Pathology brochure (Reg. No. RMEE2341492):
--     - Consultant Pathologist: Dr. B. S. Chauhan
--     - Email: satya.hospital23@gmail.com
--     - Laboratory Gallery Preview: Advanced CBC Analyzer & Testing Setup at Satya Pathology
--
-- Idempotent: safe to run multiple times.
-- ============================================================================

-- 1. Update Pathology department head & services description
UPDATE public.departments
   SET head_of_department = 'Dr. B. S. Chauhan',
       description = '24x7 Clinical Bio-Chemistry, Clinical Pathology, and Hematology diagnostic unit (Reg. No. RMEE2341492) with Advanced CBC Analyzer and FREE Home Sample Collection (9026890891).'
 WHERE slug = 'pathology-lab';

-- 2. Replace unverified placeholder email in hospital_settings if still default
UPDATE public.hospital_settings
   SET email = 'satya.hospital23@gmail.com',
       updated_at = NOW()
 WHERE email = 'contact@satyahospital.com';

-- 3. Update clinical pathology gallery item with real brochure photo & Teliarganj lab info
UPDATE public.gallery_items
   SET title = 'Advanced CBC Analyzer & Testing Setup at Satya Pathology',
       room_info = 'B 130/138/1 Mehendauri Colony, Teliarganj',
       description = 'Calibrated Advanced CBC Analyzer and clinical laboratory testing setup at Satya Pathology (A Unit of Satya Care Foundation · Reg. No. RMEE2341492), operating 24x7 with Lab Technologist Mr. Krishna Murat under Consultant Pathologist Dr. B. S. Chauhan.',
       equipment = ARRAY['Advanced CBC Analyzer', 'Clinical Bio-Chemistry & Hematology Setup', '24x7 Laboratory & Free Home Collection'],
       image_src = '/images/satya-pathology-facility.jpg'
 WHERE category = 'pathology'
   AND title IN (
     'Clinical Pathology Auto-Analyzer Suite',
     'Clinical pathology analyser suite',
     'Clinical Pathology Lab Analyzer Suite',
     'Advanced CBC Analyzer & Testing Setup at Satya Pathology'
   );
