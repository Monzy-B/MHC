import { Helmet } from '@dr.pogodin/react-helmet';
import { CheckCircle, MessageCircle } from 'lucide-react';
import { useParams } from 'react-router';
import DestinationPhoto from '@/components/DestinationPhoto';
import LightSection from '@/components/LightSection';
import Link from '@/components/SiteLink';
import { formatUmrahPrice, umrahInclusions, umrahPackages, umrahPath, umrahWhatsAppLink } from '@/data/umrah-packages';
import NotFoundPage from '@/pages/_404';

export default function UmrahPackagePage() {
  const { slug } = useParams();
  const selected = umrahPackages.find((item) => item.slug === slug);

  if (!selected) return <NotFoundPage />;

  const { title, headline, intro, audience, reserveLabel, price, photo } = selected;
  const enquiry = umrahWhatsAppLink(`Hello MH Consultancy, I would like to reserve the ${title}.`);

  return (
    <>
      <Helmet>
        <title>{title} from Qatar | MH Consultancy</title>
        <meta name="description" content={`${title} from Qatar for ${formatUmrahPrice(price)}. Includes visa, hotel, transport, Ziyarat, a guide and shuttle service. Contact our Doha team.`} />
      </Helmet>
      <section className="mh-dark mh-destination-hero pt-28 pb-14 md:pt-36 md:pb-20">
        <div className="mh-editorial-grid max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div>
            <Link to={umrahPath} className="mb-5 inline-flex text-sm font-semibold text-white/85 underline underline-offset-4">
              All Umrah packages
            </Link>
            <h1 className="mh-editorial-title font-bold text-white">{headline}</h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg">{intro}</p>
            <p className="mt-5 text-2xl font-bold text-[var(--mh-light-gold)] sm:text-3xl">{formatUmrahPrice(price)}</p>
            <a href={enquiry} target="_blank" rel="noopener noreferrer"
              className="mh-gold-button mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
              <MessageCircle size={16} aria-hidden="true" className="shrink-0" />
              {reserveLabel}
            </a>
          </div>
          <DestinationPhoto photo={photo} priority />
        </div>
      </section>

      <LightSection className="mh-light bg-white py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <section data-mh-reveal className="mh-panel mb-10 rounded-2xl border bg-white p-6 sm:p-8" aria-labelledby="umrah-audience">
            <h2 id="umrah-audience" className="text-xl font-bold text-[hsl(var(--primary))]">Who it’s for</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-[hsl(var(--primary))]">
              {audience.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>

          <h2 data-mh-reveal className="mb-7 text-2xl font-bold text-[hsl(var(--primary))] sm:text-3xl">What’s included</h2>
          <ul data-mh-reveal-group className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {umrahInclusions.map((item) => (
              <li key={item} data-mh-reveal className="mh-panel flex items-center gap-3 rounded-2xl border bg-white px-5 py-4 font-semibold text-[hsl(var(--primary))]">
                <CheckCircle size={19} aria-hidden="true" className="shrink-0 text-[hsl(var(--accent))]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </LightSection>
    </>
  );
}
