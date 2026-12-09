import React from 'react';
import { LinkButton } from '../../components/common/Button';
import { PageHero, Section } from '../../components/site/Section';

export const RefundPolicy: React.FC = () => (
  <>
    <PageHero
      crumbs={[{ label: 'Refund information' }]}
      eyebrow="Billing"
      title="Refund information"
      description="Satya Hospital has no published refund policy."
    />
    <Section size="md">
      <div className="mx-auto max-w-3xl space-y-4">
        <h2 className="text-xl font-bold text-ink-900">Payment questions</h2>
        <p className="text-ink-600">
          For help with an OPD or pathology payment, contact hospital reception with your booking or order reference.
        </p>
        <LinkButton to="/contact" variant="outline">Contact reception</LinkButton>
      </div>
    </Section>
  </>
);
