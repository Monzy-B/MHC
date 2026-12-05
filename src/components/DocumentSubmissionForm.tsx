import { useState, useRef, useCallback } from 'react';
import { MessageCircle, Upload, X, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { documentBackend, submitDocuments } from '@/lib/document-backend';

export interface ExtraField {
  id: string;
  label: string;
  type: 'select' | 'text';
  placeholder?: string;
  options?: string[]; // for type === 'select'
}

interface Props {
  service: string;
  country?: string;
  /** Optional extra fields rendered between Message and Documents */
  extraFields?: ExtraField[];
  /** Custom WhatsApp message override */
  waMessageOverride?: string;
}

interface FormState {
  fullName: string;
  phone: string;
  email: string;
  message: string;
  consent: boolean;
}

const INITIAL: FormState = { fullName: '', phone: '', email: '', message: '', consent: false };
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTS = new Set(['.pdf', '.jpg', '.jpeg', '.png']);
const ALLOWED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);

function validateEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}
function validatePhone(v: string) {
  const d = v.replace(/\D/g, '');
  return d.length >= 7 && d.length <= 20;
}

export default function DocumentSubmissionForm({ service, country, extraFields, waMessageOverride }: Props) {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState | 'files' | 'submit', string>>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const serviceLabel = service + (country ? ' — ' + country : '');
  const waText = waMessageOverride
    ? waMessageOverride
    : 'Hello MH Consultancy, I need help with ' + service + (country ? ' — ' + country : '') + '.';
  const waLink = 'https://wa.me/97450326523?text=' + encodeURIComponent(waText);

  // Extra field values (keyed by ExtraField.id)
  const [extraValues, setExtraValues] = useState<Record<string, string>>({});
  const setExtra = (id: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setExtraValues((prev) => ({ ...prev, [id]: e.target.value }));
  };

  const set = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const value = e.target.type === 'checkbox'
      ? (e.target as HTMLInputElement).checked
      : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const addFiles = useCallback((incoming: FileList | null) => {
    if (!incoming) return;
    const next: File[] = [];
    const errs: string[] = [];
    Array.from(incoming).forEach((f) => {
      const ext = '.' + (f.name.split('.').pop() ?? '').toLowerCase();
      if (!ALLOWED_TYPES.has(f.type) && !ALLOWED_EXTS.has(ext)) {
        errs.push('"' + f.name + '" is not allowed (PDF, JPG, PNG only)');
        return;
      }
      if (f.size > MAX_FILE_BYTES) {
        errs.push('"' + f.name + '" exceeds the 10 MB limit');
        return;
      }
      next.push(f);
    });
    setFiles((prev) => {
      const combined = [...prev, ...next];
      if (combined.length > 10) {
        errs.push('Maximum 10 files allowed');
        return prev;
      }
      return combined;
    });
    if (errs.length) setErrors((prev) => ({ ...prev, files: errs.join('. ') }));
    else setErrors((prev) => ({ ...prev, files: undefined }));
  }, []);

  const removeFile = (i: number) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const validate = (): boolean => {
    const e: Partial<Record<keyof FormState | 'files' | 'submit', string>> = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    if (!form.phone.trim()) e.phone = 'Phone number is required.';
    else if (!validatePhone(form.phone)) e.phone = 'Please enter a valid phone number.';
    if (!form.email.trim()) e.email = 'Email address is required.';
    else if (!validateEmail(form.email)) e.email = 'Please enter a valid email address.';
    if (!form.consent) e.consent = 'You must agree to proceed.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('submitting');

    const fd = new FormData();
    fd.append('fullName', form.fullName.trim());
    fd.append('phone', form.phone.trim());
    fd.append('email', form.email.trim());
    fd.append('service', service);
    fd.append('country', country ?? '');
    fd.append('message', form.message.trim());
    fd.append('website', String(new FormData(e.currentTarget).get('website') ?? ''));
    fd.append('consent', String(form.consent));
    // Extra fields
    if (extraFields) {
      extraFields.forEach((f) => {
        fd.append(f.id, (extraValues[f.id] ?? '').trim());
      });
    }
    try {
      if (documentBackend) {
        await submitDocuments(fd, files);
        setStatus('success');
        return;
      }
      files.forEach((f) => fd.append('files', f));
      const res = await fetch('/api/submissions', { method: 'POST', body: fd });
      const data: unknown = await res.json();
      if (res.ok && typeof data === 'object' && data !== null && 'ok' in data) {
        setStatus('success');
      } else {
        const msg = (typeof data === 'object' && data !== null && 'error' in data)
          ? String((data as { error: unknown }).error)
          : 'Something went wrong. Please try again.';
        setErrors((prev) => ({ ...prev, submit: msg }));
        setStatus('error');
      }
    } catch (error) {
      const message = documentBackend && error instanceof Error && !(error instanceof TypeError)
        ? error.message
        : 'Could not connect. Please check your connection and try again.';
      setErrors((prev) => ({ ...prev, submit: message }));
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div id="upload" className="mh-panel bg-white border border-[hsl(var(--border))] rounded-2xl p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-[hsl(var(--success))]/10 flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={28} className="text-[hsl(var(--success))]" />
        </div>
        <h3 className="text-lg font-bold text-[hsl(var(--primary))] mb-2">Thank you.</h3>
        <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
          Our team will contact you shortly.
        </p>
      </div>
    );
  }

  const inputBase = 'w-full px-4 py-2.5 rounded-xl border text-sm transition-colors outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]/30 bg-white';
  const inputOk = inputBase + ' border-[hsl(var(--input))]';
  const inputErr = inputBase + ' border-[hsl(var(--destructive))]';

  return (
    <div id="upload" className="space-y-6">
      {/* Form card */}
      <div className="mh-panel bg-white border border-[hsl(var(--border))] rounded-2xl p-6 sm:p-8">
        <h3 className="text-lg font-bold text-[hsl(var(--primary))] mb-1">Submit your documents</h3>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">{serviceLabel}</p>

        <form onSubmit={handleSubmit} noValidate>
          <input name="website" type="text" hidden tabIndex={-1} autoComplete="off" />
          {/* Honeypot — hidden from real users */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            aria-hidden="true"
            className="absolute opacity-0 pointer-events-none w-0 h-0"
            autoComplete="off"
          />

          <div className="space-y-4">
            {/* Full name */}
            <div>
              <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5" htmlFor="sub-fullName">
                Full name <span className="text-[hsl(var(--destructive))]">*</span>
              </label>
              <input
                id="sub-fullName"
                type="text"
                autoComplete="name"
                value={form.fullName}
                onChange={set('fullName')}
                placeholder="Your full name"
                className={errors.fullName ? inputErr : inputOk}
              />
              {errors.fullName && <p className="mt-1 text-xs text-[hsl(var(--destructive))]">{errors.fullName}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5" htmlFor="sub-phone">
                Phone / WhatsApp number <span className="text-[hsl(var(--destructive))]">*</span>
              </label>
              <input
                id="sub-phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={set('phone')}
                placeholder="+974 5000 0000"
                className={errors.phone ? inputErr : inputOk}
              />
              {errors.phone && <p className="mt-1 text-xs text-[hsl(var(--destructive))]">{errors.phone}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5" htmlFor="sub-email">
                Email address <span className="text-[hsl(var(--destructive))]">*</span>
              </label>
              <input
                id="sub-email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={set('email')}
                placeholder="you@example.com"
                className={errors.email ? inputErr : inputOk}
              />
              {errors.email && <p className="mt-1 text-xs text-[hsl(var(--destructive))]">{errors.email}</p>}
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5" htmlFor="sub-message">
                Message <span className="text-[hsl(var(--muted-foreground))] font-normal">(optional)</span>
              </label>
              <textarea
                id="sub-message"
                rows={3}
                value={form.message}
                onChange={set('message')}
                placeholder="Any additional information for our team…"
                className="w-full px-4 py-2.5 rounded-xl border border-[hsl(var(--input))] text-sm transition-colors outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]/30 resize-none bg-white"
              />
            </div>

            {/* Extra fields (e.g. company type, business activity) */}
            {extraFields && extraFields.map((field) => (
              <div key={field.id}>
                <label
                  className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5"
                  htmlFor={'sub-extra-' + field.id}
                >
                  {field.label}{' '}
                  <span className="text-[hsl(var(--muted-foreground))] font-normal">(optional)</span>
                </label>
                {field.type === 'select' && field.options ? (
                  <select
                    id={'sub-extra-' + field.id}
                    value={extraValues[field.id] ?? ''}
                    onChange={setExtra(field.id)}
                    className={inputOk + ' appearance-none cursor-pointer'}
                  >
                    <option value="">{field.placeholder ?? 'Select…'}</option>
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={'sub-extra-' + field.id}
                    type="text"
                    value={extraValues[field.id] ?? ''}
                    onChange={setExtra(field.id)}
                    placeholder={field.placeholder ?? ''}
                    className={inputOk}
                  />
                )}
              </div>
            ))}

            {/* File upload */}
            <div>
              <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5">
                Documents{' '}
                <span className="text-[hsl(var(--muted-foreground))] font-normal">(PDF, JPG, PNG — max 10 MB each)</span>
              </label>
              <div
                role="button"
                tabIndex={0}
                aria-label="Upload documents"
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
                className={
                  'cursor-pointer rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ' +
                  (dragOver
                    ? 'border-[hsl(var(--accent))] bg-[hsl(var(--accent))]/5'
                    : 'border-[hsl(var(--border))] hover:border-[hsl(var(--accent))]/50 hover:bg-[hsl(var(--muted))]/50')
                }
              >
                <Upload size={20} className="mx-auto text-[hsl(var(--muted-foreground))] mb-2" />
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  Drag files here or <span className="text-[hsl(var(--accent))] font-medium">browse</span>
                </p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]/70 mt-1">Up to 10 files, 10 MB each</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => addFiles(e.target.files)}
              />
              {errors.files && <p className="mt-1 text-xs text-[hsl(var(--destructive))]">{errors.files}</p>}

              {/* File list */}
              {files.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {files.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 bg-[hsl(var(--muted))] rounded-lg px-3 py-2">
                      <FileText size={14} className="text-[hsl(var(--accent))] shrink-0" />
                      <span className="text-xs text-[hsl(var(--foreground))] flex-1 truncate">{f.name}</span>
                      <span className="text-xs text-[hsl(var(--muted-foreground))] shrink-0">
                        {(f.size / 1024 / 1024).toFixed(1)} MB
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        aria-label={'Remove ' + f.name}
                        className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Consent */}
            <div>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={set('consent')}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[hsl(var(--input))] accent-[hsl(var(--primary))]"
                />
                <span className="text-xs text-[hsl(var(--muted-foreground))] leading-relaxed">
                  I agree to MH Consultancy handling my documents for this application. My documents are used only to process my enquiry.{' '}
                  <span className="text-[hsl(var(--destructive))]">*</span>
                </span>
              </label>
              {errors.consent && <p className="mt-1 text-xs text-[hsl(var(--destructive))]">{errors.consent}</p>}
            </div>

            {/* Submit error */}
            {errors.submit && (
              <div className="flex items-start gap-2 bg-[hsl(var(--destructive))]/5 border border-[hsl(var(--destructive))]/20 rounded-xl px-4 py-3">
                <AlertCircle size={15} className="text-[hsl(var(--destructive))] mt-0.5 shrink-0" />
                <p className="text-xs text-[hsl(var(--destructive))]">{errors.submit}</p>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-[hsl(var(--primary))] text-white text-sm font-semibold hover:bg-[hsl(var(--secondary))] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {status === 'submitting' ? (
                <><Loader2 size={16} className="animate-spin" /> Submitting…</>
              ) : (
                <><Upload size={16} /> Submit documents</>
              )}
            </button>
          </div>
        </form>

        {/* Privacy notice */}
        <p className="mt-5 text-xs text-[hsl(var(--muted-foreground))]/80 leading-relaxed border-t border-[hsl(var(--border))] pt-4">
          Your documents and personal information are stored securely and used only to process your visa enquiry. {documentBackend ? 'Document access is restricted to authorised staff.' : 'We do not share your information with third parties.'} You may request deletion of your data at any time by contacting us at info@mhconsultancy.co.site.
        </p>
      </div>

      {/* WhatsApp alternative */}
      <div className="bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/15 rounded-2xl p-6 text-center">
        <MessageCircle size={22} className="mx-auto text-[hsl(var(--accent))] mb-3" />
        <p className="text-sm font-semibold text-[hsl(var(--primary))] mb-1">Prefer not to upload online?</p>
        <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4 leading-relaxed">
          Send your documents directly on WhatsApp and our team will guide you from there.
        </p>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[hsl(var(--primary))] text-white text-sm font-semibold hover:bg-[hsl(var(--secondary))] transition-colors"
        >
          <MessageCircle size={15} />
          Send via WhatsApp instead
        </a>
      </div>
    </div>
  );
}
