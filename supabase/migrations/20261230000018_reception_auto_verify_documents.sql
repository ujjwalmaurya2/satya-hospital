-- ============================================================================
-- SATYA HOSPITAL & PATHOLOGY — RECEPTION UPLOADS VISIBLE IMMEDIATELY
-- Migration: 20261230000018_reception_auto_verify_documents.sql
-- Depends on: 20261209000014_private_r2_documents.sql
--
-- Purpose:
--   Documents uploaded from Reception (or Doctor/Admin) via
--   register_medical_document() are immediately marked 'verified' so patients
--   can view them right away without waiting for doctor re-approval.
--   Existing pending reception uploads are also marked 'verified'.
--   All file validation, ownership checks, R2 attestation, replacement history,
--   and audit logging remain unchanged.
--   Pathology lab reports (pathology_reports) remain unchanged.
-- ============================================================================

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

  -- Uploads from Reception, Doctor, and Admin are immediately published for the patient.
  INSERT INTO public.medical_documents (
    patient_profile_id, appointment_id, document_type, title, file_name, file_size, mime_type, storage_key,
    uploader_id, uploader_name, uploader_role, verification_status, verified_by, verified_at, notes, record_date, replace_reason
  ) VALUES (
    p_patient_profile_id, p_appointment_id, p_document_type, btrim(p_title), p_file_name, p_file_size, p_mime_type, p_storage_key,
    auth.uid(), v_actor.full_name, v_role,
    'verified'::document_verification_status,
    COALESCE(v_actor.full_name, v_role::TEXT),
    NOW(),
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

-- Publish any existing non-superseded unverified reception uploads immediately.
UPDATE public.medical_documents
   SET verification_status = 'verified'::document_verification_status,
       verified_by = COALESCE(verified_by, uploader_name, uploader_role::TEXT),
       verified_at = COALESCE(verified_at, NOW())
 WHERE verification_status = 'unverified'::document_verification_status
   AND superseded_by_id IS NULL;
