import { Quote } from 'lucide-react';
import LightSection from '@/components/LightSection';

const testimonials = [
  {
    name: 'Tamim Mansouri',
    role: 'Teacher',
    initials: 'TM',
    quote: 'Professional service with outstanding support throughout my visa application.',
  },
  {
    name: 'Khalid Al-Mansoori',
    role: 'Software Engineer',
    initials: 'KA',
    quote: 'They made getting my work visa a breeze. Highly recommend!',
  },
  {
    name: 'Sara Youssef',
    role: 'School Owner',
    initials: 'SY',
    quote: 'Fantastic assistance in navigating the complexities of company registration.',
  },
];

export default function ClientTestimonials() {
  return (
    <LightSection id="testimonials" className="mh-light mh-testimonials" aria-labelledby="testimonials-title">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <h2 data-mh-reveal id="testimonials-title" className="text-center text-3xl sm:text-4xl font-bold tracking-tight">
          Client testimonials
        </h2>
        <div data-mh-reveal-group className="mh-testimonials-grid">
          {testimonials.map(({ name, role, initials, quote }) => (
            <figure data-mh-reveal key={name} className="mh-testimonial mh-panel">
              <Quote size={24} className="mh-testimonial-quote" aria-hidden="true" />
              <blockquote><p>{quote}</p></blockquote>
              <figcaption>
                <span className="mh-testimonial-initials" aria-hidden="true">{initials}</span>
                <span><strong>{name}</strong><span className="mh-testimonial-role">{role}</span></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </LightSection>
  );
}
