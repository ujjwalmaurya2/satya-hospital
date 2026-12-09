-- Private R2 objects use a reserved /r2/ segment in the existing storage key.
-- Only the Edge Function's service role can attest that an upload succeeded.
-- Registration consumes the attestation in the same transaction as the record.
CREATE TABLE public.private_document_uploads (
  bucket TEXT NOT NULL CHECK (bucket IN ('medical-records', 'lab-reports')),
  storage_key TEXT NOT NULL,
  uploader_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_size INTEGER NOT NULL CHECK (file_size BETWEEN 1 AND 10485760),
  mime_type TEXT NOT NULL CHECK (mime_type IN ('application/pdf', 'image/jpeg', 'image/png')),
  checksum TEXT,
  PRIMARY KEY (bucket, storage_key)
);

ALTER TABLE public.private_document_uploads ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.private_document_uploads FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.private_document_uploads TO service_role;

CREATE INDEX IF NOT EXISTS idx_medical_documents_storage_key ON public.medical_documents(storage_key);
CREATE INDEX IF NOT EXISTS idx_pathology_reports_storage_key ON public.pathology_reports(storage_key);

-- Apply the same access and publication rules as the legacy private buckets.
-- Require a registered row even for staff.
CREATE FUNCTION public.can_read_r2_document(p_bucket TEXT, p_storage_key TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL AND CASE p_bucket
    WHEN 'medical-records' THEN
      EXISTS (SELECT 1 FROM public.medical_documents WHERE storage_key = p_storage_key)
      AND public.can_read_medical_record_file(p_storage_key)
    WHEN 'lab-reports' THEN
      EXISTS (SELECT 1 FROM public.pathology_reports WHERE storage_key = p_storage_key)
      AND public.can_read_lab_report_file(p_storage_key)
    ELSE false
  END;
$$;
REVOKE ALL ON FUNCTION public.can_read_r2_document(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_read_r2_document(TEXT, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.register_medical_document(
  p_patient_profile_id UUID,
  p_appointment_id UUID,
  p_document_type TEXT,
  p_title TEXT,
  p_file_name TEXT,
  p_file_size INTEGER,
  p_mime_type TEXT,
  p_storage_key TEXT,
  p_record_date DATE DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_replaces_id UUID DEFAULT NULL,
  p_replace_reason TEXT DEFAULT NULL
)
RETURNS public.medical_documents
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role   user_role := public.lab_require_role(ARRAY['reception', 'doctor', 'admin']::user_role[]);
  v_actor  public.profiles;
  v_ext    TEXT := lower(substring(COALESCE(p_file_name, '') FROM '\.([A-Za-z0-9]+)$'));
  v_exists BOOLEAN := true;
  v_old    public.medical_documents;
  v_doc    public.medical_documents;
BEGIN
  SELECT * INTO v_actor FROM public.profiles WHERE id = auth.uid();
  IF NOT EXISTS (SELECT 1 FROM public.patient_profiles WHERE id = p_patient_profile_id) THEN
    RAISE EXCEPTION 'Patient not found.' USING ERRCODE = 'no_data_found';
  END IF;
  IF p_appointment_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.appointments WHERE id = p_appointment_id AND patient_profile_id = p_patient_profile_id
  ) THEN
    RAISE EXCEPTION 'That appointment does not belong to this patient.' USING ERRCODE = 'check_violation';
  END IF;
  IF p_document_type NOT IN ('prescription', 'previous_record', 'pathology_report', 'diagnostic_report', 'discharge_summary', 'other') THEN
    RAISE EXCEPTION 'Choose a record type.' USING ERRCODE = 'check_violation';
  END IF;
  IF btrim(COALESCE(p_title, '')) = '' OR length(p_title) > 200 THEN
    RAISE EXCEPTION 'Give the document a short name.' USING ERRCODE = 'check_violation';
  END IF;
  -- Extension and declared type must agree and be one of the allowed formats.
  IF NOT ((v_ext = 'pdf' AND p_mime_type = 'application/pdf')
       OR (v_ext IN ('jpg', 'jpeg') AND p_mime_type = 'image/jpeg')
       OR (v_ext = 'png' AND p_mime_type = 'image/png')) THEN
    RAISE EXCEPTION 'Only PDF, JPG and PNG files can be uploaded.' USING ERRCODE = 'check_violation';
  END IF;
  IF COALESCE(p_file_size, 0) <= 0 OR p_file_size > 10485760 THEN
    RAISE EXCEPTION 'Files must be 10 MB or smaller.' USING ERRCODE = 'check_violation';
  END IF;
  IF p_record_date IS NOT NULL AND p_record_date > public.hospital_now_ist()::DATE THEN
    RAISE EXCEPTION 'The record date cannot be in the future.' USING ERRCODE = 'check_violation';
  END IF;
  IF COALESCE(p_storage_key, '') NOT LIKE 'patients/' || p_patient_profile_id::TEXT || '/%' THEN
    RAISE EXCEPTION 'The file was not uploaded for this patient.' USING ERRCODE = 'check_violation';
  END IF;
  IF p_storage_key LIKE 'patients/' || p_patient_profile_id::TEXT || '/r2/%' THEN
    DELETE FROM public.private_document_uploads
    WHERE bucket = 'medical-records' AND storage_key = p_storage_key
      AND uploader_id = auth.uid() AND file_size = p_file_size AND mime_type = p_mime_type;
    v_exists := FOUND;
  ELSIF to_regclass('storage.objects') IS NOT NULL THEN
    EXECUTE 'SELECT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id = ''medical-records'' AND name = $1)' INTO v_exists USING p_storage_key;
  END IF;
  IF NOT v_exists THEN
    RAISE EXCEPTION 'The uploaded file was not found in storage. Please upload it again.' USING ERRCODE = 'no_data_found';
  END IF;
  IF EXISTS (SELECT 1 FROM public.medical_documents WHERE storage_key = p_storage_key) THEN
    RAISE EXCEPTION 'This file is already attached to a record.' USING ERRCODE = 'unique_violation';
  END IF;

  IF p_replaces_id IS NOT NULL THEN
    SELECT * INTO v_old FROM public.medical_documents WHERE id = p_replaces_id FOR UPDATE;
    IF NOT FOUND OR v_old.patient_profile_id <> p_patient_profile_id THEN
      RAISE EXCEPTION 'The record being replaced does not belong to this patient.' USING ERRCODE = 'check_violation';
    END IF;
    IF v_old.superseded_by_id IS NOT NULL THEN
      RAISE EXCEPTION 'That record has already been replaced.' USING ERRCODE = 'check_violation';
    END IF;
    IF btrim(COALESCE(p_replace_reason, '')) = '' THEN
      RAISE EXCEPTION 'Give a reason for replacing the record.' USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  INSERT INTO public.medical_documents (
    patient_profile_id, appointment_id, document_type, title, file_name, file_size, mime_type, storage_key,
    uploader_id, uploader_name, uploader_role, verification_status, verified_by, verified_at, notes, record_date, replace_reason
  ) VALUES (
    p_patient_profile_id, p_appointment_id, p_document_type, btrim(p_title), p_file_name, p_file_size, p_mime_type, p_storage_key,
    auth.uid(), v_actor.full_name, v_role,
    -- A doctor's own upload is already doctor-verified; reception uploads wait for a doctor.
    CASE WHEN v_role IN ('doctor', 'admin') THEN 'verified' ELSE 'unverified' END::document_verification_status,
    CASE WHEN v_role IN ('doctor', 'admin') THEN v_actor.full_name END,
    CASE WHEN v_role IN ('doctor', 'admin') THEN NOW() END,
    NULLIF(btrim(COALESCE(p_notes, '')), ''), p_record_date, NULLIF(btrim(COALESCE(p_replace_reason, '')), '')
  ) RETURNING * INTO v_doc;

  IF p_replaces_id IS NOT NULL THEN
    UPDATE public.medical_documents SET superseded_by_id = v_doc.id WHERE id = p_replaces_id;
  END IF;
  PERFORM public.lab_audit(CASE WHEN p_replaces_id IS NULL THEN 'medical_document.uploaded' ELSE 'medical_document.replaced' END,
    'medical_documents', v_doc.id, format('%s (%s) for patient %s', v_doc.title, v_doc.document_type, p_patient_profile_id));
  RETURN v_doc;
END;
$$;
REVOKE ALL ON FUNCTION public.register_medical_document(UUID, UUID, TEXT, TEXT, TEXT, INTEGER, TEXT, TEXT, DATE, TEXT, UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.register_medical_document(UUID, UUID, TEXT, TEXT, TEXT, INTEGER, TEXT, TEXT, DATE, TEXT, UUID, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.register_lab_report(
  p_order_id UUID, p_test_id UUID, p_storage_key TEXT, p_file_name TEXT, p_file_size INTEGER,
  p_checksum TEXT DEFAULT NULL, p_correction_reason TEXT DEFAULT NULL, p_original_file_size INTEGER DEFAULT NULL
)
RETURNS public.pathology_reports
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order   public.pathology_orders;
  v_test    TEXT;
  v_prev    public.pathology_reports;
  v_report  public.pathology_reports;
  v_access  TEXT;
  v_exists  BOOLEAN := true;
BEGIN
  PERFORM public.lab_require_role(ARRAY['reception', 'pathology', 'admin']::user_role[]);
  SELECT * INTO v_order FROM public.pathology_orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND OR v_order.status <> 'confirmed' THEN
    RAISE EXCEPTION 'Reports can only be added to confirmed orders.' USING ERRCODE = 'check_violation';
  END IF;
  SELECT n INTO v_test FROM public.pathology_order_items i, unnest(i.test_ids, i.test_names) AS u(id, n)
   WHERE i.order_id = v_order.id AND u.id = p_test_id LIMIT 1;
  IF v_test IS NULL THEN
    RAISE EXCEPTION 'This test is not part of the order.' USING ERRCODE = 'check_violation';
  END IF;
  IF COALESCE(p_storage_key, '') NOT LIKE 'orders/' || v_order.id::TEXT || '/%' OR lower(COALESCE(p_file_name, '')) NOT LIKE '%.pdf'
     OR COALESCE(p_file_size, 0) <= 0 OR p_file_size > 10485760 THEN
    RAISE EXCEPTION 'Upload a PDF report (up to 10 MB) for this order.' USING ERRCODE = 'check_violation';
  END IF;
  -- The file must really be in private storage before it is linked to a patient.
  IF p_storage_key LIKE 'orders/' || v_order.id::TEXT || '/r2/%' THEN
    DELETE FROM public.private_document_uploads
    WHERE bucket = 'lab-reports' AND storage_key = p_storage_key
      AND uploader_id = auth.uid() AND file_size = p_file_size
      AND mime_type = 'application/pdf' AND checksum = p_checksum;
    v_exists := FOUND;
  ELSIF to_regclass('storage.objects') IS NOT NULL THEN
    EXECUTE 'SELECT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id = ''lab-reports'' AND name = $1)' INTO v_exists USING p_storage_key;
  END IF;
  IF NOT v_exists THEN
    RAISE EXCEPTION 'The uploaded file was not found in storage. Please upload it again.' USING ERRCODE = 'no_data_found';
  END IF;
  IF EXISTS (SELECT 1 FROM public.pathology_reports WHERE storage_key = p_storage_key) THEN
    RAISE EXCEPTION 'This file is already attached to a report.' USING ERRCODE = 'unique_violation';
  END IF;

  SELECT * INTO v_prev FROM public.pathology_reports
   WHERE order_id = v_order.id AND test_id = p_test_id AND status IN ('pending_verification', 'published')
   ORDER BY version_number DESC LIMIT 1;
  IF FOUND AND btrim(COALESCE(p_correction_reason, '')) = '' THEN
    RAISE EXCEPTION 'A report already exists for this test. Give a reason for the new version.' USING ERRCODE = 'check_violation';
  END IF;
  SELECT accession_number INTO v_access FROM public.pathology_samples WHERE order_id = v_order.id AND status <> 'rejected' ORDER BY collected_at LIMIT 1;

  INSERT INTO public.pathology_reports (
    report_code, patient_profile_id, order_id, test_id, lab_accession_number, test_name, storage_key, file_name, file_size,
    original_file_size, checksum, status, version_number, correction_reason, uploaded_by
  ) VALUES (
    'REP-' || to_char(public.hospital_now_ist(), 'YYMMDD') || '-' || upper(substr(md5(gen_random_uuid()::TEXT), 1, 6)),
    v_order.patient_profile_id, v_order.id, p_test_id, COALESCE(v_access, v_order.order_number), v_test, p_storage_key, p_file_name, p_file_size,
    p_original_file_size, p_checksum, 'pending_verification',
    COALESCE((SELECT max(version_number) FROM public.pathology_reports WHERE order_id = v_order.id AND test_id = p_test_id), 0) + 1,
    NULLIF(btrim(COALESCE(p_correction_reason, '')), ''), auth.uid()
  ) RETURNING * INTO v_report;

  UPDATE public.pathology_reports SET status = 'superseded', superseded_by_id = v_report.id
   WHERE order_id = v_order.id AND test_id = p_test_id AND status = 'pending_verification' AND id <> v_report.id;
  PERFORM public.lab_audit('lab_report.uploaded', 'pathology_reports', v_report.id,
    format('%s v%s for %s (%s bytes%s)', v_test, v_report.version_number, v_order.order_number, p_file_size,
           CASE WHEN p_original_file_size > p_file_size THEN ', compressed from ' || p_original_file_size ELSE '' END));
  RETURN v_report;
END;
$$;
REVOKE ALL ON FUNCTION public.register_lab_report(UUID, UUID, TEXT, TEXT, INTEGER, TEXT, TEXT, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.register_lab_report(UUID, UUID, TEXT, TEXT, INTEGER, TEXT, TEXT, INTEGER) TO authenticated;
