import React from 'react';
import { MessageCircle, PackageCheck, PhoneCall } from 'lucide-react';
import { AnchorButton } from '../common/Button';
import { PATHOLOGY_LAB_INFO, pathologyWhatsAppHref, SPECIAL_HEALTH_PACKAGES } from '../../data/pathologyRateList';
import { cn } from '../../lib/cn';

/**
 * Displays Satya Pathology's 4 Special Health Packages from the official brochure.
 * Brochure charges are marked "Call / WhatsApp for Best Price", so cards link directly
 * to the 24x7 home-collection helpline and WhatsApp number without inventing package fees.
 */
export const SpecialPackagesSection: React.FC<{ className?: string; compact?: boolean }> = ({ className, compact = false }) => (
  <section aria-labelledby="special-packages-heading" className={cn('space-y-6', className)}>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="eyebrow hidden md:inline-flex">Preventive screening</p>
        <h2 id="special-packages-heading" className={compact ? 'text-xl font-semibold tracking-tight text-ink-900' : 'display-2 mt-2'}>
          Special Health Packages
        </h2>
        <p className="mt-1.5 text-sm text-ink-600">
          Comprehensive checkup panels with FREE home sample collection · {PATHOLOGY_LAB_INFO.timings}.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <AnchorButton
          href={PATHOLOGY_LAB_INFO.homeCollectionHref}
          size="sm"
          variant="soft"
          leftIcon={<PhoneCall className="h-4 w-4" />}
        >
          Call {PATHOLOGY_LAB_INFO.homeCollectionPhone}
        </AnchorButton>
        <AnchorButton
          href={pathologyWhatsAppHref('Hello Satya Pathology, please share the price and details for Special Health Packages.')}
          target="_blank"
          rel="noopener noreferrer"
          size="sm"
          variant="outline"
          leftIcon={<MessageCircle className="h-4 w-4 text-leaf-700" />}
        >
          WhatsApp {PATHOLOGY_LAB_INFO.whatsappNumber}
        </AnchorButton>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {SPECIAL_HEALTH_PACKAGES.map((pkg, index) => (
        <article
          key={pkg.id}
          className={cn('mobile-photo-frame flex h-full flex-col rounded-3xl border border-line bg-white p-4 md:p-6 md:shadow-soft transition-[border-color,box-shadow] hover:border-brand-200 hover:shadow-card', index % 2 === 0 ? 'max-md:bg-(--mobile-sky)' : 'max-md:bg-(--mobile-sage)')}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-leaf-50 text-leaf-700 ring-1 ring-inset ring-leaf-200"
                aria-hidden="true"
              >
                <PackageCheck className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-ink-900">{pkg.name}</h3>
                <p className="mt-0.5 text-xs font-medium text-brand-700">{pkg.priceNote}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="text-[13px] font-semibold text-ink-700">Included tests</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{pkg.includedTests}</p>
          </div>

          <div className="mt-auto flex flex-wrap gap-2.5 pt-4 md:pt-5">
            <AnchorButton
              href={PATHOLOGY_LAB_INFO.homeCollectionHref}
              size="sm"
              variant="outline"
              className="max-md:h-11"
              leftIcon={<PhoneCall className="h-3.5 w-3.5 text-brand-600" />}
            >
              Call {PATHOLOGY_LAB_INFO.homeCollectionPhone}
            </AnchorButton>
            <AnchorButton
              href={pathologyWhatsAppHref(`Hello Satya Pathology, I would like to know the price for ${pkg.name} (${pkg.includedTests}).`)}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              variant="soft"
              className="max-md:h-11"
              leftIcon={<MessageCircle className="h-3.5 w-3.5 text-leaf-700" />}
            >
              WhatsApp for Best Price
            </AnchorButton>
          </div>
        </article>
      ))}
    </div>
  </section>
);
