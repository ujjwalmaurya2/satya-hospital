BEGIN;

ALTER TABLE public.patient_announcements
  ADD COLUMN IF NOT EXISTS recipient_user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS source_document_id uuid;
ALTER TABLE public.patient_announcements DROP CONSTRAINT IF EXISTS patient_announcements_destination_check;
ALTER TABLE public.patient_announcements ADD CONSTRAINT patient_announcements_destination_check
  CHECK (destination IN ('/','/contact','/book-appointment','/pathology-lab','/patient/dashboard',
    '/patient/appointments','/patient/reports','/patient/prescriptions'));
CREATE UNIQUE INDEX IF NOT EXISTS patient_announcements_document_idx
  ON public.patient_announcements (destination, source_document_id) WHERE source_document_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS patient_push_attempts_queue_idx ON public.patient_push_attempts (announcement_id)
  WHERE state = 'queued';

DROP POLICY IF EXISTS "Active patients read announcements" ON public.patient_announcements;
CREATE POLICY "Active patients read announcements" ON public.patient_announcements FOR SELECT TO authenticated
  USING (public.get_auth_role() = 'patient' AND (recipient_user_id IS NULL OR recipient_user_id = (SELECT auth.uid())));

CREATE OR REPLACE FUNCTION public.mark_patient_announcement_read(p_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF public.get_auth_role() IS DISTINCT FROM 'patient'::public.user_role THEN
    RAISE EXCEPTION 'Patient access is required.' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.patient_announcement_reads (announcement_id, user_id)
    SELECT id, auth.uid() FROM public.patient_announcements WHERE id = p_id
      AND (recipient_user_id IS NULL OR recipient_user_id = auth.uid())
    ON CONFLICT (announcement_id, user_id) DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION public.enqueue_patient_document_notice(
  p_patient_profile_id uuid, p_document_id uuid, p_document_kind text
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  recipient uuid;
  notice uuid;
  title text;
  message text;
  notice_destination text;
BEGIN
  IF p_document_kind = 'prescription' THEN
    title := 'New prescription';
    message := 'A verified prescription is ready to view in your patient account.';
    notice_destination := '/patient/prescriptions';
  ELSIF p_document_kind = 'lab_report' THEN
    title := 'New lab report';
    message := 'A released lab report is ready to view in your patient account.';
    notice_destination := '/patient/reports';
  ELSE
    RETURN;
  END IF;

  SELECT p.id INTO recipient FROM public.patient_profiles patient
    JOIN public.profiles p ON p.id = patient.profile_id AND p.role = 'patient' AND p.is_active
    WHERE patient.id = p_patient_profile_id;
  IF recipient IS NULL THEN RETURN; END IF;

  INSERT INTO public.patient_announcements
    (id, title, body, destination, channel, created_by_name, recipient_user_id, source_document_id)
  VALUES (gen_random_uuid(), title, message, notice_destination, 'push', 'Satya Hospital', recipient, p_document_id)
  ON CONFLICT (destination, source_document_id) WHERE source_document_id IS NOT NULL DO NOTHING
  RETURNING id INTO notice;
  IF notice IS NULL THEN RETURN; END IF;

  INSERT INTO public.patient_push_attempts (announcement_id, endpoint, user_id)
    SELECT notice, endpoint, user_id FROM public.patient_push_subscriptions WHERE user_id = recipient;
END;
$$;
REVOKE ALL ON FUNCTION public.enqueue_patient_document_notice(uuid,uuid,text) FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.notify_patient_prescription_verified()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.document_type = 'prescription' AND NEW.verification_status = 'verified' AND NEW.superseded_by_id IS NULL THEN
    IF TG_OP = 'INSERT' OR OLD.verification_status IS DISTINCT FROM NEW.verification_status THEN
      PERFORM public.enqueue_patient_document_notice(NEW.patient_profile_id, NEW.id, 'prescription');
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.notify_patient_prescription_verified() FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS patient_prescription_notification ON public.medical_documents;
CREATE TRIGGER patient_prescription_notification AFTER INSERT OR UPDATE OF verification_status ON public.medical_documents
  FOR EACH ROW EXECUTE FUNCTION public.notify_patient_prescription_verified();

CREATE OR REPLACE FUNCTION public.notify_patient_lab_report_published()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  patient uuid := NEW.patient_profile_id;
BEGIN
  IF NEW.status = 'published' AND NEW.superseded_by_id IS NULL THEN
    IF TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status THEN
      IF patient IS NULL AND NEW.order_id IS NOT NULL THEN
        SELECT patient_profile_id INTO patient FROM public.pathology_orders WHERE id = NEW.order_id;
      END IF;
      PERFORM public.enqueue_patient_document_notice(patient, NEW.id, 'lab_report');
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.notify_patient_lab_report_published() FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS patient_lab_report_notification ON public.pathology_reports;
CREATE TRIGGER patient_lab_report_notification AFTER INSERT OR UPDATE OF status ON public.pathology_reports
  FOR EACH ROW EXECUTE FUNCTION public.notify_patient_lab_report_published();

CREATE OR REPLACE FUNCTION public.publish_patient_announcement(
  p_id uuid, p_actor uuid, p_title text, p_body text, p_destination text, p_channel text
)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  actor_name text;
BEGIN
  SELECT full_name INTO actor_name FROM public.profiles WHERE id = p_actor AND role = 'admin' AND is_active;
  IF actor_name IS NULL THEN RAISE EXCEPTION 'Super Admin access is required.' USING ERRCODE = '42501'; END IF;
  -- Serialize the hospital-wide send quota and deduplicate retried submissions.
  PERFORM pg_advisory_xact_lock(54190531);
  IF EXISTS (SELECT 1 FROM public.patient_announcements WHERE id = p_id AND created_by = p_actor
    AND title = btrim(p_title) AND body = btrim(p_body) AND destination = p_destination AND channel = p_channel) THEN
    RETURN p_id;
  END IF;
  IF EXISTS (SELECT 1 FROM public.patient_announcements WHERE id = p_id) THEN
    RAISE EXCEPTION 'This send reference was already used.' USING ERRCODE = '23505';
  END IF;
  IF (SELECT count(*) FROM public.patient_announcements WHERE recipient_user_id IS NULL AND created_at > now() - interval '1 hour') >= 3 THEN
    RAISE EXCEPTION 'The hospital limit is three announcements per hour.' USING ERRCODE = 'P0001';
  END IF;
  INSERT INTO public.patient_announcements (id, title, body, destination, channel, created_by, created_by_name)
  VALUES (p_id, btrim(p_title), btrim(p_body), p_destination, p_channel, p_actor, actor_name);
  IF p_channel = 'push' THEN
    INSERT INTO public.patient_push_attempts (announcement_id, endpoint, user_id)
      SELECT p_id, s.endpoint, s.user_id FROM public.patient_push_subscriptions s
      JOIN public.profiles p ON p.id = s.user_id AND p.role = 'patient' AND p.is_active;
  END IF;
  INSERT INTO public.audit_logs (actor_id, actor_name, actor_role, action_type, target_entity, target_id, description, metadata)
  VALUES (p_actor::text, actor_name, 'admin', 'announcement.published', 'patient_announcements',
    p_id::text, 'Published a patient announcement.', jsonb_build_object('channel', p_channel));
  RETURN p_id;
END;
$$;
REVOKE ALL ON FUNCTION public.publish_patient_announcement(uuid,uuid,text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.publish_patient_announcement(uuid,uuid,text,text,text,text) TO service_role;

CREATE OR REPLACE FUNCTION public.patient_push_history(p_page integer DEFAULT 0)
RETURNS TABLE (
  id uuid, title text, channel text, created_at timestamptz, created_by_name text,
  queued bigint, sending bigint, accepted bigint, failed bigint, expired bigint, unknown bigint, skipped bigint
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT n.id,n.title,n.channel,n.created_at,n.created_by_name,
    count(*) FILTER (WHERE a.state = 'queued'), count(*) FILTER (WHERE a.state = 'sending' AND a.updated_at >= now() - interval '2 minutes'),
    count(*) FILTER (WHERE a.state = 'accepted'), count(*) FILTER (WHERE a.state = 'failed'),
    count(*) FILTER (WHERE a.state = 'expired'),
    count(*) FILTER (WHERE a.state = 'unknown' OR (a.state = 'sending' AND a.updated_at < now() - interval '2 minutes')),
    count(*) FILTER (WHERE a.state = 'skipped')
  FROM (SELECT * FROM public.patient_announcements WHERE recipient_user_id IS NULL ORDER BY created_at DESC, id LIMIT 21 OFFSET greatest(0,p_page) * 20) n
  LEFT JOIN public.patient_push_attempts a ON a.announcement_id = n.id
  GROUP BY n.id,n.title,n.channel,n.created_at,n.created_by_name
  ORDER BY n.created_at DESC,n.id;
$$;
REVOKE ALL ON FUNCTION public.patient_push_history(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.patient_push_history(integer) TO service_role;

CREATE OR REPLACE FUNCTION public.pending_patient_push_announcements()
RETURNS TABLE (id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT n.id FROM public.patient_announcements n
  WHERE n.created_at >= now() - interval '1 day'
    AND EXISTS (SELECT 1 FROM public.patient_push_attempts a WHERE a.announcement_id = n.id AND a.state = 'queued')
  ORDER BY n.created_at, n.id LIMIT 4;
$$;
REVOKE ALL ON FUNCTION public.pending_patient_push_announcements() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pending_patient_push_announcements() TO service_role;

CREATE OR REPLACE FUNCTION public.authorize_patient_push_worker(p_token text)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  RETURN p_token ~ '^[a-f0-9]{64}$' AND EXISTS (
    SELECT 1 FROM vault.decrypted_secrets s WHERE s.name = 'satya_patient_push_worker_token'
      AND s.decrypted_secret = p_token
  );
END;
$$;
REVOKE ALL ON FUNCTION public.authorize_patient_push_worker(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.authorize_patient_push_worker(text) TO service_role;

CREATE OR REPLACE FUNCTION public.run_patient_push_worker()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  project_url text;
  worker_token text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.pending_patient_push_announcements()) THEN RETURN; END IF;
  SELECT decrypted_secret INTO project_url FROM vault.decrypted_secrets WHERE name = 'satya_patient_push_project_url';
  SELECT decrypted_secret INTO worker_token FROM vault.decrypted_secrets WHERE name = 'satya_patient_push_worker_token';
  IF project_url IS NULL OR worker_token IS NULL THEN RETURN; END IF;
  PERFORM net.http_post(
    url := project_url || '/functions/v1/patient-notifications',
    body := '{"action":"work"}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'X-Patient-Push-Worker', worker_token),
    timeout_milliseconds := 20000
  );
END;
$$;
REVOKE ALL ON FUNCTION public.run_patient_push_worker() FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.install_patient_push_worker(p_project_url text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  existing_url uuid;
BEGIN
  IF p_project_url IS NULL OR p_project_url !~ '^https://[a-z0-9]{20}\.supabase\.co$' THEN
    RAISE EXCEPTION 'Enter the HTTPS Supabase project URL.';
  END IF;
  CREATE SCHEMA IF NOT EXISTS vault;
  CREATE EXTENSION IF NOT EXISTS supabase_vault WITH SCHEMA vault;
  CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
  CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
  IF NOT EXISTS (SELECT 1 FROM vault.decrypted_secrets WHERE name = 'satya_patient_push_worker_token') THEN
    PERFORM vault.create_secret(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'satya_patient_push_worker_token');
  END IF;
  SELECT id INTO existing_url FROM vault.decrypted_secrets WHERE name = 'satya_patient_push_project_url';
  IF existing_url IS NULL THEN
    PERFORM vault.create_secret(p_project_url, 'satya_patient_push_project_url');
  ELSE
    PERFORM vault.update_secret(existing_url, p_project_url);
  END IF;
  PERFORM cron.schedule('satya-patient-background-push', '* * * * *', 'SELECT public.run_patient_push_worker()');
END;
$$;
REVOKE ALL ON FUNCTION public.install_patient_push_worker(text) FROM PUBLIC, anon, authenticated, service_role;

COMMIT;
