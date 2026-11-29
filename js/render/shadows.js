import { mk } from './blur.js';
import { SC } from '../scenes.js';
import { S, camYaw, dep } from '../state.js';

const SHADOW_CASTER = o => {
  switch (o.t) {
    case 'tree': {
      const a = [];
      for (let i = 0; i <= 4; i++) a.push([0, 0, (o.h * 0.64 * i) / 4, 0.12, 0.12]);
      a.push(
        [0, 0, o.h * 0.72, o.r * 0.95, o.r * 0.95],
        [-o.r * 0.35, 0, o.h * 0.78, o.r * 0.6, o.r * 0.6],
        [o.r * 0.35, 0, o.h * 0.66, o.r * 0.6, o.r * 0.6]
      );
      return a;
    }
    case 'bush':
      return [[0, 0, o.h * 0.5, o.w * 0.45, o.w * 0.3]];
    case 'lamp':
      return [0, 1, 2, 3, 4].map(i => [0, 0, (o.h * i) / 4, 0.07, 0.07]).concat([[0.74, 0, o.h, 0.22, 0.12]]);
    case 'bench':
      return [[0, 0, 0.5, 0.85, 0.25]];
    case 'plant':
      return [
        [0, 0, 0.5 * o.s, 0.3 * o.s, 0.3 * o.s],
        [0, 0, 1.3 * o.s, 0.55 * o.s, 0.55 * o.s]
      ];
    case 'stool':
      return [[0, 0, 0.6, 0.3, 0.3]];
    case 'cyclist':
      return [
        [-0.5, 0, 0.34, 0.36, 0.1],
        [0.5, 0, 0.34, 0.36, 0.1],
        [-0.1, 0, 1.1, 0.3, 0.12],
        [0.3, 0, 1.55, 0.13, 0.1]
      ];
    case 'model':
      return [
        [0, 0, 0.5, 0.2, 0.1],
        [0, 0, 1.1, 0.3, 0.12],
        [0, 0, 1.7, 0.12, 0.1]
      ];
    default:
      return null;
  }
};
export function shadowCasters(objs, subj) {
  const cs = [];
  for (const o of [...objs, subj]) {
    if ((o.t === 'building' && SC().place !== 'street') || dep(o.x, o.z) < 1) continue;
    const c = o.t === 'building' ? 'box' : SHADOW_CASTER(o);
    if (c) cs.push([o, c]);
  }
  return cs;
}
/* ground shadow outlines in world coordinates (shared by the photo, map and 3D view); sf scales the feathering */
export function shadowPolys(sc, cs, sf) {
  const yaw = camYaw(),
    cyw = Math.cos(yaw),
    syw = Math.sin(yaw),
    LX = [cyw, -syw],
    LZ = [syw, cyw],
    sa = (S.sunAz * Math.PI) / 180,
    dX = -Math.sin(sa),
    dZ = Math.cos(sa),
    cot = sc.elev >= 89 ? 0 : Math.min(30, 1 / Math.tan((sc.elev * Math.PI) / 180)),
    out = [];
  for (const [o, c] of cs) {
    if (c === 'box') {
      out.push(buildingShadow(o, dX, dZ, cot, sf));
      continue;
    }
    for (const [dx, dz, h, rx, rz] of c) {
      const ox = o.x + dx * LX[0] + dz * LZ[0] + dX * h * cot,
        oz = o.z + dx * LX[1] + dz * LZ[1] + dZ * h * cot,
        pts = [];
      for (let k = 0; k < 20; k++) {
        const t = (k / 20) * 6.2832,
          lx = Math.cos(t) * rx * sf,
          lz = Math.sin(t) * rz * sf;
        pts.push([ox + lx * LX[0] + lz * LZ[0], oz + lx * LX[1] + lz * LZ[1]]);
      }
      out.push(pts);
    }
  }
  return out;
}
/* a building's shadow: its footprint (8 m deep behind the front wall) swept along the shadow direction, as a convex hull */
function buildingShadow(o, dX, dZ, cot, sf) {
  const D = 8,
    len = Math.min(60, o.h * cot),
    x0 = o.x - o.w / 2,
    x1 = o.x + o.w / 2,
    z0 = o.z,
    z1 = o.z + D,
    pts = [];
  for (const [x, z] of [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1]
  ])
    pts.push([x, z], [x + dX * len, z + dZ * len]);
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]),
    lo = [],
    up = [];
  for (const p of pts) {
    while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (const p of pts.slice().reverse()) {
    while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  const hull = lo.slice(0, -1).concat(up.slice(0, -1)),
    cx = hull.reduce((a, p) => a + p[0], 0) / hull.length,
    cz = hull.reduce((a, p) => a + p[1], 0) / hull.length;
  return hull.map(p => [cx + (p[0] - cx) * sf, cz + (p[1] - cz) * sf]);
}
/* feathered shadows on a flat view; toPt maps world (X,Z) to view pixels or null */
export function paintShadows(g, W, H, toPt, objs, subj) {
  const sc = SC();
  if (!sc.shade) return;
  const cs = shadowCasters(objs, subj);
  if (!cs.length) return;
  const N = 3,
    sl = mk('shv', W, H),
    sg = sl.getContext('2d');
  for (let pass = 0; pass < N; pass++) {
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.clearRect(0, 0, W, H);
    sg.fillStyle = 'rgb(10,16,34)';
    for (const poly of shadowPolys(sc, cs, 1 + sc.soft * (pass / (N - 1) - 0.35))) {
      const q = poly.map(v => toPt(v[0], v[1]));
      if (q.some(v => !v)) continue;
      sg.beginPath();
      q.forEach((v, i) => (i ? sg.lineTo(v[0], v[1]) : sg.moveTo(v[0], v[1])));
      sg.closePath();
      sg.fill();
    }
    g.globalAlpha = ((0.12 + 0.5 * sc.ds) / N) * 1.4;
    g.drawImage(sl, 0, 0, W, H);
    g.globalAlpha = 1;
  }
}
