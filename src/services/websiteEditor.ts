import { supabase } from '../lib/supabase';
import { GALLERY_BUCKET, GALLERY_FILE_LIMIT, GALLERY_PHOTO_TYPES } from '../lib/websiteContent';

export interface WebsiteSettings {
  id: string;
  updated_at: string;
  hospital_name: string;
  address: string;
  phone: string;
  emergency_phone: string;
  email: string;
  notice_banner: string | null;
  consultation_fee: number | null;
  website_copy: Record<string, string>;
}

export interface WebsiteTestimonial {
  id: string;
  patient_name: string;
  locality: string;
  department: string;
  service_type: string;
  comment: string;
  is_approved: boolean;
}

export interface WebsitePhoto {
  id: string;
  storage_path: string;
  title: string;
  image_alt: string;
  category: string;
  room_info: string;
  description: string;
  is_active: boolean;
}

export interface WebsitePrice {
  id: string;
  name: string;
  price: number | null;
  kind: 'opd' | 'test' | 'package';
}

function client() {
  if (!supabase) throw new Error('Connect this project to Supabase to manage website content.');
  return supabase;
}

async function call(name: string, input: Record<string, unknown>) {
  const { error } = await client().rpc(name, input);
  if (error) throw new Error(error.message);
}

export const websiteEditor = {
  async settings(): Promise<WebsiteSettings> {
    const { data, error } = await client().from('hospital_settings')
      .select('id, updated_at, hospital_name, address, phone, emergency_phone, email, notice_banner, consultation_fee, website_copy')
      .order('updated_at', { ascending: false }).limit(1).single();
    if (error) throw new Error(error.message);
    return data;
  },

  async saveInformation(settings: WebsiteSettings) {
    await call('save_website_information', {
      p_id: settings.id, p_updated_at: settings.updated_at,
      p_info: {
        hospitalName: settings.hospital_name, address: settings.address,
        phone: settings.phone, emergencyPhone: settings.emergency_phone,
        email: settings.email, noticeBanner: settings.notice_banner || '', copy: settings.website_copy,
      },
    });
  },

  async labPrices(): Promise<WebsitePrice[]> {
    const db = client();
    const [tests, packages] = await Promise.all([
      db.from('pathology_tests').select('id, name, price').eq('is_demo', false).order('name'),
      db.from('pathology_packages').select('id, name, price').eq('is_demo', false).order('name'),
    ]);
    if (tests.error) throw new Error(tests.error.message);
    if (packages.error) throw new Error(packages.error.message);
    return [
      ...tests.data.map(row => ({ ...row, kind: 'test' as const, price: Number(row.price) })),
      ...packages.data.map(row => ({ ...row, kind: 'package' as const, price: Number(row.price) })),
    ];
  },

  savePrice(item: WebsitePrice, value: number) {
    return call('save_website_price', { p_kind: item.kind, p_id: item.id, p_price: value, p_expected_price: item.price });
  },

  async testimonials(): Promise<WebsiteTestimonial[]> {
    const { data, error } = await client().from('testimonials')
      .select('id, patient_name, locality, department, service_type, comment, is_approved')
      .eq('website_managed', true).order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  },

  saveTestimonial(data: WebsiteTestimonial) {
    return call('save_website_testimonial', { p_id: data.id, p_data: data });
  },

  async photos(): Promise<WebsitePhoto[]> {
    const { data, error } = await client().from('gallery_items')
      .select('id, storage_path, title, image_alt, category, room_info, description, is_active')
      .not('storage_path', 'is', null).order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  },

  photoUrl(path: string) {
    return client().storage.from(GALLERY_BUCKET).getPublicUrl(path).data.publicUrl;
  },

  async uploadPhoto(id: string, file: File) {
    const extension = GALLERY_PHOTO_TYPES[file.type];
    if (!extension || file.size < 1 || file.size > GALLERY_FILE_LIMIT) {
      throw new Error('Choose a JPG, PNG, WebP or AVIF photo up to 5 MB.');
    }
    const path = id + '.' + extension;
    const { error } = await client().storage.from(GALLERY_BUCKET).upload(path, file, { contentType: file.type, cacheControl: '31536000' });
    if (error) throw new Error(error.message);
    return path;
  },

  savePhoto(data: WebsitePhoto) {
    return call('save_website_gallery_item', { p_id: data.id, p_path: data.storage_path, p_data: data });
  },
};
