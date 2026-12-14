import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ExternalLink, ImagePlus, IndianRupee, Quote, Save } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { AnchorButton, Button } from '../../components/common/Button';
import { MedicalLoader } from '../../components/common/MedicalLoader';
import { PageHeader, Panel, Tabs } from '../../components/dashboard/Dashboard';
import { useAuth } from '../../context/AuthContext';
import { GALLERY_PHOTO_TYPES, WEBSITE_PAGES } from '../../lib/websiteContent';
import { websiteEditor, type WebsitePhoto, type WebsitePrice, type WebsiteSettings, type WebsiteTestimonial } from '../../services/websiteEditor';

const editorTabs = [
  { id: 'website', label: 'Website information' },
  { id: 'opd', label: 'OPD pricing' },
  { id: 'lab', label: 'Pathology pricing' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'testimonials', label: 'Testimonials' },
] as const;

type EditorTab = typeof editorTabs[number]['id'];

function useSave() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const locked = useRef(false);

  const save = async (event: FormEvent, action: () => Promise<void>, success: string) => {
    event.preventDefault();
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await action();
      setMessage(success);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save changes.');
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };

  return { busy, message, error, save };
}

function Feedback({ error, message }: { error: string; message: string }) {
  if (error) return <Alert type="error">{error}</Alert>;
  if (message) return <Alert type="success">{message}</Alert>;
  return null;
}

function EditorData<T>({ load, children }: { load: () => Promise<T>; children: (data: T) => ReactNode }) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void load().then(next => { if (active) setData(next); }).catch(err => {
      if (active) setError(err instanceof Error ? err.message : 'Could not load website settings.');
    });
    return () => { active = false; };
  }, [load, attempt]);

  if (error) return (
    <Panel>
      <Alert type="error" title="Could not open this editor">{error}</Alert>
      <Button className="mt-3" variant="outline" onClick={() => { setError(''); setAttempt(n => n + 1); }}>Try again</Button>
    </Panel>
  );
  if (data === null) return <MedicalLoader label="Loading editor…" />;
  return children(data);
}

function TextField({ label, value, onChange, max, type = 'text', required = true, multiline = false }: {
  label: string; value: string; onChange: (next: string) => void; max: number;
  type?: 'text' | 'email' | 'tel'; required?: boolean; multiline?: boolean;
}) {
  const props = { value, maxLength: max, required, className: 'field-control' };
  return (
    <label className="block min-w-0">
      <span className="field-label">{label}</span>
      {multiline
        ? <textarea {...props} rows={3} onChange={event => onChange(event.target.value)} />
        : <input {...props} type={type} onChange={event => onChange(event.target.value)} />}
    </label>
  );
}

function WebsiteInformation({ initial }: { initial: WebsiteSettings }) {
  const [draft, setDraft] = useState(initial);
  const [page, setPage] = useState('home');
  const { busy, error, message, save } = useSave();
  const set = (field: keyof WebsiteSettings, value: string) => setDraft(previous => ({ ...previous, [field]: value }));
  const copy = (key: string, value: string) => setDraft(previous => ({ ...previous, website_copy: { ...previous.website_copy, [key]: value } }));

  return (
    <form className="space-y-5" onSubmit={event => save(event, async () => {
      await websiteEditor.saveInformation(draft);
      setDraft(await websiteEditor.settings());
    }, 'Website information saved.')}>
      <Panel title="Hospital details" description="These contact details appear on the public website.">
        <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
          <TextField label="Hospital name" value={draft.hospital_name} onChange={v => set('hospital_name', v)} max={55} />
          <TextField label="Email address" value={draft.email} onChange={v => set('email', v)} max={150} type="email" />
          <TextField label="Reception phone" value={draft.phone} onChange={v => set('phone', v)} max={30} type="tel" />
          <TextField label="Emergency phone" value={draft.emergency_phone} onChange={v => set('emergency_phone', v)} max={30} type="tel" />
          <TextField label="Street address" value={draft.address} onChange={v => set('address', v)} max={350} multiline />
          <TextField label="Homepage notice" value={draft.notice_banner || ''} onChange={v => set('notice_banner', v)} max={1000} required={false} multiline />
        </fieldset>
      </Panel>
      <Panel title="Page headings and introductions" description="Leave a field blank to use the existing text.">
        <fieldset disabled={busy} className="space-y-4">
          <label className="block max-w-md">
            <span className="field-label">Page or section</span>
            <select value={page} onChange={event => setPage(event.target.value)} className="field-control min-h-11">
              {WEBSITE_PAGES.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </label>
          <TextField label="Heading" value={draft.website_copy[page + 'Title'] || ''} onChange={v => copy(page + 'Title', v)} max={90} required={false} />
          <TextField label="Introduction" value={draft.website_copy[page + 'Intro'] || ''} onChange={v => copy(page + 'Intro', v)} max={700} required={false} multiline />
        </fieldset>
      </Panel>
      <Feedback error={error} message={message} />
      <Button type="submit" isLoading={busy} leftIcon={<Save size={16} />}>Save website information</Button>
    </form>
  );
}

async function opdPrices(): Promise<WebsitePrice[]> {
  const data = await websiteEditor.settings();
  return [{ id: data.id, kind: 'opd', name: 'OPD consultation', price: data.consultation_fee }];
}

function PriceEditor({ initial, lab }: { initial: WebsitePrice[]; lab: boolean }) {
  const [prices, setPrices] = useState(initial);
  const [selected, setSelected] = useState(initial[0]?.id || '');
  const [value, setValue] = useState(String(initial[0]?.price ?? ''));
  const { busy, error, message, save } = useSave();
  const item = prices.find(row => row.id === selected);
  const choose = (id: string) => {
    setSelected(id);
    setValue(String(prices.find(row => row.id === id)?.price ?? ''));
  };

  return (
    <Panel title={lab ? 'Lab catalogue pricing' : 'OPD consultation fee'} description="Updated prices apply to new bookings and orders.">
      {!item ? <p className="text-sm text-ink-600">There are no prices available to edit.</p> : (
        <form className="space-y-4" onSubmit={event => save(event, async () => {
          const amount = Number(value);
          await websiteEditor.savePrice(item, amount);
          setPrices(current => current.map(row => row.id === item.id ? { ...row, price: amount } : row));
        }, 'Price updated.')}>
          <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
            {lab && (
              <label className="block min-w-0">
                <span className="field-label">Test or package</span>
                <select className="field-control min-h-11" value={selected} onChange={event => choose(event.target.value)}>
                  <optgroup label="Lab tests">{prices.filter(row => row.kind === 'test').map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</optgroup>
                  <optgroup label="Packages">{prices.filter(row => row.kind === 'package').map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</optgroup>
                </select>
              </label>
            )}
            <label className="block">
              <span className="field-label">Price (₹)</span>
              <input value={value} onChange={event => setValue(event.target.value)} type="number" min="0" max="1000000" step="0.01" required className="field-control min-h-11" />
              <span className="field-hint block">{item.price == null ? 'Current fee is unset.' : 'Current price ₹' + item.price.toFixed(2)}</span>
            </label>
          </fieldset>
          <Feedback error={error} message={message} />
          <Button type="submit" isLoading={busy} disabled={value === '' || Number(value) === item.price} leftIcon={<IndianRupee size={16} />}>Save price</Button>
        </form>
      )}
    </Panel>
  );
}

function newPhoto(): WebsitePhoto {
  return { id: crypto.randomUUID(), storage_path: '', title: '', image_alt: '', category: 'reception', room_info: '', description: '', is_active: true };
}

function GalleryEditor({ initial }: { initial: WebsitePhoto[] }) {
  const [rows, setRows] = useState(initial);
  const [draft, setDraft] = useState(newPhoto);
  const [file, setFile] = useState<File | null>(null);
  const { busy, error, message, save } = useSave();
  const set = (field: keyof WebsitePhoto, value: string | boolean) => setDraft(item => ({ ...item, [field]: value }));
  const edit = (item: WebsitePhoto) => { setDraft(item); setFile(null); };

  return (
    <Panel title="Gallery photos" description="Published photos appear in Gallery and in the homepage carousel. Upload photos cleared for public display.">
      <div className="mb-5 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => edit(newPhoto())} leftIcon={<ImagePlus size={16} />}>New photo</Button>
        {rows.map(row => <Button key={row.id} size="sm" variant={row.id === draft.id ? 'soft' : 'ghost'} disabled={busy} onClick={() => edit(row)}>{row.title}{row.is_active ? '' : ' (hidden)'}</Button>)}
      </div>
      <form className="space-y-4" onSubmit={event => save(event, async () => {
        let photo = draft;
        if (!photo.storage_path && file) {
          photo = { ...draft, storage_path: await websiteEditor.uploadPhoto(draft.id, file) };
          setDraft(photo);
          setFile(null);
        }
        await websiteEditor.savePhoto(photo);
        setRows(current => [photo, ...current.filter(row => row.id !== photo.id)]);
      }, 'Gallery photo saved.')}>
        <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            {draft.storage_path ? (
              <img src={websiteEditor.photoUrl(draft.storage_path)} alt={draft.image_alt} className="h-36 max-w-full rounded-xl object-contain" />
            ) : (
              <label className="block">
                <span className="field-label">Photo file (up to 5 MB)</span>
                <input key={draft.id} type="file" accept={Object.keys(GALLERY_PHOTO_TYPES).join(',')} required className="field-control" onChange={event => setFile(event.target.files?.[0] ?? null)} />
              </label>
            )}
          </div>
          <TextField label="Photo title" value={draft.title} onChange={v => set('title', v)} max={120} />
          <TextField label="Image description for screen readers" value={draft.image_alt} onChange={v => set('image_alt', v)} max={200} />
          <label className="block">
            <span className="field-label">Category</span>
            <select value={draft.category} onChange={event => set('category', event.target.value)} className="field-control min-h-11">
              <option value="reception">Reception & hospital</option>
              <option value="campus">Hospital campus</option>
              <option value="chambers">Consultation rooms</option>
              <option value="daycare">Wards & special care</option>
              <option value="pathology">Pathology lab</option>
            </select>
          </label>
          <TextField label="Room or location" value={draft.room_info} onChange={v => set('room_info', v)} max={120} required={false} />
          <TextField label="Gallery caption" value={draft.description} onChange={v => set('description', v)} max={700} required={false} multiline />
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={draft.is_active} onChange={event => set('is_active', event.target.checked)} className="size-4 accent-brand-700" />
            Show in Gallery and carousel
          </label>
        </fieldset>
        <Feedback error={error} message={message} />
        <Button type="submit" isLoading={busy} leftIcon={<Save size={16} />}>Save gallery photo</Button>
      </form>
    </Panel>
  );
}

function newTestimonial(): WebsiteTestimonial {
  return { id: crypto.randomUUID(), patient_name: '', locality: '', department: '', service_type: '', comment: '', is_approved: false };
}

function TestimonialEditor({ initial }: { initial: WebsiteTestimonial[] }) {
  const [rows, setRows] = useState(initial);
  const [draft, setDraft] = useState(newTestimonial);
  const { busy, error, message, save } = useSave();
  const set = (field: keyof WebsiteTestimonial, value: string | boolean) => setDraft(item => ({ ...item, [field]: value }));

  return (
    <Panel title="Patient testimonials" description="Use the display name and testimonial the patient has agreed to share publicly.">
      <div className="mb-5 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => setDraft(newTestimonial())} leftIcon={<Quote size={16} />}>New testimonial</Button>
        {rows.map(row => <Button key={row.id} size="sm" variant={row.id === draft.id ? 'soft' : 'ghost'} disabled={busy} onClick={() => setDraft(row)}>{row.patient_name}{row.is_approved ? '' : ' (draft)'}</Button>)}
      </div>
      <form className="space-y-4" onSubmit={event => save(event, async () => {
        await websiteEditor.saveTestimonial(draft);
        setRows(current => [draft, ...current.filter(row => row.id !== draft.id)]);
      }, draft.is_approved ? 'Testimonial published.' : 'Testimonial draft saved.')}>
        <fieldset disabled={busy} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Public display name" value={draft.patient_name} onChange={v => set('patient_name', v)} max={100} />
            <TextField label="Locality" value={draft.locality} onChange={v => set('locality', v)} max={100} />
            <TextField label="Department" value={draft.department} onChange={v => set('department', v)} max={100} />
            <TextField label="Service" value={draft.service_type} onChange={v => set('service_type', v)} max={100} />
          </div>
          <TextField label="Testimonial" value={draft.comment} onChange={v => set('comment', v)} max={2500} multiline />
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={draft.is_approved} onChange={event => set('is_approved', event.target.checked)} className="size-4 accent-brand-700" />
            Publish on the website
          </label>
        </fieldset>
        <Feedback error={error} message={message} />
        <Button type="submit" isLoading={busy} leftIcon={<Save size={16} />}>Save testimonial</Button>
      </form>
    </Panel>
  );
}

export function DeveloperPanel() {
  const [tab, setTab] = useState<EditorTab>('website');
  const { isLiveSession } = useAuth();

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Website management" title="Developer Panel" description="Edit public information, photos, testimonials and booking prices."
        actions={<AnchorButton href="/" variant="outline" leftIcon={<ExternalLink size={16} />}>View website</AnchorButton>} />
      {!isLiveSession ? (
        <Alert type="info" title="Staff session required">Sign in to Supabase as a Developer or Super Admin to save website changes.</Alert>
      ) : (
        <>
          <Panel flush>
            <Tabs label="Website management sections" layoutId="website-editor-tab" value={tab} onChange={setTab} items={[...editorTabs]} className="px-3 sm:px-4" />
          </Panel>
          {tab === 'website' && <EditorData load={websiteEditor.settings}>{data => <WebsiteInformation initial={data} />}</EditorData>}
          {tab === 'opd' && <EditorData key="opd" load={opdPrices}>{data => <PriceEditor initial={data} lab={false} />}</EditorData>}
          {tab === 'lab' && <EditorData key="lab" load={websiteEditor.labPrices}>{data => <PriceEditor initial={data} lab />}</EditorData>}
          {tab === 'gallery' && <EditorData load={websiteEditor.photos}>{data => <GalleryEditor initial={data} />}</EditorData>}
          {tab === 'testimonials' && <EditorData load={websiteEditor.testimonials}>{data => <TestimonialEditor initial={data} />}</EditorData>}
        </>
      )}
    </div>
  );
}
