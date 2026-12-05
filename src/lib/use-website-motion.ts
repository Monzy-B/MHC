import { useEffect, useRef } from 'react';

function observeScrollReveals(root: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined') return;

  const targets = [...root.querySelectorAll<HTMLElement>('[data-mh-reveal]')];
  const viewportBottom = document.documentElement.clientHeight;
  const waiting = targets.filter((target) =>
    target.getBoundingClientRect().top >= viewportBottom && !target.matches(':focus-within'),
  );

  if (!waiting.length) return;

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !target.hasAttribute('data-mh-reveal-pending')) continue;
      target.removeAttribute('data-mh-reveal-pending');
      target.setAttribute('data-mh-reveal-running', '');
      observer.unobserve(target);
    }
  }, { rootMargin: '0px 0px -16px' });

  for (const target of waiting) {
    target.setAttribute('data-mh-reveal-pending', '');
    observer.observe(target);
  }

  function showFocusedContent(event: FocusEvent) {
    const target = event.target instanceof Element && event.target.closest('[data-mh-reveal]');
    if (!target || !root.contains(target)) return;
    target.removeAttribute('data-mh-reveal-pending');
    target.removeAttribute('data-mh-reveal-running');
    observer.unobserve(target);
  }

  root.addEventListener('focusin', showFocusedContent);
  return () => {
    observer.disconnect();
    root.removeEventListener('focusin', showFocusedContent);
    for (const target of waiting) {
      target.removeAttribute('data-mh-reveal-pending');
      target.removeAttribute('data-mh-reveal-running');
    }
  };
}

export function useWebsiteMotion(pathname: string, enabled: boolean) {
  const main = useRef<HTMLElement>(null);
  const lastPath = useRef(pathname);

  useEffect(() => {
    const root = main.current;
    const changedPage = pathname !== lastPath.current;
    lastPath.current = pathname;
    if (!enabled || !root) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopReveals = reducedMotion.matches ? undefined : observeScrollReveals(root);
    const transition = changedPage && !reducedMotion.matches && !document.startViewTransition ? root.animate?.(
      [{ opacity: 0.38, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }],
      { duration: 330, easing: 'cubic-bezier(.2,.7,.3,1)' },
    ) : undefined;
    const sections = root.querySelectorAll('.mh-light, .mh-hero');
    const visible = new Set<Element>();

    function updateGalaxy(section: Element) {
      section.toggleAttribute('data-mh-galaxy-visible', visible.has(section) && !document.hidden);
    }

    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
        updateGalaxy(target);
      }
    }) : undefined;

    sections.forEach((section) => observer?.observe(section));
    const updateVisibility = () => sections.forEach(updateGalaxy);
    const onMotionPreference = () => {
      if (reducedMotion.matches) {
        transition?.cancel();
        stopReveals?.();
      }
    };
    document.addEventListener('visibilitychange', updateVisibility);
    reducedMotion.addEventListener('change', onMotionPreference);
    return () => {
      transition?.cancel();
      stopReveals?.();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', updateVisibility);
      reducedMotion.removeEventListener('change', onMotionPreference);
      sections.forEach((section) => section.removeAttribute('data-mh-galaxy-visible'));
    };
  }, [pathname, enabled]);

  return main;
}
