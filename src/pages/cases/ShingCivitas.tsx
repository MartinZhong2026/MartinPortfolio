import type { CSSProperties, ReactNode } from 'react';
import { nextProject, projectBySlug } from '../../data/projects';
import { shingCopy as c, shingLinks, shingSprites } from '../../data/shing';
import { ExternalArrow, Status } from '../../components/case';

const p = projectBySlug('shing-civitas');

const heroSet = shingSprites.hero
  .filter((w) => w <= 1200)
  .map((w) => `/assets/shing-civitas/sphere-hero-${w}.webp ${w}w`)
  .join(', ');

function NewTab({ href, className, label, children }: { href: string; className: string; label: string; children: ReactNode }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}>
      {children}
    </a>
  );
}

/**
 * SHING CIVITAS: a standalone case page on a deep-water stage, in two screens:
 * the experiment (twin worlds and one switch) and the vision. Everything is
 * static and readable without JavaScript; the switch (`#sc-island`) is hydrated
 * by src/client/shing.tsx, which also adds reading mode. Reading mode restyles
 * this same document, so there is exactly one "Status & limits." on the page.
 */
export function ShingCivitas({ islandHtml }: { islandHtml: string }) {
  const next = nextProject(p.slug);
  const style = { '--accent': p.accent, '--accent-ink': p.accentInk } as CSSProperties;
  return (
    <article className="scv" style={style}>
      <section className="sc-act sc-experiment" id="experiment" aria-labelledby="sc-title" data-act="experiment">
        <header className="sc-experiment__head">
          <h1 id="sc-title" className="sc-display">
            SHING CIVITAS
          </h1>
          <p className="sc-script">{c.experiment.statement}</p>
          <p className="sc-body">{c.experiment.body}</p>
        </header>
        <div id="sc-island" dangerouslySetInnerHTML={{ __html: islandHtml }} />
        <div className="sc-card sc-results" role="group" aria-labelledby="sc-results-tag">
          <div className="sc-results__meta">
            <p className="sc-tag" id="sc-results-tag">
              {c.results.tag}
            </p>
            <p className="sc-mono">{c.results.scope}</p>
          </div>
          <div className="sc-results__col">
            <p className="sc-results__line">
              <span className="sc-num">{c.results.starvationValue}</span> {c.results.starvation}
            </p>
            <p className="sc-ci">{c.results.starvationNote}</p>
          </div>
          <div className="sc-results__col">
            <p className="sc-results__line">
              <span className="sc-num">{c.results.careValue}</span> {c.results.care}
            </p>
            <p className="sc-ci">{c.results.careNote}</p>
          </div>
        </div>
        <p className="sc-verdict sc-script">{c.results.verdict}</p>
        <a className="sc-down" href="#vision">
          {c.experiment.vision} <span aria-hidden="true">↓</span>
        </a>
      </section>

      <section className="sc-act sc-vision" id="vision" aria-labelledby="sc-vision" data-act="vision">
        <div className="sc-vision__visual">
          <figure className="sc-vision__sphere">
            <div className="sc-glow" aria-hidden="true" />
            <img
              src="/assets/shing-civitas/sphere-hero-800.webp"
              srcSet={heroSet}
              sizes="(max-width: 760px) 92vw, min(40vw, 560px)"
              width={800}
              height={800}
              alt={shingSprites.heroAlt}
              loading="lazy"
              decoding="async"
            />
            <figcaption className="sc-tag">Illustrative render</figcaption>
          </figure>
          <aside className="sc-card sc-specimen" aria-label="Specimen card">
            <p className="sc-mono">
              <span className="sc-dot" aria-hidden="true" />
              {c.vision.specimen}
            </p>
            <p className="sc-mono sc-specimen__facts">{c.vision.specimenFacts}</p>
            <p className="sc-mono sc-specimen__note">{c.vision.specimenNote}</p>
          </aside>
        </div>
        <div className="sc-vision__text">
          <div className="sc-vision__chips">
            <Status s={p.status} />
            <span className="sc-eyebrow">{c.vision.eyebrow}</span>
          </div>
          <h2 id="sc-vision" className="sc-display sc-display--md">
            {c.vision.title[0]}
            <br />
            {c.vision.title[1]}
          </h2>
          <p className="sc-body">{c.vision.what}</p>
          <p className="sc-script sc-vision__aim">{c.vision.aim}</p>
          <ul className="sc-stats" aria-label="In numbers">
            {c.stats.map((s) => (
              <li key={s.label}>
                <b>{s.value}</b>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
          <h3 className="sc-novel__title">{c.vision.novelTitle}</h3>
          <ul className="sc-novel">
            {c.vision.novel.map((n) => (
              <li key={n.h}>
                <b>{n.h}</b>
                <span>{n.p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="sc-end">
          <section className="sc-status" aria-labelledby="sc-status">
            <h2 id="sc-status">
              <strong>{c.status.heading}</strong>
            </h2>
            <p>{c.status.body}</p>
            <p className="sc-status__role">
              <b>{c.roleLabel}</b> {c.role}
            </p>
          </section>
          <nav className="sc-exits" aria-label="Where to go next">
            <NewTab className="sc-exit" href={shingLinks.research.href} label={c.exits.research}>
              <b>
                {c.exits.research} <ExternalArrow />
              </b>
              <span>{shingLinks.research.host}</span>
            </NewTab>
            <NewTab className="sc-exit" href={shingLinks.world.href} label={c.exits.world}>
              <b>
                {c.exits.world} <ExternalArrow />
              </b>
              <span>{shingLinks.world.host}</span>
            </NewTab>
            <a className="sc-exit" href="/">
              <b>{c.exits.pool}</b>
              <span>{shingLinks.pool.host}</span>
            </a>
          </nav>
          <a className="sc-next" href={`/work/${next.slug}/`}>
            Next: {next.title} <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </article>
  );
}
