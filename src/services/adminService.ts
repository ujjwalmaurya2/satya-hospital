import { supabase } from '../lib/supabase';
import type { UserRole } from '../types';

export type StaffAccount = { id: string; fullName: string; email: string; role: UserRole; active: boolean };
export type ActivityEntry = {
  id: string; createdAt: string; actorId: string; actorName: string; actorRole: UserRole;
  actionType: string; description: string;
};
const columns = 'opd_start_time, online_cutoff_time, max_daily_capacity, opd_days, holidays, max_advance_booking_days, consultation_fee, is_online_payment_enabled, is_policy_approved_by_hospital, emergency_phone, notice_banner';

function client() {
  if (!supabase) throw new Error('The hospital database is not connected.');
  return supabase;
}

export const adminService = {
  async settings() {
    const { data, error } = await client().from('hospital_settings').select(columns).single();
    if (error || !data) throw new Error('Could not load hospital settings. Check the database connection.');
    return data;
  },

  async saveSettings(values: Record<string, unknown>) {
    const { error } = await client().rpc('save_staff_hospital_settings', { p_settings: values });
    if (error) throw new Error(error.message || 'Could not save hospital settings.');
  },

  async staff(): Promise<StaffAccount[]> {
    const { data, error } = await client().from('profiles')
      .select('id, full_name, email, role, is_active').in('role', ['admin', 'doctor', 'reception', 'pathology']).order('full_name');
    if (error) throw new Error('Could not load staff accounts.');
    return (data ?? []).map(row => ({ id: row.id, fullName: row.full_name, email: row.email, role: row.role, active: row.is_active }));
  },

  async audit(from: string, to: string, actor: string, search: string, offset: number): Promise<ActivityEntry[]> {
    let query = client().from('audit_logs').select('id, created_at, actor_id, actor_name, actor_role, action_type, description')
      .order('created_at', { ascending: false }).order('id');
    if (from) query = query.gte('created_at', from + 'T00:00:00+05:30');
    if (to) query = query.lte('created_at', to + 'T23:59:59.999999+05:30');
    if (actor.trim()) query = query.ilike('actor_name', '%' + actor.trim() + '%');
    if (search.trim()) query = query.ilike('description', '%' + search.trim() + '%');
    const { data, error } = await query.range(offset, offset + 50);
    if (error) throw new Error('Could not load the audit trail.');
    return (data ?? []).map(row => ({
      id: row.id, createdAt: row.created_at, actorId: row.actor_id, actorName: row.actor_name,
      actorRole: row.actor_role, actionType: row.action_type, description: row.description,
    }));
  },
};
