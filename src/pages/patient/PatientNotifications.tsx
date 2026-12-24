import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, BellOff, CheckCheck, ChevronRight } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Button, LinkButton } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { MedicalLoader } from '../../components/common/MedicalLoader';
import { PageHeader, Panel, Segmented } from '../../components/dashboard/Dashboard';
import { prettyDate } from '../../components/patient/PatientUI';
import { useAuth } from '../../context/AuthContext';
import { InstallAppButton } from '../../pwa/Pwa';
import {
  notificationDestinations, disableDevicePush, enableDevicePush, notificationService, needsPushInstallation,
  pushSupported, preparePushRegistration, reconcileDevicePush, type Announcement,
} from '../../services/notificationService';

export function PatientNotifications() {
  const { isLiveSession, user } = useAuth();
  const [inbox, setInbox] = useState<Announcement[] | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [page, setPage] = useState(0);
  const [problem, setProblem] = useState('');
  const [pushError, setPushError] = useState('');
  const [pushKey, setPushKey] = useState<string | null>(null);
  const [pushRegistration, setPushRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [pushReady, setPushReady] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const changingPush = useRef(false);
  const [permission, setPermission] = useState<NotificationPermission>(() => pushSupported() ? Notification.permission : 'default');
  const [marking, setMarking] = useState<string | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!isLiveSession) return;
    let current = true;
    setInbox(null);
    setProblem('');
    const load = () => {
      void notificationService.inbox(page).then(rows => { if (current) { setInbox(rows); setProblem(''); } })
        .catch(error => { if (current) setProblem(error.message); });
    };
    load();
    window.addEventListener('focus', load);
    return () => { current = false; window.removeEventListener('focus', load); };
  }, [isLiveSession, page, userId]);

  useEffect(() => {
    if (!isLiveSession || !userId || !pushSupported() || needsPushInstallation()) return;
    let current = true;
    const prepare = async (publicKey: string) => {
      const registration = await preparePushRegistration(userId, publicKey);
      if (current) setPushRegistration(registration);
    };
    const refresh = () => {
      if (changingPush.current) return;
      setPermission(Notification.permission);
      void notificationService.config().then(async ({ publicKey }) => {
        if (!current || changingPush.current) return;
        setPushKey(publicKey);
        const active = await reconcileDevicePush(userId, publicKey);
        if (!current || changingPush.current) return;
        setEnabled(active);
        setPushError('');
        if (publicKey) {
          await prepare(publicKey);
          void navigator.serviceWorker.ready.then(() => {
            if (current && !changingPush.current) return prepare(publicKey);
          }).catch(() => {});
        }
      }).catch(() => {
        if (current) setPushError('Could not refresh this device’s notification setting.');
      }).finally(() => { if (current) setPushReady(true); });
    };
    refresh();
    window.addEventListener('focus', refresh);
    return () => { current = false; window.removeEventListener('focus', refresh); };
  }, [isLiveSession, userId]);

  const changePush = useCallback(async () => {
    if (!userId || changingPush.current) return;
    changingPush.current = true;
    setPushBusy(true);
    setPushError('');
    try {
      if (enabled) { await disableDevicePush(); setEnabled(false); }
      else if (pushKey && pushRegistration) setEnabled(await enableDevicePush(userId, pushKey, pushRegistration));
    } catch (error) {
      setPushError(error instanceof Error ? error.message : 'Could not update notifications on this device.');
    } finally {
      changingPush.current = false;
      setPermission(Notification.permission);
      setPushBusy(false);
    }
  }, [enabled, pushKey, pushRegistration, userId]);

  const markRead = async (id: string) => {
    if (marking) return;
    setMarking(id);
    setProblem('');
    try {
      await notificationService.markRead(id);
      setInbox(rows => rows?.map(row => row.id === id ? { ...row, reads: [{ read_at: new Date().toISOString() }] } : row) ?? null);
      window.dispatchEvent(new CustomEvent('satya:notifications-updated'));
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'Could not mark this notification as read.');
    } finally { setMarking(null); }
  };

  const unreadItems = useMemo(() => (inbox ?? []).slice(0, 20).filter(row => !row.reads?.length), [inbox]);
  const visibleItems = useMemo(() => {
    const pageRows = (inbox ?? []).slice(0, 20);
    return filter === 'unread' ? pageRows.filter(row => !row.reads?.length) : pageRows;
  }, [inbox, filter]);

  const markAllRead = async () => {
    if (marking || unreadItems.length === 0) return;
    setMarking('all');
    setProblem('');
    try {
      const ids = unreadItems.map(item => item.id);
      const results = await Promise.allSettled(ids.map(id => notificationService.markRead(id)));
      const now = new Date().toISOString();
      const succeeded = new Set(ids.filter((_, index) => results[index]?.status === 'fulfilled'));
      if (succeeded.size > 0) {
        setInbox(rows => rows?.map(row => succeeded.has(row.id) ? { ...row, reads: [{ read_at: now }] } : row) ?? null);
        window.dispatchEvent(new CustomEvent('satya:notifications-updated'));
      }
      if (results.some(result => result.status === 'rejected')) {
        setProblem('Some notifications could not be marked as read. Please try again.');
      }
    } finally {
      setMarking(null);
    }
  };

  if (!isLiveSession) return <Alert type="info">Sign in to your patient account to read hospital notifications.</Alert>;

  return (
    <div className="space-y-5">
      <PageHeader title="Notifications" description="Hospital announcements and updates for your patient account." />
      <Panel title="Device notifications">
        <p className="mb-3 text-sm text-ink-700">Get alerts directly on this device when Satya Hospital shares announcements or updates. Tap any alert to open it here.</p>
        {pushError && <Alert type="error" className="mb-3">{pushError}</Alert>}
        {needsPushInstallation() ? <div className="flex flex-wrap items-center gap-3"><p className="text-sm text-ink-600">Add Satya Hospital to your Home Screen and open it from there to enable notifications.</p><InstallAppButton /></div>
          : !pushSupported() ? <p className="text-sm text-ink-600">Device notifications are unavailable in this browser. Updates still appear below.</p>
          : permission === 'denied' ? <p className="text-sm text-ink-600">Notifications are blocked. Allow them in your device or browser settings, then reopen the app.</p>
          : !pushReady ? <p className="text-sm text-ink-600">Checking availability…</p>
          : !pushKey && !enabled ? <p className="text-sm text-ink-600">Device notifications are not configured yet. You can read updates below.</p>
          : !pushRegistration && !enabled ? <p className="text-sm text-ink-600">Getting this device ready. If this continues, reload the app.</p>
          : <Button size="sm" variant={enabled ? 'outline' : 'primary'} isLoading={pushBusy} loadingText="Updating…" onClick={changePush}
              leftIcon={enabled ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}>
              {enabled ? 'Disable device notifications' : 'Enable notifications'}
            </Button>}
      </Panel>
      {problem && <Alert type="error">{problem}</Alert>}
      <Panel
        title="Inbox"
        actions={
          unreadItems.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              disabled={Boolean(marking)}
              isLoading={marking === 'all'}
              leftIcon={<CheckCheck className="h-4 w-4" />}
              onClick={() => void markAllRead()}
            >
              Mark all read
            </Button>
          )
        }
        flush
      >
        {inbox && inbox.length > 0 && (
          <div className="border-b border-line px-5 py-3">
            <Segmented
              value={filter}
              onChange={setFilter}
              layoutId="patient-notif-filter"
              label="Filter notifications"
              items={[
                { id: 'all', label: 'All', count: Math.min(20, inbox.length) },
                { id: 'unread', label: 'Unread', count: unreadItems.length },
              ]}
            />
          </div>
        )}
        {inbox === null && !problem && <MedicalLoader label="Loading notifications…" />}
        {inbox?.length === 0 && <EmptyState title="No notifications yet" description="Hospital announcements will appear here." icon={<Bell className="h-5 w-5" />} />}
        {inbox && inbox.length > 0 && visibleItems.length === 0 && (
          <p className="px-5 py-8 text-center text-sm text-ink-500">All notifications on this page are marked read.</p>
        )}
        {visibleItems.length > 0 && <ul className="divide-y divide-line">
          {visibleItems.map(note => {
            const unread = !note.reads?.length;
            const destination = notificationDestinations.find(([url]) => url === note.destination);
            return <li key={note.id} className="space-y-2 px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-ink-900">{note.title}</h3>
                {unread && <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-900">Unread</span>}
                <time dateTime={note.created_at} className="text-xs text-ink-600">{prettyDate(note.created_at, { dateStyle: 'medium', timeStyle: 'short' })}</time>
              </div>
              <p className="whitespace-pre-wrap break-words text-sm text-ink-700">{note.body}</p>
              <div className="flex flex-wrap gap-2">
                {destination && <LinkButton size="sm" variant="soft" to={destination[0]} rightIcon={<ChevronRight className="h-4 w-4" />}>{destination[1]}</LinkButton>}
                {unread && <Button size="sm" variant="ghost" disabled={Boolean(marking)} onClick={() => void markRead(note.id)}>Mark as read</Button>}
              </div>
            </li>;
          })}
        </ul>}
        {(page > 0 || (inbox?.length ?? 0) > 20) && <div className="flex justify-between border-t border-line p-3">
          <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(n => n - 1)}>Previous</Button>
          <Button size="sm" variant="outline" disabled={(inbox?.length ?? 0) <= 20} onClick={() => setPage(n => n + 1)}>Next</Button>
        </div>}
      </Panel>
    </div>
  );
}
