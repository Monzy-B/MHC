import LightSection from '@/components/LightSection';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import ClientPoliciesBlock from '@/components/ClientPoliciesBlock';
import { policies } from 'virtual:content';

export default function PoliciesPage() {
  return (
    <>
      <Helmet>
        <title>Important Policies — MH Consultancy</title>
        <meta name="description" content="Client responsibilities and important policies for MH Consultancy visa and immigration services." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="mh-dark pt-32 pb-12 bg-[hsl(var(--primary))]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' as const }}
            className="text-3xl sm:text-4xl font-bold text-white"
          >
            {policies.hero.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' as const, delay: 0.15 }}
            className="mt-3 text-white/60 text-sm"
          >
            {policies.hero.intro}
          </motion.p>
        </div>
      </section>

      <LightSection className="mh-light py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-mh-reveal>
            <ClientPoliciesBlock />
          </div>
        </div>
      </LightSection>
    </>
  );
}
