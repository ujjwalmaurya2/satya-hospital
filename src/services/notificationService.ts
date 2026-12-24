import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export const announcementDestinations = [
  ['/', 'Hospital home'], ['/contact', 'Contact the hospital'], ['/book-appointment', 'Book an appointment'],
  ['/pathology-lab', 'Pathology services'], ['/patient/dashboard', 'Patient portal'],
  ['/patient/appointments', 'My appointments'], ['/patient/reports', 'Lab reports'],
] as const;

export const notificationDestinations = [...announcementDestinations, ['/patient/prescriptions', 'Prescriptions']] as const;

export type Announcement = {
  id: string; title: string; body: string; destination: string; created_at: string;
  reads: { read_at: string }[];
};

export type SendHistory = {
  id: string; title: string; body?: string; destination?: string; channel: 'inbox' | 'push'; created_at: string; created_by_name: string;
  queued: number; sending: number; accepted: number; failed: number; expired: number; unknown: number; skipped: number;
};

export type NotificationAudienceStats = {
  subscribedDevices: number;
  subscribedPatients: number;
  totalPatients: number;
  recentHourCount: number;
};

export type NotificationHistoryResponse = {
  history: SendHistory[];
  pushConfigured: boolean;
  pushSetupIssue?: string | null;
  stats?: NotificationAudienceStats | null;
};

const deviceOwner = 'satya_push_account';

function client() {
  if (!supabase) throw new Error('Notifications require a connection to the hospital database.');
  return supabase;
}

async function request<T>(body: Record<string, unknown>, timeout = 12000): Promise<T> {
  const { data, error } = await client().functions.invoke<T>('patient-notifications', { body, timeout });
  if (error) {
    const details = error instanceof FunctionsHttpError ? await error.context.json().catch(() => null) : null;
    throw new Error(details?.error || 'Could not connect to notifications. Try again.');
  }
  return data as T;
}

export const notificationService = {
  async inbox(page: number): Promise<Announcement[]> {
    const { data, error } = await client().from('patient_announcements').select('id, title, body, destination, created_at, reads:patient_announcement_reads(read_at)')
      .order('created_at', { ascending: false }).order('id').range(page * 20, page * 20 + 20);
    if (error) throw new Error('Could not load notifications. Please try again.');
    return (data ?? []) as Announcement[];
  },
  async unreadCount(): Promise<number> {
    const { data, error } = await client().from('patient_announcements').select('id, reads:patient_announcement_reads(read_at)')
      .order('created_at', { ascending: false }).limit(50);
    if (error || !data) return 0;
    return data.filter((row: { reads?: { read_at: string }[] }) => !row.reads?.length).length;
  },
  async markRead(id: string) {
    const { error } = await client().rpc('mark_patient_announcement_read', { p_id: id });
    if (error) throw new Error('Could not mark this notification as read.');
  },
  history: (page: number) => request<NotificationHistoryResponse>({ action: 'history', page }),
  publish: (input: { id: string; title: string; body: string; channel: 'inbox' | 'push'; destination: string }) =>
    request<{ id: string }>({ action: 'publish', ...input }),
  dispatch: (id: string) => request<{ batch: number; incomplete: boolean }>({ action: 'dispatch', id }, 16000),
  config: () => request<{ publicKey: string | null }>({ action: 'config' }),
};

export function pushSupported() {
  return Boolean(window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window);
}

export function needsPushInstallation() {
  // iPadOS can send a desktop-style user agent in Safari.
  const appleMobile = /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
    (/^Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  return appleMobile && !matchMedia('(display-mode: standalone)').matches &&
    (navigator as Navigator & { standalone?: boolean }).standalone !== true;
}

function readOwner() {
  try { return localStorage.getItem(deviceOwner); }
  catch { return null; }
}

async function currentSubscription() {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration('/');
  return await registration?.pushManager.getSubscription() ?? null;
}

export async function disableDevicePush() {
  const sub = await currentSubscription();
  if (!sub) { localStorage.removeItem(deviceOwner); return; }
  const remote = request({ action: 'unsubscribe', endpoint: sub.endpoint }, 3500);
  const [saved, local] = await Promise.allSettled([remote, sub.unsubscribe()]);
  if (saved.status === 'fulfilled' || local.status === 'fulfilled') localStorage.removeItem(deviceOwner);
  if (saved.status === 'rejected' && local.status === 'rejected') {
    throw new Error('Could not turn off notifications on this device. Try again when online.');
  }
}

export async function reconcileDevicePush(userId: string, publicKey?: string | null) {
  const owner = readOwner();
  if (!owner || !pushSupported()) return false;
  const sub = await currentSubscription();
  if (owner !== userId || Notification.permission !== 'granted' || !sub) {
    if (sub) await sub.unsubscribe();
    localStorage.removeItem(deviceOwner);
    return false;
  }
  const key = publicKey === undefined ? (await notificationService.config()).publicKey : publicKey;
  if (!key || !usesPushKey(sub, decodePushKey(key))) return false;
  if (navigator.onLine) await request({ action: 'subscribe', ...sub.toJSON() });
  return true;
}

function decodePushKey(publicKey: string) {
  const padded = publicKey.replaceAll('-', '+').replaceAll('_', '/');
  return Uint8Array.from(atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, '=')), char => char.charCodeAt(0));
}

function usesPushKey(subscription: PushSubscription, key: Uint8Array) {
  const previous = subscription.options.applicationServerKey;
  return !previous || (previous.byteLength === key.length && new Uint8Array(previous).every((value, index) => value === key[index]));
}

export async function preparePushRegistration(userId: string, publicKey: string) {
  const registration = await navigator.serviceWorker.getRegistration('/');
  if (!registration?.active) return null;
  const subscription = await registration.pushManager.getSubscription();
  if (subscription && (readOwner() !== userId || !usesPushKey(subscription, decodePushKey(publicKey)))) {
    await disableDevicePush();
    if (await registration.pushManager.getSubscription()) throw new Error('Could not replace the previous device subscription.');
  }
  return registration;
}

export async function enableDevicePush(userId: string, publicKey: string, registration: ServiceWorkerRegistration) {
  if (!pushSupported() || needsPushInstallation()) throw new Error('Open the installed app to enable push notifications.');
  // Start the permission request within the tap's activation, including on iOS.
  const selected = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodePushKey(publicKey) });
  try {
    await request({ action: 'subscribe', ...selected.toJSON() });
    localStorage.setItem(deviceOwner, userId);
  } catch (error) {
    await selected.unsubscribe().catch(() => {});
    throw error;
  }
  return true;
}
