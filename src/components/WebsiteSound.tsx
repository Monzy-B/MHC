import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { createWebsiteAudio, type WebsiteSound as Sound } from '@/lib/website-audio';

const STORAGE_KEY = 'mh-consultancy-sound';
const INTERACTIVE = '[data-mh-sound], a[href^="/"], a[href^="mailto:" i], a[href^="https://wa.me/"], button[type="submit"], input[type="submit"]';

export default function WebsiteSound({ pathname }: { pathname: string }) {
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const engine = useRef<ReturnType<typeof createWebsiteAudio>>(null);
  const lastPath = useRef(pathname);

  function start(sound?: Sound) {
    if (!enabledRef.current || document.hidden) return;
    try {
      engine.current ??= createWebsiteAudio();
      const audio = engine.current;
      void audio?.start().then(() => {
        if (sound && enabledRef.current && !document.hidden) audio.play(sound);
      }).catch(() => {});
    } catch {
      // Audio is optional in browsers that cannot start Web Audio.
    }
  }

  useEffect(() => {
    try {
      enabledRef.current = localStorage.getItem(STORAGE_KEY) === 'on';
      setEnabled(enabledRef.current);
    } catch {
      // The toggle still works if the browser blocks storage.
    }

    function onClick(event: MouseEvent) {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      if (!event.target.closest('.mh-site') || event.target.closest('.mh-sound')) return;
      const action = event.target.closest(INTERACTIVE);
      start(action && !action.matches(':disabled') ? 'click' : undefined);
    }

    function onKey(event: KeyboardEvent) {
      if (!event.isTrusted || !['Enter', ' '].includes(event.key)) return;
      if (!(event.target instanceof Element) || !event.target.closest('.mh-site') || event.target.closest('.mh-sound')) return;
      // Activation keys produce a click on links and buttons. They also unlock
      // sound when a form is submitted with Enter from a text field.
      if (!event.target.closest('a, button, input[type="submit"]')) start();
    }

    function onSubmit(event: SubmitEvent) {
      if (!event.isTrusted || event.submitter || !(event.target instanceof Element)) return;
      if (event.target.closest('.mh-site')) start('click');
    }

    function onVisibility() {
      if (document.hidden) engine.current?.pause(true);
      else if (engine.current) start();
    }

    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('submit', onSubmit, true);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('submit', onSubmit, true);
      document.removeEventListener('visibilitychange', onVisibility);
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (enabledRef.current && !document.hidden) engine.current?.play('transition');
  }, [pathname]);

  function toggle() {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      // The choice remains active for the current page if storage is blocked.
    }
    if (next) start('click');
    else engine.current?.pause();
  }

  const Icon = enabled ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      className="mh-sound"
      aria-label="Website sound"
      aria-pressed={enabled}
      title={enabled ? 'Turn sound off' : 'Turn sound on'}
      onClick={toggle}
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
