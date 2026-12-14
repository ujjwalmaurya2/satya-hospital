import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Database,
  Cloud,
  Save,
  UserPlus
} from 'lucide-react';
import { Avatar, PageHeader, Panel, Tabs } from '../../components/dashboard/Dashboard';
import { cn } from '../../lib/cn';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { Table } from '../../components/common/Table';
import { useHospital } from '../../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';
import { auditLogger } from '../../lib/audit';
import { getSupabaseStatus, checkSupabaseHealth, SupabaseHealthStatus } from '../../lib/supabase';
import { adminService, type ActivityEntry, type StaffAccount } from '../../services/adminService';
import { AdminOverview } from '../../components/staff/AdminOverview';
import { MedicalLoader } from '../../components/common/MedicalLoader';
import { UserRole } from '../../types';
import { ROLE_LABEL } from '../../lib/access';

type AdminTab = 'overview' | 'settings' | 'staff' | 'audit' | 'system';

export const AdminDashboard: React.FC = () => {
  const { isLiveSession, user } = useAuth();
  const { settings, updateSettings } = useHospital();
  const supabaseStatus = getSupabaseStatus();

  // Settings form
  const [opdStartTime, setOpdStartTime] = useState(settings.opdStartTime);
  const [onlineCutoffTime, setOnlineCutoffTime] = useState(settings.onlineCutoffTime);
  const [maxDailyCapacity, setMaxDailyCapacity] = useState(
    settings.maxDailyCapacity !== null && settings.maxDailyCapacity !== undefined ? settings.maxDailyCapacity.toString() : ''
  );
  const [operatingDays, setOperatingDays] = useState<string[]>(
    settings.operatingDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  );
  const [holidaysText, setHolidaysText] = useState((settings.holidays || []).join(', '));
  const [maxAdvanceBookingDays, setMaxAdvanceBookingDays] = useState(settings.maxAdvanceBookingDays?.toString() || '30');
  const [consultationFee, setConsultationFee] = useState(
    settings.consultationFee !== null && settings.consultationFee !== undefined ? settings.consultationFee.toString() : ''
  );
  const [isOnlinePaymentEnabled, setIsOnlinePaymentEnabled] = useState(settings.isOnlinePaymentEnabled || false);
  const [isPolicyApprovedByHospital, setIsPolicyApprovedByHospital] = useState(settings.isPolicyApprovedByHospital || false);
  const [emergencyPhone, setEmergencyPhone] = useState(settings.emergencyPhone);
  const [noticeBanner, setNoticeBanner] = useState(settings.noticeBanner || '');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingReady, setEditingReady] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const savedPayments = useRef('');
  const savingLock = useRef(false);

  // Active sub-tab
  const [params, setParams] = useSearchParams();
  const adminTab: AdminTab = (['settings', 'staff', 'audit', 'system'] as const).find(tab => tab === params.get('tab')) ?? 'overview';
  const setAdminTab = (tab: AdminTab) => setParams(tab === 'overview' ? {} : { tab });
  const [openedOverview, setOpenedOverview] = useState(adminTab === 'overview');
  useEffect(() => {
    if (adminTab === 'overview') setOpenedOverview(true);
  }, [adminTab]);
  const [staff, setStaff] = useState<StaffAccount[] | null>(null);
  const [audit, setAudit] = useState<ActivityEntry[] | null>(null);
  const [listError, setListError] = useState('');
  const [actor, setActor] = useState('');
  const [search, setSearch] = useState('');
  const [auditSearch, setAuditSearch] = useState(search);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [auditPage, setAuditPage] = useState(0);

  useEffect(() => {
    if (adminTab !== 'settings' || !isLiveSession) return;
    let active = true;
    setEditingReady(false);
    setSettingsError('');
    void adminService.settings().then(row => {
      if (!active) return;
      setOpdStartTime(String(row.opd_start_time).slice(0, 5));
      setOnlineCutoffTime(String(row.online_cutoff_time).slice(0, 5));
      setMaxDailyCapacity(row.max_daily_capacity == null ? '' : String(row.max_daily_capacity));
      setOperatingDays(row.opd_days ?? []);
      setHolidaysText((row.holidays ?? []).join(', '));
      setMaxAdvanceBookingDays(String(row.max_advance_booking_days ?? 30));
      setConsultationFee(row.consultation_fee == null ? '' : String(row.consultation_fee));
      setIsOnlinePaymentEnabled(Boolean(row.is_online_payment_enabled));
      setIsPolicyApprovedByHospital(Boolean(row.is_policy_approved_by_hospital));
      setEmergencyPhone(row.emergency_phone ?? '');
      setNoticeBanner(row.notice_banner ?? '');
      savedPayments.current = JSON.stringify([row.consultation_fee == null ? null : Number(row.consultation_fee), Boolean(row.is_online_payment_enabled), Boolean(row.is_policy_approved_by_hospital)]);
      setEditingReady(true);
    }).catch(error => { if (active) setSettingsError(error.message); });
    return () => { active = false; };
  }, [adminTab, isLiveSession]);

  useEffect(() => {
    if (adminTab !== 'staff' || !isLiveSession) return;
    let active = true;
    setStaff(null);
    setListError('');
    void adminService.staff().then(rows => { if (active) setStaff(rows); })
      .catch(error => { if (active) setListError(error.message); });
    return () => { active = false; };
  }, [adminTab, isLiveSession]);

  useEffect(() => {
    if (auditSearch === search) return;
    const timer = window.setTimeout(() => setAuditSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [auditSearch, search]);

  useEffect(() => {
    if (adminTab !== 'audit' || !isLiveSession || search !== auditSearch) return;
    let active = true;
    setAudit(null);
    setListError('');
    void adminService.audit(from, to, actor, auditSearch, auditPage * 50)
      .then(rows => { if (active) setAudit(rows); })
      .catch(error => { if (active) setListError(error.message); });
    return () => { active = false; };
  }, [adminTab, isLiveSession, from, to, actor, auditSearch, search, auditPage]);
  
  // Supabase live health state
  const [supabaseHealth, setSupabaseHealth] = useState<SupabaseHealthStatus | null>(null);
  const [isCheckingHealth, setIsCheckingHealth] = useState(false);
  const [showMigrationSql, setShowMigrationSql] = useState(false);

  const handleCheckSupabaseHealth = async () => {
    setIsCheckingHealth(true);
    try {
      const health = await checkSupabaseHealth();
      setSupabaseHealth(health);
    } catch {
      // safe fallback
    } finally {
      setIsCheckingHealth(false);
    }
  };

  const auditLogs = isLiveSession ? (audit ?? []).slice(0, 50) : auditLogger.getLogs().filter(row =>
    (!actor || row.actorName.toLowerCase().includes(actor.toLowerCase())) &&
    (!search || row.description.toLowerCase().includes(search.toLowerCase())) &&
    (!from || row.createdAt.slice(0, 10) >= from) && (!to || row.createdAt.slice(0, 10) <= to));

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReady || savingLock.current) return;
    setSaveSuccess(false);
    setSettingsError('');
    const parsedCapacity = maxDailyCapacity.trim() ? Number(maxDailyCapacity) : null;
    const parsedFee = consultationFee.trim() ? Number(consultationFee) : null;
    const advance = Number(maxAdvanceBookingDays);
    const holidaysList = [...new Set(holidaysText.split(',').map(s => s.trim()).filter(Boolean))];
    const badDate = holidaysList.some(date => {
      const parsed = new Date(date + 'T00:00:00Z');
      return !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date;
    });
    if (onlineCutoffTime > opdStartTime || !operatingDays.length || !Number.isInteger(advance) || advance < 1 || advance > 180 ||
        (parsedCapacity !== null && (!Number.isInteger(parsedCapacity) || parsedCapacity < 1)) ||
        (parsedFee !== null && (!Number.isFinite(parsedFee) || parsedFee < 0)) || badDate) {
      setSettingsError('Check the cutoff, operating days, booking window, capacity, fee and holiday dates before saving.');
      return;
    }
    const paymentConfig = JSON.stringify([parsedFee, isOnlinePaymentEnabled, isPolicyApprovedByHospital]);
    if (paymentConfig !== savedPayments.current && !window.confirm('Save changes to the OPD fee or payment settings? These affect future patient bookings.')) return;
    savingLock.current = true;
    setSaving(true);
    try {
      const values = {
        opdStartTime, onlineCutoffTime, maxDailyCapacity: parsedCapacity, operatingDays,
        opdDays: operatingDays, holidays: holidaysList, maxAdvanceBookingDays: advance, consultationFee: parsedFee,
        isOnlinePaymentEnabled, isPolicyApprovedByHospital, emergencyPhone: emergencyPhone.trim(), noticeBanner: noticeBanner.trim(),
      };
      await adminService.saveSettings(values);
      updateSettings(values, 'admin');
      savedPayments.current = paymentConfig;
      setSaveSuccess(true);
    } catch (error) {
      setSettingsError(error instanceof Error ? error.message : 'Could not save settings.');
    } finally {
      setSaving(false);
      savingLock.current = false;
    }
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const scope: Record<UserRole, string> = {
    admin: 'Settings, audit logs and every desk',
    developer: 'Public website content and prices',
    doctor: 'Consultations and prescription sign-off',
    reception: 'Queue, walk-ins and scan uploads',
    pathology: 'Report upload, verification and publishing',
    patient: 'Own records only',
  };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Administration" title="Hospital overview" description="Review hospital activity and open the desks that need attention." />

      <Panel flush>
        <Tabs
          label="Administration sections"
          layoutId="admin-tab"
          value={adminTab}
          onChange={setAdminTab}
          className="px-3 sm:px-4"
          items={[
            { id: 'overview', label: 'Overview' },
            { id: 'settings', label: 'OPD & booking' },
            { id: 'staff', label: 'Staff & access' },
            { id: 'audit', label: 'Audit & activity' },
            { id: 'system', label: 'Integrations' },
          ]}
        />

        {(openedOverview || adminTab === 'overview') && (
          <div hidden={adminTab !== 'overview'}><AdminOverview key={user?.id} /></div>
        )}

        {adminTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="max-w-3xl space-y-6 p-5 sm:p-6">
            {settingsError && <Alert type="error">{settingsError}</Alert>}
            {!editingReady && !settingsError && (isLiveSession
              ? <MedicalLoader label="Loading hospital settings…" />
              : <Alert type="warning">Sign in with a live Super Admin account to edit settings.</Alert>)}
            <fieldset disabled={!editingReady || saving} className="space-y-6 disabled:opacity-75">
            {saveSuccess && (
              <Alert type="success" title="Settings saved">
                Hospital settings are updated across the portals.
              </Alert>
            )}

            <fieldset className="space-y-4">
              <legend className="text-[15px] font-semibold text-ink-900">OPD & booking</legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="s-opd" className="field-label">OPD start time</label>
                  <input id="s-opd" type="time" value={opdStartTime} onChange={e => setOpdStartTime(e.target.value)} className="field-control" required />
                  <p className="field-hint">Default 09:30 AM</p>
                </div>
                <div>
                  <label htmlFor="s-cutoff" className="field-label">Same-day online cutoff</label>
                  <input id="s-cutoff" type="time" value={onlineCutoffTime} onChange={e => setOnlineCutoffTime(e.target.value)} className="field-control" required />
                  <p className="field-hint">Default 09:00 AM IST</p>
                </div>
                <div>
                  <label htmlFor="s-window" className="field-label">Book up to (days ahead)</label>
                  <input
                    id="s-window"
                    type="number"
                    min={1}
                    max={180}
                    value={maxAdvanceBookingDays}
                    onChange={e => setMaxAdvanceBookingDays(e.target.value)}
                    className="field-control"
                    required
                  />
                  <p className="field-hint">How far ahead patients can book online (default 30)</p>
                </div>
                <div>
                  <label htmlFor="s-cap" className="field-label">Maximum daily capacity</label>
                  <input id="s-cap" type="number" min={1} step={1} placeholder="Leave blank for unlimited" value={maxDailyCapacity} onChange={e => setMaxDailyCapacity(e.target.value)} className="field-control" />
                  <p className="field-hint">Default is unlimited</p>
                </div>
              </div>
            </fieldset>

            <fieldset>
              <legend className="field-label">Operating days</legend>
              <div className="flex flex-wrap gap-2">
                {days.map(day => {
                  const on = operatingDays.includes(day);
                  return (
                    <label
                      key={day}
                      className={cn(
                        'inline-flex h-10 min-w-14 cursor-pointer items-center justify-center rounded-xl border px-3 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500',
                        on ? 'border-brand-500 bg-brand-50 text-brand-800' : 'border-line text-ink-500 hover:border-ink-300'
                      )}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={on}
                        onChange={e => setOperatingDays(e.target.checked ? [...operatingDays, day] : operatingDays.filter(d => d !== day))}
                      />
                      {day.slice(0, 3)}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label htmlFor="s-holidays" className="field-label">Hospital holidays</label>
              <input id="s-holidays" placeholder="e.g. 2026-11-04, 2026-12-25" value={holidaysText} onChange={e => setHolidaysText(e.target.value)} className="field-control" />
              <p className="field-hint">Comma-separated dates (YYYY-MM-DD) when OPD booking is closed.</p>
            </div>

            <fieldset className="rounded-2xl border border-line bg-ink-50/50 p-5">
              <legend className="px-1 text-sm font-semibold text-ink-900">Fees & payments</legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="s-fee" className="field-label">OPD consultation fee (₹)</label>
                  <input id="s-fee" type="number" min={0} step="0.01" placeholder="Leave blank until approved" value={consultationFee} onChange={e => setConsultationFee(e.target.value)} className="field-control" />
                  <p className="field-hint">Keep blank until the hospital board approves.</p>
                </div>
                <div className="space-y-3 sm:pt-7">
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink-800">
                    <input type="checkbox" checked={isOnlinePaymentEnabled} onChange={e => setIsOnlinePaymentEnabled(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-700" />
                    <span>
                      Enable OPD Razorpay payments
                      <span className="block text-xs text-warning-700">Keep off until the fee and refund policy are approved.</span>
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-800">
                    <input type="checkbox" checked={isPolicyApprovedByHospital} onChange={e => setIsPolicyApprovedByHospital(e.target.checked)} className="h-4 w-4 accent-brand-700" />
                    Hospital board policy approved
                  </label>
                </div>
              </div>
            </fieldset>

            <fieldset className="grid grid-cols-1 gap-4 border-t border-line pt-4 sm:grid-cols-2">
              <legend className="text-sm font-semibold text-ink-900">Hospital information</legend>
              <div>
                <label htmlFor="s-emergency" className="field-label">Emergency hotline</label>
                <input id="s-emergency" value={emergencyPhone} onChange={e => setEmergencyPhone(e.target.value)} className="field-control" required />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="s-notice" className="field-label">Public notice banner</label>
                <textarea id="s-notice" rows={2} value={noticeBanner} onChange={e => setNoticeBanner(e.target.value)} className="field-control resize-y" />
              </div>
            </fieldset>
            <div className="sticky bottom-0 border-t border-line bg-white py-3">
              <Button type="submit" isLoading={saving} loadingText="Saving…" disabled={!editingReady || saving} leftIcon={<Save className="h-4 w-4" />}>
                Save settings
              </Button>
            </div>
            </fieldset>
          </form>
        )}

        {adminTab === 'staff' && (
          <>
            <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-[13px] text-ink-500">Access is enforced by database row-level security.</p>
              <p className="inline-flex items-center gap-2 text-[13px] text-ink-600">
                <UserPlus className="h-4 w-4 text-brand-600" aria-hidden="true" />
                New staff sign in once with Google. An authorized Super Admin can then assign the role using the existing set_user_role procedure.
              </p>
            </div>
            {listError && <Alert type="error" className="m-4">{listError}</Alert>}
            {isLiveSession && staff === null && !listError && <MedicalLoader label="Loading staff accounts…" />}
            <Table
              caption="Staff accounts"
              emptyMessage={!isLiveSession ? 'Live Super Admin sign-in required' : staff === null ? 'Staff list unavailable' : 'No staff accounts'}
              emptyHint=""
              data={staff ?? []}
              keyExtractor={item => item.id}
              columns={[
                {
                  header: 'Staff member',
                  cell: item => (
                    <div className="flex items-center gap-3">
                      <Avatar name={item.fullName} size="sm" />
                      <div>
                        <p className="font-semibold text-ink-900">{item.fullName}</p>
                        <p className="text-xs text-ink-500">{item.email}</p>
                      </div>
                    </div>
                  ),
                },
                {
                  header: 'Role',
                  cell: item => (
                    <Badge variant={item.role === 'admin' ? 'medical-blue' : item.role === 'doctor' ? 'lime-green' : 'neutral'} size="sm" className="capitalize">
                      {ROLE_LABEL[item.role]}
                    </Badge>
                  ),
                },
                {
                  header: 'Status',
                  cell: item => <Badge size="sm" variant={item.active ? 'success' : 'neutral'}>{item.active ? 'Active' : 'Inactive'}</Badge>,
                },
                { header: 'Access', cell: item => <span className="text-[13px] text-ink-500">{scope[item.role]}</span> },
              ]}
            />
          </>
        )}

        {adminTab === 'audit' && (
          <>
          <div className="grid gap-3 p-4 sm:grid-cols-4">
            <label className="text-sm">Actor<input className="field-control" value={actor} onChange={e => { setActor(e.target.value); setAuditPage(0); }} /></label>
            <label className="text-sm">Search activity<input className="field-control" value={search} onChange={e => { setSearch(e.target.value); setAuditPage(0); }} /></label>
            <label className="text-sm">From date<input type="date" className="field-control" value={from} onChange={e => { setFrom(e.target.value); setAuditPage(0); }} /></label>
            <label className="text-sm">To date<input type="date" min={from || undefined} className="field-control" value={to} onChange={e => { setTo(e.target.value); setAuditPage(0); }} /></label>
          </div>
          {listError && <Alert type="error" className="m-4">{listError}</Alert>}
          {isLiveSession && audit === null && !listError ? <MedicalLoader label="Loading audit trail…" /> : <Table
            caption="Audit log"
            data={auditLogs}
            keyExtractor={item => item.id}
            emptyMessage="No audit events yet"
            emptyHint="Sign-ins, bookings and report actions will be recorded here."
            columns={[
              {
                header: 'Time',
                cell: item => (
                  <span className="font-mono text-xs text-ink-500">
                    {new Date(item.createdAt).toLocaleDateString('en-IN')} · {new Date(item.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                ),
              },
              {
                header: 'Actor',
                cell: item => (
                  <div>
                    <p className="text-[13px] font-semibold text-ink-900">{item.actorName}</p>
                    <p className="text-xs capitalize text-ink-500">{item.actorRole}</p>
                  </div>
                ),
              },
              { header: 'Action', cell: item => <span className="font-mono text-xs font-medium text-brand-700">{item.actionType.replace(/[._]/g, ' ')}</span> },
              { header: 'Details', className: 'whitespace-normal', cell: item => <span className="block max-w-md text-[13px] text-ink-700">{item.description}</span> },
            ]}
          />}
          {isLiveSession && <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
            <Button size="sm" variant="outline" disabled={auditPage === 0} onClick={() => setAuditPage(page => page - 1)}>Previous</Button>
            <p className="text-xs text-ink-600">Page {auditPage + 1}</p>
            <Button size="sm" variant="outline" disabled={(audit?.length ?? 0) <= 50} onClick={() => setAuditPage(page => page + 1)}>Next</Button>
          </div>}
          </>
        )}

        {adminTab === 'system' && (
          <div className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-line p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="flex items-center gap-2 font-semibold text-ink-900">
                  <Database className="h-4 w-4 text-brand-600" aria-hidden="true" /> Supabase database & auth
                </h2>
                <Badge variant={supabaseStatus.configured ? 'lime-green' : 'warning'} size="sm">
                  {supabaseStatus.configured ? 'Configured' : 'Local fallback'}
                </Badge>
              </div>
              <p className="mt-3 break-all font-mono text-xs text-ink-600">{supabaseStatus.url}</p>
              {supabaseStatus.missingVariables.length > 0 && <p className="mt-2 text-[13px] text-warning-700">Missing: {supabaseStatus.missingVariables.join(', ')}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={handleCheckSupabaseHealth} isLoading={isCheckingHealth} loadingText="Checking…">
                  Test connection
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setShowMigrationSql(!showMigrationSql)}>
                  {showMigrationSql ? 'Hide migration steps' : 'Migration steps'}
                </Button>
              </div>
              {supabaseHealth && (
                <div
                  className={cn(
                    'mt-4 rounded-xl border p-4 text-[13px]',
                    supabaseHealth.reachable
                      ? supabaseHealth.tablesDetected.length > 0
                        ? 'border-leaf-200 bg-leaf-50 text-leaf-800'
                        : 'border-warning-200 bg-warning-50 text-warning-700'
                      : 'border-danger-200 bg-danger-50 text-danger-700'
                  )}
                  role="status"
                >
                  <p className="font-semibold">Checked {new Date(supabaseHealth.lastChecked).toLocaleTimeString('en-IN')}</p>
                  {supabaseHealth.errorMessage && <p className="mt-1">{supabaseHealth.errorMessage}</p>}
                  {supabaseHealth.tablesDetected.length > 0 && (
                    <p className="mt-1">
                      <strong>{supabaseHealth.tablesDetected.length} tables found:</strong> {supabaseHealth.tablesDetected.join(', ')}
                    </p>
                  )}
                  {supabaseHealth.tablesMissing.length > 0 && <p className="mt-1">Missing: {supabaseHealth.tablesMissing.join(', ')}</p>}
                </div>
              )}
              {showMigrationSql && (
                <div className="mt-4 rounded-xl bg-ink-50 p-4 text-[13px] text-ink-700">
                  Run these in the Supabase SQL Editor, in order:
                  <code className="mt-2 block space-y-1 font-mono text-xs text-ink-900">
                    <span className="block">supabase/complete_satya_hospital_setup.sql</span>
                    <span className="block">supabase/migrations/20261024000003_staff_queue_desk.sql</span>
                  </code>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-line p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="flex items-center gap-2 font-semibold text-ink-900">
                  <Cloud className="h-4 w-4 text-leaf-600" aria-hidden="true" /> PDF storage boundary
                </h2>
                <Badge variant="lime-green" size="sm">{import.meta.env.VITE_DOCUMENT_STORAGE === 'r2' ? 'Cloudflare R2 selected' : 'Supabase Storage selected'}</Badge>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-600">
                PDF access uses short-lived signed links and role checks. Uploads enforce PDF file signatures and the configured size limit. Storage connectivity is checked during actual uploads.
              </p>
            </section>
          </div>
        )}
      </Panel>
    </div>
  );
};
