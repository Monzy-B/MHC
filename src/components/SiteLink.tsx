import { Link, type LinkProps } from 'react-router';
import { useReducedMotion } from 'motion/react';

export default function SiteLink(props: LinkProps) {
  const reducedMotion = useReducedMotion();
  return <Link viewTransition={!reducedMotion} {...props} />;
}
