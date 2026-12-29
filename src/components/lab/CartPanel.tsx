import type { FC } from 'react';
import { MessageCircle, PhoneCall, ShoppingBag, X } from 'lucide-react';
import { PATHOLOGY_LAB_INFO, pathologyWhatsAppHref } from '../../data/pathologyRateList';
import { buildLabCartWhatsAppMessage, formatPaise, type CartEntry, type CartPreview } from '../../lib/labCart';
import { Alert } from '../common/Alert';
import { AnchorButton, Button } from '../common/Button';

/** Itemised pathology cart that books directly via WhatsApp or Call (online checkout disabled). */
export const CartPanel: FC<{
  preview: CartPreview;
  onRemove?: (e: CartEntry) => void;
  onClear?: () => void;
  checkout?: boolean;
}> = ({ preview, onRemove, onClear, checkout = true }) => {
  const canBook = preview.lines.length > 0 && preview.conflicts.length === 0;
  const whatsappUrl = pathologyWhatsAppHref(buildLabCartWhatsAppMessage(preview));

  return (
    <div data-tone="sage" className="desktop-panel mobile-photo-frame rounded-3xl border border-line bg-white p-4 md:p-6 md:shadow-card">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
        <ShoppingBag className="h-4 w-4 text-brand-600" aria-hidden="true" /> Your selected tests
      </h2>
      {preview.lines.length === 0 && preview.skipped.length === 0 ? (
        <p className="mt-4 text-sm text-ink-500">Add tests to your cart, then book directly on WhatsApp or by Call.</p>
      ) : (
        <ul className="mt-4 space-y-3 text-sm">
          {preview.lines.map(l => (
            <li key={`${l.entry.type}-${l.entry.id}`} className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-ink-900">{l.name}</p>
                {l.entry.type === 'package' && <p className="text-[13px] text-ink-500">Includes {l.testNames.join(', ')}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <span className="tabular-nums text-ink-700">{formatPaise(l.pricePaise)}</span>
                {onRemove && (
                  <button
                    type="button"
                    onClick={() => onRemove(l.entry)}
                    className="-my-2 -mr-2 flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-600 hover:bg-ink-50 hover:text-ink-700 md:size-10"
                    aria-label={`Remove ${l.name}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </li>
          ))}
          {preview.skipped.map(s => (
            <li key={s.name} className="text-[13px] text-ink-500">
              {s.name} is already in {s.packageName}, so it isn’t charged separately.
            </li>
          ))}
        </ul>
      )}
      {preview.conflicts.map(c => (
        <Alert key={c} type="warning" className="mt-3 text-[13px]">{c}</Alert>
      ))}
      {onClear && preview.conflicts.length > 0 && (
        <Button type="button" variant="outline" className="mt-3 min-h-11" onClick={onClear}>Clear cart</Button>
      )}
      <div className="mt-5 flex justify-between border-t border-line pt-4 text-sm">
        <span className="font-semibold text-ink-900">Estimated total</span>
        <span className="font-bold tabular-nums text-ink-900">{formatPaise(preview.totalPaise)}</span>
      </div>
      <p className="mt-1 text-xs text-ink-500">
        Pathology bookings are confirmed directly on WhatsApp or Call · no online payment needed.
      </p>

      {checkout && (
        <div className="mt-5 space-y-2.5">
          {canBook ? (
            <AnchorButton
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              size="lg"
              className="w-full bg-[#1d7a47] text-white hover:bg-[#166037]"
              leftIcon={<MessageCircle className="h-5 w-5" />}
            >
              Book on WhatsApp
            </AnchorButton>
          ) : (
            <Button disabled size="lg" className="w-full" leftIcon={<MessageCircle className="h-4 w-4" />}>
              Book on WhatsApp
            </Button>
          )}
          <AnchorButton
            href={PATHOLOGY_LAB_INFO.homeCollectionHref}
            size="lg"
            variant="outline"
            className="w-full"
            leftIcon={<PhoneCall className="h-4 w-4 text-brand-700" />}
          >
            Call {PATHOLOGY_LAB_INFO.homeCollectionPhone}
          </AnchorButton>
          {preview.lines.length > 0 && onClear && preview.conflicts.length === 0 && (
            <button
              type="button"
              onClick={onClear}
              className="w-full cursor-pointer py-1 text-center text-xs font-medium text-ink-500 hover:text-ink-800 hover:underline"
            >
              Clear selected tests
            </button>
          )}
        </div>
      )}
    </div>
  );
};
