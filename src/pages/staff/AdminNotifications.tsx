import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Copy,
  Inbox,
  RefreshCw,
  Search,
  Send,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { MedicalLoader } from '../../components/common/MedicalLoader';
import { Modal } from '../../components/common/Modal';
import { PageHeader, Panel, Segmented, StatCard } from '../../components/dashboard/Dashboard';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/cn';
import {
  announcementDestinations,
  notificationService,
  type NotificationAudienceStats,
  type SendHistory,
} from '../../services/notificationService';

const initialDraft = { title: '', body: '', destination: '/patient/dashboard', channel: 'inbox' as 'inbox' | 'push' };
const MAX_TITLE = 80;
const MAX_BODY = 300;
const HOURLY_QUOTA = 3;

const TEMPLATES = [
  {
    id: 'opd',
    label: 'OPD timing update',
    title: 'OPD Timing Update · Satya Hospital',
    body: 'OPD consultations begin at 09:30 AM. Please check in at Reception with your token before your turn.',
    destination: '/patient/appointments',
  },
  {
    id: 'tuesday-sugar',
    label: 'Tuesday free sugar test',
    title: 'Free Tuesday Sugar Checkup',
    body: 'Each Tuesday at Satya Pathology Lab: FBS & PPBS blood sugar tests are free for visiting patients.',
    destination: '/pathology-lab',
  },
  {
    id: 'holiday',
    label: 'Holiday / emergency notice',
    title: 'Hospital OPD Schedule Notice',
    body: 'Scheduled OPD is closed tomorrow. 24×7 Emergency, NICU/PICU and Pathology services remain open.',
    destination: '/contact',
  },
  {
    id: 'reports',
    label: 'Online reports ready',
    title: 'View Lab Reports & Prescriptions Online',
    body: 'Verified pathology reports and doctor-signed prescriptions can be downloaded anytime from your patient portal.',
    destination: '/patient/reports',
  },
] as const;

const SETUP_ISSUE_HELP: Record<string, string> = {
  VAPID_PUBLIC_KEY_FORMAT: 'VAPID_PUBLIC_KEY must be an 87-character base64url P-256 public key.',
  VAPID_PRIVATE_KEY_FORMAT: 'VAPID_PRIVATE_KEY must be a 43-character base64url P-256 private key.',
  VAPID_KEYS_INVALID_OR_MISMATCHED: 'VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY do not form a valid P-256 pair.',
  VAPID_SUBJECT_FORMAT: 'VAPID_SUBJECT must be a valid mailto:email@domain or HTTPS URL.',
};

type HistoryFilter = 'all' | 'push' | 'inbox' | 'queued';

export function AdminNotifications() {
  const { isLiveSession } = useAuth();
  const [draft, setDraft] = useState(initialDraft);
  const [history, setHistory] = useState<SendHistory[] | null>(null);
  const [stats, setStats] = useState<NotificationAudienceStats | null>(null);
  const [page, setPage] = useState(0);
  const [ready, setReady] = useState(false);
  const [setupIssue, setSetupIssue] = useState<string | null>(null);
  const [problem, setProblem] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const lock = useRef(false);
  const pendingId = useRef('');

  const load = useCallback(async (quiet = false) => {
    if (!isLiveSession) return;
    if (!quiet) setRefreshing(true);
    try {
      const records = await notificationService.history(page);
      setHistory(records.history);
      setReady(records.pushConfigured);
      setSetupIssue(records.pushSetupIssue ?? null);
      if (records.stats !== undefined) setStats(records.stats ?? null);
      if (records.pushConfigured && !pendingId.current) {
        setDraft(current => !current.title && !current.body ? { ...current, channel: 'push' } : current);
      }
    } catch (error) {
      if (!quiet) {
        setProblem(error instanceof Error ? error.message : 'Could not load notification history.');
      }
    } finally {
      if (!quiet) setRefreshing(false);
    }
  }, [isLiveSession, page]);

  useEffect(() => {
    void load();
  }, [load]);

  // Auto-poll live delivery counts while any push batch is queued or actively sending.
  const hasInFlightPush = Boolean(history?.some(item => item.channel === 'push' && (item.queued > 0 || item.sending > 0)));
  useEffect(() => {
    if (!isLiveSession || !hasInFlightPush) return;
    let ticks = 0;
    const timer = window.setInterval(() => {
      ticks += 1;
      void load(true);
      if (ticks >= 12) window.clearInterval(timer);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [isLiveSession, hasInFlightPush, load]);

  const dispatch = async (id: string) => {
    for (let batches = 0; batches < 25; batches += 1) {
      const result = await notificationService.dispatch(id);
      if (result.incomplete) throw new Error('Some provider results are unknown. Review the history before continuing.');
      if (!result.batch) return;
    }
    throw new Error('More devices are queued. Use Resume push in history to continue.');
  };

  const send = async (resumeId?: string) => {
    if (!isLiveSession || lock.current) return;
    lock.current = true;
    setSending(true);
    setProblem('');
    setConfirmation('');
    let published = false;
    try {
      if (resumeId) {
        await dispatch(resumeId);
        setConfirmation('Completed the queued push attempts. Delivery outcomes updated below.');
      } else {
        const id = (pendingId.current ||= crypto.randomUUID());
        const push = draft.channel === 'push';
        await notificationService.publish({
          id,
          ...draft,
          title: draft.title.trim(),
          body: draft.body.trim(),
        });
        published = true;

        // Reload right away and drain any remaining queued devices (>10 or pending worker) automatically.
        const fresh = await notificationService.history(page).catch(() => null);
        const created = fresh?.history.find(entry => entry.id === id);
        if (push && created && created.queued > 0) {
          await dispatch(id).catch(() => {});
        }

        setDraft({ ...initialDraft, channel: ready ? 'push' : 'inbox' });
        pendingId.current = '';
        setPreviewOpen(false);
        setConfirmation(
          push
            ? 'Announcement published to patient inboxes and pushed to opted-in devices.'
            : 'Announcement published to the patient portal inbox.'
        );
      }
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Could not complete the request.';
      setProblem((published ? 'The in-app announcement was published. ' : '') + detail);
    } finally {
      await load();
      setSending(false);
      lock.current = false;
    }
  };

  const applyTemplate = (tpl: (typeof TEMPLATES)[number]) => {
    pendingId.current = '';
    setProblem('');
    setDraft(current => ({
      ...current,
      title: tpl.title,
      body: tpl.body,
      destination: tpl.destination,
    }));
  };

  const reuseAnnouncement = (entry: SendHistory) => {
    pendingId.current = '';
    setProblem('');
    setConfirmation('');
    setDraft({
      title: entry.title,
      body: entry.body ?? '',
      destination: entry.destination && announcementDestinations.some(([u]) => u === entry.destination)
        ? entry.destination
        : '/patient/dashboard',
      channel: ready && entry.channel === 'push' ? 'push' : entry.channel === 'inbox' ? 'inbox' : (ready ? 'push' : 'inbox'),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const titleTrimmed = draft.title.trim();
  const bodyTrimmed = draft.body.trim();
  const selectedDestLabel = announcementDestinations.find(([url]) => url === draft.destination)?.[1] ?? 'Patient portal';
  const quotaUsed = stats?.recentHourCount ?? 0;
  const quotaExhausted = stats !== null && quotaUsed >= HOURLY_QUOTA;

  const filteredHistory = useMemo(() => {
    if (!history) return [];
    const q = searchQuery.trim().toLowerCase();
    return history.slice(0, 20).filter(entry => {
      if (filter === 'push' && entry.channel !== 'push') return false;
      if (filter === 'inbox' && entry.channel !== 'inbox') return false;
      if (filter === 'queued' && !(entry.queued > 0 || entry.sending > 0)) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        (entry.body ?? '').toLowerCase().includes(q) ||
        entry.created_by_name.toLowerCase().includes(q)
      );
    });
  }, [history, filter, searchQuery]);

  const filterCounts = useMemo(() => {
    const items = history?.slice(0, 20) ?? [];
    return {
      all: items.length,
      push: items.filter(i => i.channel === 'push').length,
      inbox: items.filter(i => i.channel === 'inbox').length,
      queued: items.filter(i => i.queued > 0 || i.sending > 0).length,
    };
  }, [history]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration · Broadcast & Push"
        title="Patient notifications"
        description="Send hospital updates directly to patient portal inboxes and opted-in mobile or desktop devices."
        actions={
          <Button
            size="sm"
            variant="outline"
            disabled={!isLiveSession || refreshing}
            isLoading={refreshing}
            loadingText="Refreshing…"
            onClick={() => { setProblem(''); void load(); }}
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            Refresh status
          </Button>
        }
      />

      {!isLiveSession && (
        <Alert type="warning" title="Live Super Admin sign-in required">
          Sign in with an active Super Admin Supabase account to publish notifications and inspect subscribed patient devices. Preview below works locally for drafting.
        </Alert>
      )}

      {isLiveSession && !ready && (
        <Alert type="warning" title="Web Push is not ready on Edge Function">
          {setupIssue
            ? `${SETUP_ISSUE_HELP[setupIssue] ?? `Push setup issue: ${setupIssue}`} In-app inbox announcements still work.`
            : 'VAPID keys are missing or invalid in Supabase Edge Function secrets. You can still publish in-app inbox announcements.'}
        </Alert>
      )}

      {problem && !previewOpen && <Alert type="error">{problem}</Alert>}
      {confirmation && <Alert type="success">{confirmation}</Alert>}

      {/* Audience & Delivery Readiness KPIs */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <StatCard
          label="Push gateway"
          value={!isLiveSession ? 'Offline' : ready ? 'Active' : 'Inbox only'}
          hint={!isLiveSession ? 'Requires live sign-in' : ready ? 'VAPID keys verified' : (setupIssue || 'Configure VAPID secrets')}
          tone={ready ? 'leaf' : 'warning'}
          icon={<BellRing className="h-4 w-4" />}
        />
        <StatCard
          label="Subscribed devices"
          value={stats ? stats.subscribedDevices : '—'}
          hint={stats ? `Across ${stats.subscribedPatients} opted-in patient${stats.subscribedPatients === 1 ? '' : 's'}` : 'Opted-in browsers / PWAs'}
          tone="brand"
          icon={<Smartphone className="h-4 w-4" />}
        />
        <StatCard
          label="Patient accounts"
          value={stats ? stats.totalPatients : '—'}
          hint="Always receive in-app inbox updates"
          tone="ink"
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Hourly quota"
          value={stats ? `${quotaUsed} / ${HOURLY_QUOTA}` : `— / ${HOURLY_QUOTA}`}
          hint={quotaExhausted ? 'Wait for oldest broadcast to expire (1 hr)' : 'Broadcasts sent in last 60 min'}
          tone={quotaExhausted ? 'danger' : 'leaf'}
          icon={<Clock className="h-4 w-4" />}
        />
      </div>

      {/* Composer + Live Preview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Panel
          className="lg:col-span-7"
          title="Compose hospital announcement"
          description="Keep patient names, clinical reports, and payment amounts out of public broadcasts."
        >
          <div className="space-y-5">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-500">
                <Sparkles className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" /> Quick templates
              </p>
              <div className="flex flex-wrap gap-2">
                {TEMPLATES.map(tpl => (
                  <button
                    key={tpl.id}
                    type="button"
                    disabled={sending}
                    onClick={() => applyTemplate(tpl)}
                    className="rounded-full border border-line bg-ink-50/70 px-3 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-900 cursor-pointer disabled:opacity-50"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <form
              className="space-y-4"
              onSubmit={e => {
                e.preventDefault();
                setProblem('');
                setPreviewOpen(true);
              }}
            >
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label htmlFor="admin-notif-title" className="field-label mb-0">Notification title</label>
                  <span className={cn('text-xs tabular-nums', draft.title.length >= MAX_TITLE ? 'text-warning-700 font-semibold' : 'text-ink-400')}>
                    {draft.title.length}/{MAX_TITLE}
                  </span>
                </div>
                <input
                  id="admin-notif-title"
                  className="field-control"
                  required
                  maxLength={MAX_TITLE}
                  placeholder="e.g. OPD Timing Update · Satya Hospital"
                  value={draft.title}
                  disabled={sending}
                  onChange={e => { pendingId.current = ''; setDraft({ ...draft, title: e.target.value }); }}
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label htmlFor="admin-notif-body" className="field-label mb-0">Message body</label>
                  <span className={cn('text-xs tabular-nums', draft.body.length >= MAX_BODY ? 'text-warning-700 font-semibold' : 'text-ink-400')}>
                    {draft.body.length}/{MAX_BODY}
                  </span>
                </div>
                <textarea
                  id="admin-notif-body"
                  className="field-control min-h-28 resize-y"
                  required
                  maxLength={MAX_BODY}
                  placeholder="Write a clear message patients will see on their phone notification and in their portal inbox..."
                  value={draft.body}
                  disabled={sending}
                  onChange={e => { pendingId.current = ''; setDraft({ ...draft, body: e.target.value }); }}
                />
              </div>

              <fieldset className="space-y-2">
                <legend className="field-label">Delivery channel</legend>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label
                    className={cn(
                      'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-sm transition-colors',
                      !ready && 'cursor-not-allowed opacity-60',
                      draft.channel === 'push' ? 'border-brand-500 bg-brand-50/70' : 'border-line bg-white hover:border-ink-200'
                    )}
                  >
                    <input
                      type="radio"
                      name="notif-channel"
                      className="mt-0.5 accent-brand-700"
                      disabled={!ready || sending}
                      checked={draft.channel === 'push'}
                      onChange={() => { pendingId.current = ''; setDraft({ ...draft, channel: 'push' }); }}
                    />
                    <span>
                      <span className="flex items-center gap-1.5 font-semibold text-ink-900">
                        <BellRing className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                        Inbox + Push notification
                      </span>
                      <span className="mt-0.5 block text-xs text-ink-600">
                        Shows this title &amp; message on opted-in phones and saves to patient inboxes.
                      </span>
                    </span>
                  </label>

                  <label
                    className={cn(
                      'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-sm transition-colors',
                      draft.channel === 'inbox' ? 'border-brand-500 bg-brand-50/70' : 'border-line bg-white hover:border-ink-200'
                    )}
                  >
                    <input
                      type="radio"
                      name="notif-channel"
                      className="mt-0.5 accent-brand-700"
                      disabled={sending}
                      checked={draft.channel === 'inbox'}
                      onChange={() => { pendingId.current = ''; setDraft({ ...draft, channel: 'inbox' }); }}
                    />
                    <span>
                      <span className="flex items-center gap-1.5 font-semibold text-ink-900">
                        <Inbox className="h-3.5 w-3.5 text-ink-700" aria-hidden="true" />
                        Patient inbox only
                      </span>
                      <span className="mt-0.5 block text-xs text-ink-600">
                        Visible inside the portal without triggering device lock-screen alerts.
                      </span>
                    </span>
                  </label>
                </div>
              </fieldset>

              <div>
                <label htmlFor="admin-notif-dest" className="field-label">Open page when tapped</label>
                <select
                  id="admin-notif-dest"
                  className="field-control"
                  value={draft.destination}
                  disabled={sending}
                  onChange={e => { pendingId.current = ''; setDraft({ ...draft, destination: e.target.value }); }}
                >
                  {announcementDestinations.map(([url, label]) => (
                    <option key={url} value={url}>{label} ({url})</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={sending || (!draft.title && !draft.body)}
                  onClick={() => {
                    pendingId.current = '';
                    setDraft({ ...initialDraft, channel: ready ? 'push' : 'inbox' });
                  }}
                >
                  Clear draft
                </Button>
                <Button
                  type="submit"
                  disabled={!isLiveSession || !titleTrimmed || !bodyTrimmed || sending || quotaExhausted}
                  leftIcon={<Send className="h-4 w-4" />}
                >
                  {quotaExhausted ? 'Hourly limit reached' : 'Review & send'}
                </Button>
              </div>
            </form>
          </div>
        </Panel>

        {/* Live Previews */}
        <Panel
          className="lg:col-span-5"
          title="Live patient preview"
          description="Exact preview of how patients will see this notification."
        >
          <div className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-ink-500">Device push alert</span>
                <Badge size="sm" variant={draft.channel === 'push' ? 'lime-green' : 'neutral'}>
                  {draft.channel === 'push' ? 'Will push to devices' : 'Skipped (Inbox only)'}
                </Badge>
              </div>
              <div
                className={cn(
                  'rounded-2xl bg-ink-900 p-4 text-white shadow-card transition-opacity',
                  draft.channel === 'inbox' && 'opacity-50'
                )}
              >
                <div className="flex items-start gap-3">
                  <img src="/icon-192.png" alt="" className="h-10 w-10 shrink-0 rounded-xl bg-white p-1" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-white/60">
                      <span className="font-medium text-brand-200">satyahospital · now</span>
                      <span>{selectedDestLabel}</span>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-semibold text-white">
                      {titleTrimmed || 'Notification title appears here'}
                    </p>
                    <p className="mt-0.5 line-clamp-3 whitespace-pre-wrap break-words text-xs leading-relaxed text-white/80">
                      {bodyTrimmed || 'Your announcement message will appear cleanly on patient phones and desktops.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-ink-500">Patient portal inbox</span>
                <Badge size="sm" variant="sky-blue">Always delivered</Badge>
              </div>
              <div className="rounded-2xl border border-line bg-ink-50/40 p-4 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-ink-900">
                    {titleTrimmed || 'Notification title'}
                  </h3>
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-900">Unread</span>
                  <span className="text-xs text-ink-500">Just now</span>
                </div>
                <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-ink-700">
                  {bodyTrimmed || 'Patients can view the full message and follow your selected action button inside Notifications.'}
                </p>
                <div className="pt-1">
                  <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
                    {selectedDestLabel} →
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-ink-50/50 p-3 text-xs text-ink-600 leading-relaxed">
              <p className="font-semibold text-ink-800">Privacy rule</p>
              <p className="mt-0.5">
                Broadcast announcements show your exact title &amp; message on devices. Automated prescription &amp; lab report alerts stay masked on lock screens for patient privacy.
              </p>
            </div>
          </div>
        </Panel>
      </div>

      {/* History & Delivery Analytics */}
      <Panel
        title="Notification history & delivery logs"
        description={
          hasInFlightPush
            ? 'Live updating queued/sending push batches…'
            : 'Accepted means the browser push provider accepted the notification for delivery.'
        }
        actions={
          <Button
            size="sm"
            variant="outline"
            disabled={!isLiveSession || refreshing}
            onClick={() => { setProblem(''); void load(); }}
            leftIcon={<RefreshCw className={cn('h-4 w-4', hasInFlightPush && 'animate-spin')} />}
          >
            Refresh
          </Button>
        }
        flush
      >
        <div className="flex flex-col gap-3 border-b border-line px-5 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <Segmented
            value={filter}
            onChange={setFilter}
            layoutId="admin-notif-filter"
            label="Filter sent notifications"
            items={[
              { id: 'all', label: 'All', count: filterCounts.all },
              { id: 'push', label: 'Push + Inbox', count: filterCounts.push },
              { id: 'inbox', label: 'Inbox only', count: filterCounts.inbox },
              { id: 'queued', label: 'Queued', count: filterCounts.queued },
            ]}
          />
          <div className="relative lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
            <label htmlFor="admin-notif-search" className="sr-only">Search history</label>
            <input
              id="admin-notif-search"
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search title, message, or sender"
              className="field-control h-9 py-0 pl-9 text-[13px]"
            />
          </div>
        </div>

        {!isLiveSession ? (
          <p className="p-6 text-sm text-ink-500">Sign in with an active Super Admin account to view notification history.</p>
        ) : history === null && !problem ? (
          <div className="p-8"><MedicalLoader label="Loading notification history…" /></div>
        ) : filteredHistory.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-600">
            {history?.length === 0 ? 'No announcements sent yet.' : 'No announcements match this filter.'}
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {filteredHistory.map(entry => {
              const totalTargeted = entry.accepted + entry.failed + entry.expired + entry.unknown + entry.sending + entry.queued + entry.skipped;
              const destLabel = announcementDestinations.find(([url]) => url === entry.destination)?.[1];
              const pct = totalTargeted > 0 ? Math.round((entry.accepted / totalTargeted) * 100) : 0;
              return (
                <li className="space-y-2.5 px-5 py-4 sm:px-6" key={entry.id}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-ink-900">{entry.title}</p>
                        <Badge size="sm" variant={entry.channel === 'push' ? 'medical-blue' : 'neutral'}>
                          {entry.channel === 'push' ? 'Inbox + Push' : 'Inbox only'}
                        </Badge>
                        {destLabel && <Badge size="sm" variant="sky-blue">{destLabel}</Badge>}
                        {entry.queued > 0 && <Badge size="sm" variant="warning" dot>{entry.queued} queued</Badge>}
                      </div>
                      {entry.body && (
                        <p className="mt-1 whitespace-pre-wrap break-words text-[13px] text-ink-700">{entry.body}</p>
                      )}
                      <p className="mt-1 text-xs text-ink-500">
                        {new Date(entry.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })}
                        {' · '}Sent by {entry.created_by_name}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<Copy className="h-3.5 w-3.5" />}
                        onClick={() => reuseAnnouncement(entry)}
                      >
                        Reuse
                      </Button>
                      {entry.queued > 0 && (
                        <Button
                          size="sm"
                          variant="accent"
                          isLoading={sending}
                          loadingText="Sending…"
                          disabled={sending || !ready}
                          onClick={() => void send(entry.id)}
                        >
                          Resume push
                        </Button>
                      )}
                    </div>
                  </div>

                  {entry.channel === 'push' && (
                    <div className="rounded-xl border border-line bg-ink-50/40 p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-ink-600">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="inline-flex items-center gap-1 font-semibold text-leaf-800">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Accepted {entry.accepted}
                          </span>
                          {entry.queued > 0 && <span className="text-warning-700 font-medium">Queued {entry.queued}</span>}
                          {entry.sending > 0 && <span className="text-brand-700 font-medium">Sending {entry.sending}</span>}
                          {entry.failed > 0 && <span className="text-danger-700 font-medium">Failed {entry.failed}</span>}
                          {entry.expired > 0 && <span className="text-ink-600">Expired (cleaned) {entry.expired}</span>}
                          {entry.unknown > 0 && <span className="text-warning-700">Unknown {entry.unknown}</span>}
                          {entry.skipped > 0 && <span className="text-ink-500">Skipped {entry.skipped}</span>}
                          {totalTargeted === 0 && <span className="text-ink-500">No opted-in devices at time of send</span>}
                        </div>
                        {totalTargeted > 0 && (
                          <span className="font-mono font-semibold text-ink-700">{pct}% accepted</span>
                        )}
                      </div>
                      {totalTargeted > 0 && (
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100">
                          <div
                            className="h-full rounded-full bg-leaf-600 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {(page > 0 || (history?.length ?? 0) > 20) && (
          <div className="flex items-center justify-between border-t border-line p-4 sm:px-6">
            <Button size="sm" variant="outline" disabled={page === 0 || sending} onClick={() => setPage(n => n - 1)}>Previous</Button>
            <span className="text-xs text-ink-500">Page {page + 1}</span>
            <Button size="sm" variant="outline" disabled={(history?.length ?? 0) <= 20 || sending} onClick={() => setPage(n => n + 1)}>Next</Button>
          </div>
        )}
      </Panel>

      <Modal
        isOpen={previewOpen}
        onClose={() => { if (!sending) setPreviewOpen(false); }}
        title="Confirm & publish announcement"
        description={
          draft.channel === 'push'
            ? `Sends to all patient inboxes and pushes to ${stats ? `${stats.subscribedDevices} opted-in device${stats.subscribedDevices === 1 ? '' : 's'}` : 'opted-in devices'}.`
            : 'Posts to patient portal inboxes only (no device push).'
        }
      >
        <div className="space-y-4 text-sm text-ink-700">
          <div className="rounded-2xl border border-line bg-ink-50/50 p-4 space-y-1.5">
            <p className="font-semibold text-ink-900">{titleTrimmed}</p>
            <p className="whitespace-pre-wrap break-words text-ink-700">{bodyTrimmed}</p>
            <p className="pt-1 text-xs text-ink-500">
              Destination on tap: <strong className="text-ink-800">{selectedDestLabel}</strong> ({draft.destination})
            </p>
          </div>
          {problem && <Alert type="error">{problem}</Alert>}
          <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
            <Button variant="ghost" disabled={sending} onClick={() => setPreviewOpen(false)}>Back to edit</Button>
            <Button isLoading={sending} loadingText="Publishing…" leftIcon={<Send className="h-4 w-4" />} onClick={() => void send()}>
              Send now
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
