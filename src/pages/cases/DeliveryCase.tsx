import { CasePage } from '../../components/case';
import d from '../../data/delivery.json';
import { projectBySlug, projects } from '../../data/projects';
import type { Locale } from '../../data/localization';

const trials = [
  { id: 'writing', name: d.writing, native: 195.320, quicker: 41.393, note: d.writeEvidence, alt: [d.wn, d.wq] },
  { id: 'lab', name: d.lab, native: 115.426, quicker: 42.342, note: d.labEvidence, alt: [d.ln, d.lq] },
];
const scale = 210;

function ImageLink({ file, alt, size, eager }: {
  file: string; alt: string; size: [number, number]; eager?: boolean;
}) {
  const src = '/assets/' + file + '.png';
  return (
    <a className="proof" href={src} target="_blank" rel="noopener noreferrer" title={d.open}>
      <img src={src} alt={alt} width={size[0]} height={size[1]} loading={eager ? 'eager' : 'lazy'} />
      <span aria-hidden="true">↗</span>
    </a>
  );
}

function Rows({ items }: { items: (string | number)[][] }) {
  return <dl>{items.map(([label, body]) =>
    <div key={label}><dt>{label}</dt><dd>{body}</dd></div>
  )}</dl>;
}

function Steps({ items }: { items: string[][] }) {
  return <ol>{items.map(([label, body]) =>
    <li key={label}><h3>{label}</h3><p>{body}</p></li>
  )}</ol>;
}

function Times() {
  return (
    <div className="dc-times">
      {trials.map(t => <div key={t.id}>
        <b>{t.name}</b>
        <span>{t.native.toFixed(3)} → {t.quicker.toFixed(3)} <span>{d.seconds}</span></span>
        <em>−{((1 - t.quicker / t.native) * 100).toFixed(1)}%</em>
      </div>)}
      <p className="dc-note">{d.method}</p>
    </div>
  );
}

function Benchmark() {
  return (
    <section id="results" className="dc-band" tabIndex={-1}>
      <div className="wrap">
        <h2>{d.results}</h2>
        <p>{d.scope}</p>
        {trials.map(t => <div key={t.id} className="dc-trial">
          <h3>{t.name}</h3>
          <p>{t.note}</p>
          <div className="dc-scale" aria-hidden="true">
            {[0, 70, 140, scale].map(n => <span key={n}>{n}</span>)}
          </div>
          {([t.native, t.quicker]).map((time, i) =>
            <div className="dc-track" key={time}>
              <span>{i ? d.version : d.native}</span>
              <i><b style={{ width: (time / scale * 100) + '%' }} /></i>
              <span>{time.toFixed(3)} <span>{d.seconds}</span></span>
            </div>
          )}
          <div className="dc-pair">
            {['native', 'quicker'].map((kind, i) => <figure key={kind}>
              <ImageLink file={`quicker/${t.id}-${kind}-word`} alt={t.alt[i]} size={[546,772]} />
              <figcaption>{i ? d.version : d.native} <span>·</span> <span>{d.open}</span></figcaption>
            </figure>)}
          </div>
        </div>)}
        <h3>{d.exception}</h3>
        <p>{d.negative}</p>
      </div>
    </section>
  );
}

function Quicker() {
  return <>
    <section className="wrap dc-split">
      <div><h2>{d.qwhy}</h2><p>{d.qwhybody}</p><p>{d.qwhyend}</p></div>
      <figure className="dc-code">
        <pre lang="zh-Hans">{d.sample}</pre><figcaption>{d.excerpt}</figcaption>
      </figure>
    </section>
    <section className="wrap">
      <h2>{d.qlogic}</h2>
      <figure><figcaption>{d.prompt}</figcaption><blockquote>{d.quote}</blockquote></figure>
      <Steps items={[[d.route,d.routeBody], [d.protect,d.protectBody], [d.check,d.checkBody], [d.deliver,d.deliverBody]]} />
    </section>
    <Benchmark />
  </>;
}

function Otter({ locale }: { locale: Locale }) {
  return <>
    <section className="wrap dc-split">
      <div><h2>{d.owhy}</h2><p>{d.owhybody}</p><p>{d.owhyend}</p></div>
      <div><h3>{d.five}</h3><blockquote>{d.tabs}</blockquote><p>{d.tabbody}</p></div>
    </section>
    <section id="screens" className="dc-band" tabIndex={-1}>
      <div className="wrap">
        <h2>{d.experience}</h2><p>{d.brand}</p>
        <Steps items={[[d.discover,d.discoverBody], [d.learn,d.learnBody], [d.select,d.selectBody], [d.arrive,d.arriveBody]]} />
        <div className="dc-split dc-kids">
          <figure>
            <ImageLink file={`otter/${locale}-kids`} alt={d.kidsalt} size={[306,660]} />
            <figcaption>{d.kidscap}</figcaption>
          </figure>
          <div><h2>{d.parent}</h2><p>{d.parentBody}</p><p>{d.parentEnd}</p></div>
        </div>
      </div>
    </section>
    <section className="wrap" id="operations">
      <h2>{d.staff}</h2><p>{d.staffbody}</p><p className="dc-note">{d.sandbox}</p>
      <div className="dc-pair">
        {['preview','sessions'].map((file, i) => <figure key={file}>
          <ImageLink file={'otter/' + file} size={[1440,920]} alt={i ? d.sessionsalt : d.previewalt} />
          <figcaption>{i ? d.sessionscap : d.previewcap} <span>·</span> <span>{d.open}</span></figcaption>
        </figure>)}
      </div>
    </section>
  </>;
}

export function DeliveryCase({ slug, locale = 'en' }: { slug: 'otter-theatrics' | 'workbuddy-quicker'; locale?: Locale }) {
  const q = slug === 'workbuddy-quicker';
  const project = projectBySlug(slug);
  const index = projects.indexOf(project);
  return (
    <CasePage project={project} end={false}>
      <div className={'dc ' + (q ? 'dc-word' : 'dc-theatre')}>
        <div className="dc-hero">
          <div className="wrap dc-split">
            <div>
              <p className="dc-type">{q ? d.qtype : d.otype}</p>
              <h1>{project.title}</h1>
              <p className="dc-intro">{q ? d.qintro : d.ointro}</p>
              {q && <Times />}
              <p className="dc-status">{q ? d.qstatus : d.ostatus}</p>
              <div className="dc-actions">
                <a className="btn btn--ink" href={q ? '#results' : '#screens'}>{q ? d.compare : d.view}</a>
                <a className="btn btn--ghost" href="#technology">{d.tech}</a>
              </div>
            </div>
            {q ? <figure className="dc-sheet">
              <ImageLink file="quicker/writing-libreoffice-l2" alt={d.qalt} size={[1100,1556]} eager />
              <figcaption>{d.qcap}</figcaption>
            </figure> : <figure className="dc-phones">
              <ImageLink file={`otter/${locale}-home`} alt={d.homealt} size={[306,660]} eager />
              <ImageLink file={`otter/${locale}-mtn`} alt={d.nightalt} size={[306,660]} eager />
              <figcaption>{d.ocap}</figcaption>
            </figure>}
          </div>
        </div>
        {q ? <Quicker /> : <Otter locale={locale} />}
        <section id="technology" className="wrap" tabIndex={-1}>
          <h2>{q ? d.qtech : d.otech}</h2>
          <p className="dc-flow">{q ? d.qflow : d.oflow}</p>
          <Rows items={q ? [
            [d.contract,d.contractBody], [d.writer,d.writerBody], [d.verify,d.verifyBody],
            [d.levels,d.levelsBody], [d.finish,d.finishBody]
          ] : [
            [d.mini,d.miniBody], [d.admin,d.adminBody], [d.api,d.apiBody], [d.db,d.dbBody], [d.deploy,d.deployBody]
          ]} />
        </section>
        <section className="wrap dc-split dc-quality">
          <div><h2>{q ? d.quality : d.ovalidation}</h2><p>{q ? d.qdate : d.odate}</p></div>
          <Rows items={q ? [
            ['131/131',d.reg], ['8/8',d.zip], ['13/13',d.black], [15,d.receipts], [280,d.cells]
          ] : [[26,d.compile], ['112/112',d.apitest], ['67/67',d.mobile]]} />
        </section>
        <section className="wrap dc-split">
          <div><h2>{d.role}</h2><p>{q ? d.qrole : d.orole}</p>{q && <p>{d.qfix}</p>}</div>
          <div className="dc-limits">
            <strong>{d.limits}</strong><p>{q ? d.qlimit : d.olimit}</p>
            {q && <><p className="dc-note">{d.history}</p>
              <a className="btn btn--ghost" target="_blank" rel="noopener noreferrer"
                aria-label={d.sourceLabel} href="https://github.com/MartinZhong2026/workbuddy-quicker">{d.source} <span aria-hidden="true">↗</span></a></>}
          </div>
        </section>
        <nav className="wrap dc-adjacent">
          <a href="/work/">{d.back}</a>
          {[projects[index - 1], projects[index + 1]].map((p,i) =>
            <a key={p.slug} href={`/work/${p.slug}/`}><small>{i ? d.next : d.prev}</small>{p.title}</a>)}
        </nav>
      </div>
    </CasePage>
  );
}
