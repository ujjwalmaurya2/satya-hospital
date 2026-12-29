import React from 'react';
import { ArrowLeft, MessageCircle, PhoneCall } from 'lucide-react';
import { AnchorButton, LinkButton } from '../../components/common/Button';
import { MedicalLoader } from '../../components/common/MedicalLoader';
import { Alert } from '../../components/common/Alert';
import { PageHero, Section } from '../../components/site/Section';
import { CartPanel } from '../../components/lab/CartPanel';
import { PATHOLOGY_LAB_INFO, pathologyWhatsAppHref } from '../../data/pathologyRateList';
import { buildLabCartWhatsAppMessage, formatPaise } from '../../lib/labCart';
import { useLabCatalogue } from '../../hooks/useLabCatalogue';

/**
 * Online pathology checkout & payment are disabled by hospital preference.
 * Any direct visit to /lab-tests/checkout redirects users to book via WhatsApp or Call
 * while keeping their selected cart tests, prices, and total ready.
 */
export const LabCheckout: React.FC = () => {
  const { preview, remove, clear, loading, error: catalogueError } = useLabCatalogue();

  if (loading) {
    return (
      <Section size="md">
        <MedicalLoader label="Loading your selected tests…" />
      </Section>
    );
  }

  const hasItems = preview.lines.length > 0 && preview.conflicts.length === 0;
  const whatsappUrl = pathologyWhatsAppHref(buildLabCartWhatsAppMessage(preview));

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Pathology lab', to: '/pathology-lab' }, { label: 'Lab tests', to: '/lab-tests' }, { label: 'Book via WhatsApp' }]}
        mobileTone="sage"
        eyebrow="Pathology lab · 24×7"
        title="Book pathology tests on WhatsApp or Call"
        description="Online pathology checkout is turned off. Send your selected tests directly on WhatsApp or call our lab desk for instant booking and FREE home sample collection."
      />
      <Section size="md">
        {catalogueError && <Alert type="error" className="mb-6">{catalogueError}</Alert>}
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <CartPanel preview={preview} onRemove={remove} onClear={clear} checkout={false} />
          </div>
          <aside className="lg:col-span-5">
            <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
              <h2 className="text-lg font-semibold tracking-tight text-ink-900">Confirm your booking</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                {hasItems
                  ? `Your ${preview.lines.length} selected item${preview.lines.length === 1 ? '' : 's'} (total ${formatPaise(preview.totalPaise)}) will be included automatically in the WhatsApp message.`
                  : 'Add tests from the catalog first, or message / call our pathology desk directly to book.'}
              </p>

              <div className="mt-5 space-y-3">
                <AnchorButton
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="lg"
                  className="w-full bg-[#1d7a47] text-white hover:bg-[#166037]"
                  leftIcon={<MessageCircle className="h-5 w-5" />}
                >
                  {hasItems ? `Book on WhatsApp · ${formatPaise(preview.totalPaise)}` : `WhatsApp ${PATHOLOGY_LAB_INFO.whatsappNumber}`}
                </AnchorButton>
                <AnchorButton
                  href={PATHOLOGY_LAB_INFO.homeCollectionHref}
                  size="lg"
                  variant="outline"
                  className="w-full"
                  leftIcon={<PhoneCall className="h-4 w-4 text-brand-700" />}
                >
                  Call Pathology · {PATHOLOGY_LAB_INFO.homeCollectionPhone}
                </AnchorButton>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-ink-500">
                Open 24×7 · FREE home sample collection available. Pay directly when your sample is collected or at the lab counter.
              </p>

              <LinkButton
                to="/lab-tests"
                variant="ghost"
                className="mt-4 w-full"
                leftIcon={<ArrowLeft className="h-4 w-4" />}
              >
                Back to test list
              </LinkButton>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
};
