import React from 'react';
import { Clock, Home, MessageCircle, PhoneCall } from 'lucide-react';
import { AnchorButton } from '../common/Button';
import { PATHOLOGY_LAB_INFO, pathologyWhatsAppHref } from '../../data/pathologyRateList';
import { cn } from '../../lib/cn';

/** Highlights 24x7 diagnostic availability and free home sample collection from the lab brochure. */
export const FreeHomeCollectionStrip: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      'mobile-photo-frame rounded-3xl border border-leaf-200 bg-leaf-50 px-4 py-3.5 max-md:border-transparent max-md:bg-(--mobile-sage) md:px-6 md:py-5 md:shadow-soft',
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
            <span className="inline-flex items-center text-sm font-bold text-leaf-900 md:rounded-full md:bg-leaf-800 md:px-2.5 md:py-0.5 md:text-xs md:text-white">
              FREE Home Sample Collection
            </span>
            <span className="hidden items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-ink-800 ring-1 ring-inset ring-leaf-200 md:inline-flex">
              <Clock className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
              24×7 Services Open
            </span>
          </div>
          <p className="mt-1 text-[13px] leading-snug text-leaf-900 md:hidden">Call or message the lab to arrange a pickup.</p>
          <p className="mt-1.5 hidden text-sm font-medium text-ink-900 md:block">
            {PATHOLOGY_LAB_INFO.fullName} · Reg. No. {PATHOLOGY_LAB_INFO.registrationNo}
          </p>
          <p className="mt-0.5 hidden text-[13px] text-ink-600 md:block">
            {PATHOLOGY_LAB_INFO.address} · Email: {PATHOLOGY_LAB_INFO.email}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <AnchorButton
          href={PATHOLOGY_LAB_INFO.homeCollectionHref}
          size="sm"
          className="max-md:h-11 max-md:border-transparent max-md:bg-leaf-900 max-md:text-white max-md:hover:bg-leaf-800 max-md:hover:text-white"
          leftIcon={<PhoneCall className="h-4 w-4" />}
        >
          <span className="md:hidden">Call for pickup</span>
          <span className="hidden md:inline">Free Home Collection: {PATHOLOGY_LAB_INFO.homeCollectionPhone}</span>
        </AnchorButton>
        <AnchorButton
          href={pathologyWhatsAppHref()}
          target="_blank"
          rel="noopener noreferrer"
          size="sm"
          variant="outline"
          className="max-md:h-11"
          leftIcon={<MessageCircle className="h-4 w-4 text-leaf-700" />}
        >
          <span className="md:hidden">WhatsApp</span>
          <span className="hidden md:inline">WhatsApp: {PATHOLOGY_LAB_INFO.whatsappNumber}</span>
        </AnchorButton>
      </div>
    </div>
  </div>
);
