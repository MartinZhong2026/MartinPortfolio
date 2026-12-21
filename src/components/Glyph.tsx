import type { PoolObjectId } from '../pool/layout';

/** Brand images for project cards and the 3D pool's static fallback.
 * About and Life have small drawn symbols: a folded-paper boat and a swim ring. */
export function Glyph({ id, className }: { id: PoolObjectId; className?: string }) {
  const common = { viewBox: '0 0 120 120', className, 'aria-hidden': true as const, focusable: 'false' as const };
  if (id === 'life') {
    return (
      <svg {...common}>
        <circle cx="60" cy="60" r="38" fill="none" stroke="#fff8ee" strokeWidth="24" />
        <circle cx="60" cy="60" r="38" fill="none" stroke="#f2553d" strokeWidth="24" strokeDasharray="29.8 29.8" />
      </svg>
    );
  }
  if (id === 'shing-civitas') {
    // The same baked sphere the live pool floats, so the static pool matches it.
    return (
      <img
        src="/assets/shing-civitas/sphere-pool-320.webp"
        srcSet="/assets/shing-civitas/sphere-small-160.webp 160w, /assets/shing-civitas/sphere-pool-320.webp 320w, /assets/shing-civitas/sphere-pool-640.webp 640w"
        sizes="(max-width: 640px) 80px, 200px"
        className={className ? `${className} glyph-sphere` : 'glyph-sphere'}
        width={320}
        height={320}
        alt=""
        aria-hidden="true"
        decoding="async"
      />
    );
  }
  if (id === 'workbuddy-quicker' || id === 'otter-theatrics') {
    const keycap = id === 'workbuddy-quicker';
    return <img src={keycap ? '/assets/icons/badge-quicker.webp' : '/assets/icons/badge-otter.webp'}
      width={keycap ? 383 : 430} height={keycap ? 338 : 299} className={className} alt="" aria-hidden="true" />;
  }
  if (id !== 'about') {
    const file = id === 'shingcity' ? 'badge-shingcity.webp' : id === 'sjtu-xuhui' ? 'badge-sjtu.webp' : `${id}.png`;
    return <img src={`/assets/icons/${file}`} className={className} width={512} height={512} alt="" aria-hidden="true" decoding="async" />;
  }
  return (
    <svg {...common}>
      <ellipse cx="60" cy="84" rx="36" ry="7" fill="#0b3d52" opacity=".16" />
      <path d="M18 62h84l-14 16H32z" fill="#fbf8f1" />
      <path d="M36 62l24-30 24 30z" fill="#efe9dc" />
      <path d="M60 32v30" stroke="#d9d1c0" strokeWidth="1.5" />
    </svg>
  );
}
