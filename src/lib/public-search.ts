import { contact, visit_visa_countries, work_permit_countries } from 'virtual:content';
import { getDestinationGuide } from '@/data/destination-guides';
import { umrahPackages, umrahPath } from '@/data/umrah-packages';
import { buildOrganizationNode } from './organization-json-ld';

const businessName = 'MH Consultancy';
const officePhoto = '/assets/mh-about.webp';
const workPermitPath = '/services/work-permit';
const visitVisaPath = '/services/visit-visa';

type SearchPage = {
  path: string;
  name: string;
  image?: string;
  parent?: string;
};

export const searchPages: SearchPage[] = [
  { path: '/', name: 'Home', image: '/assets/mh-hero-earth-at-dawn.webp' },
  { path: '/about', name: 'About MH Consultancy', image: officePhoto },
  { path: '/contact', name: 'Contact MH Consultancy', image: officePhoto },
  { path: workPermitPath, name: 'Work Permit', image: '/assets/work-permit/office.webp' },
  { path: visitVisaPath, name: 'Visit Visa', image: '/assets/visa-support/flight.webp' },
  { path: '/services/business-formation', name: 'Business Formation', image: officePhoto },
  { path: umrahPath, name: 'Umrah Packages', image: umrahPackages[0]?.card.src },
  ...[
    { path: workPermitPath, countries: work_permit_countries },
    { path: visitVisaPath, countries: visit_visa_countries },
  ].flatMap(({ path, countries }) => countries.map(({ slug, name }) => ({
    path: `${path}/${slug}`,
    name,
    parent: path,
    image: getDestinationGuide(slug)?.photo.src,
  }))),
  ...umrahPackages.map(({ slug, title, photo }) => ({
    path: `${umrahPath}/${slug}`,
    name: title,
    parent: umrahPath,
    image: photo.src,
  })),
];

const publicPages = new Map([
  ...searchPages,
  { path: '/privacy', name: 'Privacy Notice' },
  { path: '/policies', name: 'Important Policies' },
  { path: '/photo-credits', name: 'Photo Credits' },
].map((page) => [page.path, page] as const));

export const staticContentPaths = [...publicPages.keys()];

export function getSearchPage(pathname: string): SearchPage | undefined {
  return publicPages.get(pathname.replace(/\/+$/, '') || '/');
}

export function getSearchImage(page: SearchPage): string {
  return page.image || officePhoto;
}

export function getPageStructuredData(page: SearchPage, origin: string): Record<string, unknown> {
  const siteUrl = `${origin}/`;
  if (page.path === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${siteUrl}#website`,
          name: businessName,
          url: siteUrl,
          publisher: { '@id': `${siteUrl}#organization` },
        },
        {
          ...buildOrganizationNode({
            siteUrl: origin,
            name: businessName,
            businessType: 'LocalBusiness',
            logo: `${origin}/assets/mh-compass-arrow-gold.webp`,
          }),
          telephone: contact.details.phone,
          email: contact.details.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: contact.details.location.replace(/, Doha, Qatar$/, ''),
            addressLocality: 'Doha',
            addressCountry: 'QA',
          },
        },
      ],
    };
  }

  const parent = page.parent ? publicPages.get(page.parent) : undefined;
  const trail = [{ path: '/', name: 'Home' }, ...(parent ? [parent] : []), page];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(({ path, name }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: origin + path,
    })),
  };
}
