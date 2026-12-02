import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import Link from '@/components/SiteLink';
import LightSection from '@/components/LightSection';
import DestinationPhoto from '@/components/DestinationPhoto';
import DocumentSubmissionForm from '@/components/DocumentSubmissionForm';
import ClientPoliciesBlock from '@/components/ClientPoliciesBlock';
import { getDestinationGuide } from '@/data/destination-guides';
import { COMMON_DOCS } from '@/data/visitVisaCommonDocs';
import { WORK_PERMIT_COMMON_DOCS } from '@/data/workPermitCommonDocs';

interface CountryServicePageProps {
  service: 'work-permit' | 'visit-visa';
  slug: string;
  name: string;
  shortIntro: string;
  notes: string;
  extraDocs: readonly string[];
}

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.33, ease: 'easeOut' as const } },
};

export default function CountryServicePage({ service, slug, name, shortIntro, notes, extraDocs }: CountryServicePageProps) {
  const work = service === 'work-permit';
  const serviceName = work ? 'Work Permit' : 'Visit Visa';
  const guide = getDestinationGuide(slug);
  const documents = [...(work ? WORK_PERMIT_COMMON_DOCS : COMMON_DOCS), ...extraDocs];

  return (
    <>
      <section className="mh-dark mh-destination-hero pt-28 pb-14 md:pt-36 md:pb-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 mh-editorial-grid">
          <motion.div initial="hidden" animate="visible" variants={fadeUp}>
            <Link to={`/services/${service}`} className="inline-flex items-center gap-2 text-white/80 hover:text-white text-sm mb-7 transition-colors">
              <ArrowLeft size={15} aria-hidden="true" /> Back to {serviceName}
            </Link>
            <h1 className="mh-editorial-title font-bold text-white">{name} {serviceName}</h1>
            <p className="mt-5 text-white/85 text-base sm:text-lg leading-relaxed max-w-xl">{shortIntro}</p>
            <a href="#document-checklist" data-mh-sound className="mh-gold-button mt-7 inline-flex px-5 py-3 rounded-full text-sm font-semibold">
              View document checklist
            </a>
          </motion.div>
          {guide && <DestinationPhoto photo={guide.photo} priority />}
        </div>
      </section>

      {guide && (
        <LightSection className="mh-light py-14 md:py-20 bg-white">
          <div data-mh-reveal-group className="mh-destination-brief max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-6">
            <article data-mh-reveal className="mh-panel mh-editorial-panel">
              <h2>{guide.whyHeading}</h2>
              <p>{guide.whyVisit}</p>
            </article>
            <article data-mh-reveal className="mh-panel mh-editorial-panel">
              <h2>{work ? 'Planning to work here?' : 'Planning your visit?'}</h2>
              <p>{work ? guide.work : guide.visit}</p>
              <a href={work ? guide.workSource : guide.visitSource} target="_blank" rel="noopener noreferrer">Official {work ? 'work permit' : 'entry'} guidance</a>
            </article>
          </div>
        </LightSection>
      )}

      <LightSection id="document-checklist" className="mh-light py-16 bg-[hsl(var(--muted))]">
        <div data-mh-reveal-group className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-10 items-start">
          <div data-mh-reveal>
            <h2 className="text-xl font-bold text-[hsl(var(--primary))] mb-6">Documents you will need</h2>
            <ul className="space-y-3 mb-4">
              {documents.map((doc) => (
                <li key={doc} className="flex items-start gap-3 bg-white rounded-xl px-4 py-3">
                  <CheckCircle size={18} aria-hidden="true" className="text-[hsl(var(--accent))] mt-0.5 shrink-0" />
                  <span className="text-sm text-[hsl(var(--foreground))] leading-relaxed">{doc}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[hsl(var(--muted-foreground))] leading-relaxed mb-10">{notes}</p>
            <ClientPoliciesBlock />
            <p className="text-xs text-[hsl(var(--muted-foreground))] leading-relaxed">
              {work ? 'Requirements vary by country, job type and personal circumstances.' : 'Requirements can vary by nationality and personal circumstances.'}{' '}
              Our team will confirm your exact document list.
            </p>
          </div>
          <div data-mh-reveal>
            <DocumentSubmissionForm service={serviceName} country={name} />
          </div>
        </div>
      </LightSection>
    </>
  );
}
