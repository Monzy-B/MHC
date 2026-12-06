import LightSection from '@/components/LightSection';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import Link from '@/components/SiteLink';
import DestinationPhoto from '@/components/DestinationPhoto';
import { officeAddress, officeDirections } from '@/lib/office';
import { FileText, Plane, Building2, MessageCircle, AlertTriangle, MapPin, ShieldCheck } from 'lucide-react';
import { about } from 'virtual:content';

const WA_LINK = 'https://wa.me/97450326523?text=Hello%20MH%20Consultancy%2C%20I%20would%20like%20to%20make%20an%20enquiry.';

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.33, ease: 'easeOut' as const } },
} as const;

const serviceLinks = [
  { label: 'Work Permit', icon: FileText, href: '/services/work-permit' },
  { label: 'Visit Visa', icon: Plane, href: '/services/visit-visa' },
  { label: 'Business Formation', icon: Building2, href: '/services/business-formation' },
];

export default function AboutPage() {
  return (
    <>
      <Helmet>
        <title>About MH Consultancy | Immigration Consultants in Doha</title>
        <meta
          name="description"
          content="Meet MH Consultancy, a visa and immigration consultancy in Doha, Qatar. Learn how our team helps with visit visas, work permits and business formation."
        />
        <meta property="og:title" content="About Us – MH Consultancy" />
        <meta
          property="og:description"
          content="Professional visa and immigration consultancy dedicated to assisting individuals in achieving their goals of working, traveling and settling abroad."
        />
        <meta property="og:type" content="website" />
      </Helmet>

      <section className="mh-dark mh-destination-hero pt-28 pb-14 md:pt-36 md:pb-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 mh-editorial-grid">
          <motion.div initial="hidden" animate="visible" variants={fadeUp}>
            <p className="mh-section-label text-[var(--mh-light-gold)] mb-4">{about.hero.eyebrow}</p>
            <h1 className="mh-editorial-title font-bold text-white">{about.hero.heading}</h1>
            <p className="mt-5 text-white/85 text-base sm:text-lg leading-relaxed max-w-xl">{about.intro.para1}</p>
          </motion.div>
          <DestinationPhoto
            priority
            photo={{
              src: '/assets/destinations/doha.webp',
              alt: 'The sweeping sandstone exterior of the National Museum of Qatar',
              location: 'National Museum of Qatar, Doha',
            }}
          />
        </div>
      </section>

      <LightSection className="mh-light py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 mh-editorial-grid">
          <div className="mh-editorial-prose">
            <h2 data-mh-reveal>Visa and immigration support from Doha</h2>
            <p data-mh-reveal>{about.intro.para2}</p>
            <p data-mh-reveal>{about.intro.para3}</p>
            <h2 data-mh-reveal>{about.mission.heading}</h2>
            <p data-mh-reveal>{about.mission.body}</p>
          </div>
          <div data-mh-reveal className="mh-office-visual mh-panel">
            <figure className="mh-office-photo">
              <img src="/assets/destinations/doha-corniche.webp" alt="A wooden dhow on Doha Bay with the West Bay skyline behind it" loading="lazy" decoding="async" />
              <figcaption>
                <span>Doha Corniche, Qatar</span>
                <a href="/photo-credits" target="_blank" rel="noopener noreferrer">Photo credits</a>
              </figcaption>
            </figure>
            <div>
              <MapPin size={19} aria-hidden="true" />
              <h3>Our Doha office</h3>
              <address>{officeAddress}</address>
              <a href={officeDirections} target="_blank" rel="noopener noreferrer">Get directions</a>
            </div>
          </div>
        </div>
      </LightSection>

      {/* ── Important Notice ── */}
      <LightSection className="mh-light py-12 px-4 bg-white">
        <div className="max-w-3xl mx-auto">
          <div data-mh-reveal className="border-l-4 border-[hsl(var(--warning))] bg-amber-50 rounded-r-xl p-6 flex gap-4">
            <AlertTriangle className="shrink-0 mt-0.5 text-amber-600" size={22} />
            <div>
              <h3 className="font-bold text-amber-800 mb-2 text-base">{about.notice.heading}</h3>
              <p className="text-amber-900 leading-relaxed text-sm sm:text-base">
                {about.notice.body}
              </p>
            </div>
          </div>
        </div>
      </LightSection>

      {/* ── Certification and services ── */}
      <LightSection className="mh-light py-16 px-4 bg-[hsl(var(--muted))]">
        <div className="max-w-5xl mx-auto">
          <div data-mh-reveal id="certified-migration-consultants" className="mh-certification mh-panel">
            <div className="mh-certification-icon"><ShieldCheck size={30} aria-hidden="true" /></div>
            <div>
              <h2>{about.services.credentialHeading}</h2>
              <p>{about.services.credentialBody}</p>
            </div>
          </div>
          <h3 data-mh-reveal className="text-xl font-bold text-[hsl(var(--primary))] mb-6 mt-10">
            {about.services.heading}
          </h3>
          <div data-mh-reveal-group className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {serviceLinks.map(({ label, icon: Icon, href }) => (
              <div data-mh-reveal key={href}>
                <Link
                  to={href}
                  className="mh-card flex flex-col items-center gap-3 p-6 rounded-2xl bg-white border border-[hsl(var(--border))] shadow-sm hover:shadow-md hover:border-[hsl(var(--accent))] transition-all group"
                >
                  <span className="w-12 h-12 rounded-xl bg-[hsl(var(--primary))] flex items-center justify-center text-white group-hover:bg-[hsl(var(--accent))] transition-colors">
                    <Icon size={22} />
                  </span>
                  <span className="font-semibold text-[hsl(var(--primary))] text-sm text-center">{label}</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </LightSection>

      {/* ── WhatsApp CTA ── */}
      <section className="mh-dark py-16 px-4 bg-[hsl(var(--primary))] text-center">
        <div data-mh-reveal>
          <p className="text-white/80 mb-6 text-lg">{about.cta.text}</p>
          <a
            href={WA_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[hsl(var(--whatsapp-green))] hover:opacity-90 text-white font-semibold px-7 py-3.5 rounded-full transition-opacity shadow-lg"
          >
            <MessageCircle size={20} />
            {about.cta.button}
          </a>
        </div>
      </section>
    </>
  );
}
