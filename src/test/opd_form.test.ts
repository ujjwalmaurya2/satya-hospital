import { describe, expect, it } from 'vitest';
import { initialDepartments, initialDoctors } from '../data/mockData';
import { doctorConsultsIn, formatOpdReason, isPathologyDepartment, OPD_REASON_LIMIT, opdReasonPrefix, validateOpdForm, OpdFormValues } from '../lib/opdForm';

const base: OpdFormValues = {
  appointmentDate: '2026-10-26',
  patientName: 'Aarav Mishra',
  phone: '9876543210',
  gender: '',
  departmentSlug: 'pediatrics',
  doctorId: '',
  reason: 'Fever since yesterday',
};

describe('OPD booking form validation', () => {
  it('accepts a complete form with gender left blank', () => {
    expect(validateOpdForm(base)).toEqual({});
  });

  it('requires a mobile number and validates its format', () => {
    expect(validateOpdForm({ ...base, phone: '' }).phone).toMatch(/mobile number/);
    expect(validateOpdForm({ ...base, phone: '12345' }).phone).toMatch(/valid 10-digit/);
  });

  it('requires only date, patient name and mobile; department, gender and reason are optional', () => {
    expect(validateOpdForm({ ...base, departmentSlug: '', reason: '', gender: '' })).toEqual({});
    expect(validateOpdForm({ ...base, reason: '   ' })).toEqual({});
    expect(validateOpdForm({ ...base, departmentSlug: 'reception-guidance' })).toEqual({});
    expect(validateOpdForm({ ...base, patientName: '' }).patientName).toBeDefined();
    expect(validateOpdForm({ ...base, phone: '' }).phone).toMatch(/mobile number/);
  });

  it('requires a date', () => {
    expect(validateOpdForm({ ...base, appointmentDate: '' }).appointmentDate).toBeDefined();
  });

  it('formats a non-empty reason string cleanly for backend storage', () => {
    expect(formatOpdReason('', '')).toBe('OPD consultation');
    expect(formatOpdReason('Pediatrics', '')).toBe('Department: Pediatrics');
    expect(formatOpdReason('', 'Fever')).toBe('Fever');
    expect(formatOpdReason('Pediatrics', 'Fever')).toBe('Department: Pediatrics · Reason: Fever');
  });

  it('leaves room for preferences within the existing reason limit', () => {
    const prefix = opdReasonPrefix('Pediatrics', 'Dr. Ajeet Singh');
    const limit = OPD_REASON_LIMIT - prefix.length;
    expect(prefix).toBe('Department: Pediatrics · Preferred doctor: Dr. Ajeet Singh · Reason: ');
    expect(validateOpdForm({ ...base, reason: 'a'.repeat(limit) }, limit)).toEqual({});
    expect(validateOpdForm({ ...base, reason: 'a'.repeat(limit + 1) }, limit).reason).toBeDefined();
  });
});

describe('OPD directory', () => {
  it('keeps the lab in the separate pathology flow', () => {
    expect(initialDepartments.filter(isPathologyDepartment).map(d => d.slug)).toEqual(['pathology-lab']);
  });

  it('includes a shared consultant in both departments and excludes inactive doctors', () => {
    const doctor = initialDoctors.find(d => d.id === 'doc-1')!;
    const departments = initialDepartments.filter(d => doctorConsultsIn(doctor, d));
    expect(departments.map(d => d.slug)).toEqual(['pediatrics', 'neonatology']);
    expect(doctorConsultsIn({ ...doctor, isActive: false }, departments[0])).toBe(false);
  });

  it('matches British/American spellings and legacy department aliases without cross-matching unrelated specialties', () => {
    const pedDoc = initialDoctors.find(d => d.id === 'doc-1')!; // Pediatrics & Neonatology
    const medDoc = initialDoctors.find(d => d.id === 'doc-2')!; // Medicine
    const gynDoc = initialDoctors.find(d => d.id === 'doc-3')!; // Gyne & Obs
    const dentDoc = initialDoctors.find(d => d.id === 'doc-5')!; // Dentistry

    const mkDept = (slug: string, name: string) => ({
      id: slug,
      slug,
      name,
      description: '',
      iconName: 'Activity',
      isActive: true,
      displayOrder: 1,
    });

    const paedDept = mkDept('paediatrics', 'Paediatrics & Neonatology');
    const genMedDept = mkDept('general-medicine', 'General Medicine');
    const obsGynDept = mkDept('obstetrics-gynaecology', 'Obstetrics & Gynaecology');
    const orthoDept = mkDept('orthopaedics', 'Orthopaedics & Joint Care');
    const emptyDept = mkDept('empty', '   ');

    expect(doctorConsultsIn(pedDoc, paedDept)).toBe(true);
    expect(doctorConsultsIn(medDoc, genMedDept)).toBe(true);
    expect(doctorConsultsIn(gynDoc, obsGynDept)).toBe(true);

    // Must never cross-match unrelated specialties or blank departments
    expect(doctorConsultsIn(pedDoc, genMedDept)).toBe(false);
    expect(doctorConsultsIn(medDoc, obsGynDept)).toBe(false);
    expect(doctorConsultsIn(gynDoc, orthoDept)).toBe(false);
    expect(doctorConsultsIn(dentDoc, orthoDept)).toBe(false);
    expect(doctorConsultsIn(pedDoc, emptyDept)).toBe(false);
  });
});
