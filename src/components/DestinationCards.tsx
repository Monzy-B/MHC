import { ArrowRight, Briefcase, Globe } from 'lucide-react';
import Link from '@/components/SiteLink';
import { getDestinationGuide } from '@/data/destination-guides';

type Country = {
  id: string;
  slug: string;
  name: string;
  shortIntro: string;
};

export default function DestinationCards({ countries, service }: {
  countries: Country[];
  service: 'work-permit' | 'visit-visa';
}) {
  const FallbackIcon = service === 'work-permit' ? Briefcase : Globe;

  return (
    <>
      <div
        data-mh-reveal-group
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {countries.map((country) => {
          const photo = getDestinationGuide(country.slug)?.cardPhoto;

          return (
            <div data-mh-reveal key={country.id}>
              <Link
                to={`/services/${service}/${country.slug}`}
                className="mh-card mh-country-card group flex flex-col h-full bg-white border rounded-2xl"
              >
                {photo && (
                  <div className="mh-country-card-photo">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                      width={760}
                      height={380}
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  {!photo && <FallbackIcon className="mb-4 text-[hsl(var(--accent))]" size={24} aria-hidden="true" />}
                  <h2 className="text-lg font-bold text-[hsl(var(--primary))] mb-2">{country.name}</h2>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed flex-1 line-clamp-3">
                    {country.shortIntro}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[hsl(var(--accent))]">
                    View checklist <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
      <a href="/assets/destinations/photo-credits.txt" className="mh-photo-credits" target="_blank" rel="noopener noreferrer">
        Photo credits
      </a>
    </>
  );
}
