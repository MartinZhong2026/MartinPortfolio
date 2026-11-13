import { hydrateRoot } from 'react-dom/client';
import { localeFromPath } from '../data/localization';
import { TwinWorlds } from './shing/TwinWorlds';
import './site';

/**
 * SHING CIVITAS case page: the second hydrated island (the twin worlds), plus
 * reading mode and the chapter tabs. The page is complete without this file.
 */
const root = document.getElementById('sc-island');
if (root) hydrateRoot(root, <TwinWorlds locale={localeFromPath(location.pathname)} />);

/* Reading mode: plain text on paper, no motion. It restyles the same document.
 * Only an explicit switch is remembered; otherwise reduced motion and data
 * saver start in reading mode. */
const KEY = 'shing-civitas-mode';
const html = document.documentElement;
const toggle = document.querySelector<HTMLButtonElement>('[data-reading-toggle]');
const stored = (() => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
})();
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const setReading = (on: boolean) => {
  html.classList.toggle('sc-reading', on);
  toggle?.setAttribute('aria-pressed', String(on));
};
setReading(stored ? stored === 'reading' : reduced || saveData);
if (toggle) {
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const on = !html.classList.contains('sc-reading');
    setReading(on);
    try {
      localStorage.setItem(KEY, on ? 'reading' : 'immersive');
    } catch {
      /* Optional storage. */
    }
  });
}

/* On phones the reading and language pills step aside once the reader scrolls. */
const onScroll = () => html.classList.toggle('sc-scrolled', window.scrollY > 160);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Chapter tabs follow the reader. */
const steps = new Map([...document.querySelectorAll<HTMLAnchorElement>('[data-step]')].map((a) => [a.dataset.step!, a]));
const acts = [...document.querySelectorAll<HTMLElement>('[data-act]')];
const mark = (id: string) => steps.forEach((a, key) => (key === id ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
mark(acts[0]?.dataset.act ?? '');
if ('IntersectionObserver' in window && acts.length) {
  const visible = new Map<HTMLElement, number>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) visible.set(e.target as HTMLElement, e.isIntersecting ? e.intersectionRatio : 0);
      let best: HTMLElement | null = null;
      let ratio = 0;
      for (const [el, r] of visible) if (r > ratio) [best, ratio] = [el, r];
      if (best) mark(best.dataset.act!);
    },
    { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1], rootMargin: '-20% 0px -35% 0px' },
  );
  acts.forEach((a) => io.observe(a));
}
