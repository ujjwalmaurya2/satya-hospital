import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell, RefreshCw } from 'lucide-react';
import { useQueueDesk } from '../../hooks/useQueueDesk';
import { labFilters } from '../../lib/labWorklist';
import { supabase } from '../../lib/supabase';
import { financeService, inr, totalsOf } from '../../services/financeService';
import { labService } from '../../services/labService';
import { paymentCasesService } from '../../services/paymentCasesService';
import { Alert } from '../common/Alert';
import { Button, LinkButton } from '../common/Button';
import { Panel } from '../dashboard/Dashboard';

export function AdminOverview() {
  const { live, loading, syncError, today, istTime, summary, refresh } = useQueueDesk();
  const [metrics, setMetrics] = useState<{
    labToday?: number; verify?: number; release?: number; labCases?: number;
    opdCases?: number; recon?: number; enquiries?: number; opd?: number; lab?: number;
  }>({});
  const [issues, setIssues] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!live || !supabase) return;
    setRefreshing(true);
    const [orders, totals, reconciliation, payments, enquiries, todayCount] = await Promise.allSettled([
      labService.staffOrders(),
      financeService.summary(today, today, null, null),
      financeService.reconciliation(),
      paymentCasesService.list(today),
      supabase.from('contact_enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new').then(result => {
        if (result.error) throw result.error;
        return result.count ?? 0;
      }),
      supabase.from('pathology_orders').select('id', { count: 'exact', head: true }).gte('created_at', today + 'T00:00:00+05:30')
        .lte('created_at', today + 'T23:59:59.999999+05:30').then(result => {
          if (result.error) throw result.error;
          return result.count ?? 0;
        }),
    ]);
    setMetrics({
      labToday: todayCount.status === 'fulfilled' ? todayCount.value : undefined,
      verify: orders.status === 'fulfilled' ? orders.value.filter(labFilters.verify.matches).length : undefined,
      release: orders.status === 'fulfilled' ? orders.value.filter(labFilters.release.matches).length : undefined,
      labCases: orders.status === 'fulfilled' ? orders.value.filter(labFilters.exceptions.matches).length : undefined,
      opdCases: payments.status === 'fulfilled' ? payments.value.length : undefined,
      recon: reconciliation.status === 'fulfilled' ? Object.values(reconciliation.value).filter(rows => Array.isArray(rows) && rows.length).length : undefined,
      enquiries: enquiries.status === 'fulfilled' ? enquiries.value : undefined,
      opd: totals.status === 'fulfilled' ? totalsOf(totals.value.cells, cell => cell.service === 'opd').net : undefined,
      lab: totals.status === 'fulfilled' ? totalsOf(totals.value.cells, cell => cell.service === 'pathology').net : undefined,
    });
    setIssues([[orders, 'pathology worklist'], [totals, 'collections'], [reconciliation, 'reconciliation'], [payments, 'OPD payment exceptions'], [enquiries, 'enquiries'], [todayCount, 'today’s lab orders']]
      .flatMap(([result, label]) => typeof result === 'object' && result.status === 'rejected' ? [String(label)] : []));
    setRefreshing(false);
  }, [live, today]);
  useEffect(() => { void load(); }, [load]);

  const value = (n?: number) => n ?? '—';
  const money = (n?: number) => n === undefined ? '—' : inr(n);
  const time = [istTime.hours, istTime.minutes].map(n => String(n).padStart(2, '0')).join(':');
  const actions = [
    { count: metrics.opdCases, label: 'OPD payment exceptions', text: 'Review online payments linked to unresolved bookings.', to: '/staff#payment-exceptions' },
    { count: metrics.labCases, label: 'Pathology payment exceptions', text: 'Review failed, cancelled paid or unreconciled lab orders.', to: '/lab-orders?filter=exceptions' },
    { count: metrics.recon, label: 'Ledger issue categories', text: 'Inspect payment records that need reconciliation.', to: '/sales#reconciliation' },
    { count: metrics.verify, label: 'Orders with reports to verify', text: 'Review uploaded PDFs in the pathology worklist.', to: '/lab-orders?filter=verify' },
    { count: metrics.release, label: 'Orders with reports ready to release', text: 'Release verified PDFs to the patient when ready.', to: '/lab-orders?filter=release' },
    { count: metrics.enquiries, label: 'New enquiries', text: 'Open the reception enquiry inbox.', to: '/reception?tab=enquiries' },
  ].filter(action => Boolean(action.count));
  const queueReady = live && !loading && !syncError;

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink-900">Today’s operations</h2>
          <p className="mt-0.5 text-sm text-ink-600">
            {new Date(today + 'T12:00:00+05:30').toLocaleDateString('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' })} · {time} IST
            {' · '}{!live ? 'Live sign-in required' : loading ? 'Checking queue' : syncError ? 'Queue unavailable' : 'Queue connected'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" isLoading={refreshing} loadingText="Refreshing…" disabled={!live} onClick={() => { void refresh(); void load(); }} leftIcon={<RefreshCw className="h-4 w-4" />}>Refresh data</Button>
          <LinkButton size="sm" to="/admin/notifications" leftIcon={<Bell className="h-4 w-4" />}>Notifications</LinkButton>
        </div>
      </div>
      {syncError && <Alert type="error">Could not load today’s queue. Use Refresh data to try again.</Alert>}
      {issues.length > 0 && <Alert type="warning">Unavailable right now: {issues.join(', ')}. Refresh data to retry.</Alert>}
      <dl className="grid grid-cols-2 divide-line overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-3 xl:grid-cols-6">
        {[
          ['OPD bookings', queueReady ? summary.online : '—', '/reception'],
          ['Walk-ins', queueReady ? summary.walkIn : '—', '/staff'],
          ['Waiting / in consultation', queueReady ? summary.waiting + ' / ' + summary.inConsultation : '—', '/staff'],
          ['Pathology orders', value(metrics.labToday), '/lab-orders'],
          ['OPD net collections', money(metrics.opd), '/sales?service=opd'],
          ['Lab net collections', money(metrics.lab), '/sales?service=pathology'],
        ].map(([label, number, to]) => (
          <div key={label} className="border-b border-line p-3 sm:border-r">
            <dt className="text-xs font-medium text-ink-600">{label}</dt>
            <dd><Link to={String(to)} className="text-lg font-bold tabular-nums text-brand-900 hover:underline">{number}</Link></dd>
          </div>
        ))}
      </dl>
      <Panel title="Needs attention" description="Pathology counts cover the latest 200 orders.">
        {actions.length ? <ul className="divide-y divide-line">{actions.map(action => (
          <li key={action.to}>
            <Link to={action.to} className="flex items-center gap-3 py-2.5 focus-visible:outline-brand-700">
              <span className="min-w-8 rounded-md bg-warning-50 px-2 py-1 text-center text-sm font-semibold text-warning-900">{action.count}</span>
              <span className="flex-1"><strong className="block text-sm text-ink-900">{action.label}</strong><span className="text-xs text-ink-600">{action.text}</span></span>
              <ArrowRight className="h-4 w-4 text-brand-700" aria-hidden="true" />
            </Link>
          </li>
        ))}</ul> : <p className="text-sm text-ink-600">{!live || refreshing || issues.length ? 'Attention counts are unavailable until the data loads.' : 'No unresolved items in the loaded worklists.'}</p>}
      </Panel>
      <div className="flex flex-wrap gap-2" aria-label="Quick actions">
        <LinkButton size="sm" variant="outline" to="/staff#walk-in">Register walk-in</LinkButton>
        <LinkButton size="sm" variant="outline" to="/staff">Today’s queue</LinkButton>
        <LinkButton size="sm" variant="outline" to="/lab-orders">Pathology orders</LinkButton>
        <LinkButton size="sm" variant="outline" to="/sales#reconciliation">Payment reconciliation</LinkButton>
        <LinkButton size="sm" variant="outline" to="/admin?tab=settings">Edit OPD settings</LinkButton>
      </div>
    </div>
  );
}
