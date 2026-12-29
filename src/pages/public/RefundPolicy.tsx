import React from 'react';
import { LinkButton } from '../../components/common/Button';
import { PageHero, Section } from '../../components/site/Section';
import { useHospital } from '../../context/HospitalContext';
import { phoneDisplay, phoneHref } from '../../lib/contact';

export const RefundPolicy: React.FC = () => {
  const { settings } = useHospital();

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Refund & payment policy' }]}
        eyebrow="Billing & Payments"
        title="Refund & payment assistance"
        description="How appointment cancellations, failed attempts, and payment reversals are handled at Satya Hospital."
      />
      <Section size="md">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="legal-prose space-y-5">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-ink-900">1. Appointment cancellation vs. payment refund</h2>
              <p className="text-ink-600">
                Cancelling an OPD appointment releases your token for that day. If an online payment was already completed,
                payment reversal is handled separately by hospital administration after checking the verified Razorpay transaction record.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-ink-900">2. Failed, pending, or duplicate online payments</h2>
              <p className="text-ink-600">
                Online OPD tokens are confirmed only after server-side payment verification. If money was debited during a
                failed or timed-out attempt, or paid more than once for the same booking, the transaction is flagged for
                reconciliation. Refunds are issued by an administrator through Razorpay and recorded with your booking reference.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-ink-900">3. Pathology test bookings</h2>
              <p className="text-ink-600">
                Pathology tests are booked directly via WhatsApp or Call with no online payment taken on this website.
                Fees are paid directly at the lab counter or during sample collection.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-ink-900">4. How to request payment help</h2>
              <p className="text-ink-600">
                Share your booking reference, appointment date, and payment ID with hospital reception on{' '}
                <a className="link" href={phoneHref(settings.phone)}>{phoneDisplay(settings.phone)}</a> or{' '}
                <a className="link" href={`mailto:${settings.email}`}>{settings.email}</a>.
              </p>
            </section>
          </div>
          <LinkButton to="/contact" variant="outline">Contact reception</LinkButton>
        </div>
      </Section>
    </>
  );
};
