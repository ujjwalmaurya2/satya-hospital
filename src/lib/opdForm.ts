import { isValidIndianPhone } from './tokens';
import type { Department, DoctorProfile } from '../types';

export const OPD_REASON_LIMIT = 500;

const DEPARTMENT_LABELS: Record<string, string> = {
  medicine: 'General Medicine',
  neonatology: 'Neonatology (Newborn Care)',
  'gyne-obs': 'Gynecology & Obstetrics',
  'tb-chest': 'TB & Chest Medicine',
  'clinical-nutrition': 'Clinical Nutrition & Dietetics',
};

export function isPathologyDepartment({ name, slug }: Department): boolean {
  return /\b(?:pathology|lab|laboratory)\b/i.test(`${name} ${slug.replaceAll('-', ' ')}`);
}

export function getOpdDepartmentLabel(department: Department): string {
  return DEPARTMENT_LABELS[department.slug] ?? department.name;
}

const CANONICAL_TOKENS: Record<string, string> = {
  pediatrics: 'pediatrics',
  paediatrics: 'pediatrics',
  pediatric: 'pediatrics',
  paediatric: 'pediatrics',
  neonatology: 'neonatology',
  newborn: 'neonatology',
  medicine: 'medicine',
  'general medicine': 'medicine',
  'internal medicine': 'medicine',
  gyne: 'gynecology',
  gynae: 'gynecology',
  gynecology: 'gynecology',
  gynaecology: 'gynecology',
  obs: 'obstetrics',
  obstetrics: 'obstetrics',
  'ob gyn': 'gynecology',
  dentistry: 'dentistry',
  dental: 'dentistry',
  'tb chest': 'tb_chest',
  tb: 'tb_chest',
  chest: 'tb_chest',
  dermatology: 'dermatology',
  skin: 'dermatology',
  'clinical nutrition': 'nutrition',
  nutrition: 'nutrition',
  dietetics: 'nutrition',
  dietician: 'nutrition',
  nutritionist: 'nutrition',
  pathology: 'pathology',
  lab: 'pathology',
  laboratory: 'pathology',
};

function normalizeSpecialtyTokens(raw: string): Set<string> {
  const parts = raw
    .toLowerCase()
    .replace(/[()]/g, ' ')
    .split(/\s*(?:&|,|\/|\band\b|\+)\s*/i)
    .map(p => p.replace(/[^a-z0-9]+/g, ' ').trim())
    .filter(Boolean);

  const tokens = new Set<string>();
  for (const part of parts) {
    tokens.add(CANONICAL_TOKENS[part] ?? part);
  }
  return tokens;
}

export function doctorConsultsIn(doctor: DoctorProfile, department: Department): boolean {
  if (!doctor.isActive) return false;
  const docTokens = normalizeSpecialtyTokens(doctor.department);
  const deptTokens = normalizeSpecialtyTokens(`${department.name}`);
  if (deptTokens.size === 0 || docTokens.size === 0) return false;
  for (const token of deptTokens) {
    if (docTokens.has(token)) return true;
  }
  return false;
}

// Keep consultation preferences with the existing reason shown to reception.
export function opdReasonPrefix(department: string, doctorName?: string): string {
  const doctor = doctorName ? ` · Preferred doctor: ${doctorName}` : '';
  return `Department: ${department}${doctor} · Reason: `;
}

/** Build a non-empty summary for backend storage even when optional fields are skipped. */
export function formatOpdReason(departmentLabel: string, reason: string): string {
  const trimmedDept = departmentLabel.trim();
  const trimmedReason = reason.trim();
  if (trimmedDept && trimmedReason) return `${opdReasonPrefix(trimmedDept)}${trimmedReason}`;
  if (trimmedDept) return `Department: ${trimmedDept}`;
  if (trimmedReason) return trimmedReason;
  return 'OPD consultation';
}

export interface OpdFormValues {
  appointmentDate: string;
  patientName: string;
  phone: string;
  gender: '' | 'male' | 'female' | 'other';
  departmentSlug: string;
  doctorId: string;
  reason: string;
}

export type OpdFormErrors = Partial<Record<keyof OpdFormValues, string>>;

/** Client-side checks for instant feedback. Only date, name and mobile are required. */
export function validateOpdForm(v: OpdFormValues, reasonLimit = OPD_REASON_LIMIT): OpdFormErrors {
  const errors: OpdFormErrors = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.appointmentDate)) errors.appointmentDate = 'Choose an appointment date.';
  if (!v.patientName.trim()) errors.patientName = 'Enter the patient’s name.';
  else if (v.patientName.trim().length > 120) errors.patientName = 'Name is too long.';
  if (!v.phone.trim()) errors.phone = 'Enter a mobile number so the hospital can reach you.';
  else if (!isValidIndianPhone(v.phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  if (v.reason.trim().length > reasonLimit) errors.reason = `Please keep the reason to ${reasonLimit} characters or fewer.`;
  return errors;
}

export function newBookingKey(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `opd-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
