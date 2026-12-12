import type { LabOrder } from '../services/labService';
import type { UserRole } from '../types';

const active = (order: LabOrder) => order.status !== 'cancelled' && order.lab_status !== 'completed';
const pendingReport = (order: LabOrder, verified: boolean) =>
  order.status === 'confirmed' && (order.reports ?? []).some(report => report.status === 'pending_verification' && Boolean(report.verified_at) === verified);
const sample = (order: LabOrder, status: 'collected' | 'rejected') =>
  active(order) && (order.samples ?? []).some(row => row.status === status);

export const labFilters = {
  active: { label: 'Needs action', matches: active },
  new: { label: 'New orders', matches: (o: LabOrder) => o.status === 'pending' },
  collection: { label: 'Collect sample', matches: (o: LabOrder) => o.status === 'confirmed' && o.lab_status === 'awaiting_sample' },
  received: { label: 'Receive sample', matches: (o: LabOrder) => sample(o, 'collected') },
  rejected: { label: 'Sample rejected', matches: (o: LabOrder) => sample(o, 'rejected') && !(o.samples ?? []).some(s => s.status !== 'rejected') },
  lab: { label: 'In progress', matches: (o: LabOrder) => active(o) && o.lab_status === 'processing' },
  verify: { label: 'Verify reports', matches: (o: LabOrder) => pendingReport(o, false) },
  release: { label: 'Release reports', matches: (o: LabOrder) => pendingReport(o, true) },
  completed: { label: 'Completed', matches: (o: LabOrder) => o.status !== 'cancelled' && o.lab_status === 'completed' },
  payment: { label: 'Unpaid', matches: (o: LabOrder) => o.status !== 'cancelled' && o.payment_status === 'unpaid' },
  exceptions: { label: 'Payment exceptions', matches: (o: LabOrder) => o.payment_status === 'refund_due' || o.payment_status === 'needs_reconciliation' || Boolean(o.payment_status === 'unpaid' && o.last_payment_error) },
  cancelled: { label: 'Cancelled', matches: (o: LabOrder) => o.status === 'cancelled' },
  all: { label: 'All orders', matches: () => true },
} as const;

export type LabFilter = keyof typeof labFilters;
export const labFilterKeys = Object.keys(labFilters) as LabFilter[];

export function nextLabStep(order: LabOrder, role: UserRole, requireIndependent = false, userId?: string) {
  const desk = role === 'reception' || role === 'admin';
  if (labFilters.exceptions.matches(order) && order.payment_status !== 'unpaid') return role === 'admin' ? 'Review payment' : 'Payment review by Super Admin';
  if (order.status === 'cancelled') return 'Order closed';
  if (order.status === 'pending') return desk ? 'Confirm order' : 'Awaiting confirmation by reception';
  if (labFilters.rejected.matches(order)) return 'Arrange a replacement sample';
  if (labFilters.collection.matches(order)) return 'Record sample collection';
  if (labFilters.received.matches(order)) return desk && role !== 'admin' ? 'Awaiting sample receipt by pathology' : 'Receive or reject sample';
  if (labFilters.verify.matches(order)) {
    if (role === 'reception') return 'Awaiting pathology verification';
    const canVerify = (order.reports ?? []).some(report => report.status === 'pending_verification' &&
      !report.verified_at && (!requireIndependent || report.uploaded_by !== userId));
    if (canVerify) return 'Verify report';
    if (!labFilters.release.matches(order)) return 'Awaiting an independent verifier';
  }
  if (labFilters.release.matches(order)) return role === 'reception' ? 'Awaiting release by pathology' : 'Release verified report';
  if (labFilters.completed.matches(order)) return order.payment_status === 'unpaid' ? 'Collect payment' : 'Reports released';
  return 'Prepare and upload reports';
}
