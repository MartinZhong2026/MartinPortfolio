import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import catalog from '../../data/locales/shing.zh-CN.json';
import type { Locale } from '../../data/localization';
import { shingSprites } from '../../data/shing';

/**
 * The SHING CIVITAS twin-world comparison: the page's second hydrated island,
 * separate from the pool. Server-rendered in its "rule off" state, which is
 * complete without JavaScript; hydration only enables the switch.
 * It renders its own Chinese copy (from shing.zh-CN.json) so the server and the
 * browser produce the same markup in both languages.
 */
export const shingText = (text: string, locale: Locale) => {
  if (locale === 'en') return text;
  const value = (catalog as Record<string, string>)[text];
  if (value === undefined) throw new Error(`Missing Chinese SHING CIVITAS copy: ${text}`);
  return value;
};

const srcSet = shingSprites.hero.map((w) => `/assets/shing-civitas/sphere-hero-${w}.webp ${w}w`).join(', ');

function Sphere({ alt, dim, arcs, label, short }: { alt: string; dim: boolean; arcs: boolean; label: string; short: string }) {
  return (
    <figure className={`sc-twin__world${dim ? ' is-off' : ' is-on'}`}>
      <div className="sc-twin__sphere">
        <img
          src="/assets/shing-civitas/sphere-hero-800.webp"
          srcSet={srcSet}
          sizes="(max-width: 760px) 58vw, 33vw"
          width={800}
          height={800}
          alt={alt}
          loading="eager"
          decoding="async"
        />
        <svg className="sc-twin__arcs" viewBox="0 0 470 470" aria-hidden="true" focusable="false">
          <g className={arcs ? 'is-shown' : undefined}>
            <path d="M118 262 C146 190 202 192 236 236" />
            <path d="M236 236 C270 164 328 172 350 214" />
            <path d="M150 300 C180 268 214 270 236 236" />
            <circle cx="118" cy="262" r="5" />
            <circle cx="236" cy="236" r="5" />
            <circle cx="350" cy="214" r="5" />
            <circle cx="150" cy="300" r="4" />
          </g>
        </svg>
      </div>
      <figcaption className={`sc-pill-state${dim ? ' sc-pill-state--off' : ''}`}>
        {!dim && <span className="sc-dot" aria-hidden="true" />}
        <span className="sc-long">{label}</span>
        <span className="sc-short" aria-hidden="true">
          {short}
        </span>
      </figcaption>
    </figure>
  );
}

export function TwinWorlds({ locale = 'en' }: { locale?: Locale }) {
  const t = (text: string) => shingText(text, locale);
  // The right-hand world's rule. Off is the recorded comparison.
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  useEffect(() => setReady(true), []);

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    drag.current = { x: e.clientX, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || Math.abs(e.clientX - d.x) < 12) return;
    d.moved = true;
    setOn(e.clientX > d.x);
  };
  const onClick = () => {
    if (drag.current?.moved) {
      drag.current = null;
      return;
    }
    drag.current = null;
    setOn((v) => !v);
  };

  const onLabel = t('Automatic family sharing: on');
  const offLabel = t('Automatic family sharing: off');
  return (
    <div className={`sc-twin${on ? ' sc-twin--same' : ''}`} data-ready={ready ? '' : undefined}>
      <Sphere
        alt={t('Illustrative render: the world with automatic family sharing on.')}
        dim={false}
        arcs
        label={onLabel}
        short={t('Sharing on')}
      />
      <div className="sc-twin__control">
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={t('Automatic family sharing in the right-hand world')}
          className="sc-switch"
          disabled={!ready}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onClick={onClick}
        >
          <span className="sc-switch__knob" aria-hidden="true" />
        </button>
        <p className="sc-twin__hint">
          <span>{t('Automatic family sharing')}</span>
          <b>{ready ? t('Drag or press to switch') : t('Shown with the rule off')}</b>
        </p>
        <p className="sc-twin__status" aria-live="polite">
          {on
            ? t('Both worlds share food automatically, so they stay the same world.')
            : t('The right-hand world has the rule off. The recorded differences are below.')}
        </p>
      </div>
      <Sphere
        alt={on ? t('Illustrative render: the same world, with automatic family sharing on.') : t('Illustrative render: the same world, with automatic family sharing off.')}
        dim={!on}
        arcs={on}
        label={on ? onLabel : offLabel}
        short={on ? t('Sharing on') : t('Sharing off')}
      />
      <p className="sc-twin__legend">
        <span className="sc-tag">{t('Illustrative render')}</span>
        {t('Dotted arcs: food the engine moves between family members.')}
      </p>
    </div>
  );
}
