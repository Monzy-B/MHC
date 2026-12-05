import { useParams } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { work_permit_countries } from 'virtual:content';
import CountryServicePage from '@/components/CountryServicePage';
import NotFoundPage from '@/pages/_404';

export default function WorkPermitCountryRoute() {
  const { slug } = useParams<{ slug: string }>();
  const country = work_permit_countries.find((c) => c.slug === slug);

  if (!country) return <NotFoundPage />;

  const title = country.name + ' Work Permit — MH Consultancy';
  const description = 'Apply for a ' + country.name + ' work permit with support from MH Consultancy in Doha, Qatar. Document checklist and expert guidance.';

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
      </Helmet>
      <CountryServicePage
        service="work-permit"
        slug={country.slug}
        name={country.name}
        shortIntro={country.shortIntro}
        notes={country.notes}
        extraDocs={country.extraDocs.filter((doc): doc is string => typeof doc === 'string')}
      />
    </>
  );
}
