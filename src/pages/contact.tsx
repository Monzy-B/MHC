import LightSection from '@/components/LightSection';
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, CheckCircle, Loader2, AlertCircle, MessageCircle } from 'lucide-react';
import { contact, faqs } from 'virtual:content';
import { ContentListContext } from '@airo/content';
import FaqSection from '@/components/FaqSection';
import { officeAddress, officeDirections } from '@/lib/office';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const WA_LINK = 'https://wa.me/97450326523?text=Hello%20MH%20Consultancy%2C%20I%20would%20like%20to%20make%20an%20enquiry.';

const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/mh_consultancy.qr',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/share/1T2zsNuvKa/',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
      </svg>
    ),
  },
  {
    label: 'TikTok',
    href: 'https://www.tiktok.com/@mh_consultancy_hub',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z"/>
      </svg>
    ),
  },
];

interface FormState {
  fullName: string;
  phone: string;
  email: string;
  message: string;
  consent: boolean;
}

const INITIAL: FormState = { fullName: '', phone: '', email: '', message: '', consent: false };

function validateEmail(v: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
function validatePhone(v: string) { const d = v.replace(/\D/g, ''); return d.length >= 7 && d.length <= 20; }


export default function ContactPage() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState | 'submit', string>>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const set = (field: keyof FormState) => (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const value = e.target.type === 'checkbox'
      ? (e.target as HTMLInputElement).checked
      : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof FormState | 'submit', string>> = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    if (!form.phone.trim()) e.phone = 'Phone number is required.';
    else if (!validatePhone(form.phone)) e.phone = 'Please enter a valid phone number.';
    if (!form.email.trim()) e.email = 'Email address is required.';
    else if (!validateEmail(form.email)) e.email = 'Please enter a valid email address.';
    if (!form.message.trim()) e.message = 'Please enter a message.';
    if (!form.consent) e.consent = 'You must agree to proceed.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('submitting');

    const fd = new FormData();
    fd.append('fullName', form.fullName.trim());
    fd.append('phone', form.phone.trim());
    fd.append('email', form.email.trim());
    fd.append('service', 'General Enquiry');
    fd.append('country', '');
    fd.append('message', form.message.trim());
    fd.append('website', ''); // honeypot

    try {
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
    } catch {
      setErrors((prev) => ({ ...prev, submit: 'Could not connect. Please check your connection and try again.' }));
      setStatus('error');
    }
  };

  const inputBase = 'w-full px-4 py-3 rounded-xl border text-sm transition-colors outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]/30 bg-white';
  const inputOk  = inputBase + ' border-[hsl(var(--input))]';
  const inputErr = inputBase + ' border-[hsl(var(--destructive))]';

  return (
    <>
      <Helmet>
        <title>Contact MH Consultancy in Doha, Qatar</title>
        <meta name="description" content="Get in touch with MH Consultancy in Doha, Qatar. Send us a message, email us at info@mhconsultancy.co.site, or reach us on WhatsApp." />
        <meta property="og:title" content="Contact Us — MH Consultancy" />
        <meta property="og:description" content="Get in touch with MH Consultancy in Doha, Qatar." />
        <meta property="og:type" content="website" />
      </Helmet>

      {/* Hero */}
      <section className="mh-dark pt-32 pb-16 bg-[hsl(var(--primary))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.p
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' as const }}
            className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-3"
          >
            {contact.hero.eyebrow}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' as const, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight max-w-2xl"
          >
            {contact.hero.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' as const, delay: 0.2 }}
            className="mt-4 text-white/70 text-lg leading-relaxed max-w-2xl"
          >
            {contact.hero.intro}
          </motion.p>
        </div>
      </section>

      {/* Main */}
      <LightSection className="mh-light py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">

            {/* Left: details */}
            <div className="lg:col-span-2 space-y-8">
              {/* Contact details */}
              <div data-mh-reveal>
                <h2 className="text-lg font-bold text-[hsl(var(--primary))] mb-5">Contact details</h2>
                <ul className="space-y-5">
                  <li>
                    <a
                      href={'mailto:' + contact.details.email}
                      className="flex items-start gap-4 group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[hsl(var(--muted))] flex items-center justify-center text-[hsl(var(--accent))] shrink-0 group-hover:bg-[hsl(var(--primary))] group-hover:text-white transition-colors">
                        <Mail size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-0.5">{contact.details.emailLabel}</p>
                        <p className="text-sm text-[hsl(var(--foreground))] group-hover:text-[hsl(var(--accent))] transition-colors">{contact.details.email}</p>
                      </div>
                    </a>
                  </li>
                  <li>
                    <a
                      href={WA_LINK} target="_blank" rel="noopener noreferrer"
                      className="flex items-start gap-4 group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[hsl(var(--muted))] flex items-center justify-center text-[hsl(var(--accent))] shrink-0 group-hover:bg-[hsl(var(--primary))] group-hover:text-white transition-colors">
                        <Phone size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-0.5">{contact.details.phoneLabel}</p>
                        <p className="text-sm text-[hsl(var(--foreground))] group-hover:text-[hsl(var(--accent))] transition-colors">{contact.details.phone}</p>
                      </div>
                    </a>
                  </li>
                  <li className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[hsl(var(--muted))] flex items-center justify-center text-[hsl(var(--accent))] shrink-0">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-0.5">{contact.details.locationLabel}</p>
                      <address className="text-sm not-italic text-[hsl(var(--foreground))] leading-relaxed">{officeAddress}</address>
                    </div>
                  </li>
                </ul>
              </div>

              {/* WhatsApp CTA */}
              <div data-mh-reveal>
                <a
                  href={WA_LINK} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-3 w-full justify-center py-3.5 px-5 rounded-xl bg-[hsl(var(--whatsapp-green))] text-white font-semibold text-sm hover:opacity-90 active:scale-95 transition-all"
                >
                  <MessageCircle size={18} />
                  Chat on WhatsApp
                </a>
              </div>

              {/* Social */}
              <div data-mh-reveal>
                <p className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-4">{contact.social.heading}</p>
                <div className="flex items-center gap-3">
                  {SOCIAL_LINKS.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="w-10 h-10 rounded-xl border border-[hsl(var(--border))] flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] hover:border-[hsl(var(--primary))]/40 transition-colors"
                    >
                      {s.icon}
                    </a>
                  ))}
                </div>
              </div>

              <div data-mh-reveal className="mh-contact-directions mh-panel">
                <img src="/assets/destinations/doha.webp" alt="The National Museum of Qatar near the office" loading="lazy" decoding="async" />
                <a href={officeDirections} target="_blank" rel="noopener noreferrer" className="mh-gold-button inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold">
                  <MapPin size={16} aria-hidden="true" /> {contact.details.directionsLabel}
                </a>
              </div>
            </div>

            {/* Right: form */}
            <div data-mh-reveal className="lg:col-span-3">
              <div className="mh-panel bg-white border border-[hsl(var(--border))] rounded-2xl p-6 sm:p-8">
                <h2 className="text-xl font-bold text-[hsl(var(--primary))] mb-1">{contact.form.heading}</h2>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mb-7">{contact.form.subheading}</p>

                {status === 'success' ? (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 rounded-full bg-[hsl(var(--success))]/10 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle size={28} className="text-[hsl(var(--success))]" />
                    </div>
                    <h3 className="text-lg font-bold text-[hsl(var(--primary))] mb-2">{contact.form.successHeading}</h3>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">{contact.form.successBody}</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    {/* Honeypot */}
                    <input type="text" name="website" tabIndex={-1} aria-hidden="true"
                      className="absolute opacity-0 pointer-events-none w-0 h-0" autoComplete="off" />

                    <div className="space-y-5">
                      {/* Name */}
                      <div>
                        <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5" htmlFor="c-name">
                          Full name <span className="text-[hsl(var(--destructive))]">*</span>
                        </label>
                        <input id="c-name" type="text" autoComplete="name"
                          value={form.fullName} onChange={set('fullName')}
                          placeholder={contact.form.namePlaceholder}
                          className={errors.fullName ? inputErr : inputOk} />
                        {errors.fullName && <p className="mt-1 text-xs text-[hsl(var(--destructive))]">{errors.fullName}</p>}
                      </div>

                      {/* Phone + Email side by side on md+ */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5" htmlFor="c-phone">
                            Phone / WhatsApp <span className="text-[hsl(var(--destructive))]">*</span>
                          </label>
                          <input id="c-phone" type="tel" autoComplete="tel"
                            value={form.phone} onChange={set('phone')}
                            placeholder={contact.form.phonePlaceholder}
                            className={errors.phone ? inputErr : inputOk} />
                          {errors.phone && <p className="mt-1 text-xs text-[hsl(var(--destructive))]">{errors.phone}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5" htmlFor="c-email">
                            Email address <span className="text-[hsl(var(--destructive))]">*</span>
                          </label>
                          <input id="c-email" type="email" autoComplete="email"
                            value={form.email} onChange={set('email')}
                            placeholder={contact.form.emailPlaceholder}
                            className={errors.email ? inputErr : inputOk} />
                          {errors.email && <p className="mt-1 text-xs text-[hsl(var(--destructive))]">{errors.email}</p>}
                        </div>
                      </div>

                      {/* Message */}
                      <div>
                        <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5" htmlFor="c-message">
                          Message <span className="text-[hsl(var(--destructive))]">*</span>
                        </label>
                        <textarea id="c-message" rows={5}
                          value={form.message} onChange={set('message')}
                          placeholder={contact.form.messagePlaceholder}
                          className={'w-full px-4 py-3 rounded-xl border text-sm transition-colors outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]/30 resize-none bg-white ' + (errors.message ? 'border-[hsl(var(--destructive))]' : 'border-[hsl(var(--input))]')} />
                        {errors.message && <p className="mt-1 text-xs text-[hsl(var(--destructive))]">{errors.message}</p>}
                      </div>

                      {/* Consent */}
                      <div>
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input type="checkbox" checked={form.consent}
                            onChange={set('consent')}
                            className="mt-0.5 w-4 h-4 rounded border-[hsl(var(--input))] accent-[hsl(var(--primary))] cursor-pointer shrink-0" />
                          <span className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">{contact.form.consentText}</span>
                        </label>
                        {errors.consent && <p className="mt-1 text-xs text-[hsl(var(--destructive))]">{errors.consent}</p>}
                      </div>

                      {/* Submit error */}
                      {errors.submit && (
                        <div className="flex items-start gap-2 bg-[hsl(var(--destructive))]/5 border border-[hsl(var(--destructive))]/20 rounded-xl px-4 py-3">
                          <AlertCircle size={16} className="text-[hsl(var(--destructive))] mt-0.5 shrink-0" />
                          <p className="text-sm text-[hsl(var(--destructive))]">{errors.submit}</p>
                        </div>
                      )}

                      {/* Submit */}
                      <button
                        type="submit" disabled={status === 'submitting'}
                        className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[hsl(var(--primary))] text-white font-semibold text-sm hover:bg-[hsl(var(--secondary))] active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {status === 'submitting' ? (
                          <><Loader2 size={16} className="animate-spin" /> Sending…</>
                        ) : (
                          contact.form.submitLabel
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </LightSection>

      {/* FAQ */}
      <FaqSection contactHref="/contact">
        <ContentListContext field="faqs">
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, i) => (
              <AccordionItem
                data-mh-reveal
                key={faq.id}
                value={'faq-' + i}
                className="bg-white border border-[hsl(var(--border))] rounded-xl px-5 data-[state=open]:shadow-sm"
              >
                <AccordionTrigger className="text-sm font-semibold text-[hsl(var(--primary))] text-left py-4 hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed pb-4">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </ContentListContext>
      </FaqSection>
    </>
  );
}
