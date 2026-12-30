import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { HelpCircle, MessageCircle, PhoneCall, Plus, Search } from 'lucide-react';
import { LinkButton } from '../../components/common/Button';
import { PageHero, Section } from '../../components/site/Section';
import { CtaBand } from '../../components/site/CtaBand';
import { FAQ_CATEGORIES, HOSPITAL_FAQS, type FaqCategoryId } from '../../data/faqs';
import { PATHOLOGY_LAB_INFO } from '../../data/pathologyRateList';
import { useHospital } from '../../context/HospitalContext';
import { phoneDisplay, phoneHref, to12h } from '../../lib/contact';
import { cn } from '../../lib/cn';

type Filter = 'all' | FaqCategoryId;

export const Faq: React.FC = () => {
  const { settings } = useHospital();
  const [category, setCategory] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(HOSPITAL_FAQS[0]?.id ?? null);

  const opd = to12h(settings.opdStartTime);
  const cutoff = to12h(settings.onlineCutoffTime);
  const displayFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HOSPITAL_FAQS.map(item =>
      item.id === 'opd-cutoff'
        ? {
            ...item,
            a: `Routine OPD begins at ${opd} (Mon–Sat). Same-day online booking closes at ${cutoff} IST so the morning token list can be finalised. Walk-in registration at reception continues once OPD starts.`,
          }
        : item
    ).filter(item => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    });
  }, [category, query, opd, cutoff]);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'FAQs' }]}
        desktopTone="sky"
        eyebrow="Help & Answers"
        title="Frequently asked questions"
        description="Clear answers on OPD appointments, the shared token queue, doctors, 24×7 emergency care, pathology WhatsApp booking, reports, privacy, and payments."
        aside={
          <div className="rounded-3xl border border-white/80 bg-white/85 p-5 shadow-lift backdrop-blur-md">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-ink-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200/80">
                <HelpCircle className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              Quick search
            </div>
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
              <label htmlFor="faq-search" className="sr-only">Search frequently asked questions</label>
              <input
                id="faq-search"
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search OPD, NICU, WhatsApp, reports…"
                className="field-control pl-10"
              />
            </div>
            <p className="mt-2.5 text-xs text-ink-500">
              Showing <strong className="text-ink-800">{displayFaqs.length}</strong> of {HOSPITAL_FAQS.length} answered questions.
            </p>
          </div>
        }
      />

      <Section size="md">
        {/* Category tabs */}
        <div role="tablist" aria-label="Filter FAQ categories" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {[{ id: 'all' as Filter, label: `All (${HOSPITAL_FAQS.length})` }, ...FAQ_CATEGORIES.map(c => ({ id: c.id as Filter, label: c.label }))].map(tab => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.id)}
                className={cn(
                  'relative h-10 shrink-0 cursor-pointer rounded-full px-4 text-sm font-medium transition-colors',
                  active ? 'text-white' : 'border border-line bg-white text-ink-700 hover:border-ink-300'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="faq-pill"
                    className="absolute inset-0 rounded-full bg-ink-800"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
                <span className="relative">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Accordion list */}
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {displayFaqs.length === 0 ? (
              <div className="rounded-3xl border border-line bg-white p-10 text-center">
                <p className="text-base font-semibold text-ink-900">No matching questions found</p>
                <p className="mt-1 text-sm text-ink-500">Try another keyword or clear your search to view all FAQs.</p>
                <button
                  type="button"
                  onClick={() => { setQuery(''); setCategory('all'); }}
                  className="link mt-4 cursor-pointer text-sm"
                >
                  Show all FAQs
                </button>
              </div>
            ) : (
              <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
                {displayFaqs.map(item => {
                  const open = openId === item.id;
                  const catLabel = FAQ_CATEGORIES.find(c => c.id === item.category)?.label;
                  return (
                    <div key={item.id} className="px-5 sm:px-7">
                      <h2>
                        <button
                          type="button"
                          id={`faq-page-q-${item.id}`}
                          aria-expanded={open}
                          aria-controls={`faq-page-a-${item.id}`}
                          onClick={() => setOpenId(open ? null : item.id)}
                          className="flex w-full cursor-pointer items-center justify-between gap-5 py-5 text-left"
                        >
                          <span className="min-w-0">
                            {category === 'all' && catLabel && (
                              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-brand-700">
                                {catLabel}
                              </span>
                            )}
                            <span className="text-[16px] font-semibold text-ink-900">{item.q}</span>
                          </span>
                          <span
                            className={cn(
                              'flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 transition-[transform,background-color]',
                              open ? 'rotate-45 bg-brand-700 text-white ring-brand-700' : 'text-ink-500 ring-line-strong'
                            )}
                            aria-hidden="true"
                          >
                            <Plus className="h-4 w-4" />
                          </span>
                        </button>
                      </h2>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            id={`faq-page-a-${item.id}`}
                            role="region"
                            aria-labelledby={`faq-page-q-${item.id}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <p className="max-w-2xl pb-6 pr-10 text-[15px] leading-relaxed text-ink-600">{item.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Direct Help Card */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-4 rounded-3xl border border-brand-100 bg-gradient-to-b from-brand-50/70 to-white p-6 shadow-soft">
              <h2 className="text-lg font-semibold text-ink-900">Still have a question?</h2>
              <p className="text-sm leading-relaxed text-ink-600">
                Our reception desk is happy to help with appointments, departments, directions, and report assistance.
              </p>
              <div className="space-y-2.5 pt-2">
                <a
                  href={phoneHref(settings.phone)}
                  className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-ink-900 ring-1 ring-line transition-colors hover:bg-ink-50"
                >
                  <PhoneCall className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  <span>Reception · <span translate="no" className="notranslate">{phoneDisplay(settings.phone)}</span></span>
                </a>
                <a
                  href={`https://wa.me/91${PATHOLOGY_LAB_INFO.whatsappNumber}?text=${encodeURIComponent('Hello Satya Pathology, I have a question about lab tests.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-ink-900 ring-1 ring-line transition-colors hover:bg-leaf-50"
                >
                  <MessageCircle className="h-4 w-4 text-leaf-700" aria-hidden="true" />
                  <span>Pathology WhatsApp · <span translate="no" className="notranslate">{PATHOLOGY_LAB_INFO.whatsappNumber}</span></span>
                </a>
              </div>
              <div className="pt-2">
                <LinkButton to="/contact" variant="soft" className="w-full">
                  Contact &amp; directions
                </LinkButton>
              </div>
              <div className="border-t border-line pt-4 text-xs text-ink-500">
                Also see:{' '}
                <Link to="/cancellation-policy" className="link">Cancellation Policy</Link>
                {' · '}
                <Link to="/refund-policy" className="link">Refund Policy</Link>
                {' · '}
                <Link to="/privacy-policy" className="link">Privacy</Link>
              </div>
            </div>
          </aside>
        </div>
      </Section>

      <CtaBand />
    </>
  );
};
