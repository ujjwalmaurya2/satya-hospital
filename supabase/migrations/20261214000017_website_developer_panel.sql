-- Satya Hospital Developer Panel. Paste this full file in Supabase SQL Editor.
-- Existing Super Admin accounts can use /developer immediately after the frontend is deployed.
-- To provision a separate Developer account, see the optional query at the end.
BEGIN;

ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'developer';
ALTER TABLE public.hospital_settings ADD COLUMN IF NOT EXISTS website_copy jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.testimonials ADD COLUMN IF NOT EXISTS website_managed boolean NOT NULL DEFAULT false;
ALTER TABLE public.gallery_items
  ADD COLUMN IF NOT EXISTS storage_path text,
  ADD COLUMN IF NOT EXISTS image_alt text;

-- Compare the role as text so installation also works inside a single transaction.
CREATE OR REPLACE FUNCTION public.can_manage_website()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce(public.get_auth_role()::text IN ('admin', 'developer'), false);
$$;
REVOKE ALL ON FUNCTION public.can_manage_website() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_website() TO authenticated;

DROP POLICY IF EXISTS "Website team reads managed testimonials" ON public.testimonials;
CREATE POLICY "Website team reads managed testimonials" ON public.testimonials FOR SELECT TO authenticated
  USING (website_managed AND (SELECT public.can_manage_website()));

DROP POLICY IF EXISTS "Website team reads uploaded gallery rows" ON public.gallery_items;
CREATE POLICY "Website team reads uploaded gallery rows" ON public.gallery_items FOR SELECT TO authenticated
  USING (storage_path IS NOT NULL AND (SELECT public.can_manage_website()));

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('website-gallery', 'website-gallery', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Website team uploads gallery photos" ON storage.objects;
CREATE POLICY "Website team uploads gallery photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'website-gallery' AND (SELECT public.can_manage_website())
    AND name ~ '^[0-9a-f-]{36}\.(jpg|png|webp|avif)$'
  );

-- Audit helper is internal to the editor RPCs.
CREATE OR REPLACE FUNCTION public.write_website_audit(p_action text, p_target text, p_id uuid, p_description text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  INSERT INTO public.audit_logs (actor_id, actor_name, actor_role, action_type, target_entity, target_id, description)
  SELECT id::text, full_name, role, p_action, p_target, p_id::text, p_description
  FROM public.profiles WHERE id = auth.uid() AND is_active;
$$;
REVOKE ALL ON FUNCTION public.write_website_audit(text, text, uuid, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.save_website_information(p_id uuid, p_updated_at timestamptz, p_info jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_name text := btrim(p_info->>'hospitalName');
  v_address text := btrim(p_info->>'address');
  v_phone text := btrim(p_info->>'phone');
  v_emergency text := btrim(p_info->>'emergencyPhone');
  v_email text := btrim(p_info->>'email');
  v_notice text := btrim(p_info->>'noticeBanner');
  v_copy jsonb := p_info->'copy';
BEGIN
  IF NOT public.can_manage_website() THEN RAISE EXCEPTION 'Developer access is required.' USING ERRCODE = '42501'; END IF;
  IF NOT coalesce(
    length(v_name) BETWEEN 2 AND 55 AND length(v_address) BETWEEN 5 AND 350
    AND v_phone ~ '^[+0-9][0-9 ()-]{5,29}$' AND v_emergency ~ '^[+0-9][0-9 ()-]{5,29}$'
    AND length(regexp_replace(v_phone, '[^0-9]', '', 'g')) BETWEEN 6 AND 15
    AND length(regexp_replace(v_emergency, '[^0-9]', '', 'g')) BETWEEN 6 AND 15
    AND length(v_email) <= 150 AND v_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    AND length(v_notice) <= 1000 AND jsonb_typeof(v_copy) = 'object', false
  ) THEN RAISE EXCEPTION 'Check the hospital name, contact details and notice.' USING ERRCODE = '22023'; END IF;
  IF EXISTS (
    SELECT FROM jsonb_each(v_copy) entry
    WHERE entry.key !~ '^(home|homeAbout|about|services|doctors|facilities|journey|contact|pathology|gallery|testimonials)(Title|Intro)$'
      OR jsonb_typeof(entry.value) <> 'string'
      OR length(entry.value #>> '{}') > CASE WHEN entry.key LIKE '%Title' THEN 90 ELSE 700 END
  ) THEN RAISE EXCEPTION 'Check the length of the website text.' USING ERRCODE = '22023'; END IF;
  SELECT coalesce(jsonb_object_agg(entry.key, btrim(entry.value #>> '{}')), '{}'::jsonb) INTO v_copy
    FROM jsonb_each(v_copy) entry WHERE btrim(entry.value #>> '{}') <> '';
  UPDATE public.hospital_settings
    SET hospital_name = v_name, address = v_address, phone = v_phone, emergency_phone = v_emergency,
        email = v_email, notice_banner = nullif(v_notice, ''), website_copy = v_copy, updated_by = auth.uid(), updated_at = now()
    WHERE id = p_id AND updated_at = p_updated_at;
  IF NOT FOUND THEN RAISE EXCEPTION 'Settings changed. Reload and try again.' USING ERRCODE = '40001'; END IF;
  PERFORM public.write_website_audit('website.information_saved', 'hospital_settings', p_id, 'Updated public website information.');
END;
$$;

CREATE OR REPLACE FUNCTION public.save_website_price(p_kind text, p_id uuid, p_price numeric, p_expected_price numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_settings public.hospital_settings%ROWTYPE;
BEGIN
  IF NOT public.can_manage_website() THEN RAISE EXCEPTION 'Developer access is required.' USING ERRCODE = '42501'; END IF;
  IF p_price IS NULL OR p_price < 0 OR p_price > 1000000 OR round(p_price, 2) <> p_price THEN
    RAISE EXCEPTION 'Enter a valid rupee amount with up to two decimal places.' USING ERRCODE = '22023';
  END IF;
  CASE p_kind
    WHEN 'opd' THEN
      SELECT * INTO v_settings FROM public.hospital_settings WHERE id = p_id FOR UPDATE;
      IF NOT FOUND OR v_settings.consultation_fee IS DISTINCT FROM p_expected_price THEN
        RAISE EXCEPTION 'The price changed. Reload and try again.' USING ERRCODE = '40001';
      END IF;
      IF v_settings.is_online_payment_enabled AND (p_price <= 0 OR NOT v_settings.is_policy_approved_by_hospital) THEN
        RAISE EXCEPTION 'Online OPD payments require an approved policy and a positive fee.' USING ERRCODE = '22023';
      END IF;
      UPDATE public.hospital_settings SET consultation_fee = p_price, updated_by = auth.uid(), updated_at = now() WHERE id = p_id;
    WHEN 'test' THEN
      UPDATE public.pathology_tests SET price = p_price, updated_at = now()
      WHERE id = p_id AND NOT is_demo AND price IS NOT DISTINCT FROM p_expected_price;
    WHEN 'package' THEN
      UPDATE public.pathology_packages SET price = p_price, updated_at = now()
      WHERE id = p_id AND NOT is_demo AND price IS NOT DISTINCT FROM p_expected_price;
    ELSE RAISE EXCEPTION 'Unknown price type.' USING ERRCODE = '22023';
  END CASE;
  IF NOT FOUND THEN RAISE EXCEPTION 'The price changed or the entry is unavailable. Reload and try again.' USING ERRCODE = '40001'; END IF;
  PERFORM public.write_website_audit('website.price_saved',
    CASE p_kind WHEN 'opd' THEN 'hospital_settings' WHEN 'test' THEN 'pathology_tests' ELSE 'pathology_packages' END,
    p_id, format('Changed price from %s to INR %s.', coalesce(p_expected_price::text, 'unset'), p_price));
END;
$$;

CREATE OR REPLACE FUNCTION public.save_website_testimonial(p_id uuid, p_data jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_name text := btrim(p_data->>'patient_name');
  v_locality text := btrim(p_data->>'locality');
  v_department text := btrim(p_data->>'department');
  v_service text := btrim(p_data->>'service_type');
  v_comment text := btrim(p_data->>'comment');
  v_public boolean := (p_data->>'is_approved')::boolean;
BEGIN
  IF NOT public.can_manage_website() THEN RAISE EXCEPTION 'Developer access is required.' USING ERRCODE = '42501'; END IF;
  IF NOT coalesce(p_id IS NOT NULL AND length(v_name) BETWEEN 2 AND 100 AND length(v_locality) BETWEEN 1 AND 100
    AND length(v_department) BETWEEN 1 AND 100 AND length(v_service) BETWEEN 1 AND 100 AND length(v_comment) BETWEEN 5 AND 2500
    AND v_public IS NOT NULL, false)
  THEN RAISE EXCEPTION 'Check the testimonial fields.' USING ERRCODE = '22023'; END IF;
  INSERT INTO public.testimonials (id, patient_name, locality, department, service_type, comment, verified_status, is_approved, website_managed)
  VALUES (p_id, v_name, v_locality, v_department, v_service, v_comment, 'Hospital testimonial', v_public, true)
  ON CONFLICT (id) DO UPDATE SET patient_name = EXCLUDED.patient_name, locality = EXCLUDED.locality, department = EXCLUDED.department,
    service_type = EXCLUDED.service_type, comment = EXCLUDED.comment, is_approved = EXCLUDED.is_approved, updated_at = now()
  WHERE public.testimonials.website_managed;
  IF NOT FOUND THEN RAISE EXCEPTION 'This testimonial is managed outside the website panel.' USING ERRCODE = '42501'; END IF;
  PERFORM public.write_website_audit('website.testimonial_saved', 'testimonials', p_id, 'Saved website testimonial.');
END;
$$;

CREATE OR REPLACE FUNCTION public.save_website_gallery_item(p_id uuid, p_path text, p_data jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_title text := btrim(p_data->>'title');
  v_alt text := btrim(p_data->>'image_alt');
  v_category text := p_data->>'category';
  v_room text := btrim(p_data->>'room_info');
  v_description text := btrim(p_data->>'description');
  v_active boolean := (p_data->>'is_active')::boolean;
  v_label text;
BEGIN
  IF NOT public.can_manage_website() THEN RAISE EXCEPTION 'Developer access is required.' USING ERRCODE = '42501'; END IF;
  v_label := CASE v_category WHEN 'chambers' THEN 'Consultation rooms' WHEN 'pathology' THEN 'Pathology lab'
    WHEN 'daycare' THEN 'Wards & special care' WHEN 'reception' THEN 'Reception & hospital' WHEN 'campus' THEN 'Hospital campus' END;
  IF NOT coalesce(p_id IS NOT NULL AND p_path ~ ('^' || p_id::text || '\.(jpg|png|webp|avif)$') AND v_label IS NOT NULL
    AND length(v_title) BETWEEN 2 AND 120 AND length(v_alt) BETWEEN 3 AND 200
    AND length(v_room) <= 120 AND length(v_description) <= 700 AND v_active IS NOT NULL, false)
  THEN RAISE EXCEPTION 'Check the image, title, description and category.' USING ERRCODE = '22023'; END IF;
  IF NOT EXISTS (SELECT FROM storage.objects WHERE bucket_id = 'website-gallery' AND name = p_path) THEN
    RAISE EXCEPTION 'Upload the gallery photo first.' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.gallery_items (id, storage_path, image_alt, title, category, category_label, room_info, description, is_active)
  VALUES (p_id, p_path, v_alt, v_title, v_category, v_label, v_room, v_description, v_active)
  ON CONFLICT (id) DO UPDATE SET image_alt = EXCLUDED.image_alt, title = EXCLUDED.title, category = EXCLUDED.category,
    category_label = EXCLUDED.category_label, room_info = EXCLUDED.room_info, description = EXCLUDED.description,
    is_active = EXCLUDED.is_active, updated_at = now()
  WHERE public.gallery_items.storage_path = EXCLUDED.storage_path;
  IF NOT FOUND THEN RAISE EXCEPTION 'This photo is managed outside the website panel.' USING ERRCODE = '42501'; END IF;
  PERFORM public.write_website_audit('website.gallery_saved', 'gallery_items', p_id, 'Saved gallery photo details.');
END;
$$;

REVOKE ALL ON FUNCTION public.save_website_information(uuid, timestamptz, jsonb),
  public.save_website_price(text, uuid, numeric, numeric), public.save_website_testimonial(uuid, jsonb),
  public.save_website_gallery_item(uuid, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_website_information(uuid, timestamptz, jsonb),
  public.save_website_price(text, uuid, numeric, numeric), public.save_website_testimonial(uuid, jsonb),
  public.save_website_gallery_item(uuid, text, jsonb) TO authenticated;

COMMIT;

-- Optional: sign in once with the dedicated Developer account to create its profile.
-- Replace the sample email, then run just this statement as a separate query:
-- UPDATE public.profiles SET role = 'developer', updated_at = now()
-- WHERE lower(email) = lower('developer@example.com') AND role = 'patient' AND is_active
-- RETURNING email, role;
