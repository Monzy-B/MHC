import LightSection from '@/components/LightSection';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { privacy } from 'virtual:content';
import { ContentListContext } from '@airo/content';


export default function PrivacyPage() {
  return (
    <>
      <Helmet>
        <title>Privacy Notice — MH Consultancy</title>
        <meta name="description" content="MH Consultancy's privacy notice. Your documents and personal information are used only to process your enquiry and are stored securely." />
        <meta name="robots" content="noindex" />
      </Helmet>

      {/* Hero */}
      <section className="mh-dark pt-32 pb-12 bg-[hsl(var(--primary))]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' as const }}
            className="text-3xl sm:text-4xl font-bold text-white"
          >
            {privacy.hero.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' as const, delay: 0.15 }}
            className="mt-3 text-white/50 text-sm"
          >
            Last updated: <span>{privacy.hero.lastUpdated}</span>
          </motion.p>
        </div>
      </section>

      {/* Content */}
      <LightSection className="mh-light py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <ContentListContext field="privacy.sections">
            <div className="space-y-10">
              {privacy.sections.map((section, i) => (
                <div data-mh-reveal key={section.id ?? i}>
                  <h2 className="text-lg font-bold text-[hsl(var(--primary))] mb-3">{section.heading}</h2>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">{section.body}</p>
                </div>
              ))}
            </div>
          </ContentListContext>
        </div>
      </LightSection>
    </>
  );
}
