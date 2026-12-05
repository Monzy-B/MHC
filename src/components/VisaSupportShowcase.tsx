import { useRef, useState, type KeyboardEvent } from 'react';
import { BedDouble, CalendarDays, ClipboardList, FileText, Map, Plane } from 'lucide-react';
import LightSection from '@/components/LightSection';

const services = [
  {
    id: 'flight',
    title: 'Flight reservation guidance',
    description: 'Find out what flight information your visa application asks for and how to show your planned arrival and departure dates.',
    icon: Plane,
  },
  {
    id: 'hotel',
    title: 'Hotel reservation guidance',
    description: 'We help you check which proof of accommodation applies to your trip, whether you plan to stay in a hotel or with a host.',
    icon: BedDouble,
  },
  {
    id: 'itinerary',
    title: 'Trip itinerary',
    description: 'Organise your travel dates, destinations and planned activities into a clear itinerary that reflects your visit.',
    icon: Map,
  },
  {
    id: 'appointment',
    image: 'appointment-call',
    title: 'Appointment booking',
    description: 'We guide you through booking the relevant embassy, consulate or visa centre appointment and help you prepare for it.',
    icon: CalendarDays,
  },
  {
    id: 'letter',
    image: 'letter-review',
    title: 'Cover letter guidance',
    description: 'If your application calls for a cover letter, we help you set out the purpose, dates and main details of your trip.',
    icon: FileText,
  },
  {
    id: 'form',
    title: 'Application form assistance',
    description: 'We walk you through the application form and help you check that the information matches your supporting documents.',
    icon: ClipboardList,
  },
];

export default function VisaSupportShowcase({ consultationHref }: { consultationHref: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number;
    switch (event.key) {
      case 'ArrowDown':
        nextIndex = (index + 1) % services.length;
        break;
      case 'ArrowUp':
        nextIndex = (index + services.length - 1) % services.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = services.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    tabs.current[nextIndex]?.focus();
  }

  return (
    <LightSection id="visa-support" className="mh-light mh-visa-support" aria-labelledby="visa-support-title">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <header data-mh-reveal className="mh-visa-support-heading">
          <h2 id="visa-support-title">Where we can <em>help</em></h2>
          <p>Explore the practical support our Doha team offers while you prepare your visit visa application.</p>
        </header>
        <div data-mh-reveal-group className="mh-visa-support-grid">
          <div data-mh-reveal className="mh-visa-support-tabs" role="tablist" aria-label="Visa support services" aria-orientation="vertical">
            {services.map(({ id, title, icon: Icon }, index) => (
              <button
                key={id}
                ref={(element) => { tabs.current[index] = element; }}
                type="button"
                role="tab"
                id={`visa-support-tab-${id}`}
                aria-selected={index === activeIndex}
                aria-controls={`visa-support-panel-${id}`}
                tabIndex={index === activeIndex ? 0 : -1}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setActiveIndex(index);
                }}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => moveFocus(event, index)}
              >
                <span className="mh-visa-support-tab-label">
                  <Icon size={21} aria-hidden="true" />
                  <span>{title}</span>
                </span>
              </button>
            ))}
          </div>
          <div data-mh-reveal className="mh-visa-support-display">
            <div className="mh-visa-support-images" aria-hidden="true">
              {services.map(({ id, image = id }, index) => (
                <img
                  key={id}
                  src={`/assets/visa-support/${image}.webp`}
                  alt=""
                  width={1080}
                  height={608}
                  data-active={index === activeIndex}
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </div>
            <div className="mh-visa-support-captions">
              {services.map(({ id, description, title }, index) => (
                <div
                  key={id}
                  id={`visa-support-panel-${id}`}
                  className="mh-visa-support-caption"
                  role="tabpanel"
                  aria-labelledby={`visa-support-tab-${id}`}
                  aria-hidden={index !== activeIndex}
                  tabIndex={index === activeIndex ? 0 : -1}
                >
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              ))}
            </div>
            <a className="mh-visa-support-contact" href={consultationHref} target="_blank" rel="noopener noreferrer">
              Ask about visa support
            </a>
          </div>
        </div>
      </div>
    </LightSection>
  );
}
