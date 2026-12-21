import { poolText, type Locale } from '../data/localization';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { PoolObjectId } from './layout';

/**
 * Everything floating in the pool. Projects are thick branded cushions, a paper
 * boat sails to About, a swim ring to Life, and a few small toys drift around
 * for company. Every builder returns a group whose top faces +y, whose
 * "screen-up" points -z and whose waterline sits at y = 0. Anything below y = 0
 * is hidden by the opaque water mesh and drawn by the water shader from the
 * footprint map instead (FloatShadows).
 */
export interface BuiltObject {
  group: THREE.Group;
  /** radius used for collisions, labels and the hit target */
  radius: number;
  /** total height above the waterline */
  top: number;
  /** how sluggishly it answers the swell: 1 = small and light */
  mass: number;
  /** radians it can rock before its low edge meets the water */
  maxTilt: number;
  /** per-frame idle life: hover is 0…1, drift is the float's speed */
  animate?(time: number, hover: number, drift: number): void;
  /** a round hit target (centre height and radius), instead of the default cylinder */
  hitSphere?: { y: number; radius: number };
  /** told the float's on-screen diameter in device pixels, to pick a texture size */
  fit?(devicePx: number): void;
}

const disposables: { dispose(): void }[] = [];
const track = <T extends { dispose(): void }>(x: T): T => {
  disposables.push(x);
  return x;
};
export const disposeObjectResources = () => {
  while (disposables.length) disposables.pop()!.dispose();
  Object.keys(sharedGeometry).forEach((key) => delete sharedGeometry[key]);
};

const vinyl = (color: string, roughness = 0.3, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  track(new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.22, ...extra }));

const matte = (color: string, roughness = 0.5, metalness = 0) => track(new THREE.MeshStandardMaterial({ color, roughness, metalness }));

/** Ducks repeat, so their geometry is built once and shared. */
const sharedGeometry: Record<string, THREE.BufferGeometry> = {};
const shared = (key: string, build: () => THREE.BufferGeometry) => (sharedGeometry[key] ??= track(build()));

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

/** A sphere pushed around per-vertex, welded so it shades without a seam. */
function sculptedSphere(detail: [number, number], shape: (v: THREE.Vector3) => void) {
  const raw = new THREE.SphereGeometry(1, detail[0], detail[1]);
  raw.deleteAttribute('uv');
  raw.deleteAttribute('normal');
  const geo = mergeVertices(raw, 1e-4);
  raw.dispose();
  const p = geo.getAttribute('position') as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    shape(v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

const ramp = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const signedPow = (n: number, e: number) => Math.sign(n) * Math.pow(Math.abs(n), e);

const fontsReady = (locale: Locale = 'en'): Promise<void> => {
  const f = (globalThis as { document?: Document }).document?.fonts;
  if (!f) return Promise.resolve();
  return Promise.all([f.load('400 40px "Cherry Cream Soda"'), ...(locale === 'zh' ? [f.load('400 40px "Noto Serif SC"')] : [])]).then(() => undefined).catch(() => undefined);
};

function canvasTexture(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = track(new THREE.CanvasTexture(canvas));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { canvas, texture, c: canvas.getContext('2d') };
}

/* ------------------------------------------------------------- */
/* Project cushions                                                 */
/* ------------------------------------------------------------- */
type BrandId = 'meetfolio' | 'adapt-to-china' | 'shingcity' | 'sjtu-xuhui';

/** Share of each supplied icon that holds the mark, and how much of the face it fills. */
const FACES: Record<BrandId, { body: string; ink: string; name: string | null; crop: number; mark: number }> = {
  'adapt-to-china': { body: '#f7f2ea', ink: '#1d3a5f', name: null, crop: 1, mark: 1 },
  meetfolio: { body: '#245a47', ink: '#ffffff', name: 'Meetfolio', crop: 0.72, mark: 0.54 },
  shingcity: { body: '#0d8390', ink: '#ffffff', name: 'SHINGCITY', crop: 1, mark: 0.7 },
  'sjtu-xuhui': { body: '#d88a35', ink: '#17324b', name: 'NANYANG 1896', crop: 1, mark: 0.7 },
};

/** Paint the cushion's top: the brand mark, feathered into its colour, and its name. */
function paintFace(id: BrandId, c: CanvasRenderingContext2D, size: number, icon: HTMLImageElement | null, locale: Locale) {
  const f = FACES[id];
  c.clearRect(0, 0, size, size);
  c.fillStyle = f.body;
  c.fillRect(0, 0, size, size);
  if (icon && id === 'adapt-to-china') {
    const inset = size * 0.08;
    c.drawImage(icon, inset, inset, size - inset * 2, size - inset * 2);
  } else if (icon) {
    const off = document.createElement('canvas');
    off.width = off.height = size;
    const o = off.getContext('2d')!;
    const crop = icon.width * f.crop;
    const from = (icon.width - crop) / 2;
    const mark = size * f.mark;
    const x = (size - mark) / 2;
    const y = size * 0.15;
    o.drawImage(icon, from, from, crop, crop, x, y, mark, mark);
    o.globalCompositeOperation = 'destination-in';
    const feather = o.createRadialGradient(size / 2, y + mark / 2, mark * 0.44, size / 2, y + mark / 2, mark * 0.6);
    feather.addColorStop(0, 'rgba(0,0,0,1)');
    feather.addColorStop(1, 'rgba(0,0,0,0)');
    o.fillStyle = feather;
    o.fillRect(0, 0, size, size);
    // Marks on a dark tile are screened on, so the tile melts into the cushion.
    c.globalCompositeOperation = 'source-over';
    c.drawImage(off, 0, 0);
    c.globalCompositeOperation = 'source-over';
  }
  if (f.name) {
    c.fillStyle = f.ink;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `400 ${Math.round(size * 0.112)}px "Cherry Cream Soda", Georgia, serif`;
    c.fillText(poolText(f.name, locale), size / 2, size * 0.75, size * 0.66);
  }
}

/** A plump, rounded-square cushion (or disc), flat-topped and printed from above. */
function cushionGeometry(round: boolean) {
  const geo = sculptedSphere([96, 64], (v) => {
    const y = signedPow(v.y, 0.62);
    if (round) {
      const r = Math.hypot(v.x, v.z) || 1;
      const k = signedPow(r, 0.42) / r;
      v.set(v.x * k, y, v.z * k);
    } else {
      v.set(signedPow(v.x, 0.42), y, signedPow(v.z, 0.42));
    }
  });
  const p = geo.getAttribute('position') as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (p.getX(i) + 1) / 2;
    uv[i * 2 + 1] = (1 - p.getZ(i)) / 2;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

function brandFloat(id: BrandId, locale: Locale = 'en'): BuiltObject {
  const round = id === 'adapt-to-china';
  const half = round ? 0.235 : 0.148;
  const height = round ? 0.13 : 0.15;
  const { canvas, texture, c } = canvasTexture(512, 512);
  let icon: HTMLImageElement | null = null;
  const repaint = () => {
    if (!c) return;
    paintFace(id, c, canvas.width, icon, locale);
    texture.needsUpdate = true;
  };
  repaint();
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    icon = img;
    repaint();
  };
  const iconFile = id === 'shingcity' ? 'badge-shingcity.webp' : id === 'sjtu-xuhui' ? 'badge-sjtu.webp' : `${id}.png`;
  img.src = `/assets/icons/${iconFile}`;
  fontsReady(locale).then(repaint);

  const body = mesh(
    shared(round ? 'cushion-round' : 'cushion-square', () => cushionGeometry(round)),
    vinyl('#ffffff', 0.5, { map: texture, clearcoat: 0.5, clearcoatRoughness: 0.24, envMapIntensity: 0.3 }),
    0,
    height * 0.14,
    0,
  );
  body.scale.set(half, height / 2, half);
  const group = new THREE.Group();
  group.add(body);
  return { group, radius: half + 0.012, top: height * 0.64, mass: round ? 1.7 : 1.1, maxTilt: round ? 0.11 : 0.17 };
}

/* ------------------------------------------------------------- */
/* About — the folded paper boat                                    */
/* ------------------------------------------------------------- */
function paperBoat(locale: Locale = 'en'): BuiltObject {
  const boat = new THREE.Group();
  const sheet = matte('#ffffff', 0.78);
  sheet.side = THREE.DoubleSide;
  sheet.flatShading = true;
  const shade = matte('#dfe8ea', 0.84);
  shade.side = THREE.DoubleSide;
  shade.flatShading = true;
  const L = 0.235; // bow and stern
  const K = 0.115; // keel half length
  const B = 0.088; // half beam at the gunwale
  const H = 0.082; // gunwale height
  const D = -0.03; // keel depth
  const mid = 0.085; // where the gunwale reaches full beam
  const tris = (points: number[], mat: THREE.Material, uvs?: number[]) => {
    const g = track(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    if (uvs) g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.computeVertexNormals();
    boat.add(new THREE.Mesh(g, mat));
  };

  // The camera-side hull carries the name, as a printed paper boat would.
  const { canvas, texture, c } = canvasTexture(1024, 256);
  const paintHull = () => {
    if (!c) return;
    c.fillStyle = '#fdfdfa';
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = '#1d3a5f';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = locale === 'zh' ? '400 92px "Noto Serif SC", serif' : '400 92px "Cherry Cream Soda", Georgia, serif';
    c.fillText(poolText('About Martin', locale), 512, 128, 640);
    texture.needsUpdate = true;
  };
  paintHull();
  fontsReady(locale).then(paintHull);
  const printed = track(new THREE.MeshStandardMaterial({ map: texture, roughness: 0.78, side: THREE.DoubleSide }));

  for (const s of [1, -1]) {
    const hull = [
      [-L, H, 0], [-K, D, 0], [-mid, H, s * B],
      [-mid, H, s * B], [-K, D, 0], [K, D, 0],
      [-mid, H, s * B], [K, D, 0], [mid, H, s * B],
      [mid, H, s * B], [K, D, 0], [L, H, 0],
    ];
    const uvs = hull.flatMap(([x, y]) => [(x + L) / (2 * L), (y - D) / (H - D)]);
    tris(hull.flat(), s > 0 ? printed : shade, uvs);
    // Inside of the fold, seen from above.
    tris([
      -L, H, 0, -mid, H, s * B, 0, H * 0.2, 0,
      -mid, H, s * B, mid, H, s * B, 0, H * 0.2, 0,
      mid, H, s * B, L, H, 0, 0, H * 0.2, 0,
    ], shade);
    // The two faces of the central peak.
    tris([-0.11, H * 0.6, s * 0.02, 0.11, H * 0.6, s * 0.02, 0, H + 0.17, 0], s > 0 ? sheet : shade);
  }
  // Heeled away from the camera, which lifts the printed side into view.
  boat.rotation.x = -0.62;
  boat.position.y = 0.036;
  const group = new THREE.Group();
  group.add(boat);
  return {
    group,
    radius: 0.17,
    top: 0.24,
    mass: 0.7,
    maxTilt: 0.14,
    animate(time) {
      boat.rotation.z = Math.sin(time * 1.1) * 0.04;
    },
  };
}

/* ------------------------------------------------------------- */
/* Life — a striped swim ring                                       */
/* ------------------------------------------------------------- */
function swimRing(locale: Locale = 'en'): BuiltObject {
  const { canvas, texture, c } = canvasTexture(1024, 256);
  texture.wrapS = THREE.RepeatWrapping;
  const paint = () => {
    if (!c) return;
    const segments = 8;
    const w = canvas.width / segments;
    for (let i = 0; i < segments; i++) {
      c.fillStyle = i % 2 ? '#fff8ee' : '#f2553d';
      c.fillRect(i * w, 0, w + 1, canvas.height);
    }
    // Printed across the top of the tube, on the white segments only.
    c.fillStyle = '#c93a24';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = locale === 'zh' ? '400 58px "Noto Serif SC", serif' : '400 58px "Cherry Cream Soda", Georgia, serif';
    c.save();
    c.translate(1.5 * w, canvas.height * 0.25);
    c.rotate(Math.PI);
    c.fillText(poolText('Life', locale), 0, 0);
    c.restore();
    texture.needsUpdate = true;
  };
  paint();
  fontsReady(locale).then(paint);
  const R = 0.122;
  const r = 0.056;
  const tube = mesh(track(new THREE.TorusGeometry(R, r, 28, 96)), vinyl('#ffffff', 0.24, { map: texture, clearcoat: 1, clearcoatRoughness: 0.12 }), 0, 0.016, 0);
  tube.rotation.x = Math.PI / 2;
  const valve = mesh(track(new THREE.CapsuleGeometry(0.008, 0.014, 4, 8)), matte('#f2d9c9', 0.4), R * 0.72, 0.07, R * 0.72);
  const group = new THREE.Group();
  group.add(tube, valve);
  return { group, radius: R + r, top: 0.08, mass: 0.9, maxTilt: 0.18 };
}

/* ------------------------------------------------------------- */
/* SHING CIVITAS — a glass sphere holding a voxel island            */
/* ------------------------------------------------------------- */
/**
 * Baked, not modelled: the sphere is a pre-rendered transparent sprite
 * (public/assets/shing-civitas/) on one camera-facing quad, so it adds no pass
 * and no per-pixel loop to the water. The quad's shader finds where each view
 * ray meets the real sphere and writes that depth, so floats in front still hide
 * it. Below the waterline it writes the depth of the water surface instead and
 * tints the sprite, which is what lets the submerged cone show through the
 * opaque water. Its waterline rings are drawn on the same quad.
 * An invisible proxy sphere (layer 1) gives FloatShadows its soft floor shadow;
 * it has no footprint, because the quad draws its own meniscus and rings.
 */
const SPHERE_R = 0.31;
/** waterline 0.5 R below the centre: only the dark underside of the cone is wet */
const SPHERE_CENTRE = SPHERE_R * 0.5;
/** the sprite's sphere fills 92.3% of the image (24° camera at 5.2 R) */
const SPRITE_HALF = 1.085;
/** the quad reaches past the sphere to carry the ripple rings */
const QUAD_HALF = 1.75;
const SPRITES: [string, number][] = [
  ['small', 96],
  ['small', 160],
  ['pool', 320],
  ['pool', 480],
  ['pool', 640],
];

const sphereVert = /* glsl */ `
uniform float centreY, radius, quadHalf, lift;
varying vec2 vLocal;
varying vec3 vWorld, vCentre;
varying float vR, vWater;
void main() {
  // Billboard: ignore the holder's rocking, keep its position and scale.
  vec3 origin = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float s = length(modelMatrix[0].xyz);
  vec3 c = origin + vec3(0.0, (centreY + lift) * s, 0.0);
  vec3 f = normalize(cameraPosition - c);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), f));
  vec3 up = cross(f, right);
  float R = radius * s;
  vec3 p = c + (position.x * right + position.y * up) * R * quadHalf;
  vLocal = position.xy;
  vWorld = p;
  vCentre = c;
  vR = R;
  vWater = origin.y;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

const sphereFrag = /* glsl */ `
uniform mat4 projectionMatrix;
uniform sampler2D map;
uniform float ready, quadHalf, spriteHalf, time;
uniform vec3 tint;
varying vec2 vLocal;
varying vec3 vWorld, vCentre;
varying float vR, vWater;
float depthOf(vec3 p) {
  vec4 clip = projectionMatrix * viewMatrix * vec4(p, 1.0);
  return clip.z / clip.w * 0.5 + 0.5;
}
float ring(float d, float r, float w) { return 1.0 - smoothstep(0.0, w, abs(d - r)); }
void main() {
  vec3 ro = cameraPosition;
  vec3 rd = normalize(vWorld - ro);
  vec3 oc = ro - vCentre;
  float b = dot(oc, rd);
  float disc = b * b - dot(oc, oc) + vR * vR;
  bool hit = disc > 0.0;
  float tHit = hit ? -b - sqrt(disc) : -b;
  vec3 P = ro + rd * tHit;

  vec2 uv = vLocal * quadHalf / spriteHalf * 0.5 + 0.5;
  vec4 col = vec4(0.0);
  if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) col = texture2D(map, uv) * ready;

  // Seen through the water: tinted 55% towards the pool's blue.
  float wet = smoothstep(vWater + 0.002, vWater - 0.006, P.y);
  col.rgb = mix(col.rgb, tint * col.a, 0.55 * wet);
  col *= 1.0 - 0.08 * wet;
  // A thin bright meniscus where the glass meets the water.
  float meniscus = (1.0 - smoothstep(0.0, 0.0045, abs(P.y - vWater))) * (hit ? 1.0 : 0.0);
  col.rgb += vec3(0.9, 0.98, 1.0) * meniscus * 0.55 * col.a;

  // Ripples on the water: three rings spreading from the waterline, the near
  // arc bright and the far arc faint.
  float tw = (vWater - ro.y) / rd.y;
  vec3 W = ro + rd * tw;
  vec2 fromC = W.xz - vCentre.xz;
  float d = length(fromC) / (vR * 0.866);
  float front = dot(normalize(fromC + 1e-5), normalize(ro.xz - vCentre.xz));
  float rings = ring(d, 1.03, 0.035) * 0.9;
  for (int k = 0; k < 3; k++) {
    float phase = fract(time * 0.16 + float(k) / 3.0);
    rings += ring(d, 1.08 + phase * 0.62, 0.03 + phase * 0.03) * pow(1.0 - phase, 1.4) * 0.75;
  }
  rings *= mix(0.18, 1.0, smoothstep(-0.35, 0.65, front)) * step(1.0, d + 0.06);
  bool ringInFront = !hit || tw < tHit || P.y < vWater;
  float ra = ringInFront ? clamp(rings, 0.0, 1.0) * 0.55 : 0.0;
  col = vec4(mix(col.rgb, vec3(1.0), ra), col.a + ra * (1.0 - col.a));
  if (col.a < 0.004) discard;

  // Above water, the sphere's own surface; below it, the water surface (lifted
  // a little over the swell), so the water mesh never hides what it covers.
  vec3 surface = hit && P.y >= vWater ? P : ro + rd * ((vWater + 0.03 - ro.y) / rd.y);
  gl_FragDepth = depthOf(surface);
  gl_FragColor = col;
}`;

function glassSphere(): BuiltObject {
  const group = new THREE.Group();
  const loader = new THREE.TextureLoader();
  const material = track(
    new THREE.ShaderMaterial({
      uniforms: {
        map: { value: null },
        ready: { value: 0 },
        centreY: { value: SPHERE_CENTRE },
        radius: { value: SPHERE_R },
        quadHalf: { value: QUAD_HALF },
        spriteHalf: { value: SPRITE_HALF },
        lift: { value: 0 },
        time: { value: 0 },
        tint: { value: new THREE.Color(0.16, 0.59, 0.8) },
      },
      vertexShader: sphereVert,
      fragmentShader: sphereFrag,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
    }),
  );
  const quad = new THREE.Mesh(track(new THREE.PlaneGeometry(2, 2)), material);
  quad.frustumCulled = false;
  quad.userData.noShadow = true;
  group.add(quad);

  // The floor shadow only: never drawn by the main camera, no footprint in the water.
  const shade = new THREE.DataTexture(new Uint8Array([255, 255, 255, 235]), 1, 1);
  shade.needsUpdate = true;
  track(shade);
  const proxy = mesh(track(new THREE.SphereGeometry(SPHERE_R, 40, 24)), track(new THREE.MeshBasicMaterial({ color: '#1f5d73', map: shade })), 0, SPHERE_CENTRE, 0);
  proxy.layers.set(1);
  proxy.userData.shadowOnly = true;
  group.add(proxy);

  let current = '';
  const fit = (devicePx: number) => {
    const need = devicePx / 0.923;
    const [kind, size] = SPRITES.find(([, s]) => s >= need) ?? SPRITES[SPRITES.length - 1];
    const src = `/assets/shing-civitas/sphere-${kind}-${size}.webp`;
    if (src === current) return;
    current = src;
    loader.load(src, (texture) => {
      if (current !== src) return texture.dispose();
      texture.premultiplyAlpha = true;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.anisotropy = 4;
      texture.needsUpdate = true;
      const old = material.uniforms.map.value as THREE.Texture | null;
      material.uniforms.map.value = track(texture);
      material.uniforms.ready.value = 1;
      old?.dispose();
    });
  };

  return {
    group,
    radius: SPHERE_R * 0.92,
    top: SPHERE_CENTRE + SPHERE_R,
    mass: 1.6,
    // A sphere rocks without changing shape; the billboard ignores tilt anyway.
    maxTilt: 0.05,
    hitSphere: { y: SPHERE_CENTRE, radius: SPHERE_R * 1.02 },
    fit,
    animate(time, hover) {
      material.uniforms.time.value = time;
      material.uniforms.lift.value = hover * 0.035;
    },
  };
}

/* ------------------------------------------------------------- */
/* Rubber ducks                                                     */
/* ------------------------------------------------------------- */
type Accessory = 'sunglasses' | 'sunhat';

const accessoryBuilders: Record<Accessory, (head: THREE.Group) => void> = {
  sunglasses(head) {
    const frame = matte('#14171c', 0.26, 0.2);
    const rim = shared('shade-rim', () => new THREE.TorusGeometry(0.17, 0.03, 8, 26));
    const disc = shared('shade-lens', () => new THREE.CircleGeometry(0.165, 24));
    const lens = vinyl('#1b2430', 0.1);
    for (const side of [1, -1]) {
      const eye = new THREE.Group();
      eye.position.set(side * 0.215, 0.16, 0.47);
      eye.rotation.set(-0.3, side * 0.42, 0);
      eye.add(new THREE.Mesh(rim, frame), new THREE.Mesh(disc, lens));
      head.add(eye);
    }
    const bridge = mesh(shared('shade-bridge', () => new THREE.CapsuleGeometry(0.024, 0.1, 4, 8)), frame, 0, 0.2, 0.53);
    bridge.rotation.z = Math.PI / 2;
    head.add(bridge);
  },
  sunhat(head) {
    const straw = matte('#f0d9a6', 0.72);
    const brim = mesh(shared('hat-brim', () => new THREE.CylinderGeometry(0.78, 0.86, 0.035, 40)), straw, 0, 0.42, -0.04);
    const crown = mesh(shared('hat-crown', () => new THREE.SphereGeometry(0.42, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2)), straw, 0, 0.42, -0.04);
    crown.scale.y = 0.82;
    const band = mesh(shared('hat-band', () => new THREE.CylinderGeometry(0.425, 0.43, 0.09, 32, 1, true)), matte('#d84a33', 0.5), 0, 0.47, -0.05);
    // Pushed back off the face, the way a hat sits on someone looking up.
    const hat = new THREE.Group();
    hat.rotation.x = -0.5;
    hat.position.set(0, -0.08, -0.12);
    hat.add(brim, crown, band);
    head.add(hat);
  },
};

/** Built around a 2-unit-long body; the caller scales it. Faces +z. */
function rubberDuck(accessory?: Accessory): BuiltObject {
  const duck = new THREE.Group();
  const rubber = vinyl('#ffcb2e', 0.27, { clearcoat: 0.9, clearcoatRoughness: 0.14, sheen: 0.4, sheenColor: new THREE.Color('#ff9d2e') });
  const hull = shared('duck-body', () =>
    sculptedSphere([44, 30], (v) => {
      // Plump, with a short upturned nub of a tail.
      const rear = ramp(-0.5, -1, v.z);
      v.y = v.y * 0.72 + rear * 0.34;
      v.x *= 0.9 - rear * 0.42;
      v.z = v.z * 0.98 - rear * 0.1;
    }),
  );
  duck.add(mesh(hull, rubber, 0, 0.26, 0));
  const neck = mesh(shared('duck-neck', () => new THREE.SphereGeometry(0.46, 20, 14)), rubber, 0, 0.72, 0.36);
  neck.scale.set(1, 1.1, 0.95);
  duck.add(neck);

  const wing = shared('duck-wing', () =>
    sculptedSphere([24, 16], (v) => {
      const tip = ramp(0.1, -1, v.z);
      v.x *= 0.14;
      v.y *= 0.3 * (1 - tip * 0.45);
      v.z *= 0.5;
      v.y += tip * tip * 0.1;
    }),
  );
  const wings: THREE.Mesh[] = [];
  for (const side of [1, -1]) {
    const w = mesh(wing, rubber, side * 0.74, 0.44, -0.12);
    w.rotation.set(-0.16, side * 0.14, side * -0.42);
    duck.add(w);
    wings.push(w);
  }

  const head = new THREE.Group();
  head.position.set(0, 1.18, 0.46);
  head.rotation.x = -0.2;
  head.scale.setScalar(1.08);
  head.add(mesh(shared('duck-head', () => new THREE.SphereGeometry(0.52, 30, 22)), rubber));
  const bill = matte('#ff8a1e', 0.34);
  const upper = mesh(
    shared('duck-bill', () =>
      sculptedSphere([24, 14], (v) => {
        const tip = ramp(0, 1, v.z);
        v.x *= 0.3 + tip * 0.05;
        v.y = v.y * 0.1 + tip * 0.03;
        v.z *= 0.36;
      }),
    ),
    bill, 0, -0.03, 0.54,
  );
  const lower = mesh(shared('duck-lower', () => new THREE.SphereGeometry(1, 16, 10)), bill, 0, -0.1, 0.46);
  lower.scale.set(0.2, 0.05, 0.25);
  head.add(upper, lower);
  const pupil = matte('#101418', 0.12);
  const glint = track(new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  for (const side of [1, -1]) {
    head.add(mesh(shared('duck-eye', () => new THREE.SphereGeometry(0.082, 14, 10)), pupil, side * 0.25, 0.16, 0.42));
    head.add(mesh(shared('duck-glint', () => new THREE.SphereGeometry(0.027, 8, 6)), glint, side * 0.25 - 0.02, 0.215, 0.475));
  }
  if (accessory) accessoryBuilders[accessory](head);
  duck.add(head);

  const scale = 0.088;
  duck.scale.setScalar(scale);
  const group = new THREE.Group();
  group.add(duck);
  const phase = Math.random() * 10;
  return {
    group,
    radius: scale * 1.05,
    top: scale * 1.7,
    mass: 0.6,
    maxTilt: 0.22,
    animate(time) {
      // Mostly still; every few seconds the duck glances about.
      head.rotation.y = Math.sin(time * 0.31 + phase) * Math.sin(time * 0.13 + phase * 2) * 0.5;
    },
  };
}

/* ------------------------------------------------------------- */
/* Small decorative toys                                            */
/* ------------------------------------------------------------- */
function beachBall(): BuiltObject {
  const { canvas, texture, c } = canvasTexture(1024, 512);
  if (c) {
    const colours = ['#ffffff', '#f2553d', '#ffffff', '#ffc62e', '#ffffff', '#27a7d8'];
    colours.forEach((colour, i) => {
      c.fillStyle = colour;
      c.fillRect((i * canvas.width) / 6, 0, canvas.width / 6 + 1, canvas.height);
    });
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, canvas.width, 34);
    c.fillRect(0, canvas.height - 34, canvas.width, 34);
  }
  const R = 0.074;
  const ball = mesh(track(new THREE.SphereGeometry(R, 36, 24)), vinyl('#ffffff', 0.24, { map: texture, clearcoat: 1, clearcoatRoughness: 0.12 }), 0, R * 0.62, 0);
  ball.rotation.set(0.7, 0.4, 0.5);
  const group = new THREE.Group();
  group.add(ball);
  return {
    group,
    radius: R,
    top: R * 1.6,
    mass: 0.6,
    maxTilt: 0.2,
    animate(time) {
      ball.rotation.y = 0.4 + time * 0.16;
    },
  };
}

/** A mini iced-doughnut ring, sprinkles and all. */
function doughnutRing(): BuiltObject {
  const { canvas, texture, c } = canvasTexture(1024, 256);
  if (c) {
    c.fillStyle = '#ffa9c6';
    c.fillRect(0, 0, canvas.width, canvas.height);
    const sprinkles = ['#ffffff', '#ffd84d', '#27a7d8', '#7ed6a5'];
    let seed = 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    c.lineWidth = 9;
    c.lineCap = 'round';
    for (let i = 0; i < 90; i++) {
      const x = random() * canvas.width;
      const y = random() * canvas.height;
      const a = random() * Math.PI;
      c.strokeStyle = sprinkles[i % sprinkles.length];
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20);
      c.stroke();
    }
  }
  const R = 0.07;
  const r = 0.034;
  const ring = mesh(track(new THREE.TorusGeometry(R, r, 20, 56)), vinyl('#ffffff', 0.26, { map: texture, clearcoat: 0.9, clearcoatRoughness: 0.16 }), 0, 0.012, 0);
  ring.rotation.x = Math.PI / 2;
  const group = new THREE.Group();
  group.add(ring);
  return { group, radius: R + r, top: 0.05, mass: 0.7, maxTilt: 0.2 };
}

/** A little bath turtle, paddling. Faces +z like the ducks. */
function toyTurtle(): BuiltObject {
  const skin = vinyl('#7ed6a5', 0.34);
  const shell = mesh(
    shared('turtle-shell', () =>
      sculptedSphere([32, 20], (v) => {
        v.y = Math.max(v.y, -0.2) * 0.62;
      }),
    ),
    vinyl('#2f9e6e', 0.26, { clearcoat: 0.9 }),
    0, 0.012, 0,
  );
  shell.scale.setScalar(0.062);
  const spots = matte('#ffd84d', 0.4);
  const spot = shared('turtle-spot', () => new THREE.SphereGeometry(0.0115, 12, 8));
  const group = new THREE.Group();
  for (const [x, z] of [[0, 0], [0.028, 0.02], [-0.028, 0.02], [0.03, -0.024], [-0.03, -0.024]]) {
    const y = 0.012 + 0.0385 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / 0.0038));
    group.add(mesh(spot, spots, x, y, z));
  }
  const head = mesh(shared('turtle-head', () => new THREE.SphereGeometry(0.026, 16, 12)), skin, 0, 0.026, 0.068);
  const eye = matte('#101418', 0.14);
  for (const side of [1, -1]) group.add(mesh(shared('turtle-eye', () => new THREE.SphereGeometry(0.0052, 8, 6)), eye, side * 0.014, 0.04, 0.083));
  const flipper = shared('turtle-flipper', () => {
    const g = new THREE.SphereGeometry(1, 14, 10);
    g.scale(0.03, 0.009, 0.017);
    return g;
  });
  const flippers = [[0.058, 0.03, 0.5], [-0.058, 0.03, -0.5], [0.05, -0.04, -0.6], [-0.05, -0.04, 0.6]].map(([x, z, yaw]) => {
    const f = mesh(flipper, skin, x, 0.012, z);
    f.rotation.y = yaw;
    group.add(f);
    return f;
  });
  group.add(shell, head);
  return {
    group,
    radius: 0.078,
    top: 0.06,
    mass: 0.6,
    maxTilt: 0.2,
    animate(time) {
      flippers.forEach((f, i) => (f.rotation.y = [0.5, -0.5, -0.6, 0.6][i] + Math.sin(time * 1.6 + i * 1.5) * 0.22));
    },
  };
}

// The approved badges already include the sides and lettering. Keep their full silhouette.
function badgeFloat(name: 'quicker' | 'otter', aspect: number): BuiltObject {
  const group = new THREE.Group();
  const radius = 0.17;
  const map = track(new THREE.TextureLoader().load(`/assets/icons/badge-${name}.webp`));
  map.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(
    track(new THREE.PlaneGeometry(radius * 2, radius * 2 * aspect)),
    track(new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false })),
  );
  face.rotation.x = -Math.PI / 2;
  face.position.y = 0.036;
  group.add(face);
  return { group, radius, top: 0.05, mass: 1.1, maxTilt: 0.07 };
}

export const builders: Record<PoolObjectId, (locale?: Locale) => BuiltObject> = {
  'adapt-to-china': (locale) => brandFloat('adapt-to-china', locale),
  'workbuddy-quicker': () => badgeFloat('quicker', 338 / 383),
  'otter-theatrics': () => badgeFloat('otter', 299 / 430),
  meetfolio: (locale) => brandFloat('meetfolio', locale),
  shingcity: (locale) => brandFloat('shingcity', locale),
  'sjtu-xuhui': (locale) => brandFloat('sjtu-xuhui', locale),
  'shing-civitas': glassSphere,
  about: paperBoat,
  life: swimRing,
};

/** One per entry in `toySlots`. */
export const toyBuilders: (() => BuiltObject)[] = [beachBall, () => rubberDuck('sunglasses'), () => rubberDuck('sunhat'), doughnutRing, toyTurtle];
