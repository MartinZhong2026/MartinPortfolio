/**
 * page so the pool, Work list and case navigation share one source of truth.
 */
export type ProjectSlug =
  | 'adapt-to-china'
  | 'workbuddy-quicker'
  | 'otter-theatrics'
  | 'meetfolio'
  | 'shingcity'
  | 'sjtu-xuhui'
  | 'shing-civitas';

export type StatusLabel =
  | 'Live independent product'
  | 'Open-source desktop project'
  | 'Client project'
  | 'Local validation complete'
  | 'Client prototype'
  | 'Research-stage project'
  | 'Independent research project';

export type FilterGroup = 'independent' | 'open-source' | 'client' | 'research';

export interface Project {
  slug: ProjectSlug;
  title: string;
  /** Short label printed under the object in the pool. */
  poolLabel: string;
  /** Hover / focus caption in the pool. */
  caption: string;
  /** Card summary on /work. */
  summary: string;
  tags: string[];
  status: StatusLabel;
  category: string;
  period: string;
  filters: FilterGroup[];
  /** Accent colour used by the 3D object and the case-study page. */
  accent: string;
  accentInk: string;
  objectName: string;
  featured?: boolean;
  cardArt?: { src: string; alt: string; kind?: 'screenshot' | 'icon'; width?: number; height?: number };
  seoDescription: string;
}

export const projects: Project[] = [
  {
    slug: 'adapt-to-china',
    title: 'Adapt to China',
    poolLabel: 'Adapt to China',
    caption: 'A real-world service and AI guide for newcomers to China.',
    summary:
      'A live platform connecting guides, practical local data, AI assistance, and human support for newcomers to China.',
    tags: ['Product', 'Entrepreneurship', 'AI', 'User Research'],
    status: 'Live independent product',
    category: 'Independent venture · Live product and services',
    period: '2026 – Present',
    filters: ['independent'],
    accent: '#ef6f53',
    accentInk: '#9c3520',
    objectName: 'Round Adapt to China brand float',
    featured: true,
    cardArt: {
      src: '/assets/adapt/founder-blog-20261027.webp',
      alt: 'Adapt to China blog page shown on the portfolio project card.',
      kind: 'screenshot',
      width: 1660,
      height: 926,
    },
    seoDescription:
      'How Martin Zhong founded and built Adapt to China: guides, local directories, an AI assistant, House Planner, and scoped human support for newcomers to China.',
  },
  {
    slug: 'workbuddy-quicker',
    title: 'WorkBuddy Quicker',
    poolLabel: 'Quicker',
    caption: 'A WorkBuddy Skill for editable Word files and fidelity checks.',
    summary: 'I built a WorkBuddy Skill to convert Markdown into editable Word files. Two paired runs with 0.2.10-rc1 cut delivery time by 78.8% and 63.3%. Client validation is pending for the new candidate.',
    tags: ['AI Agent', 'Word automation', 'Python'],
    status: 'Local validation complete',
    category: 'AI Agent',
    period: '2026',
    filters: ['independent'],
    accent: '#2bb3c6',
    accentInk: '#075367',
    objectName: 'Quicker keycap',
    seoDescription: 'WorkBuddy Quicker by Martin Zhong. Paired Word delivery tests, editable document samples and the local verification workflow for an independent AI agent Skill.',
  },
  {
    slug: 'otter-theatrics',
    title: 'OTTER THEATRICS',
    poolLabel: 'Otter Theatrics',
    caption: 'WeChat bookings and classes connected to theatre operations.',
    summary: 'A WeChat Mini Program and operations dashboard for a Shanghai theatre. I connected tickets and check-in with membership, classes and bilingual publishing. The development build is uploaded and the dashboard and API are deployed.',
    tags: ['WeChat', 'Operations', 'React'],
    status: 'Client project',
    category: 'Client project',
    period: '2026',
    filters: ['client'],
    accent: '#ffcc36',
    accentInk: '#774415',
    objectName: 'Otter Theatrics theatre badge',
    seoDescription: 'How Martin Zhong connected adult events, children’s courses, ticketing and day-to-day operations for Otter Theatrics in WeChat and a staff dashboard.',
  },
  {
    slug: 'meetfolio',
    title: 'Meetfolio',
    poolLabel: 'Meetfolio',
    caption: 'An open-source workspace for interviews, transcription, and notes.',
    summary:
      'An open-source desktop workspace for recording, transcribing, referencing documents, and making sense of conversations.',
    tags: ['Desktop App', 'Open Source', 'Speech-to-Text'],
    status: 'Open-source desktop project',
    category: 'Independent · Open-source desktop application',
    period: '2026 – Present',
    filters: ['independent', 'open-source'],
    accent: '#2f8f5b',
    accentInk: '#1c5c39',
    objectName: 'Emerald-green Meetfolio book app icon',
    seoDescription:
      'Meetfolio: a local-first, open-source desktop workspace for recording interviews, transcribing speech, consulting reference documents, and organizing notes.',
  },
  {
    slug: 'shingcity',
    title: 'SHINGCITY',
    poolLabel: 'SHINGCITY',
    caption: 'An immersive AI interactive film set inside a real-time 3D city.',
    summary:
      'An interactive film where viewers enter a harbour city, make choices within character rules, and see relationships and endings change.',
    tags: ['Interactive Film', 'Three.js', 'Narrative Systems'],
    status: 'Live independent product',
    category: 'Independent · Interactive film and real-time 3D',
    period: '2026 – Present',
    filters: ['independent', 'research'],
    accent: '#0d8390',
    accentInk: '#07515b',
    objectName: 'SHINGCITY badge float',
    featured: true,
    cardArt: { src: '/assets/shingcity/city-aerial.jpg', alt: 'SHINGCITY harbour city at daytime.', kind: 'screenshot', width: 1440, height: 900 },
    seoDescription:
      'SHINGCITY by Martin Zhong: an immersive AI interactive film in a real-time 3D harbour city, with rule-driven Stories and Life modes.',
  },
  {
    slug: 'sjtu-xuhui',
    title: 'NANYANG 1896 · SJTU Xuhui Campus Reconstruction',
    poolLabel: 'NANYANG 1896',
    caption: 'An interactive 3D reconstruction of Shanghai Jiao Tong University’s Xuhui campus.',
    summary:
      'A browser exhibition that rebuilds campus layout, architecture, trees and lighting with editable TypeScript and Three.js scene data.',
    tags: ['Three.js', 'Open Source', '3D Reconstruction'],
    status: 'Open-source desktop project',
    category: 'Independent · Open-source interactive 3D exhibition',
    period: '2026',
    filters: ['independent', 'open-source'],
    accent: '#d88a35',
    accentInk: '#774415',
    objectName: 'SJTU Xuhui miniature badge float',
    cardArt: { src: '/assets/sjtu/campus-overview.png', alt: 'NANYANG 1896 interactive campus model overview.', kind: 'screenshot', width: 1440, height: 900 },
    seoDescription:
      'NANYANG 1896 is Martin Zhong’s interactive Three.js reconstruction of SJTU Xuhui Campus, with procedural buildings, scene presets and GLB export.',
  },
  {
    slug: 'shing-civitas',
    title: 'SHING CIVITAS',
    poolLabel: 'SHING CIVITAS',
    caption: 'A simulated society sealed in glass, built to tell decisions from rules.',
    summary:
      "An independent research project: a small artificial society used as a laboratory to test whether social outcomes come from residents' decisions or from rules the researcher wrote.",
    tags: ['Research', 'AI Agents', 'Simulation'],
    status: 'Independent research project',
    category: 'Independent research · Simulation and observation tools',
    period: '2026 – Present',
    filters: ['independent', 'research'],
    accent: '#2b7fa8',
    accentInk: '#0b2a44',
    objectName: 'Glass sphere holding a miniature forest island',
    seoDescription:
      'SHING CIVITAS: an independent research project that uses a small artificial society to test whether social outcomes come from residents’ decisions or from built-in rules.',
  },
];

export const projectBySlug = (slug: ProjectSlug): Project => {
  const p = projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`Unknown project ${slug}`);
  return p;
};

export const nextProject = (slug: ProjectSlug): Project => {
  const i = projects.findIndex((x) => x.slug === slug);
  return projects[(i + 1) % projects.length];
};

export const filterLabels: { id: 'all' | FilterGroup; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'independent', label: 'Independent' },
  { id: 'open-source', label: 'Open Source' },
  { id: 'client', label: 'Client Work' },
  { id: 'research', label: 'Research' },
];

