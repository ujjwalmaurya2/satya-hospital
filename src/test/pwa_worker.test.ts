import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';
import { offlinePublicPaths } from '../pwa/publicPaths';

function worker(windows: unknown[] = []) {
  const handlers = new Map<string, (event: any) => void>();
  const match = vi.fn(async (url: string) => new Response(url));
  const fetch = vi.fn(async () => { throw new Error('Network unavailable'); });
  const deleteCache = vi.fn();
  const claim = vi.fn();
  const showNotification = vi.fn();
  const skipWaiting = vi.fn();
  const openWindow = vi.fn();
  const caches = {
    open: vi.fn(async () => ({ match })),
    keys: vi.fn(async () => ['unrelated-app', 'satya-static-v4', 'satya-shell-older', 'satya-shell-previous', 'satya-shell-current']),
    delete: deleteCache,
  };
  const source = readFileSync('src/pwa/worker.js', 'utf8').replace('__SATYA_CACHE__', 'satya-shell-current')
    .replace('/* SATYA_PUBLIC_PATHS */ []', JSON.stringify(offlinePublicPaths))
    .replace('/* SATYA_PRECACHE */ []', JSON.stringify(['/index.html', '/offline.html', '/assets/index-Abcd1234.js']));
  runInNewContext(source, {
    self: {
      addEventListener: (name: string, fn: (event: any) => void) => handlers.set(name, fn),
      location: { origin: 'https://hospital.example' },
      clients: { claim, matchAll: async () => windows, openWindow },
      registration: { showNotification }, skipWaiting,
    },
    fetch, caches, URL, Response, Set,
  });
  const simulate = (name: string, event: Record<string, unknown> = {}) => {
    let settled: Promise<unknown> | undefined;
    const capture = (value: Promise<unknown>) => { settled = value; };
    handlers.get(name)?.({ ...event, waitUntil: capture, respondWith: capture });
    return settled;
  };
  return { simulate, match, fetch, deleteCache, claim, showNotification, skipWaiting, openWindow };
}

const navigation = (url: string) => ({ request: { method: 'GET', mode: 'navigate', url: 'https://hospital.example' + url } });

describe('installed app service worker', () => {
  it('uses the public shell offline and a sealed fallback on private routes', async () => {
    const { simulate } = worker();
    for (const path of ['/', '/contact', '/doctors']) {
      const result = await simulate('fetch', navigation(path)) as Response;
      expect(await result.text()).toBe('/index.html');
    }
    for (const path of ['/patient/reports', '/admin', '/lab-tests/checkout', '/book-appointment', '/?token=example']) {
      const result = await simulate('fetch', navigation(path)) as Response;
      expect(await result.text()).toBe('/offline.html');
    }
  });

  it('does not intercept API requests, PDFs, signed asset URLs or mutations', () => {
    const { simulate, fetch } = worker();
    const request = (url: string, method = 'GET') => ({ request: { method, url, headers: new Headers() } });
    expect(simulate('fetch', request('https://db.supabase.co/rest/v1/patient_profiles'))).toBeUndefined();
    expect(simulate('fetch', request('https://hospital.example/medical-documents/result.pdf'))).toBeUndefined();
    expect(simulate('fetch', request('https://hospital.example/assets/index-Abcd1234.js?signature=secret'))).toBeUndefined();
    expect(simulate('fetch', request('https://hospital.example/api/payment', 'POST'))).toBeUndefined();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('leaves unrelated caches alone and only activates an update on request', async () => {
    const { simulate, deleteCache, claim, skipWaiting } = worker();
    await simulate('activate');
    expect(deleteCache.mock.calls).toEqual([['satya-static-v4'], ['satya-shell-older']]);
    expect(claim).toHaveBeenCalledOnce();
    await simulate('message', { data: 'unrelated' });
    expect(skipWaiting).not.toHaveBeenCalled();
    await simulate('message', { data: 'SATYA_APPLY_UPDATE' });
    expect(skipWaiting).toHaveBeenCalledOnce();
  });

  it('displays hospital announcement title and body and opens safe announcement paths', async () => {
    const { simulate, showNotification, openWindow } = worker();
    await simulate('push', {
      data: {
        json: () => ({
          id: 'notice-1',
          title: 'OPD Timing Update',
          body: 'OPD consultations open at 9:30 AM tomorrow.',
          path: '/pathology-lab',
          sensitive: false,
        }),
      },
    });
    expect(showNotification).toHaveBeenCalledWith('OPD Timing Update', expect.objectContaining({
      body: 'OPD consultations open at 9:30 AM tomorrow.',
      data: { path: '/pathology-lab' },
    }));
    await simulate('notificationclick', { notification: { close: vi.fn(), data: { path: '/pathology-lab' } } });
    expect(openWindow).toHaveBeenCalledWith('https://hospital.example/pathology-lab');
  });

  it('keeps sensitive push contents off the device surface and rejects unsafe redirect paths', async () => {
    const { simulate, showNotification, openWindow } = worker();
    await simulate('push', { data: { json: () => ({ id: 'notice', sensitive: true, title: 'Never display this', body: 'Sensitive' }) } });
    expect(showNotification).toHaveBeenCalledWith('Satya Hospital', expect.objectContaining({
      body: 'A new update is available in your patient portal.',
      data: { path: '/patient/notifications' },
    }));
    await simulate('notificationclick', { notification: { close: vi.fn(), data: { path: '//outside.example' } } });
    expect(openWindow).toHaveBeenCalledWith('https://hospital.example/patient/notifications');
  });

  it('opens the inbox in the existing patient window when a phone alert is tapped', async () => {
    const focus = vi.fn();
    const navigate = vi.fn(async () => ({ focus }));
    const { simulate, openWindow } = worker([{ url: 'https://hospital.example/patient/profile', navigate }]);
    await simulate('notificationclick', { notification: { close: vi.fn() } });
    expect(navigate).toHaveBeenCalledWith('https://hospital.example/patient/notifications');
    expect(focus).toHaveBeenCalledOnce();
    expect(openWindow).not.toHaveBeenCalled();
  });
});
