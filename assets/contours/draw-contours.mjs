#!/usr/bin/env node
/**
 * Authentic Arknights: Endfield Topographic Contour Generator (v2)
 *
 * Generates deterministic, genuine closed-loop marching-squares topographic
 * elevation maps and a sculptural 3D relief contour ribbon:
 *   - contour-corner-rt.svg      (top-right biased closed concentric terrain loops)
 *   - contour-corner-lb.svg      (bottom-left biased closed concentric terrain loops)
 *   - contour-relief-ribbon.svg  (thickness-modulated 3D relief ribbon + closed summit loops)
 *
 * Usage:
 *   node assets/contours/draw-contours.mjs [--out <dir>] [--seed <num>]
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const CELL = 6;
const DEFAULT_SEED = 2026;

function parseArgs(argv) {
  let outDir = __dirname;
  let seed = DEFAULT_SEED;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out' || arg.startsWith('--out=')) {
      const value = arg === '--out' ? argv[++i] : arg.slice('--out='.length);
      if (value === undefined || value.trim() === '' || value.startsWith('--')) {
        throw new Error('Missing or invalid value for --out <dir>.');
      }
      outDir = resolve(value);
    } else if (arg === '--seed' || arg.startsWith('--seed=')) {
      const raw = arg === '--seed' ? argv[++i] : arg.slice('--seed='.length);
      if (raw === undefined || raw.trim() === '') {
        throw new Error('Missing value for --seed <num>.');
      }
      if (!/^-?\d+$/.test(raw.trim())) {
        throw new Error(`Invalid --seed value "${raw}": expected a finite integer.`);
      }
      const parsed = Number.parseInt(raw.trim(), 10);
      if (!Number.isSafeInteger(parsed)) {
        throw new Error(`Invalid --seed value "${raw}": integer out of safe range.`);
      }
      seed = parsed;
    } else if (arg === '-h' || arg === '--help') {
      console.log('Usage: node draw-contours.mjs [--out <dir>] [--seed <integer>]');
      process.exit(0);
    } else {
      throw new Error(`Unknown argument "${arg}". Supported options: --out <dir>, --seed <num>.`);
    }
  }

  return { outDir, seed };
}

/** Mulberry32 deterministic PRNG */
function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth zero-boundary envelope ensuring edge values vanish cleanly so isolines close */
function boundaryEnvelope(x, y, w, h, margin = 0.08) {
  const nx = x / w;
  const ny = y / h;
  const smooth = (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return t * t * (3 - 2 * t);
  };
  const ex = smooth(nx / margin) * smooth((1 - nx) / margin);
  const ey = smooth(ny / margin) * smooth((1 - ny) / margin);
  return ex * ey;
}

/** Deterministic 2D gradient noise for realistic geological topography */
function createNoise2D(seed) {
  const rand = createRng(seed);
  const perm = new Uint8Array(512);
  const base = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [base[i], base[j]] = [base[j], base[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = base[i & 255];

  const dirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [0.7071, 0.7071], [-0.7071, 0.7071], [0.7071, -0.7071], [-0.7071, -0.7071],
  ];
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + t * (b - a);

  const noise = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const X = xi & 255;
    const Y = yi & 255;
    const dot = (gx, gy, dx, dy) => gx * dx + gy * dy;
    const g00 = dirs[perm[perm[X] + Y] & 7];
    const g10 = dirs[perm[perm[X + 1] + Y] & 7];
    const g01 = dirs[perm[perm[X] + Y + 1] & 7];
    const g11 = dirs[perm[perm[X + 1] + Y + 1] & 7];
    const u = fade(xf);
    const v = fade(yf);
    return lerp(
      lerp(dot(g00[0], g00[1], xf, yf), dot(g10[0], g10[1], xf - 1, yf), u),
      lerp(dot(g01[0], g01[1], xf, yf - 1), dot(g11[0], g11[1], xf - 1, yf - 1), u),
      v,
    );
  };

  const fbm = (x, y, octaves = 5) => {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      val += amp * noise(x * freq, y * freq);
      norm += amp;
      freq *= 2.04;
      amp *= 0.5;
    }
    return (val / norm) * 0.5 + 0.5;
  };

  const ridged = (x, y, octaves = 4) => {
    let val = 0;
    let amp = 0.55;
    let freq = 1;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      const n = 1 - Math.abs(noise(x * freq, y * freq) * 1.45);
      val += amp * Math.pow(Math.max(0, n), 1.75);
      norm += amp;
      freq *= 2.1;
      amp *= 0.48;
    }
    return val / norm;
  };

  return { fbm, ridged };
}

/**
 * Geological mountain heightfield combining 2-stage domain-warped fBm,
 * ridged multifractal alpine spurs, and tectonic fault valleys.
 * Produces authentic irregular topographic contours with real ridges,
 * saddles, gullies, and asymmetric nested summit loops (zero concentric ovals).
 */
function createCornerTerrain(seed, w, h, corner) {
  const { fbm, ridged } = createNoise2D(seed + (corner === 'rt' ? 101 : 409));
  const offsetX = corner === 'rt' ? 2.15 : 7.42;
  const offsetY = corner === 'rt' ? 1.38 : 5.91;

  return (x, y) => {
    const u = x / w;
    const v = y / h;
    // Slight directional massing toward the requested corner without forcing ovals
    const bx = corner === 'rt' ? (0.35 + 0.65 * u) : (1.0 - 0.65 * u);
    const by = corner === 'rt' ? (1.0 - 0.65 * v) : (0.35 + 0.65 * v);
    const cornerWeight = 0.48 + 0.52 * Math.sqrt(Math.max(0, bx * by));

    const sx = u * 2.35 + offsetX;
    const sy = v * 2.35 + offsetY;

    // 2-stage Inigo Quilez domain warping for natural river gullies & spurs
    const qx = fbm(sx + 0.4, sy + 2.7, 4);
    const qy = fbm(sx + 5.2, sy + 1.3, 4);
    const rx = fbm(sx + 1.45 * qx + 1.7, sy + 1.45 * qy + 9.2, 3);
    const ry = fbm(sx + 1.45 * qx + 8.3, sy + 1.45 * qy + 2.8, 3);

    const macro = fbm(sx + 1.15 * rx, sy + 1.15 * ry, 5);
    const ridges = ridged(sx * 1.12 + 0.85 * qx, sy * 1.12 + 0.85 * qy, 4);
    const rawElev = (0.56 * macro + 0.44 * ridges) * cornerWeight;

    const env = boundaryEnvelope(x, y, w, h, 0.08);
    return Math.max(0, rawElev * env * 1.45);
  };
}

/**
 * Marching squares contour extractor with saddle disambiguation.
 * Returns both closed topological loops and any open curves (if present).
 */
function extractContours(field, nx, ny, level, cellSize) {
  const at = (i, j) => field[j * (nx + 1) + i];
  const points = new Map();
  const adj = new Map();

  const interp = (a, b) => {
    const denom = b - a;
    if (Math.abs(denom) < 1e-12) return 0.5;
    return Math.max(0.001, Math.min(0.999, (level - a) / denom));
  };

  const getEdgePoint = (kind, i, j) => {
    const key = `${kind}:${i},${j}`;
    if (!points.has(key)) {
      if (kind === 'h') {
        const t = interp(at(i, j), at(i + 1, j));
        points.set(key, [(i + t) * cellSize, j * cellSize]);
      } else {
        const t = interp(at(i, j), at(i, j + 1));
        points.set(key, [i * cellSize, (j + t) * cellSize]);
      }
    }
    return key;
  };

  const connect = (a, b) => {
    if (a === b) return;
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a).push(b);
    adj.get(b).push(a);
  };

  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const tl = at(i, j);
      const tr = at(i + 1, j);
      const br = at(i + 1, j + 1);
      const bl = at(i, j + 1);

      const mask =
        (tl > level ? 8 : 0) |
        (tr > level ? 4 : 0) |
        (br > level ? 2 : 0) |
        (bl > level ? 1 : 0);

      if (mask === 0 || mask === 15) continue;

      const T = () => getEdgePoint('h', i, j);
      const B = () => getEdgePoint('h', i, j + 1);
      const L = () => getEdgePoint('v', i, j);
      const R = () => getEdgePoint('v', i + 1, j);

      const centerAbove = (tl + tr + br + bl) * 0.25 > level;

      switch (mask) {
        case 1:
        case 14:
          connect(L(), B());
          break;
        case 2:
        case 13:
          connect(B(), R());
          break;
        case 3:
        case 12:
          connect(L(), R());
          break;
        case 4:
        case 11:
          connect(T(), R());
          break;
        case 5:
          if (centerAbove) {
            connect(T(), L());
            connect(B(), R());
          } else {
            connect(T(), R());
            connect(L(), B());
          }
          break;
        case 6:
        case 9:
          connect(T(), B());
          break;
        case 7:
        case 8:
          connect(T(), L());
          break;
        case 10:
          if (centerAbove) {
            connect(T(), R());
            connect(L(), B());
          } else {
            connect(T(), L());
            connect(B(), R());
          }
          break;
      }
    }
  }

  const visited = new Set();
  const polylines = [];

  const traceChain = (startKey, forceClosed) => {
    const chain = [startKey];
    visited.add(startKey);
    let prev = null;
    let curr = startKey;

    for (;;) {
      const neighbors = adj.get(curr) || [];
      let next = null;
      for (const cand of neighbors) {
        if (cand === prev) continue;
        if (!visited.has(cand)) {
          next = cand;
          break;
        }
      }
      if (!next) {
        const closed = forceClosed && chain.length >= 4 && neighbors.includes(startKey);
        return { closed, pts: chain.map((k) => points.get(k)) };
      }
      visited.add(next);
      chain.push(next);
      prev = curr;
      curr = next;
    }
  };

  // First trace open chains starting at degree-1 boundary nodes
  for (const [key, neighbors] of adj.entries()) {
    if (neighbors.length === 1 && !visited.has(key)) {
      polylines.push(traceChain(key, false));
    }
  }

  // Then trace all closed concentric loops
  for (const key of adj.keys()) {
    if (!visited.has(key)) {
      polylines.push(traceChain(key, true));
    }
  }

  return polylines;
}

function fmt(value) {
  return String(Math.round(value * 10) / 10);
}

function polylinePerimeter(pts, closed) {
  let sum = 0;
  const count = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < count; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    sum += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return sum;
}

/** Smooth closed quadratic Bezier loop ending strictly with Z */
function closedLoopToPath(pts) {
  const mid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
  const start = mid(pts[pts.length - 1], pts[0]);
  let d = `M${fmt(start[0])} ${fmt(start[1])}`;
  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % pts.length];
    const m = mid(curr, next);
    d += `Q${fmt(curr[0])} ${fmt(curr[1])} ${fmt(m[0])} ${fmt(m[1])}`;
  }
  return `${d}Z`;
}

/** Smooth open quadratic Bezier curve */
function openCurveToPath(pts) {
  const mid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
  let d = `M${fmt(pts[0][0])} ${fmt(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const m = mid(pts[i], pts[i + 1]);
    d += `Q${fmt(pts[i][0])} ${fmt(pts[i][1])} ${fmt(m[0])} ${fmt(m[1])}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${fmt(last[0])} ${fmt(last[1])}`;
}

function generateCornerContourSvg({ seed, corner, width = 600, height = 600, levels = 14 }) {
  const nx = Math.floor(width / CELL);
  const ny = Math.floor(height / CELL);
  const terrainFn = createCornerTerrain(seed, width, height, corner);
  const field = new Float64Array((nx + 1) * (ny + 1));

  let maxVal = 0;
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const val = terrainFn(i * CELL, j * CELL);
      field[j * (nx + 1) + i] = val;
      if (val > maxVal) maxVal = val;
    }
  }

  const minorPaths = [];
  const majorPaths = [];

  // Sample elevation levels from 8% to 92% of summit height
  for (let k = 1; k <= levels; k++) {
    const ratio = 0.08 + (0.84 * (k - 1)) / Math.max(1, levels - 1);
    const level = maxVal * ratio;
    const isMajor = k % 4 === 0 || k === 1;
    const chains = extractContours(field, nx, ny, level, CELL);

    for (const chain of chains) {
      if (!chain.closed) continue;
      if (chain.pts.length < 10) continue;
      if (polylinePerimeter(chain.pts, true) < 28) continue;

      const d = closedLoopToPath(chain.pts);
      const entry = { d, levelIndex: k, elevation: Number(ratio.toFixed(3)) };
      if (isMajor) majorPaths.push(entry);
      else minorPaths.push(entry);
    }
  }

  const title =
    corner === 'rt'
      ? 'Endfield Closed Concentric Topographic Contours (Top-Right)'
      : 'Endfield Closed Concentric Topographic Contours (Bottom-Left)';

  const minorMarkup = minorPaths
    .map((p) => `    <path data-contour="closed" data-level="${p.levelIndex}" d="${p.d}" />`)
    .join('\n');

  const majorMarkup = majorPaths
    .map((p) => `    <path data-contour="closed" data-level="${p.levelIndex}" d="${p.d}" />`)
    .join('\n');

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" data-seed="${seed}" data-corner="${corner}">`,
    `  <title>${title}</title>`,
    `  <g class="ef-contour-minor" stroke-width="0.9" stroke-opacity="0.07">`,
    minorMarkup,
    `  </g>`,
    `  <g class="ef-contour-major" stroke-width="1.5" stroke-opacity="0.14">`,
    majorMarkup,
    `  </g>`,
    `</svg>`,
    '',
  ].join('\n');

  return {
    svg,
    closedCount: minorPaths.length + majorPaths.length,
    majorCount: majorPaths.length,
    minorCount: minorPaths.length,
  };
}

/**
 * Generates sculptural thickness-modulated 3D relief contour ribbon
 * (inspired by official tape-wave-bg.png) combining perspective ridge waves
 * with genuine closed concentric topographic summit loops.
 */
function generateReliefRibbonSvg({ seed, width = 1200, height = 260 }) {
  const rand = createRng((seed ^ 0x517cc1b7) >>> 0);
  const phase1 = rand() * Math.PI * 2;
  const phase2 = rand() * Math.PI * 2;
  const phase3 = rand() * Math.PI * 2;

  // 1. Sculptural perspective ribbon sweeps with elevation-modulated stroke weight & opacity
  const ribbonLines = [];
  const bandCount = 15;
  const steps = 96;

  for (let b = 0; b < bandCount; b++) {
    const tBand = b / (bandCount - 1); // 0..1
    const baseY = 36 + tBand * (height - 72);
    const pts = [];
    let reliefSum = 0;

    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = u * width;
      // Ridge crests that peak smoothly across the ribbon span
      const crest1 = Math.exp(-Math.pow((u - 0.28) / 0.14, 2)) * 34;
      const crest2 = Math.exp(-Math.pow((u - 0.71) / 0.17, 2)) * 42;
      const swell =
        Math.sin(u * Math.PI * 2.2 + phase1 + tBand * 0.9) * 14 +
        Math.cos(u * Math.PI * 4.1 + phase2 - tBand * 0.6) * 6;
      const bandProfile = Math.sin(tBand * Math.PI);
      const lift = (crest1 + crest2) * (0.35 + 0.65 * bandProfile);
      const y = baseY - lift + swell * (0.45 + 0.55 * bandProfile);
      pts.push([x, Math.max(8, Math.min(height - 8, y))]);
      reliefSum += lift;
    }

    const avgRelief = reliefSum / (steps + 1);
    const isIndex = b % 4 === 0 || b === Math.floor(bandCount / 2);
    const strokeWidth = (0.7 + (avgRelief / 36) * 0.9 + (isIndex ? 0.45 : 0)).toFixed(2);
    const edgeFade = Math.sin(tBand * Math.PI * 0.88 + 0.06 * Math.PI);
    const strokeOpacity = (0.045 + edgeFade * (isIndex ? 0.13 : 0.075)).toFixed(3);

    ribbonLines.push({
      d: openCurveToPath(pts),
      strokeWidth,
      strokeOpacity,
      isIndex,
    });
  }

  // 2. Closed concentric summit islets computed via marching squares along the ribbon crests
  const cellRibbon = 5;
  const nx = Math.floor(width / cellRibbon);
  const ny = Math.floor(height / cellRibbon);
  const field = new Float64Array((nx + 1) * (ny + 1));

  const peaks = [
    { cx: 0.28, cy: 0.46, rx: 0.085, ry: 0.22, theta: -0.22, amp: 1.0 },
    { cx: 0.71, cy: 0.52, rx: 0.105, ry: 0.25, theta: 0.18, amp: 1.05 },
    { cx: 0.50, cy: 0.48, rx: 0.065, ry: 0.17, theta: -0.1, amp: 0.72 },
  ];

  let maxVal = 0;
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const x = i * cellRibbon;
      const y = j * cellRibbon;
      const u = x / width;
      const v = y / height;
      let val = 0;
      for (const p of peaks) {
        const dx = u - p.cx;
        const dy = v - p.cy;
        const cosT = Math.cos(p.theta);
        const sinT = Math.sin(p.theta);
        const lx = (dx * cosT + dy * sinT) / p.rx;
        const ly = (-dx * sinT + dy * cosT) / p.ry;
        val += p.amp * Math.exp(-0.5 * (lx * lx + ly * ly));
      }
      val *= 1 + 0.06 * Math.sin(u * Math.PI * 6 + phase3) * Math.cos(v * Math.PI * 3);
      val *= boundaryEnvelope(x, y, width, height, 0.08);
      field[j * (nx + 1) + i] = val;
      if (val > maxVal) maxVal = val;
    }
  }

  const summitLoops = [];
  const summitLevels = 6;
  for (let k = 1; k <= summitLevels; k++) {
    const ratio = 0.28 + (0.58 * (k - 1)) / (summitLevels - 1);
    const chains = extractContours(field, nx, ny, maxVal * ratio, cellRibbon);
    for (const chain of chains) {
      if (!chain.closed || chain.pts.length < 10) continue;
      if (polylinePerimeter(chain.pts, true) < 28) continue;
      summitLoops.push({
        d: closedLoopToPath(chain.pts),
        isMajor: k % 3 === 0,
        levelIndex: k,
      });
    }
  }

  const ribbonMarkup = ribbonLines
    .map(
      (line) =>
        `    <path class="${line.isIndex ? 'ef-contour-major' : 'ef-contour-minor'}" stroke-width="${line.strokeWidth}" stroke-opacity="${line.strokeOpacity}" d="${line.d}" />`,
    )
    .join('\n');

  const summitMarkup = summitLoops
    .map(
      (loop) =>
        `    <path data-contour="closed" data-level="${loop.levelIndex}" class="${loop.isMajor ? 'ef-contour-major' : 'ef-contour-minor'}" stroke-width="${loop.isMajor ? '1.35' : '0.85'}" stroke-opacity="${loop.isMajor ? '0.16' : '0.09'}" d="${loop.d}" />`,
    )
    .join('\n');

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" data-seed="${seed}" data-variant="relief-ribbon">`,
    `  <title>Endfield Sculptural 3D Relief Contour Ribbon</title>`,
    `  <defs>`,
    `    <linearGradient id="ef-ribbon-fade" x1="0%" y1="0%" x2="100%" y2="0%">`,
    `      <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />`,
    `      <stop offset="12%" stop-color="#ffffff" stop-opacity="1" />`,
    `      <stop offset="88%" stop-color="#ffffff" stop-opacity="1" />`,
    `      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />`,
    `    </linearGradient>`,
    `    <mask id="ef-ribbon-mask">`,
    `      <rect width="${width}" height="${height}" fill="url(#ef-ribbon-fade)" />`,
    `    </mask>`,
    `  </defs>`,
    `  <g mask="url(#ef-ribbon-mask)">`,
    `    <g class="ef-relief-sweeps">`,
    ribbonMarkup,
    `    </g>`,
    `    <g class="ef-relief-summits">`,
    summitMarkup,
    `    </g>`,
    `  </g>`,
    `</svg>`,
    '',
  ].join('\n');

  return { svg, closedCount: summitLoops.length, sweepCount: ribbonLines.length };
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`[draw-contours] Error: ${err.message}`);
    process.exit(1);
  }

  const { outDir, seed } = options;
  try {
    mkdirSync(outDir, { recursive: true });
  } catch (err) {
    console.error(
      `[draw-contours] Error: Failed to write output directory "${outDir}" (${err.code || err.message}).`,
    );
    process.exit(1);
  }

  const rt = generateCornerContourSvg({ seed, corner: 'rt', width: 600, height: 600, levels: 14 });
  const lb = generateCornerContourSvg({
    seed: (seed ^ 0x9e3779b9) >>> 0,
    corner: 'lb',
    width: 600,
    height: 600,
    levels: 14,
  });
  const ribbon = generateReliefRibbonSvg({ seed, width: 1200, height: 260 });

  const outputs = [
    { name: 'contour-corner-rt.svg', content: rt.svg, info: `${rt.closedCount} closed loops (${rt.majorCount} major, ${rt.minorCount} minor)` },
    { name: 'contour-corner-lb.svg', content: lb.svg, info: `${lb.closedCount} closed loops (${lb.majorCount} major, ${lb.minorCount} minor)` },
    { name: 'contour-relief-ribbon.svg', content: ribbon.svg, info: `${ribbon.sweepCount} relief sweeps + ${ribbon.closedCount} closed summit loops` },
  ];

  for (const out of outputs) {
    const target = resolve(outDir, out.name);
    try {
      writeFileSync(target, out.content, 'utf8');
    } catch (err) {
      console.error(
        `[draw-contours] Error: Failed to write output file "${target}" (${err.code || err.message}).`,
      );
      process.exit(1);
    }
    console.log(`[draw-contours] Wrote ${out.name} (${(out.content.length / 1024).toFixed(1)} KB) — ${out.info}`);
  }
}

main();
