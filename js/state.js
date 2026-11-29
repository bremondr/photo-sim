import { APS, ISOS, SHS } from './lists.js';
import { SC } from './scenes.js';
import { clamp, lerp } from './util.js';

export const S = {
  level: 'beginner',
  place: 'park',
  cond: 'midday',
  f: 70,
  ai: 6,
  si: 24,
  ii: 6,
  N: 2.8,
  t: 1 / 250,
  iso: 400,
  wb: 5600,
  cam: { x: 0, z: 0 },
  subj: { x: 0, z: 9 },
  focus: { mode: 'subj', d: 9 },
  sunAz: 32,
  lightEV: 0,
  lightK: 5600,
  handheld: true,
  moving: true,
  view: 'top',
  fpt: { x: 0.5, y: 0.6 }
};
export const subjT = () => SC().subj;
export const subjV = () => SC().v;
export const EVcam = () => Math.log2((S.N * S.N) / S.t) - Math.log2(S.iso / 100);
export const EVscene = () => SC().ev + S.lightEV;
export const camYaw = () => Math.atan2(S.subj.x - S.cam.x, S.subj.z - S.cam.z);
const rotC = (x, z) => {
  const p = camYaw(),
    c = Math.cos(p),
    s = Math.sin(p),
    dx = x - S.cam.x,
    dz = z - S.cam.z;
  return [dx * c - dz * s, dx * s + dz * c];
};
export const dep = (x, z) => rotC(x, z)[1];
export const subjDepth = () => Math.max(0.6, Math.hypot(S.subj.x - S.cam.x, S.subj.z - S.cam.z));
export const loc2w = (lx, lz) => {
  const p = camYaw();
  return [S.cam.x + lx * Math.cos(p) + lz * Math.sin(p), S.cam.z - lx * Math.sin(p) + lz * Math.cos(p)];
};
export const focusDist = () => (S.focus.mode === 'subj' ? subjDepth() : S.focus.d);
/* floor shared by build() (photo), drawAbove() (3D views) and drawTop() (map): keep the three in step */
export const PATH_W = 1.3; // half width of the path strip, m
export const pathX = (sc, Z) => (sc.curve ? sc.curve * Math.pow(Math.max(0, Z - 10), 2) : 0); // path centre line: straight to z=10, then bends right
export const sunLit = () => (1 + Math.cos((S.sunAz * Math.PI) / 180)) / 2;
export const groundK = sc => 1 - sc.ds * 0.35 * (1 - sunLit());
const hazeAt = (sc, z) => (sc.hazeL > 1e8 ? 0 : 1 - Math.exp(-z / sc.hazeL));
export const groundCol = (sc, k, z) => {
  const t = clamp(1 - Math.log(z) / Math.log(220), 0, 1),
    hz = hazeAt(sc, z);
  return [0, 1, 2].map(i => lerp(sc.gnd[0][i], sc.gnd[1][i], 1 - t) * k * (1 - hz) + sc.haze[i] * hz);
};
export const pathCol = (sc, k, z) => {
  const hz = hazeAt(sc, z);
  return sc.path.map((v, i) => v * k * (1 - hz) + sc.haze[i] * hz);
};

export function autoExpose() {
  const sc = SC();
  S.ai = APS.indexOf(sc.ap);
  S.ii = ISOS.indexOf(sc.iso);
  const N = APS[S.ai],
    iso = ISOS[S.ii];
  const t = (N * N) / Math.pow(2, sc.ev + Math.log2(iso / 100));
  let best = 0,
    bd = 1e9;
  SHS.forEach((v, i) => {
    const d = Math.abs(Math.log2(v / t));
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  S.si = best;
  syncExp();
}
export function syncExp() {
  S.N = APS[S.ai];
  S.t = SHS[S.si];
  S.iso = ISOS[S.ii];
}
