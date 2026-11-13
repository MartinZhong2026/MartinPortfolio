/**
 * SHING CIVITAS case page copy: two screens, the experiment and the vision.
 * Research figures are copied from the verified research facts (P10 article,
 * 2026-11-12). Do not add a research number that is not in that list.
 * `stats` are publication figures supplied by Martin; update them here.
 *
 * Wording rules: this is a software model, never real families; no claims of
 * review or replication; the spheres are illustrative renders.
 */

export const shingSprites = {
  hero: [480, 800, 1200, 1600] as const,
  heroAlt: 'Illustrative render: a glass sphere holding a small voxel island with forest, a lake, a field and lit cabins.',
};

export const shingLinks = {
  research: { href: 'https://shingcivitas.adapttochina.com/', host: 'shingcivitas.adapttochina.com' },
  world: { href: 'https://world.shingcivitas.adapttochina.com/', host: 'world.shingcivitas.adapttochina.com' },
  pool: { host: 'martin.adapttochina.com' },
};

export const shingCopy = {
  steps: [
    { id: 'experiment', label: 'Experiment' },
    { id: 'vision', label: 'Vision' },
  ],
  experiment: {
    statement: 'Same world. One rule switched off.',
    body: 'Two copies of one small artificial society start from the same seed. In one, the engine shares food between family members automatically. In the other, that rule is off. Did the residents make up for it?',
    vision: 'What is this?',
  },
  results: {
    tag: 'Recorded results',
    scope: '40 paired worlds · not a live simulation',
    starvationValue: '+1.425',
    starvation: 'more children starved per world without the rule',
    starvationNote: '95% CI 1.050 to 1.800 · in 31 of 40 world pairs',
    careValue: '+6.125',
    care: 'more acts of care chosen by residents per world',
    careNote: '95% CI 2.900 to 10.050',
    verdict: 'Residents did step in, but not enough to make up for the rule.',
  },
  vision: {
    eyebrow: 'The vision',
    title: ['A laboratory for', 'artificial societies'],
    what: 'SHING CIVITAS is a small simulated world where software residents find food, raise children, trade and sometimes steal. Any moment of it can be copied, so one rule can be changed and both versions run side by side.',
    aim: 'Claims about AI agents should come with controls. The aim is simple: tell what residents actually decide from what the rules quietly do for them.',
    novelTitle: 'What is new here',
    novel: [
      { h: 'Copy a world, change one rule', p: 'Every experiment starts from identical twins of one world, so a difference has one cause.' },
      { h: 'Decisions, not just outcomes', p: 'It separates care a resident chose from care the engine handed out.' },
      { h: 'Failures stay in', p: 'Every test is reported, including the ones that did not hold up.' },
      { h: 'A world anyone can watch', p: 'A public world runs read-only, so anyone can look inside.' },
    ],
    specimen: 'Living World snapshot',
    specimenFacts: 'Tick 393 · 73 residents · language model off',
    specimenNote: 'Illustrative render, not drawn from the recorded state. Not live.',
  },
  stats: [
    { value: '5', label: 'experiment articles published' },
    { value: '3,000+', label: 'clicks on the research' },
    { value: '320', label: 'simulated worlds per study' },
  ],
  status: {
    heading: 'Status & limits.',
    body: 'Experiments in a software model, not about real families or people, with no independent replication. Each study compares 40 paired worlds. Not every test held up: two theft hypotheses were not supported, and they stay in the articles. The spheres are illustrative renders, not recordings.',
  },
  exits: {
    research: 'Read the research',
    world: 'Watch the world, read-only',
    pool: 'Back to the pool',
  },
  role: 'Research design · simulation and observation tooling (AI-assisted development) · statistical analysis · writing',
  roleLabel: 'My role',
};
