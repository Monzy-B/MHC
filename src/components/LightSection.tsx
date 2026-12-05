import type { ComponentProps } from 'react';
import EarthGlobe from '@/components/EarthGlobe';

export default function LightSection({ children, ...props }: ComponentProps<'section'>) {
  return (
    <section {...props}>
      <div className="mh-light-globe" aria-hidden="true">
        <EarthGlobe variant="light" />
      </div>
      {children}
    </section>
  );
}
