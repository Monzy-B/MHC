import LightSection from '@/components/LightSection';
import { useSearchParams } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import { User, Globe, CheckCircle, Info, ChevronDown } from 'lucide-react';
import DocumentSubmissionForm, { type ExtraField } from '@/components/DocumentSubmissionForm';
import { business_formation } from 'virtual:content';

type ApplicantType = 'qatari' | 'foreign' | null;

const panelAnim = {
  hidden:  { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2, ease: 'easeIn' as const } },
};

const EXTRA_FIELDS: ExtraField[] = [
  {
    id: 'companyType',
    label: 'Type of company',
    type: 'select',
    placeholder: 'Not sure yet',
    options: ['Limited Liability Company', 'Sole Proprietorship', 'Other'],
  },
  {
    id: 'businessActivity',
    label: 'Business activity',
    type: 'text',
    placeholder: 'e.g. IT consulting, trading, construction…',
  },
];

interface ChoiceCardProps {
  selected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}

function ChoiceCard({ selected, onClick, icon, children }: ChoiceCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-mh-sound
      className={
        'mh-card group flex items-center gap-4 w-full rounded-2xl border-2 p-6 sm:p-8 text-left transition-all duration-200 ' +
        (selected
          ? 'border-[hsl(var(--accent))] bg-[hsl(var(--accent))]/5 shadow-md'
          : 'border-[hsl(var(--border))] bg-white hover:border-[hsl(var(--accent))]/50 hover:shadow-md')
      }
      aria-pressed={selected}
    >
      <div
        className={
          'w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-200 ' +
          (selected
            ? 'bg-[hsl(var(--primary))] text-white'
            : 'bg-[hsl(var(--muted))] text-[hsl(var(--accent))] group-hover:bg-[hsl(var(--primary))] group-hover:text-white')
        }
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        {children}
      </div>
      <ChevronDown
        size={18}
        className={
          'shrink-0 text-[hsl(var(--muted-foreground))] transition-transform duration-300 ' +
          (selected ? 'rotate-180 text-[hsl(var(--accent))]' : '')
        }
      />
    </button>
  );
}

export default function BusinessFormationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const applicant = searchParams.get('applicant');
  const selected: ApplicantType = applicant === 'qatari' || applicant === 'foreign' ? applicant : null;

  const toggle = (type: NonNullable<ApplicantType>) => {
    const next = new URLSearchParams(searchParams);
    if (selected === type) next.delete('applicant');
    else next.set('applicant', type);
    setSearchParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <>
      <Helmet>
        <title>Business Formation in Qatar — MH Consultancy</title>
        <meta
          name="description"
          content="MH Consultancy helps clients set up companies in Qatar. Whether you are a Qatari resident or a foreign national, our team will guide you through the process."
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
            {business_formation.hero.eyebrow}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' as const, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight max-w-2xl"
          >
            {business_formation.hero.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' as const, delay: 0.2 }}
            className="mt-4 text-white/70 text-lg leading-relaxed max-w-2xl"
          >
            {business_formation.hero.intro}
          </motion.p>
        </div>
      </section>

      {/* Main content */}
      <LightSection className="mh-light py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Choice cards */}
          <div
            id="applicant-options"
            className="space-y-4 mb-10"
          >
            <p data-mh-reveal className="text-sm font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-5">
              {business_formation.choicePrompt}
            </p>

            <div data-mh-reveal>
              <ChoiceCard
                selected={selected === 'qatari'}
                onClick={() => toggle('qatari')}
                icon={<User size={22} />}
              >
                <p className="text-base font-bold text-[hsl(var(--primary))]">{business_formation.qatari.title}</p>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">{business_formation.qatari.subtitle}</p>
              </ChoiceCard>
            </div>

            {/* Qatari panel */}
            <AnimatePresence>
              {selected === 'qatari' && (
                <motion.div
                  key="qatari-panel"
                  variants={panelAnim}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="ml-0 sm:ml-4 border-l-2 border-[hsl(var(--accent))]/30 pl-4 sm:pl-6 space-y-6"
                >
                  {/* What you need */}
                  <div className="bg-[hsl(var(--muted))] rounded-xl px-5 py-4">
                    <p className="text-sm font-semibold text-[hsl(var(--primary))] mb-3">{business_formation.qatari.docLabel}</p>
                    <div className="flex items-start gap-3">
                      <CheckCircle size={16} className="text-[hsl(var(--accent))] mt-0.5 shrink-0" />
                      <span className="text-sm text-[hsl(var(--foreground))]">{business_formation.qatari.doc}</span>
                    </div>
                  </div>

                  {/* Note */}
                  <div className="flex gap-3 bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/15 rounded-xl px-5 py-4">
                    <Info size={16} className="text-[hsl(var(--accent))] mt-0.5 shrink-0" />
                    <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">{business_formation.qatari.note}</p>
                  </div>

                  {/* Form */}
                  <DocumentSubmissionForm
                    service="Business Formation"
                    country="Qatari Resident"
                    extraFields={EXTRA_FIELDS}
                    waMessageOverride="Hello MH Consultancy, I want to set up a business (Qatari Resident)."
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div data-mh-reveal>
              <ChoiceCard
                selected={selected === 'foreign'}
                onClick={() => toggle('foreign')}
                icon={<Globe size={22} />}
              >
                <p className="text-base font-bold text-[hsl(var(--primary))]">{business_formation.foreign.title}</p>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">{business_formation.foreign.subtitle}</p>
              </ChoiceCard>
            </div>

            {/* Foreign panel */}
            <AnimatePresence>
              {selected === 'foreign' && (
                <motion.div
                  key="foreign-panel"
                  variants={panelAnim}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="ml-0 sm:ml-4 border-l-2 border-[hsl(var(--accent))]/30 pl-4 sm:pl-6 space-y-6"
                >
                  {/* What you need */}
                  <div className="bg-[hsl(var(--muted))] rounded-xl px-5 py-4">
                    <p className="text-sm font-semibold text-[hsl(var(--primary))] mb-3">{business_formation.foreign.docLabel}</p>
                    <div className="flex items-start gap-3">
                      <CheckCircle size={16} className="text-[hsl(var(--accent))] mt-0.5 shrink-0" />
                      <span className="text-sm text-[hsl(var(--foreground))]">{business_formation.foreign.doc}</span>
                    </div>
                  </div>

                  {/* Note */}
                  <div className="flex gap-3 bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/15 rounded-xl px-5 py-4">
                    <Info size={16} className="text-[hsl(var(--accent))] mt-0.5 shrink-0" />
                    <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">{business_formation.foreign.note}</p>
                  </div>

                  {/* Form */}
                  <DocumentSubmissionForm
                    service="Business Formation"
                    country="Foreign National"
                    extraFields={EXTRA_FIELDS}
                    waMessageOverride="Hello MH Consultancy, I want to set up a business (Foreign National)."
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </LightSection>
    </>
  );
}
