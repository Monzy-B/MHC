import { useParams } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { visit_visa_countries } from 'virtual:content';
import CountryServicePage from '@/components/CountryServicePage';
import NotFoundPage from '@/pages/_404';

export default function VisaCountryRoute() {
  const { slug } = useParams<{ slug: string }>();
  const country = visit_visa_countries.find((c) => c.slug === slug);

  if (!country) return <NotFoundPage />;

  const title = `${country.name} Visit Visa — MH Consultancy`;
  const description = `Apply for a ${country.name} visit visa with support from MH Consultancy in Doha, Qatar. Document checklist and expert guidance.`;

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
      </Helmet>
      <CountryServicePage
        service="visit-visa"
        slug={country.slug}
        name={country.name}
        shortIntro={country.shortIntro}
        notes={country.notes}
        extraDocs={country.extraDocs.filter((doc): doc is string => typeof doc === 'string')}
      />
    </>
  );
}
