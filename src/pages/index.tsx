import { useEffect } from 'react';
import LightSection from '@/components/LightSection';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, useReducedMotion } from 'motion/react';
import Link from '@/components/SiteLink';
import {
  ChevronDown, MessageCircle,
  FileText, Plane, Building2,
  MapPin, ListChecks, ArrowRight, ArrowRightCircle, MessageSquare,
} from 'lucide-react';
import { home, faqs } from 'virtual:content';
import { ContentListContext } from '@airo/content';
import FaqSection from '@/components/FaqSection';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import VisaSupportShowcase from '@/components/VisaSupportShowcase';
import ClientTestimonials from '@/components/ClientTestimonials';
import { formatUmrahPrice, umrahPackages, umrahPath } from '@/data/umrah-packages';

const WA_LINK = 'https://wa.me/97450326523?text=Hello%20MH%20Consultancy%2C%20I%20would%20like%20to%20make%20an%20enquiry.';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const serviceIcons: Record<string, React.ReactNode> = {
  'work-permit':         <FileText size={32} />,
  'visit-visa':          <Plane size={32} />,
  'business-formation':  <Building2 size={32} />,
};

const whyUsIcons: Record<string, React.ReactNode> = {
  'experienced-team':    <MessageSquare size={22} />,
  'transparent-process': <ListChecks size={22} />,
  'step-by-step':        <ArrowRightCircle size={22} />,
  'client-support':      <MapPin size={22} />,
  'accuracy':            <FileText size={22} />,
};

const featuredDestinations = [
  {
    slug: 'turkey',
    name: 'Cappadocia',
    country: 'Türkiye',
    image: 'cappadocia.webp',
    alt: 'Hot-air balloons rising above Cappadocia’s rock formations at sunrise',
  },
  {
    slug: 'uk',
    name: 'Edinburgh',
    country: 'United Kingdom',
    image: 'edinburgh.webp',
    alt: 'Edinburgh Castle on a sunlit hill above Princes Street Gardens',
  },
  {
    slug: 'canada',
    name: 'Toronto',
    country: 'Canada',
    image: 'toronto.webp',
    alt: 'The CN Tower and Toronto skyline across Lake Ontario',
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const reducedMotion = useReducedMotion();
  const headline = home.hero.headline.match(/^(.+)\s+(\S+\s+\S+)$/);

  useEffect(() => {
    const sectionId = window.location.hash.slice(1);
    if (sectionId === 'visa-support' || sectionId === 'testimonials') {
      document.getElementById(sectionId)?.scrollIntoView();
    }
  }, []);

  const scrollToAbout = () =>
    document.getElementById('about')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });

  return (
    <>
      <Helmet>
        <title>Visa &amp; Immigration Consultancy in Doha | MH Consultancy</title>
        <meta
          name="description"
          content="MH Consultancy in Doha, Qatar helps with visit visas, work permits, Umrah packages and business formation. Explore our services and speak with our team."
        />
        <meta property="og:title" content="Visa & Immigration Consultancy in Doha | MH Consultancy" />
        <meta property="og:description" content="Get help with visit visas, work permits, Umrah packages and business formation from our team in Doha, Qatar." />
        <meta property="og:type" content="website" />
      </Helmet>

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="mh-dark mh-hero relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[hsl(var(--primary))]">
        <div className="mh-hero-galaxy" aria-hidden="true" />

        <div className="mh-hero-content relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.56, ease: 'easeOut' as const }}
            className="mh-hero-title font-bold text-white"
          >
            {headline ? <>{headline[1]} <em>{headline[2]}</em></> : home.hero.headline}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' as const, delay: 0.08 }}
            className="mh-hero-subline mt-5"
          >
            {home.hero.subline}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' as const, delay: 0.15 }}
            className="mh-hero-actions mt-9 flex flex-wrap items-center"
          >
            <button
              onClick={scrollToAbout}
              data-mh-sound
              className="mh-gold-button inline-flex items-center justify-center rounded-full font-semibold"
            >
              Learn More
            </button>
            <a
              href={WA_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="mh-hero-outline inline-flex items-center justify-center rounded-full font-semibold text-white"
            >
              Chat on WhatsApp
            </a>
          </motion.div>
        </div>

        <motion.button
          onClick={scrollToAbout}
          aria-label="Scroll down"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="mh-scroll-cue absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 hover:text-white/80 transition-colors"
        >
          <motion.div
            animate={reducedMotion ? { y: 0 } : { y: [0, 8, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' as const }}
          >
            <ChevronDown size={28} />
          </motion.div>
        </motion.button>
      </section>

      {/* ── About ────────────────────────────────────────────────────────── */}
      <LightSection id="about" className="mh-light py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Text */}
            <div>
              <p data-mh-reveal className="text-xs font-semibold uppercase tracking-widest text-[hsl(var(--accent))] mb-3">
                Who we are
              </p>
              <h2 data-mh-reveal className="text-3xl sm:text-4xl font-bold text-[hsl(var(--primary))] leading-tight mb-6">
                {home.about.heading}
              </h2>
              {home.about.body.map((p) => (
                <p data-mh-reveal key={p.id} className="text-[hsl(var(--muted-foreground))] leading-relaxed mb-4 text-base">
                  {p.text}
                </p>
              ))}
              <a data-mh-reveal
                href={WA_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="mh-gold-button mt-4 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[hsl(var(--primary))] text-white font-semibold text-sm hover:bg-[hsl(var(--secondary))] transition-colors shadow-md"
              >
                <MessageCircle size={15} />
                Get in touch
              </a>
            </div>

            {/* Image */}
            <div data-mh-reveal className="mh-about-image relative rounded-2xl overflow-hidden shadow-2xl aspect-[4/3]">
              <img
                src="/assets/mh-about.webp"
                alt="Street-level view of the West Bay towers in Doha"
                className="w-full h-full object-cover"
                loading="lazy"
                width={800}
                height={600}
              />
              {/* Subtle navy tint overlay */}
              <div className="absolute inset-0 bg-[hsl(var(--primary))]/10 pointer-events-none" />
              {/* Location badge */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
                <MapPin size={14} className="text-[hsl(var(--accent))]" />
                <span className="text-xs font-semibold text-[hsl(var(--primary))]">Doha, Qatar</span>
              </div>
            </div>
          </div>
        </div>
      </LightSection>

      {/* ── Services ─────────────────────────────────────────────────────── */}
      <LightSection id="services" className="mh-light py-24 bg-[hsl(var(--muted))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p data-mh-reveal className="text-xs font-semibold uppercase tracking-widest text-[hsl(var(--accent))] mb-3">
              What we do
            </p>
            <h2 data-mh-reveal className="text-3xl sm:text-4xl font-bold text-[hsl(var(--primary))] tracking-tight">
              {home.services.heading}
            </h2>
          </div>

          <div data-mh-reveal-group className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {home.services.items.map((item) => (
              <div data-mh-reveal
                key={item.id}
                className="mh-card group bg-white rounded-2xl p-8 border border-[hsl(var(--border))] flex flex-col"
              >
                {/* Icon circle */}
                <div className="w-16 h-16 rounded-2xl bg-[hsl(var(--muted))] flex items-center justify-center text-[hsl(var(--accent))] mb-6 group-hover:bg-[hsl(var(--primary))] group-hover:text-white transition-colors duration-300">
                  {serviceIcons[item.id]}
                </div>
                <h3 className="text-xl font-bold text-[hsl(var(--primary))] mb-3">{item.title}</h3>
                <p className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed flex-1">
                  {item.description}
                </p>
                <Link
                  to={item.href}
                  className="mh-outline-button mt-7 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border-2 border-[hsl(var(--primary))] text-[hsl(var(--primary))] text-sm font-semibold hover:bg-[hsl(var(--primary))] hover:text-white transition-all duration-200"
                >
                  {item.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </LightSection>

      <LightSection id="work-permit" className="mh-light bg-white py-20" aria-labelledby="home-work-permit-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-mh-reveal className="mh-panel grid overflow-hidden rounded-3xl border bg-white lg:min-h-[24rem] lg:grid-cols-2">
            <div className="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-12">
              <h2 id="home-work-permit-heading" className="text-3xl font-bold tracking-tight text-[hsl(var(--primary))] sm:text-4xl">
                Work Permit Support
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[hsl(var(--muted-foreground))]">
                Ready to take your career abroad? Our Doha team helps you understand the requirements for your destination, prepare your documents and take the next step with confidence.
              </p>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[hsl(var(--muted-foreground))]">
                Every country has its own work permit rules, and they can change often. We explain each step in simple words, so you know exactly what is needed before you apply.
              </p>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[hsl(var(--muted-foreground))]">
                From checking your documents to guiding you through your application, our team stays with you the whole way. We help you avoid common mistakes and delays, so you can focus on your new job abroad.
              </p>
              <Link to="/services/work-permit" className="mh-gold-button mt-6 inline-flex min-h-12 items-center rounded-full px-6 py-3 text-sm font-semibold">
                Explore work permit destinations
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-1 bg-white">
              <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto">
                <img
                  src="/assets/work-permit/office.webp"
                  alt="An office professional working at her laptop"
                  width={1000}
                  height={667}
                  className="absolute inset-0 h-full w-full object-cover object-[62%_center]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto">
                <img
                  src="/assets/work-permit/construction.webp"
                  alt="Two construction workers reviewing plans at a building site"
                  width={1000}
                  height={667}
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </div>
      </LightSection>

      <LightSection className="mh-light mh-featured-destinations bg-white" aria-labelledby="explore-destinations">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-mh-reveal className="mh-featured-heading">
            <h2 id="explore-destinations" className="text-3xl sm:text-4xl font-bold tracking-tight">
              Explore destinations
            </h2>
            <Link to="/services/visit-visa" className="mh-outline-button inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
              All visit visa destinations <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div data-mh-reveal-group className="mh-featured-grid">
            {featuredDestinations.map(({ slug, name, country, image, alt }) => (
              <Link data-mh-reveal key={slug} to={`/services/visit-visa/${slug}`} className="mh-featured-tile">
                <img src={`/assets/destinations/${image}`} alt={alt} loading="lazy" decoding="async" />
                <div className="mh-featured-caption">
                  <div>
                    <span>{country}</span>
                    <h3>{name}</h3>
                  </div>
                  <ArrowRight size={19} aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
          <a href="/photo-credits" className="mh-photo-credits" target="_blank" rel="noopener noreferrer">
            Photo credits
          </a>
        </div>
      </LightSection>

      {/* ── How It Works ─────────────────────────────────────────────────── */}
      <LightSection className="mh-light py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p data-mh-reveal className="text-xs font-semibold uppercase tracking-widest text-[hsl(var(--accent))] mb-3">
              The process
            </p>
            <h2 data-mh-reveal className="text-3xl sm:text-4xl font-bold text-[hsl(var(--primary))] tracking-tight">
              {home.howItWorks.heading}
            </h2>
          </div>

          <div data-mh-reveal-group className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {home.howItWorks.steps.map((step, idx) => (
              <div data-mh-reveal key={step.id} className="relative flex flex-col">
                {/* Connector line (desktop) */}
                {idx < home.howItWorks.steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[calc(100%-1rem)] w-8 h-px bg-[var(--mh-gold)] opacity-50" aria-hidden="true" />
                )}
                {/* Step number */}
                <div className="mh-step w-16 h-16 rounded-2xl bg-[hsl(var(--primary))] flex items-center justify-center mb-5 shrink-0">
                  <span className="text-white font-bold text-lg tracking-tight">{step.number}</span>
                </div>
                <h3 className="text-base font-bold text-[hsl(var(--primary))] mb-2">{step.title}</h3>
                <p className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </LightSection>

      {/* ── Why Choose Us ────────────────────────────────────────────────── */}
      <section className="mh-dark mh-why py-24 bg-[hsl(var(--primary))]">
        <img className="mh-why-aircraft" src="/assets/destinations/aircraft.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" />
        <div className="mh-why-content max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="mh-why-heading max-w-xl mb-11">
            <p data-mh-reveal className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-3">
              Our difference
            </p>
            <h2 data-mh-reveal className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {home.whyUs.heading}
            </h2>
          </div>

          <div data-mh-reveal-group className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {home.whyUs.items.map((item) => (
              <div data-mh-reveal
                key={item.id}
                className="mh-card mh-dark-card bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center text-white mb-5">
                  {whyUsIcons[item.id]}
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-white/85 text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
          <a href="/photo-credits" target="_blank" rel="noopener noreferrer" className="mh-why-photo-credit">Photo credits</a>
        </div>
      </section>

      <VisaSupportShowcase consultationHref={WA_LINK} />

      <LightSection id="umrah-packages" className="mh-light bg-white py-20" aria-labelledby="home-umrah-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-mh-reveal className="mh-panel grid overflow-hidden rounded-3xl border bg-white lg:grid-cols-2">
            <div className="p-6 sm:p-10 lg:p-12">
              <h2 id="home-umrah-heading" className="text-3xl font-bold tracking-tight text-[hsl(var(--primary))] sm:text-4xl">
                Umrah Packages
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[hsl(var(--muted-foreground))]">
                Plan your pilgrimage from Doha with help arranging your visa, hotel, transport and Ziyarat, so you can focus on worship.
              </p>
              <ul className="mt-6 grid gap-2.5">
                {umrahPackages.map(({ slug, title, price }) => (
                  <li key={slug}>
                    <Link to={`${umrahPath}/${slug}`} className="mh-outline-button mh-card flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-[hsl(var(--primary))] sm:text-base">
                      <span>{title}</span>{' '}
                      <span className="whitespace-nowrap">{formatUmrahPrice(price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to={umrahPath} className="mh-gold-button mt-6 inline-flex min-h-12 items-center rounded-full px-6 py-3 text-sm font-semibold">
                Explore all Umrah packages
              </Link>
            </div>
            <figure className="relative aspect-video overflow-hidden bg-[hsl(var(--primary))] lg:aspect-auto">
              <img
                src="/assets/umrah/kaaba-at-night.webp"
                alt="The Kaaba and the illuminated Grand Mosque courtyard at night"
                width={1080}
                height={675}
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-black/75 px-4 py-2 text-sm font-medium text-white sm:bottom-6 sm:left-6">
                The Grand Mosque, Makkah
              </figcaption>
            </figure>
          </div>
        </div>
      </LightSection>

      <ClientTestimonials />

      {/* ── Closing CTA ──────────────────────────────────────────────────── */}
      <LightSection className="mh-light py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-mh-reveal className="relative rounded-3xl overflow-hidden bg-[hsl(var(--primary))] px-8 py-16 md:px-16 md:py-20 text-center">
            {/* Decorative rings */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
              <div className="w-[500px] h-[500px] rounded-full border border-white/5" />
              <div className="absolute w-[350px] h-[350px] rounded-full border border-white/5" />
              <div className="absolute w-[200px] h-[200px] rounded-full border border-white/5" />
            </div>
            <div className="relative z-10 max-w-xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
                {home.cta.heading}
              </h2>
              <p className="mt-4 text-white/70 text-lg">{home.cta.subtext}</p>
              <a
                href={WA_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="mh-gold-button mt-10 inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-[hsl(var(--primary))] font-semibold text-sm hover:bg-white/90 transition-all shadow-lg"
              >
                <MessageCircle size={17} />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </LightSection>

      {/* FAQ */}
      <FaqSection>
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
