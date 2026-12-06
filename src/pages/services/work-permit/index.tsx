import LightSection from '@/components/LightSection';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import DestinationCards from '@/components/DestinationCards';
import { MapPin } from 'lucide-react';
import { work_permit_countries } from 'virtual:content';
import { ContentListContext } from '@airo/content';

const EUROPE_DESTINATIONS = ['Spain', 'Germany', 'Netherlands', 'Greece'];

export default function WorkPermitPage() {
  return (
    <>
      <Helmet>
        <title>Work Permit Help from Qatar | MH Consultancy</title>
        <meta
          name="description"
          content="Get work permit guidance from Doha, Qatar. Explore document checklists for Canada, the UK, the US, Turkey and Europe, and get help preparing your application."
        />
      </Helmet>

      {/* Hero */}
      <section className="mh-dark pt-32 pb-16 bg-[hsl(var(--primary))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' as const }}
            className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-3"
          >
            Our services
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' as const, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight max-w-2xl"
          >
            Work Permit
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' as const, delay: 0.2 }}
            className="mt-4 text-white/70 text-lg leading-relaxed max-w-2xl"
          >
            We assist with work permit applications for a range of destinations. Select a country below to see the document checklist and get started.
          </motion.p>
        </div>
      </section>

      <LightSection className="mh-light py-14 md:py-20 bg-white">
        <div data-mh-reveal-group className="mh-service-explainer max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <h2 data-mh-reveal>What is a work permit?</h2>
          <div data-mh-reveal className="mh-editorial-prose">
            <p>A work permit or work visa gives you permission to take up employment in a destination under specified conditions. Depending on the country and route, those conditions can include the employer, the type of job and how long you are permitted to work.</p>
            <p>If you already have a job offer, bring the offer and any employer or sponsorship paperwork you have. We can help you understand which route to check, organise your documents and see which steps the employer handles.</p>
          </div>
        </div>
      </LightSection>

      {/* Country grid */}
      <LightSection className="mh-light py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ContentListContext field="work_permit_countries">
            <DestinationCards countries={work_permit_countries} service="work-permit" />
          </ContentListContext>
        </div>
      </LightSection>

      {/* Europe destinations */}
      <LightSection className="mh-light py-16 bg-[hsl(var(--muted))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-mh-reveal className="max-w-2xl">
            <div className="flex items-center gap-2 mb-3">
              <MapPin size={16} className="text-[hsl(var(--accent))]" />
              <h2 className="text-xl font-bold text-[hsl(var(--primary))]">Destinations we assist with</h2>
            </div>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed mb-6">
              We assist clients in applying for employment-based work permits in various European countries, including Spain, Germany, the Netherlands and Greece, as well as other European destinations depending on availability and demand.
            </p>
            <div className="flex flex-wrap gap-3">
              {EUROPE_DESTINATIONS.map((dest) => (
                <span
                  key={dest}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[hsl(var(--border))] text-sm font-medium text-[hsl(var(--primary))]"
                >
                  {dest}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/15 text-sm font-medium text-[hsl(var(--primary))]">
                Other European destinations
              </span>
            </div>
          </div>
        </div>
      </LightSection>
    </>
  );
}
