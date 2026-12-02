import { Helmet } from '@dr.pogodin/react-helmet';
import LightSection from '@/components/LightSection';
import Link from '@/components/SiteLink';
import creditsText from '../../public/assets/destinations/photo-credits.txt?raw';

type PhotoCredit = {
  location: string;
  attribution: string;
  links: string[];
};

type CreditGroup = {
  title: string;
  licenseUrl?: string;
  credits: PhotoCredit[];
};

function readCredits(text: string) {
  const [, , ...entries] = text.trim().split(/\r?\n\s*\r?\n/);
  const groups: CreditGroup[] = [];
  let current: CreditGroup = { title: 'Featured photography', credits: [] };
  groups.push(current);

  for (const entry of entries) {
    const [heading, ...links] = entry.split(/\r?\n/);
    const [location, attribution] = heading.split(' — ', 2);

    if (!attribution) {
      current = { title: heading.split(' (')[0], licenseUrl: links[0], credits: [] };
      groups.push(current);
      continue;
    }

    current.credits.push({ location, attribution, links });
  }

  return groups;
}

const creditGroups = readCredits(creditsText);

function CreditLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="font-semibold text-[hsl(var(--accent))] underline underline-offset-4">
      {children}
    </a>
  );
}

export default function PhotoCreditsPage() {
  return (
    <>
      <Helmet>
        <title>Photo Credits — MH Consultancy</title>
        <meta name="description" content="Photographers, original images and licenses for photography on the MH Consultancy website." />
      </Helmet>

      <section className="mh-dark mh-destination-hero pt-28 pb-14 md:pt-36 md:pb-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <h1 className="mh-editorial-title font-bold text-white">Photo credits</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-white/85">
            Meet the photographers behind the images on our site and find the original photos and their licenses. Some images were cropped, resized, or converted to WebP.
          </p>
        </div>
      </section>

      <LightSection className="mh-light bg-white py-14 md:py-20">
        <div className="max-w-7xl mx-auto space-y-12 px-5 sm:px-6 lg:px-8">
          {creditGroups.map(({ title, licenseUrl, credits }) => (
            <section key={title} aria-label={title}>
              <h2 data-mh-reveal className="text-2xl font-bold text-[hsl(var(--primary))]">{title}</h2>
              {licenseUrl && <p className="mt-3 text-sm"><CreditLink href={licenseUrl}>Pexels license</CreditLink></p>}
              <ul data-mh-reveal-group className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {credits.map(({ location, attribution, links }) => (
                  <li data-mh-reveal key={location} className="mh-panel flex flex-col rounded-2xl border bg-white p-5">
                    <h3 className="text-base font-bold text-[hsl(var(--primary))]">{location}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">{attribution}</p>
                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                      {links.map((href, index) => (
                        <CreditLink key={href} href={href}>
                          {index === 0 ? 'Original photo' : href.startsWith('https://creativecommons.org/') ? 'License' : 'Photographer’s website'}
                        </CreditLink>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <Link className="mh-outline-button inline-flex rounded-full px-5 py-2.5 text-sm font-semibold" to="/">
            Back to homepage
          </Link>
        </div>
      </LightSection>
    </>
  );
}
