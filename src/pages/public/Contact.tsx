import React, { useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, Mail, MapPin, MessageCircle, Microscope, Phone, PhoneCall, Send, ShieldAlert } from 'lucide-react';
import { AnchorButton, Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { PageHero, Section } from '../../components/site/Section';
import { useHospital } from '../../context/HospitalContext';
import { hospitalPhotos } from '../../data/hospitalPhotos';
import { HOSPITAL_PROFILE_INFO } from '../../data/hospitalProfile';
import { PATHOLOGY_LAB_INFO, pathologyWhatsAppHref } from '../../data/pathologyRateList';
import { cleanSettingText, isPlaceholder, phoneDisplay, phoneHref, to12h } from '../../lib/contact';
import { isValidIndianPhone } from '../../lib/tokens';
import { ENQUIRY_LIMITS, supabaseService } from '../../services/supabaseService';

export const Contact: React.FC = () => {
  const { settings } = useHospital();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Pediatric Enquiry');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<'sent' | 'local' | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; email?: string; message?: string }>({});

  const send = async () => {
    setIsSubmitting(true);
    setSendError(null);
    const res = await supabaseService.submitEnquiry({ name, phone, email, topic: department, message });
    setIsSubmitting(false);
    if (res.status === 'error') setSendError(res.error);
    else setOutcome(res.status);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const next: typeof errors = {};
    if (!name.trim()) next.name = 'Please enter your full name.';
    if (!isValidIndianPhone(phone)) next.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) next.email = 'Enter a valid email address or leave it blank.';
    if (!message.trim()) next.message = 'Please tell us how we can help.';
    else if (message.trim().length > ENQUIRY_LIMITS.message) next.message = `Please keep your message under ${ENQUIRY_LIMITS.message} characters.`;
    setErrors(next);
    if (Object.keys(next).length) return;
    void send();
  };

  const desks = [
    {
      icon: <MapPin className="h-5 w-5" />,
      title: 'Hospital location',
      lines: [cleanSettingText(settings.address), 'Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj · Prayagraj'],
      pending: isPlaceholder(settings.address),
    },
    {
      icon: <Phone className="h-5 w-5" />,
      title: 'Reception & OPD booking',
      lines: [`${phoneDisplay(settings.phone)} · Landline ${PATHOLOGY_LAB_INFO.landlinePhone}`, 'OPD consultation support & token desk'],
      href: phoneHref(settings.phone),
      pending: isPlaceholder(settings.phone),
    },
    {
      icon: <PhoneCall className="h-5 w-5" />,
      title: '24×7 Hour Emergency Services',
      lines: [phoneDisplay(settings.emergencyPhone), '24×7 Emergency, ICU, NICU, PICU & Ventilator Support'],
      href: phoneHref(settings.emergencyPhone),
      urgent: true,
      pending: isPlaceholder(settings.emergencyPhone),
    },
    {
      icon: <Clock className="h-5 w-5" />,
      title: 'OPD timings',
      lines: [`From ${to12h(settings.opdStartTime)}, Monday to Saturday`, `Same-day online booking closes ${to12h(settings.onlineCutoffTime)}`],
    },
    {
      icon: <Mail className="h-5 w-5" />,
      title: 'Email',
      lines: [settings.email],
      href: `mailto:${settings.email}`,
    },
  ];

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Contact' }]}
        desktopTone="rose"
        mobileTone="peach"
        eyebrow="Contact & location"
        title="We’re here to help"
        description="Reach the outpatient reception, pediatric enquiry line or pathology laboratory. In a life-threatening emergency, come directly to the hospital."
        image={{ ...hospitalPhotos.waitingRoomStairway, position: '68% center' }}
      />

      <Section size="md">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
              {desks.map(d => (
                <li key={d.title} className="flex gap-4 p-5 sm:p-6">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${
                      d.urgent ? 'bg-danger-50 text-danger-600 ring-danger-200' : 'bg-brand-50 text-brand-700 ring-brand-100'
                    }`}
                    aria-hidden="true"
                  >
                    {d.icon}
                  </span>
                  <div className="min-w-0">
                    <h2 className={`text-sm font-semibold ${d.urgent ? 'text-danger-700' : 'text-ink-900'}`}>{d.title}</h2>
                    {d.href ? (
                      <a href={d.href} className="mt-1 block break-words text-[15px] font-semibold text-ink-900 hover:text-brand-700">
                        {d.lines[0]}
                      </a>
                    ) : (
                      <p className="mt-1 text-[15px] text-ink-800">{d.lines[0]}</p>
                    )}
                    {d.lines[1] && <p className="mt-0.5 text-[13px] text-ink-500">{d.lines[1]}</p>}
                    {d.pending && <p className="mt-1.5 text-xs font-medium text-ink-400">Details awaiting confirmation by the hospital</p>}
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-3xl border border-leaf-200 bg-leaf-50/70 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-leaf-700 ring-1 ring-inset ring-leaf-200" aria-hidden="true">
                  <Microscope className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-ink-900">{PATHOLOGY_LAB_INFO.fullName}</h2>
                  <p className="mt-0.5 text-xs font-medium text-leaf-700">
                    Reg. No. {PATHOLOGY_LAB_INFO.registrationNo} · {PATHOLOGY_LAB_INFO.timings}
                  </p>
                </div>
              </div>
              <dl className="mt-4 space-y-2 text-[13px] text-ink-700">
                <div>
                  <dt className="text-ink-500">Address</dt>
                  <dd className="font-medium text-ink-900">{PATHOLOGY_LAB_INFO.address}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">Free Home Collection &amp; WhatsApp</dt>
                  <dd className="flex flex-wrap gap-x-3 gap-y-1 font-semibold">
                    <a href={PATHOLOGY_LAB_INFO.homeCollectionHref} className="link">Call {PATHOLOGY_LAB_INFO.homeCollectionPhone}</a>
                    <a href={pathologyWhatsAppHref()} target="_blank" rel="noopener noreferrer" className="link">WhatsApp {PATHOLOGY_LAB_INFO.whatsappNumber}</a>
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-500">Other Contacts &amp; Email</dt>
                  <dd className="flex flex-wrap gap-x-3 gap-y-1">
                    <a href={PATHOLOGY_LAB_INFO.landlineHref} className="link">{PATHOLOGY_LAB_INFO.landlinePhone}</a>
                    <a href={PATHOLOGY_LAB_INFO.secondaryMobileHref} className="link">{PATHOLOGY_LAB_INFO.secondaryMobile}</a>
                    <a href={`mailto:${PATHOLOGY_LAB_INFO.email}`} className="link break-all">{PATHOLOGY_LAB_INFO.email}</a>
                  </dd>
                </div>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <AnchorButton href={PATHOLOGY_LAB_INFO.homeCollectionHref} size="sm" leftIcon={<PhoneCall className="h-3.5 w-3.5" />}>
                  Call {PATHOLOGY_LAB_INFO.homeCollectionPhone}
                </AnchorButton>
                <AnchorButton
                  href={pathologyWhatsAppHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="sm"
                  variant="outline"
                  leftIcon={<MessageCircle className="h-3.5 w-3.5 text-leaf-700" />}
                >
                  WhatsApp
                </AnchorButton>
              </div>
            </div>

            <p className="mt-5 flex items-start gap-2.5 text-[13px] leading-relaxed text-ink-500">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
              Doctors’ personal mobile numbers are kept confidential. Clinical questions are handled through the OPD chambers.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
              {outcome ? (
                <div className="py-10 text-center" role="status">
                  {outcome === 'sent' ? (
                    <>
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-leaf-100 text-leaf-700">
                        <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                      </span>
                      <h2 className="mt-5 text-xl font-semibold tracking-tight text-ink-900">Thank you, {name.trim().split(' ')[0]}</h2>
                      <p className="mx-auto mt-2 max-w-md text-[15px] text-ink-600">
                        Your enquiry has been sent. A member of the reception team will contact you on {phone}. For anything urgent, please call
                        reception.
                      </p>
                    </>
                  ) : (
                    <>
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-warning-50 text-warning-600">
                        <ShieldAlert className="h-7 w-7" aria-hidden="true" />
                      </span>
                      <h2 className="mt-5 text-xl font-semibold tracking-tight text-ink-900">Saved on this device only</h2>
                      <p className="mx-auto mt-2 max-w-md text-[15px] text-ink-600">
                        Online enquiries aren’t connected yet, so the hospital has <strong>not</strong> received this message. Please call
                        reception{isPlaceholder(settings.phone) ? '' : ` on ${phoneDisplay(settings.phone)}`} so we can help you.
                      </p>
                      {!isPlaceholder(settings.phone) && (
                        <AnchorButton variant="primary" href={phoneHref(settings.phone)} className="mt-6" leftIcon={<Phone className="h-4 w-4" />}>
                          Call reception
                        </AnchorButton>
                      )}
                    </>
                  )}
                  <Button
                    variant="outline"
                    className="mt-7"
                    onClick={() => {
                      setOutcome(null);
                      setName('');
                      setPhone('');
                      setEmail('');
                      setMessage('');
                    }}
                  >
                    Send another enquiry
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-ink-900">Send an enquiry</h2>
                    <p className="mt-1 text-sm text-ink-500">The reception team reviews enquiries during working hours.</p>
                  </div>
                  {Object.keys(errors).length > 0 && <Alert type="error">Please correct the highlighted fields.</Alert>}
                  {sendError && Object.keys(errors).length === 0 && (
                    <Alert
                      type="error"
                      title="Enquiry not sent"
                      action={
                        <Button type="button" variant="outline" size="sm" onClick={() => void send()} isLoading={isSubmitting} loadingText="Retrying…">
                          Try again
                        </Button>
                      }
                    >
                      {sendError}
                    </Alert>
                  )}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-name" className="field-label">Full name</label>
                      <input
                        id="c-name"
                        className="field-control"
                        autoComplete="name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'c-name-err' : undefined}
                      />
                      {errors.name && <p id="c-name-err" className="field-error">{errors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="c-phone" className="field-label">Mobile number</label>
                      <input
                        id="c-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        maxLength={10}
                        className="field-control"
                        placeholder="10 digits"
                        value={phone}
                        onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'c-phone-err' : undefined}
                      />
                      {errors.phone && <p id="c-phone-err" className="field-error">{errors.phone}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-email" className="field-label">
                        Email <span className="font-normal text-ink-400">(optional)</span>
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        autoComplete="email"
                        className="field-control"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'c-email-err' : undefined}
                      />
                      {errors.email && <p id="c-email-err" className="field-error">{errors.email}</p>}
                    </div>
                    <div>
                      <label htmlFor="c-dept" className="field-label">Topic</label>
                      <select id="c-dept" className="field-control" value={department} onChange={e => setDepartment(e.target.value)}>
                        <option value="Pediatric Enquiry">Pediatrics &amp; Neonatology (NICU / PICU)</option>
                        <option value="General Medicine">Medicine</option>
                        <option value="Gyne & Obs">Gyne &amp; Obs</option>
                        <option value="Dentistry">Dentistry</option>
                        <option value="TB Chest & Dermatology">TB Chest &amp; Dermatology</option>
                        <option value="OPD Booking">OPD appointment booking</option>
                        <option value="Pathology Lab">Pathology, packages &amp; home collection</option>
                        <option value="General Enquiry">General enquiry</option>
                        <option value="Patient Records">Medical document request</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="c-msg" className="field-label">Message</label>
                    <textarea
                      id="c-msg"
                      rows={5}
                      className="field-control resize-y"
                      placeholder="How can we help?"
                      value={message}
                      maxLength={ENQUIRY_LIMITS.message}
                      onChange={e => setMessage(e.target.value)}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'c-msg-err' : undefined}
                    />
                    {errors.message && <p id="c-msg-err" className="field-error">{errors.message}</p>}
                  </div>
                  <Button type="submit" size="lg" className="w-full sm:w-auto" isLoading={isSubmitting} loadingText="Sending…" leftIcon={<Send className="h-4 w-4" />}>
                    Send enquiry
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </Section>

      <Section size="md" className="pt-0">
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          <div className="flex flex-col gap-4 border-b border-line p-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">Visit Satya Hospital</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink-900">Find us on Google Maps</h2>
              <p className="mt-1 text-sm text-ink-600">{cleanSettingText(settings.address)}</p>
            </div>
            <AnchorButton
              href={HOSPITAL_PROFILE_INFO.mapDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              size="md"
              className="shrink-0"
              rightIcon={<ExternalLink className="h-4 w-4" />}
            >
              Open in Google Maps
            </AnchorButton>
          </div>
          <iframe
            title="Satya Hospital location map — B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj"
            src={HOSPITAL_PROFILE_INFO.mapEmbedUrl}
            className="h-[340px] w-full border-0 sm:h-[400px]"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </Section>
    </>
  );
};
