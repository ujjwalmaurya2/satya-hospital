BEGIN;

CREATE TABLE IF NOT EXISTS public.patient_push_subscriptions (
  endpoint text PRIMARY KEY CHECK (length(endpoint) BETWEEN 25 AND 2048),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  p256dh text NOT NULL CHECK (p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth_secret text NOT NULL CHECK (auth_secret ~ '^[A-Za-z0-9_-]{22}$'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS patient_push_subscriptions_user_idx ON public.patient_push_subscriptions(user_id);

CREATE TABLE IF NOT EXISTS public.patient_announcements (
  id uuid PRIMARY KEY,
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 80),
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 300),
  destination text NOT NULL CHECK (destination IN ('/','/contact','/book-appointment','/pathology-lab','/patient/dashboard','/patient/appointments','/patient/reports')),
  channel text NOT NULL CHECK (channel IN ('inbox','push')),
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_by_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS patient_announcements_created_idx ON public.patient_announcements(created_at DESC, id);

CREATE TABLE IF NOT EXISTS public.patient_announcement_reads (
  announcement_id uuid NOT NULL REFERENCES public.patient_announcements(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  read_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (announcement_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.patient_push_attempts (
  announcement_id uuid NOT NULL REFERENCES public.patient_announcements(id) ON DELETE CASCADE,
  endpoint text NOT NULL,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  state text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued','sending','accepted','failed','expired','unknown','skipped')),
  provider_code integer,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (announcement_id, endpoint)
);
CREATE INDEX IF NOT EXISTS patient_push_attempts_claim_idx ON public.patient_push_attempts(announcement_id, state);

ALTER TABLE public.patient_push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_announcement_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_push_attempts ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.patient_push_subscriptions, public.patient_announcements,
  public.patient_announcement_reads, public.patient_push_attempts FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.patient_push_subscriptions,
  public.patient_announcements, public.patient_announcement_reads, public.patient_push_attempts TO service_role;
GRANT SELECT (id, title, body, destination, created_at) ON public.patient_announcements TO authenticated;
GRANT SELECT (announcement_id, read_at) ON public.patient_announcement_reads TO authenticated;
DROP POLICY IF EXISTS "Active patients read announcements" ON public.patient_announcements;
CREATE POLICY "Active patients read announcements" ON public.patient_announcements FOR SELECT TO authenticated
  USING (public.get_auth_role() = 'patient');
DROP POLICY IF EXISTS "Patients read their own announcement receipts" ON public.patient_announcement_reads;
CREATE POLICY "Patients read their own announcement receipts" ON public.patient_announcement_reads FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) AND public.get_auth_role() = 'patient');

CREATE OR REPLACE FUNCTION public.mark_patient_announcement_read(p_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF public.get_auth_role() IS DISTINCT FROM 'patient'::public.user_role THEN
    RAISE EXCEPTION 'Patient access is required.' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.patient_announcement_reads (announcement_id, user_id)
    SELECT id, auth.uid() FROM public.patient_announcements WHERE id = p_id
    ON CONFLICT (announcement_id, user_id) DO NOTHING;
END;
$$;
REVOKE ALL ON FUNCTION public.mark_patient_announcement_read(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_patient_announcement_read(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.register_patient_push_subscription(p_endpoint text, p_user uuid, p_key text, p_secret text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user AND role = 'patient' AND is_active) THEN
    RAISE EXCEPTION 'Patient access is required.' USING ERRCODE = '42501';
  END IF;
  PERFORM pg_advisory_xact_lock(54190532, hashtext(p_user::text));
  IF (SELECT count(*) FROM public.patient_push_subscriptions WHERE user_id = p_user AND endpoint <> p_endpoint) >= 10 THEN
    RAISE EXCEPTION 'The account reached its device limit.' USING ERRCODE = 'P0001';
  END IF;
  INSERT INTO public.patient_push_subscriptions(endpoint, user_id, p256dh, auth_secret)
    VALUES (p_endpoint, p_user, p_key, p_secret)
    ON CONFLICT (endpoint) DO UPDATE SET user_id = EXCLUDED.user_id,
      p256dh = EXCLUDED.p256dh, auth_secret = EXCLUDED.auth_secret, updated_at = now()
    WHERE patient_push_subscriptions.user_id = EXCLUDED.user_id
      OR (patient_push_subscriptions.p256dh = EXCLUDED.p256dh AND patient_push_subscriptions.auth_secret = EXCLUDED.auth_secret);
  IF NOT FOUND THEN RAISE EXCEPTION 'This device subscription is already registered.' USING ERRCODE = '23505'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.register_patient_push_subscription(text,uuid,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_patient_push_subscription(text,uuid,text,text) TO service_role;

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
  IF (SELECT count(*) FROM public.patient_announcements WHERE created_at > now() - interval '1 hour') >= 3 THEN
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

CREATE OR REPLACE FUNCTION public.claim_patient_push_attempts(p_id uuid)
RETURNS TABLE (endpoint text, user_id uuid, p256dh text, auth_secret text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  -- A timed-out worker may already have reached the provider. Do not replay an ambiguous send.
  UPDATE public.patient_push_attempts a SET state = 'unknown', updated_at = now()
  WHERE a.announcement_id = p_id AND a.state = 'sending' AND a.updated_at < now() - interval '2 minutes';
  UPDATE public.patient_push_attempts a SET state = 'skipped', updated_at = now()
  WHERE a.announcement_id = p_id AND a.state = 'queued'
    AND NOT EXISTS (
      SELECT FROM public.patient_push_subscriptions s
      JOIN public.profiles p ON p.id = s.user_id AND p.role = 'patient' AND p.is_active
      WHERE s.endpoint = a.endpoint AND s.user_id = a.user_id
    );
  RETURN QUERY
    WITH next_batch AS (
      SELECT a.endpoint FROM public.patient_push_attempts a
      WHERE a.announcement_id = p_id AND a.state = 'queued'
      ORDER BY a.endpoint LIMIT 10 FOR UPDATE SKIP LOCKED
    ), claimed AS (
      UPDATE public.patient_push_attempts a SET state = 'sending', updated_at = now()
      FROM next_batch b WHERE a.announcement_id = p_id AND a.endpoint = b.endpoint
      RETURNING a.endpoint, a.user_id
    )
    SELECT s.endpoint, s.user_id, s.p256dh, s.auth_secret FROM claimed c
    JOIN public.patient_push_subscriptions s ON s.endpoint = c.endpoint AND s.user_id = c.user_id;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_patient_push_attempts(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_patient_push_attempts(uuid) TO service_role;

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
  FROM (SELECT * FROM public.patient_announcements ORDER BY created_at DESC, id LIMIT 21 OFFSET greatest(0,p_page) * 20) n
  LEFT JOIN public.patient_push_attempts a ON a.announcement_id = n.id
  GROUP BY n.id,n.title,n.channel,n.created_at,n.created_by_name
  ORDER BY n.created_at DESC,n.id;
$$;
REVOKE ALL ON FUNCTION public.patient_push_history(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.patient_push_history(integer) TO service_role;

CREATE OR REPLACE FUNCTION public.save_staff_hospital_settings(p_settings jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  actor public.profiles%ROWTYPE;
  current_settings public.hospital_settings%ROWTYPE;
  start_time time := (p_settings->>'opdStartTime')::time;
  cutoff time := (p_settings->>'onlineCutoffTime')::time;
  capacity integer := (p_settings->>'maxDailyCapacity')::integer;
  window_days integer := (p_settings->>'maxAdvanceBookingDays')::integer;
  new_fee numeric := (p_settings->>'consultationFee')::numeric;
  payment_enabled boolean := (p_settings->>'isOnlinePaymentEnabled')::boolean;
  policy_approved boolean := (p_settings->>'isPolicyApprovedByHospital')::boolean;
  emergency text := btrim(p_settings->>'emergencyPhone');
  notice text := btrim(p_settings->>'noticeBanner');
  days text[];
  holiday_dates text[];
BEGIN
  SELECT * INTO actor FROM public.profiles WHERE id = auth.uid() AND is_active AND role = 'admin';
  IF NOT FOUND THEN RAISE EXCEPTION 'Super Admin access is required.' USING ERRCODE = '42501'; END IF;
  SELECT * INTO STRICT current_settings FROM public.hospital_settings FOR UPDATE;
  SELECT ARRAY(SELECT DISTINCT value FROM jsonb_array_elements_text(p_settings->'operatingDays')) INTO days;
  SELECT ARRAY(SELECT DISTINCT value FROM jsonb_array_elements_text(p_settings->'holidays')) INTO holiday_dates;
  IF start_time IS NULL OR cutoff IS NULL OR cutoff > start_time OR window_days IS NULL OR window_days NOT BETWEEN 1 AND 180
     OR (capacity IS NOT NULL AND capacity < 1)
     OR (new_fee IS NOT NULL AND (new_fee < 0 OR new_fee > 1000000 OR round(new_fee, 2) <> new_fee))
     OR payment_enabled IS NULL OR policy_approved IS NULL
     OR (emergency IS DISTINCT FROM current_settings.emergency_phone AND (emergency IS NULL OR emergency !~ '^[+0-9][0-9 +()-]{5,29}$'))
     OR length(notice) > 1000 OR cardinality(days) = 0 OR cardinality(holiday_dates) > 366
     OR NOT days <@ ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
     OR EXISTS (SELECT FROM unnest(holiday_dates) d WHERE d !~ '^\d{4}-\d{2}-\d{2}$' OR to_char(d::date, 'YYYY-MM-DD') <> d)
  THEN RAISE EXCEPTION 'Check the timings, dates, fee, phone number and booking limits.' USING ERRCODE = '22023'; END IF;
  IF payment_enabled AND (payment_enabled IS DISTINCT FROM current_settings.is_online_payment_enabled
    OR new_fee IS DISTINCT FROM current_settings.consultation_fee)
    AND (NOT policy_approved OR coalesce(new_fee, 0) <= 0)
  THEN RAISE EXCEPTION 'An approved policy and a positive fee are required to enable OPD payments.' USING ERRCODE = '22023'; END IF;
  UPDATE public.hospital_settings SET opd_start_time = start_time, online_cutoff_time = cutoff,
    max_daily_capacity = capacity, opd_days = days, holidays = holiday_dates,
    max_advance_booking_days = window_days, consultation_fee = new_fee, is_online_payment_enabled = payment_enabled,
    is_policy_approved_by_hospital = policy_approved, emergency_phone = emergency, notice_banner = nullif(notice,''),
    updated_at = now()
  WHERE id = current_settings.id;
  INSERT INTO public.audit_logs (actor_id, actor_name, actor_role, action_type, target_entity, target_id, description)
  VALUES (actor.id::text, actor.full_name, 'admin', 'settings.update', 'hospital_settings', current_settings.id::text,
    'Updated OPD booking, payment and hospital information settings.');
END;
$$;
REVOKE ALL ON FUNCTION public.save_staff_hospital_settings(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_staff_hospital_settings(jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.save_staff_lab_package(p_id uuid, p_package jsonb, p_tests uuid[] DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  saved_id uuid := p_id;
  package_name text := btrim(p_package->>'name');
  code text := upper(btrim(p_package->>'package_code'));
  amount numeric := (p_package->>'price')::numeric;
  available boolean := (p_package->>'is_active')::boolean;
  demo boolean := (p_package->>'is_demo')::boolean;
BEGIN
  IF NOT coalesce(public.get_auth_role() IN ('admin','pathology'), false) THEN
    RAISE EXCEPTION 'Pathology staff access is required.' USING ERRCODE = '42501';
  END IF;
  IF package_name IS NULL OR length(package_name) NOT BETWEEN 1 AND 150
    OR amount IS NULL OR amount < 0 OR amount > 1000000 OR round(amount, 2) <> amount
    OR available IS NULL OR demo IS NULL
    OR (p_id IS NULL AND (code IS NULL OR code !~ '^[A-Z0-9][A-Z0-9_-]{0,39}$' OR p_tests IS NULL))
    OR (p_tests IS NOT NULL AND (cardinality(p_tests) NOT BETWEEN 1 AND 100 OR EXISTS (
      SELECT FROM unnest(p_tests) t WHERE t IS NULL OR NOT EXISTS (SELECT FROM public.pathology_tests test WHERE test.id = t)
    )))
  THEN RAISE EXCEPTION 'Check the package code, name, price and included tests.' USING ERRCODE = '22023'; END IF;
  IF saved_id IS NULL THEN
    INSERT INTO public.pathology_packages(package_code, name, description, preparation, price, is_active, is_demo)
    VALUES (code, package_name, nullif(btrim(p_package->>'description'), ''), nullif(btrim(p_package->>'preparation'), ''), amount, available, demo)
    RETURNING id INTO saved_id;
  ELSE
    UPDATE public.pathology_packages SET name = package_name, description = nullif(btrim(p_package->>'description'), ''),
      preparation = nullif(btrim(p_package->>'preparation'), ''), price = amount, is_active = available, is_demo = demo, updated_at = now()
    WHERE id = saved_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'Package no longer exists.' USING ERRCODE = '22023'; END IF;
  END IF;
  IF p_tests IS NOT NULL THEN
    DELETE FROM public.pathology_package_tests WHERE pathology_package_tests.package_id = saved_id
      AND NOT test_id = ANY(p_tests);
    INSERT INTO public.pathology_package_tests(package_id, test_id)
    SELECT DISTINCT saved_id, test_id FROM unnest(p_tests) AS ids(test_id)
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN saved_id;
END;
$$;
REVOKE ALL ON FUNCTION public.save_staff_lab_package(uuid,jsonb,uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_staff_lab_package(uuid,jsonb,uuid[]) TO authenticated;

COMMIT;

-- Verification: the four RLS-enabled tables and seven routines should be present.
SELECT relname AS notification_table, relrowsecurity AS rls_enabled
FROM pg_class WHERE oid IN ('public.patient_push_subscriptions'::regclass, 'public.patient_announcements'::regclass,
  'public.patient_announcement_reads'::regclass, 'public.patient_push_attempts'::regclass)
ORDER BY relname;
SELECT proname AS installed_routine FROM pg_proc
WHERE pronamespace = 'public'::regnamespace AND proname IN ('mark_patient_announcement_read','publish_patient_announcement',
  'claim_patient_push_attempts','patient_push_history','register_patient_push_subscription','save_staff_hospital_settings','save_staff_lab_package') ORDER BY proname;
