import LightSection from '@/components/LightSection';
import type { ReactNode } from 'react';
import Link from '@/components/SiteLink';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

interface FaqSectionProps {
  children: ReactNode;
  contactHref?: string;
}

export function FaqAccordion({ children }: { children: ReactNode }) {
  return (
    <Accordion type="single" collapsible className="space-y-3">
      {children}
    </Accordion>
  );
}

export function FaqItem({ id, question, answer }: { id: string; question: string; answer: string }) {
  return (
    <AccordionItem
      data-mh-reveal
      value={id}
      className="bg-white border border-[hsl(var(--border))] rounded-xl px-5 data-[state=open]:shadow-sm"
    >
      <AccordionTrigger className="text-sm font-semibold text-[hsl(var(--primary))] text-left py-4 hover:no-underline">
        {question}
      </AccordionTrigger>
      <AccordionContent className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed pb-4">
        {answer}
      </AccordionContent>
    </AccordionItem>
  );
}

export default function FaqSection({ children, contactHref = '/contact' }: FaqSectionProps) {
  return (
    <LightSection className="mh-light py-20 bg-[hsl(var(--muted))]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-mh-reveal className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-[hsl(var(--primary))]">Frequently asked questions</h2>
          <p className="mt-3 text-[hsl(var(--muted-foreground))] text-base">
            Can't find what you're looking for?{' '}
            <Link to={contactHref} className="text-[hsl(var(--accent))] hover:underline font-medium">Contact us</Link>.
          </p>
        </div>

        {children}
      </div>
    </LightSection>
  );
}
