import React from 'react';
import { Clock, Home, MessageCircle, PhoneCall } from 'lucide-react';
import { AnchorButton } from '../common/Button';
import { PATHOLOGY_LAB_INFO, pathologyWhatsAppHref } from '../../data/pathologyRateList';
import { cn } from '../../lib/cn';

/** Highlights 24x7 diagnostic availability and free home sample collection from the lab brochure. */
export const FreeHomeCollectionStrip: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      'rounded-3xl border border-leaf-200 bg-leaf-50 px-5 py-4 shadow-soft sm:px-6 sm:py-5',
      className
    )}
  >
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-start gap-3.5">
        <span
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-leaf-700 ring-1 ring-inset ring-leaf-200"
          aria-hidden="true"
        >
          <Home className="h-5 w-5" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-leaf-700 px-2.5 py-0.5 text-xs font-semibold text-white">
              FREE Home Sample Collection
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-ink-800 ring-1 ring-inset ring-leaf-200">
              <Clock className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
              24×7 Services Open
            </span>
          </div>
          <p className="mt-1.5 text-sm font-medium text-ink-900">
            {PATHOLOGY_LAB_INFO.fullName} · Reg. No. {PATHOLOGY_LAB_INFO.registrationNo}
          </p>
          <p className="mt-0.5 text-[13px] text-ink-600">
            {PATHOLOGY_LAB_INFO.address} · Email: {PATHOLOGY_LAB_INFO.email}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <AnchorButton
          href={PATHOLOGY_LAB_INFO.homeCollectionHref}
          size="sm"
          leftIcon={<PhoneCall className="h-4 w-4" />}
        >
          Free Home Collection: {PATHOLOGY_LAB_INFO.homeCollectionPhone}
        </AnchorButton>
        <AnchorButton
          href={pathologyWhatsAppHref()}
          target="_blank"
          rel="noopener noreferrer"
          size="sm"
          variant="outline"
          leftIcon={<MessageCircle className="h-4 w-4 text-leaf-700" />}
        >
          WhatsApp: {PATHOLOGY_LAB_INFO.whatsappNumber}
        </AnchorButton>
      </div>
    </div>
  </div>
);
