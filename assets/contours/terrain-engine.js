/**
 * Arknights: Endfield — Lightweight Procedural Geological Mountain Model (v2.1)
 *
 * Instead of shipping multi-megabyte DEM files, this ~3 KB deterministic module
 * represents a continuous ridged-fBm + 2-stage domain-warped mountain range.
 * Any UI surface can crop an arbitrary (cropX, cropY, zoom) window at runtime
 * and render organic, irregular topographic contours (closed summit/saddle loops
 * + natural map-sheet boundary slopes) via Marching Squares in < 8ms.
 */

export function createMountainModel(seed = 2026) {
  let state = seed >>> 0;
  const rand = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const perm = new Uint8Array(512);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];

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
    const g00 = dirs[perm[perm[X] + Y] & 7];
    const g10 = dirs[perm[perm[X + 1] + Y] & 7];
    const g01 = dirs[perm[perm[X] + Y + 1] & 7];
    const g11 = dirs[perm[perm[X + 1] + Y + 1] & 7];
    const u = fade(xf);
    const v = fade(yf);
    return lerp(
      lerp(g00[0] * xf + g00[1] * yf, g10[0] * (xf - 1) + g10[1] * yf, u),
      lerp(g01[0] * xf + g01[1] * (yf - 1), g11[0] * (xf - 1) + g11[1] * (yf - 1), u),
      v,
    );
  };

  const fbm = (x, y, octaves = 4) => {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      val += amp * noise(x * freq, y * freq);
      norm += amp;
      freq *= 2.05;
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
      val += amp * Math.pow(Math.max(0, n), 1.8);
      norm += amp;
      freq *= 2.12;
      amp *= 0.48;
    }
    return val / norm;
  };

  /** Continuous elevation sample at arbitrary virtual-mountain world coords */
  const sample = (wx, wy) => {
    const qx = fbm(wx + 0.4, wy + 2.7, 3);
    const qy = fbm(wx + 5.2, wy + 1.3, 3);
    const rx = fbm(wx + 1.35 * qx + 1.7, wy + 1.35 * qy + 9.2, 3);
    const ry = fbm(wx + 1.35 * qx + 8.3, wy + 1.35 * qy + 2.8, 3);
    const macro = fbm(wx + 1.15 * rx, wy + 1.15 * ry, 4);
    const ridge = ridged(wx * 1.15 + 0.85 * qx, wy * 1.15 + 0.85 * qy, 3);
    return 0.55 * macro + 0.45 * ridge;
  };

  return { sample };
}

/**
 * Crops a rectangular slice from the virtual mountain model and returns
 * clean vector SVG markup with irregular closed & clipped contour isolines.
 */
export function renderMountainCropSvg(model, options = {}) {
  const {
    width = 640,
    height = 360,
    cropX = 2.4,
    cropY = 1.8,
    zoom = 2.2,
    levels = 11,
    cols = 68,
    rows = 42,
    majorEvery = 4,
    minorOpacity = 0.085,
    majorOpacity = 0.16,
    showTicks = false,
  } = options;

  const field = new Float32Array((cols + 1) * (rows + 1));
  let minV = Infinity;
  let maxV = -Infinity;
  const aspect = height / width;

  for (let j = 0; j <= rows; j++) {
    const wy = cropY + (j / rows) * zoom * aspect;
    for (let i = 0; i <= cols; i++) {
      const wx = cropX + (i / cols) * zoom;
      const v = model.sample(wx, wy);
      field[j * (cols + 1) + i] = v;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }
  }

  const dx = width / cols;
  const dy = height / rows;
  const at = (i, j) => field[j * (cols + 1) + i];
  const minorPaths = [];
  const majorPaths = [];
  const labels = [];

  for (let lv = 1; lv <= levels; lv++) {
    const iso = minV + ((maxV - minV) * lv) / (levels + 1);
    const isMajor = lv % majorEvery === 0;
    const pts = new Map();
    const adj = new Map();

    const interp = (a, b) => {
      const d = b - a;
      if (Math.abs(d) < 1e-9) return 0.5;
      return Math.max(0.01, Math.min(0.99, (iso - a) / d));
    };

    const edgeKey = (kind, i, j) => {
      const key = `${kind}:${i},${j}`;
      if (!pts.has(key)) {
        if (kind === 'h') {
          pts.set(key, [(i + interp(at(i, j), at(i + 1, j))) * dx, j * dy]);
        } else {
          pts.set(key, [i * dx, (j + interp(at(i, j), at(i, j + 1))) * dy]);
        }
      }
      return key;
    };

    const link = (a, b) => {
      if (a === b) return;
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a).push(b);
      adj.get(b).push(a);
    };

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const tl = at(i, j);
        const tr = at(i + 1, j);
        const br = at(i + 1, j + 1);
        const bl = at(i, j + 1);
        const mask = (tl > iso ? 8 : 0) | (tr > iso ? 4 : 0) | (br > iso ? 2 : 0) | (bl > iso ? 1 : 0);
        if (mask === 0 || mask === 15) continue;
        const T = () => edgeKey('h', i, j);
        const B = () => edgeKey('h', i, j + 1);
        const L = () => edgeKey('v', i, j);
        const R = () => edgeKey('v', i + 1, j);
        const mid = (tl + tr + br + bl) * 0.25 > iso;
        switch (mask) {
          case 1: case 14: link(L(), B()); break;
          case 2: case 13: link(B(), R()); break;
          case 3: case 12: link(L(), R()); break;
          case 4: case 11: link(T(), R()); break;
          case 5: if (mid) { link(T(), L()); link(B(), R()); } else { link(T(), R()); link(L(), B()); } break;
          case 6: case 9: link(T(), B()); break;
          case 7: case 8: link(T(), L()); break;
          case 10: if (mid) { link(T(), R()); link(L(), B()); } else { link(T(), L()); link(B(), R()); } break;
        }
      }
    }

    const used = new Set();
    const edgeId = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
    const trace = (start) => {
      const chain = [start];
      let cur = start;
      while (true) {
        const nexts = adj.get(cur) || [];
        let picked = null;
        for (const n of nexts) {
          const eid = edgeId(cur, n);
          if (!used.has(eid)) {
            used.add(eid);
            picked = n;
            break;
          }
        }
        if (!picked) break;
        chain.push(picked);
        cur = picked;
        if (cur === start) break;
      }
      return chain;
    };

    const keys = Array.from(adj.keys());
    const openStarts = keys.filter((k) => (adj.get(k)?.length || 0) === 1);

    const emitChain = (chain) => {
      if (chain.length < 4) return;
      const closed = chain[0] === chain[chain.length - 1];
      const coords = (closed ? chain.slice(0, -1) : chain).map((k) => pts.get(k));
      if (coords.length < 3) return;
      const r = (n) => Math.round(n * 10) / 10;
      let d = '';
      if (closed) {
        const last = coords[coords.length - 1];
        const first = coords[0];
        d = `M${r((last[0] + first[0]) / 2)} ${r((last[1] + first[1]) / 2)}`;
        for (let i = 0; i < coords.length; i++) {
          const p0 = coords[i];
          const p1 = coords[(i + 1) % coords.length];
          d += `Q${r(p0[0])} ${r(p0[1])} ${r((p0[0] + p1[0]) / 2)} ${r((p0[1] + p1[1]) / 2)}`;
        }
        d += 'Z';
      } else {
        d = `M${r(coords[0][0])} ${r(coords[0][1])}`;
        for (let i = 1; i < coords.length - 1; i++) {
          const mx = (coords[i][0] + coords[i + 1][0]) / 2;
          const my = (coords[i][1] + coords[i + 1][1]) / 2;
          d += `Q${r(coords[i][0])} ${r(coords[i][1])} ${r(mx)} ${r(my)}`;
        }
        const tail = coords[coords.length - 1];
        d += `L${r(tail[0])} ${r(tail[1])}`;
      }
      (isMajor ? majorPaths : minorPaths).push(d);
      if (showTicks && isMajor && coords.length > 18 && labels.length < 4) {
        const midPt = coords[Math.floor(coords.length * 0.45)];
        if (midPt[0] > 48 && midPt[0] < width - 56 && midPt[1] > 24 && midPt[1] < height - 24) {
          labels.push({ x: r(midPt[0]), y: r(midPt[1]), m: Math.round(320 + lv * 45) });
        }
      }
    };

    for (const s of openStarts) {
      const chain = trace(s);
      if (chain.length >= 4) emitChain(chain);
    }
    for (const k of keys) {
      for (const n of adj.get(k) || []) {
        if (!used.has(edgeId(k, n))) {
          const chain = trace(k);
          if (chain.length >= 4) emitChain(chain);
        }
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
    <g stroke-width="0.8" stroke-opacity="${minorOpacity}">${minorPaths.map((d) => `<path d="${d}"/>`).join('')}</g>
    <g stroke-width="1.35" stroke-opacity="${majorOpacity}">${majorPaths.map((d) => `<path d="${d}"/>`).join('')}</g>
    ${labels.map((l) => `<text x="${l.x}" y="${l.y}" fill="currentColor" stroke="none" opacity="0.34" font-family="ui-monospace,monospace" font-size="10">${l.m}m</text>`).join('')}
  </svg>`;
}
