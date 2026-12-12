import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, RefreshCw } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { MedicalLoader } from '../../components/common/MedicalLoader';
import { Modal } from '../../components/common/Modal';
import { PageHeader, Panel } from '../../components/dashboard/Dashboard';
import { useAuth } from '../../context/AuthContext';
import { announcementDestinations, notificationService, type SendHistory } from '../../services/notificationService';

const initialDraft = { title: '', body: '', destination: '/patient/dashboard', channel: 'inbox' as 'inbox' | 'push' };

export function AdminNotifications() {
  const { isLiveSession } = useAuth();
  const [draft, setDraft] = useState(initialDraft);
  const [history, setHistory] = useState<SendHistory[] | null>(null);
  const [page, setPage] = useState(0);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [preview, setPreview] = useState(false);
  const [sending, setSending] = useState(false);
  const lock = useRef(false);
  const pendingId = useRef('');

  const load = useCallback(async () => {
    if (!isLiveSession) return;
    try {
      const records = await notificationService.history(page);
      setHistory(records.history);
      setReady(records.pushConfigured);
      if (records.pushConfigured && !pendingId.current) {
        setDraft(current => !current.title && !current.body ? { ...current, channel: 'push' } : current);
      }
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'Could not load notification history.');
    }
  }, [isLiveSession, page]);
  useEffect(() => { void load(); }, [load]);

  const dispatch = async (id: string) => {
    // Each short server request claims a disjoint batch. History can resume unsent batches after an interruption.
    for (let batches = 0; batches < 100; batches += 1) {
      const result = await notificationService.dispatch(id);
      if (result.incomplete) throw new Error('Some provider results are unknown. Review the history before continuing.');
      if (!result.batch) return;
    }
    throw new Error('More devices are queued. Use Resume push in history to continue.');
  };

  const send = async (resume?: string) => {
    if (lock.current) return;
    lock.current = true;
    setSending(true);
    setProblem('');
    setConfirmation('');
    let published = false;
    try {
      if (resume) {
        await dispatch(resume);
        setConfirmation('Completed the queued push attempts. Check provider outcomes in history.');
      } else {
        pendingId.current ||= crypto.randomUUID();
        await notificationService.publish({ id: pendingId.current, ...draft, title: draft.title.trim(), body: draft.body.trim() });
        published = true;
        const push = draft.channel === 'push';
        setDraft({ ...initialDraft, channel: ready ? 'push' : 'inbox' });
        pendingId.current = '';
        setPreview(false);
        setConfirmation(push ? 'Published to the patient inbox. Device alerts are queued for background delivery.' : 'Published to the patient inbox.');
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

  if (!isLiveSession) return <Alert type="warning">Sign in with an active Super Admin account to manage notifications.</Alert>;

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Administration" title="Patient notifications" description="Publish general hospital announcements to patient inboxes and opted-in devices." />
      {problem && !preview && <Alert type="error">{problem}</Alert>}
      {confirmation && <Alert type="success">{confirmation}</Alert>}
      <Panel title="Compose announcement" description="Write a general notice. Keep patient names, medical details and payment information out of announcements.">
        <form className="grid max-w-3xl gap-4 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); setProblem(''); setPreview(true); }}>
          <label className="text-sm sm:col-span-2">Title<input className="field-control" required maxLength={80} value={draft.title} disabled={sending} onChange={e => { pendingId.current = ''; setDraft({ ...draft, title: e.target.value }); }} /></label>
          <label className="text-sm sm:col-span-2">Message<textarea className="field-control min-h-24" required maxLength={300} value={draft.body} disabled={sending} onChange={e => { pendingId.current = ''; setDraft({ ...draft, body: e.target.value }); }} /></label>
          <label className="text-sm">Audience
            <select className="field-control" value={draft.channel} disabled={sending} onChange={e => { pendingId.current = ''; setDraft({ ...draft, channel: e.target.value === 'push' ? 'push' : 'inbox' }); }}>
              <option value="inbox">Patient accounts · in-app only</option>
              <option value="push" disabled={!ready}>Patient inbox + opted-in installed devices</option>
            </select>
          </label>
          <label className="text-sm">Destination
            <select className="field-control" value={draft.destination} disabled={sending} onChange={e => { pendingId.current = ''; setDraft({ ...draft, destination: e.target.value }); }}>
              {announcementDestinations.map(([url, label]) => <option key={url} value={url}>{label}</option>)}
            </select>
          </label>
          {!ready && <p className="text-xs text-ink-600 sm:col-span-2">In-app announcements are available after the Supabase setup. Device push also requires VAPID keys.</p>}
          <div className="sm:col-span-2"><Button type="submit" disabled={!draft.title.trim() || !draft.body.trim() || sending} leftIcon={<Bell className="h-4 w-4" />}>Preview announcement</Button></div>
        </form>
      </Panel>
      <Panel title="Notification history" description="Accepted indicates the push provider accepted the request. Delivery and reads are unknown."
        actions={<Button size="sm" variant="outline" onClick={() => { setProblem(''); void load(); }} leftIcon={<RefreshCw className="h-4 w-4" />}>Refresh</Button>} flush>
        {history === null && !problem && <MedicalLoader label="Loading notification history…" />}
        {history?.length === 0 && <p className="p-5 text-sm text-ink-600">No announcements sent yet.</p>}
        <ul className="divide-y divide-line">{history?.slice(0, 20).map(entry => (
          <li className="flex flex-wrap items-center justify-between gap-3 px-5 py-4" key={entry.id}>
            <div>
              <p className="font-semibold text-ink-900">{entry.title} <Badge size="sm" variant="neutral">{entry.channel === 'push' ? 'Inbox + push' : 'In-app only'}</Badge></p>
              <p className="text-xs text-ink-600">{new Date(entry.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })} · {entry.created_by_name}</p>
              {entry.channel === 'push' && <p className="mt-1 text-xs text-ink-600">
                Attempted {entry.accepted + entry.failed + entry.expired + entry.unknown + entry.sending} · Accepted {entry.accepted} · Failed {entry.failed} · Expired {entry.expired} · Unknown {entry.unknown} · Skipped {entry.skipped} · Queued {entry.queued}
              </p>}
            </div>
            {entry.queued > 0 && <Button size="sm" variant="outline" disabled={sending || !ready} onClick={() => void send(entry.id)}>Resume push</Button>}
          </li>
        ))}</ul>
        {(page > 0 || (history?.length ?? 0) > 20) && <div className="flex justify-between border-t border-line p-4">
          <Button size="sm" variant="outline" disabled={page === 0 || sending} onClick={() => setPage(n => n - 1)}>Previous</Button>
          <Button size="sm" variant="outline" disabled={(history?.length ?? 0) <= 20 || sending} onClick={() => setPage(n => n + 1)}>Next</Button>
        </div>}
      </Panel>
      <Modal isOpen={preview} onClose={() => { if (!sending) setPreview(false); }} title="Confirm announcement">
        <div className="space-y-3 text-sm text-ink-700">
          <p><strong>{draft.title.trim()}</strong></p>
          <p className="whitespace-pre-wrap break-words">{draft.body.trim()}</p>
          <p>Destination · {announcementDestinations.find(([url]) => url === draft.destination)?.[1]}</p>
          <p>{draft.channel === 'push' ? 'Posts to the patient inbox and sends a generic alert to opted-in devices.' : 'Posts to patient inboxes only.'}</p>
          {problem && <Alert type="error">{problem}</Alert>}
          <Button isLoading={sending} loadingText="Publishing…" onClick={() => void send()}>Send now</Button>
        </div>
      </Modal>
    </div>
  );
}
