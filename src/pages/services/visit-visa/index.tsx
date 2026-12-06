import LightSection from '@/components/LightSection';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import DestinationCards from '@/components/DestinationCards';
import { FileText, ClipboardList, CalendarCheck, Send, Clock } from 'lucide-react';
import { visit_visa_countries } from 'virtual:content';
import { ContentListContext } from '@airo/content';

const PROCESS_STEPS = [
  { icon: FileText,      number: '01', title: 'Document Preparation',      description: 'Gather all required documents from the checklist provided by our team.' },
  { icon: ClipboardList, number: '02', title: 'Application Form Completion', description: 'Our team assists you in completing the visa application form accurately.' },
  { icon: CalendarCheck, number: '03', title: 'Appointment Booking',        description: 'We book your embassy or consulate appointment at the right time.' },
  { icon: Send,          number: '04', title: 'Embassy Submission',         description: 'Your application and documents are submitted to the relevant embassy.' },
  { icon: Clock,         number: '05', title: 'Decision Waiting Period',    description: 'We monitor your application and keep you updated until a decision is reached.' },
];

export default function VisitVisaPage() {
  return (
    <>
      <Helmet>
        <title>Visit Visa Help from Qatar | MH Consultancy</title>
        <meta
          name="description"
          content="Get visit visa guidance from Doha, Qatar. Find document checklists for Canada, the UK, the US, Turkey and Schengen destinations, and get help applying."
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
            Visit Visa
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' as const, delay: 0.2 }}
            className="mt-4 text-white/70 text-lg leading-relaxed max-w-2xl"
          >
            We handle visit visa applications for a range of destinations. Select a country below to see the document checklist and get started.
          </motion.p>
        </div>
      </section>

      <LightSection className="mh-light py-14 md:py-20 bg-white">
        <div data-mh-reveal-group className="mh-service-explainer max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <h2 data-mh-reveal>What is a visit visa?</h2>
          <div data-mh-reveal className="mh-editorial-prose">
            <p>A visit visa is for a temporary stay, commonly for tourism, seeing family or friends, or certain business activities. The entry document you need depends on your passport, destination and the purpose of your trip. Some travellers may qualify for visa-free entry or an electronic travel authorisation.</p>
            <p>Start with your destination, travel dates and reason for travel. We can help you identify which requirements to check and organise the documents that tell the story of your visit, such as your itinerary, accommodation or invitation.</p>
          </div>
        </div>
      </LightSection>

      {/* Process timeline */}
      <LightSection className="mh-light py-20 bg-[hsl(var(--muted))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-mh-reveal className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[hsl(var(--primary))]">The application process</h2>
            <p className="mt-3 text-[hsl(var(--muted-foreground))] text-sm max-w-xl mx-auto">
              Processing times vary by destination, application type and appointment availability.
            </p>
          </div>

          <div data-mh-reveal-group className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div data-mh-reveal
                  key={step.number}
                  className="mh-card relative bg-white rounded-2xl p-5 border border-[hsl(var(--border))]"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-xl bg-[hsl(var(--primary))] flex items-center justify-center shrink-0">
                      <Icon size={16} className="text-white" />
                    </div>
                    <span className="text-xs font-bold text-[hsl(var(--muted-foreground))]">{step.number}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[hsl(var(--primary))] mb-1.5">{step.title}</h3>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] leading-relaxed">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </LightSection>

      {/* Country grid */}
      <LightSection className="mh-light py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ContentListContext field="visit_visa_countries">
            <DestinationCards countries={visit_visa_countries} service="visit-visa" />
          </ContentListContext>
        </div>
      </LightSection>
    </>
  );
}
