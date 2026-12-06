import { Helmet } from '@dr.pogodin/react-helmet';
import { CheckCircle, MessageCircle } from 'lucide-react';
import LightSection from '@/components/LightSection';
import Link from '@/components/SiteLink';
import { formatUmrahPrice, umrahDescription, umrahInclusions, umrahPackages, umrahPath, umrahWhatsAppLink } from '@/data/umrah-packages';

const startingSteps = [
  'Choose your package',
  'Send us your details and documents',
  'We guide you through the preparation',
  'You travel with peace of mind',
];

export default function UmrahPackagesPage() {
  return (
    <>
      <Helmet>
        <title>Umrah Packages from Qatar | MH Consultancy</title>
        <meta name="description" content="Compare 5-, 7- and 10-day Umrah packages from Qatar, starting at QAR 1,149. Packages include visa, hotel, transport, Ziyarat, a guide and shuttle service." />
      </Helmet>

      <section className="mh-dark mh-destination-hero pt-28 pb-14 md:pt-36 md:pb-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <h1 className="mh-editorial-title font-bold text-white">Your Umrah, planned with care</h1>
          <p className="mt-5 max-w-2xl leading-relaxed text-base text-white/85 sm:text-lg">{umrahDescription}</p>
        </div>
      </section>

      <LightSection className="mh-light bg-white py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <h2 data-mh-reveal className="mb-7 text-2xl font-bold text-[hsl(var(--primary))] sm:text-3xl">Choose the journey that fits your life</h2>
          <ul data-mh-reveal-group className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {umrahPackages.map(({ slug, title, price, summary, card }) => (
              <li key={slug} data-mh-reveal>
                <Link to={`${umrahPath}/${slug}`} className="mh-card mh-country-card flex h-full flex-col rounded-2xl border bg-white">
                  <div className="mh-country-card-photo">
                    <img src={card.src} alt={card.alt} width={760} height={380} loading="lazy" decoding="async" />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="mb-2 text-sm text-[hsl(var(--muted-foreground))]">{card.location}</p>
                    <h3 className="text-lg font-bold text-[hsl(var(--primary))]">{title}</h3>
                    <p className="mt-2 text-xl font-bold text-[hsl(var(--primary))]">{formatUmrahPrice(price)}</p>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">{summary}</p>
                    <span className="mt-5 font-semibold text-[hsl(var(--accent))]">View package</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <a href="/photo-credits" className="mh-photo-credits" target="_blank" rel="noopener noreferrer">Photo credits</a>

          <section data-mh-reveal className="mh-panel mt-10 rounded-2xl border bg-white p-6 sm:p-8" aria-labelledby="all-umrah-inclusions">
            <h2 id="all-umrah-inclusions" className="text-xl font-bold text-[hsl(var(--primary))]">Every package includes</h2>
            <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {umrahInclusions.map((item) => (
                <li key={item} className="flex items-center gap-2 text-[hsl(var(--primary))]">
                  <CheckCircle size={17} aria-hidden="true" className="shrink-0 text-[hsl(var(--accent))]" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section data-mh-reveal className="mh-panel mt-8 rounded-2xl border bg-white p-6 sm:p-8" aria-labelledby="umrah-starting">
            <h2 id="umrah-starting" className="text-xl font-bold text-[hsl(var(--primary))]">Starting is simple</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-[hsl(var(--primary))]">
              {startingSteps.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <a href={umrahWhatsAppLink('Hello MH Consultancy, I would like to ask about your Umrah packages.')}
              target="_blank" rel="noopener noreferrer"
              className="mh-gold-button mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
              <MessageCircle size={16} aria-hidden="true" className="shrink-0" />
              Ask about your Umrah package on WhatsApp
            </a>
          </section>
        </div>
      </LightSection>
    </>
  );
}
