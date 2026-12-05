import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useLocation } from 'react-router';
import { ChevronDown, Menu, MessageCircle, X } from 'lucide-react';
import { visit_visa_countries, work_permit_countries } from 'virtual:content';
import BrandLogo from '@/components/BrandLogo';
import Link from '@/components/SiteLink';
import { umrahPackages, umrahPath } from '@/data/umrah-packages';

const WA_LINK = 'https://wa.me/97450326523?text=Hello%20MH%20Consultancy%2C%20I%20would%20like%20to%20make%20an%20enquiry.';

const businessPath = '/services/business-formation';
const services = [
  {
    id: 'work-permit',
    name: 'Work Permit',
    path: '/services/work-permit',
    links: work_permit_countries.map(({ name, slug }) => ({ label: name, to: `/services/work-permit/${slug}` })),
  },
  {
    id: 'visit-visa',
    name: 'Visit Visa',
    path: '/services/visit-visa',
    links: visit_visa_countries.map(({ name, slug }) => ({ label: name, to: `/services/visit-visa/${slug}` })),
  },
  {
    id: 'umrah-packages',
    name: 'Umrah Packages',
    path: umrahPath,
    separateOverview: true,
    links: umrahPackages.map(({ title, slug }) => ({ label: title, to: `${umrahPath}/${slug}` })),
  },
  {
    id: 'business-formation',
    name: 'Business Formation',
    path: businessPath,
    links: [
      { label: 'Qatari Resident', to: `${businessPath}?applicant=qatari#applicant-options` },
      { label: 'Foreign National', to: `${businessPath}?applicant=foreign#applicant-options` },
    ],
  },
];

export default function Header({ useNewBrand = false }: { useNewBrand?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openService, setOpenService] = useState<string | null>(null);
  const header = useRef<HTMLElement>(null);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const { pathname, search, hash } = useLocation();
  const currentUrl = pathname + search + hash;

  function closeNavigation() {
    setOpenService(null);
    setMobileOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(closeNavigation, [currentUrl]);

  useEffect(() => {
    if (!openService && !mobileOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) closeNavigation();
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [openService, mobileOpen]);

  function onEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape') return;
    if (openService) {
      setOpenService(null);
      header.current?.querySelector<HTMLButtonElement>(`#${openService}`)?.focus();
    } else if (mobileOpen) {
      setMobileOpen(false);
      mobileToggle.current?.focus();
    }
  }

  function navigation(mobile = false) {
    return (
      <nav
        aria-label={mobile ? 'Mobile navigation' : 'Main navigation'}
        id={mobile ? 'mobile-navigation' : undefined}
        className={mobile ? 'mh-mobile-nav' : 'mh-desktop-nav'}
      >
        {[
          { to: '/', label: 'Home' },
          { to: '/about', label: 'About' },
        ].map(({ to, label }) => (
          <Link key={to} to={to} onClick={closeNavigation} className="mh-nav-link" aria-current={pathname === to ? 'page' : undefined}>{label}</Link>
        ))}
        {services.map((service) => {
          const id = `${mobile ? 'mobile' : 'desktop'}-${service.id}`;
          const expanded = openService === id;
          const active = pathname === service.path || pathname.startsWith(`${service.path}/`);
          const menuLinks = service.separateOverview
            ? service.links
            : [{ label: `${service.name} Overview`, to: service.path }, ...service.links];
          const trigger = (
            <button
              id={id}
              type="button"
              data-mh-sound
              className="mh-nav-link mh-dropdown-button"
              aria-label={service.separateOverview ? `${service.name} menu` : undefined}
              aria-expanded={expanded}
              aria-controls={`${id}-links`}
              data-active={active || undefined}
              onClick={() => setOpenService(expanded ? null : id)}
            >
              {service.separateOverview ? null : service.name}
              <ChevronDown size={14} aria-hidden="true" />
            </button>
          );
          return (
            <div className="mh-service-menu" key={service.id}>
              {service.separateOverview ? (
                <div className="mh-nav-split">
                  <Link to={service.path} onClick={closeNavigation} className="mh-nav-link"
                    data-active={active || undefined} aria-current={pathname === service.path ? 'page' : undefined}>
                    {service.name}
                  </Link>
                  {trigger}
                </div>
              ) : trigger}
              <ul id={`${id}-links`} className="mh-dropdown" data-options-only={service.separateOverview} hidden={!expanded}>
                {menuLinks.map(({ label, to }) => (
                  <li key={to}>
                    <Link
                      to={to}
                      onClick={closeNavigation}
                      aria-current={currentUrl === to ? 'page' : undefined}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
        <Link to="/contact" onClick={closeNavigation} className="mh-nav-link" aria-current={pathname === '/contact' ? 'page' : undefined}>
          Contact
        </Link>
        {mobile && <WhatsAppLink />}
      </nav>
    );
  }

  return (
    <header ref={header} onKeyDown={onEscape} className={`mh-header fixed top-0 left-0 right-0 z-50 ${scrolled ? 'shadow-lg backdrop-blur-sm' : ''}`}>
      <div className="mh-header-inner max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" onClick={closeNavigation} className="flex items-center shrink-0">
          {useNewBrand ? <BrandLogo /> : (
            <img src="/airo-assets/images/logo/horizontal/dark" alt="MH Consultancy" className="block h-auto max-h-10 w-auto max-w-[180px] object-contain" />
          )}
        </Link>
        {navigation()}
        <div className="mh-desktop-whatsapp"><WhatsAppLink /></div>
        <button
          type="button"
          ref={mobileToggle}
          className="mh-mobile-toggle text-white p-2"
          onClick={() => {
            setMobileOpen(!mobileOpen);
            setOpenService(null);
          }}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>
      {mobileOpen && (
        <div className="mh-mobile-panel">
          <div className="mh-mobile-scrim" aria-hidden="true" onClick={closeNavigation} />
          {navigation(true)}
        </div>
      )}
    </header>
  );
}

function WhatsAppLink() {
  return (
    <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="mh-nav-whatsapp">
      <MessageCircle size={15} aria-hidden="true" /> Chat on WhatsApp
    </a>
  );
}
