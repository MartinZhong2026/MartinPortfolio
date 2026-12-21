import type { ProjectSlug } from '../data/projects';

export type PoolObjectId = ProjectSlug | 'about' | 'life';

/**
 * Object positions in *screen-normalised pool coordinates*:
 * sx = -1 (left edge of the water) … 1 (right edge), sy = -1 (top) … 1 (bottom).
 * The engine maps these to world space for either orientation, so the static
 * fallback (CSS) and the live WebGL scene share one source of truth.
 */
export interface Slot {
  sx: number;
  sy: number;
  /** yaw in radians, applied on top of the orientation correction */
  yaw: number;
  /** relative size multiplier */
  size: number;
  /** portrait only: the side of the float its label is pinned to */
  label?: 'below' | 'left' | 'right';
}

export const landscapeLayout: Record<PoolObjectId, Slot> = {
  // The glass sphere holds the top-middle slot, where a duck used to paddle.
  'shing-civitas': { sx: 0.0, sy: -0.64, yaw: 0, size: 1.0 },
  meetfolio: { sx: -0.46, sy: -0.56, yaw: -0.2, size: 1.0 },
  'workbuddy-quicker': { sx: -0.61, sy: 0.59, yaw: 0, size: 1 },
  'otter-theatrics': { sx: -0.38, sy: 0.78, yaw: 0, size: 1 },
  // Keep the two new work floats in the established open cells so the pool
  // composition stays balanced instead of clustering both on the left.
  shingcity: { sx: 0.44, sy: -0.58, yaw: 0.16, size: 1.0 },
  'sjtu-xuhui': { sx: 0.89, sy: 0.04, yaw: 0.14, size: 1.0 },
  'adapt-to-china': { sx: 0.6, sy: 0.74, yaw: -0.1, size: 1.0 },
  about: { sx: -0.87, sy: 0.14, yaw: -0.3, size: 1.0 },
  life: { sx: -0.86, sy: 0.76, yaw: 0, size: 1.0 },
};

// Portrait is a fixed composition, because a narrow pool has no room to spare:
// every project owns a cell with its label pinned to one side, floats stay in
// their cells, and toys keep to the gaps. Nothing here can drift into a label.
export const portraitLayout: Record<PoolObjectId, Slot> = {
    'shing-civitas': { sx: 0.22, sy: -0.465, yaw: 0, size: 0.53, label: 'right' },
  'workbuddy-quicker': { sx: -0.55, sy: 0.87, yaw: 0, size: 0.94, label: 'right' },
  'otter-theatrics': { sx: 0.50, sy: -0.93, yaw: 0, size: 1, label: 'below' },
  meetfolio: { sx: -0.52, sy: -0.84, yaw: -0.16, size: 1.0, label: 'below' },
  shingcity: { sx: 0.68, sy: 0.44, yaw: -0.12, size: 0.92, label: 'left' },
    'sjtu-xuhui': { sx: -0.95, sy: 0.62, yaw: 0.12, size: 0.82, label: 'right' },
  about: { sx: -0.64, sy: -0.38, yaw: 0.16, size: 0.9, label: 'right' },
    life: { sx: -0.95, sy: -0.32, yaw: 0, size: 0.8, label: 'left' },
  'adapt-to-china': { sx: 0.52, sy: 0.84, yaw: 0.08, size: 0.8, label: 'below' },
};

/** Decorative toys: no links, just company. They wander around these. */
export const toySlots: { landscape: Slot; portrait: Slot }[] = [
  { landscape: { sx: -0.8, sy: -0.7, yaw: 0.9, size: 1 }, portrait: { sx: 0.0, sy: -0.94, yaw: 0.9, size: 0.9 } },
  // This duck gave its top-middle slot to the glass sphere and now paddles at the bottom.
  { landscape: { sx: -0.12, sy: 0.97, yaw: -0.5, size: 1 }, portrait: { sx: -0.86, sy: 0.2, yaw: -0.5, size: 0.9 } },
    { landscape: { sx: 0.24, sy: 0.98, yaw: 2.5, size: 1 }, portrait: { sx: 0.35, sy: 0.60, yaw: 2.5, size: 0.9 } },
  { landscape: { sx: 0.84, sy: -0.66, yaw: 1.8, size: 1 }, portrait: { sx: -0.1, sy: -0.76, yaw: 1.8, size: 0.85 } },
  { landscape: { sx: 0.88, sy: 0.5, yaw: -2.2, size: 1 }, portrait: { sx: 0.86, sy: 0.2, yaw: 1.2, size: 0.8 } },
];

export const POOL = {
  /** half extents of the water opening (world units): x is the long axis */
  halfX: 1.6,
  halfZ: 1.0,
  depth: 0.5,
  /** height of the deck above the resting water level */
  rimH: 0.075,
  coping: 0.17,
} as const;
