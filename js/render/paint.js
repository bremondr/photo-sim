import { css, gray, rng } from '../colour.js';
import { rt } from '../runtime.js';
import { SC } from '../scenes.js';
import { clamp } from '../util.js';

function sty(col, em) {
  if (rt.PM === 'c') {
    const k = rt.PK,
      h = rt.HZ;
    let r = col[0] * k,
      g = col[1] * k,
      b = col[2] * k;
    if (rt.GRD) {
      const l = 0.3 * r + 0.59 * g + 0.11 * b;
      r = (l + (r - l) * rt.GRD.s) * rt.GRD.t[0];
      g = (l + (g - l) * rt.GRD.s) * rt.GRD.t[1];
      b = (l + (b - l) * rt.GRD.s) * rt.GRD.t[2];
    }
    rt.PG.fillStyle = `rgb(${(r * (1 - h) + rt.HC[0] * h) | 0},${(g * (1 - h) + rt.HC[1] * h) | 0},${(b * (1 - h) + rt.HC[2] * h) | 0})`;
    return true;
  }
  if (rt.PM === 'd') {
    rt.PG.fillStyle = gray(rt.PZ);
    return true;
  }
  if (em) {
    rt.PG.fillStyle = css(em);
    return true;
  }
  return false;
}
const R = (x, y, w, h, col, em) => {
  if (sty(col, em)) rt.PG.fillRect(x, y, w, h);
};
const E = (x, y, rx, ry, col, em) => {
  if (!sty(col, em)) return;
  rt.PG.beginPath();
  rt.PG.ellipse(x, y, Math.max(rx, 0.001), Math.max(ry, 0.001), 0, 0, 6.2832);
  rt.PG.fill();
};
const P = (pts, col, em) => {
  if (!sty(col, em)) return;
  rt.PG.beginPath();
  rt.PG.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) rt.PG.lineTo(pts[i][0], pts[i][1]);
  rt.PG.closePath();
  rt.PG.fill();
};
const L = (x1, y1, x2, y2, w, col, em) => {
  if (!sty(col, em)) return;
  rt.PG.strokeStyle = rt.PG.fillStyle;
  rt.PG.lineWidth = w;
  rt.PG.lineCap = 'round';
  rt.PG.beginPath();
  rt.PG.moveTo(x1, y1);
  rt.PG.lineTo(x2, y2);
  rt.PG.stroke();
};
const RING = (x, y, r, w, col) => {
  if (!sty(col)) return;
  rt.PG.strokeStyle = rt.PG.fillStyle;
  rt.PG.lineWidth = w;
  rt.PG.beginPath();
  rt.PG.arc(x, y, r, 0, 6.2832);
  rt.PG.stroke();
};
const jit = (c, r, a) => [
  clamp(c[0] + (r() - 0.5) * a, 0, 255),
  clamp(c[1] + (r() - 0.5) * a, 0, 255),
  clamp(c[2] + (r() - 0.5) * a, 0, 255)
];

/* light in the drawers: SUN is the light direction in camera space (x right, y up, z away) plus the shade-side level */

const shadeF = (nx, ny, nz) => {
  if (!rt.SUN) return 1;
  const l = Math.max(0, nx * rt.SUN.x + ny * rt.SUN.y + nz * rt.SUN.z);
  return rt.SUN.amb * (1 - rt.SUN.hemi + rt.SUN.hemi * (0.5 + 0.5 * ny)) + (1 - rt.SUN.amb) * l;
};
const shc = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
const sph = (bx, by, cx, cy, R) => {
  const nx = clamp((bx - cx) / R, -1, 1),
    ny = clamp((by - cy) / R, -1, 1);
  return shadeF(nx, ny, -Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)));
};
export const DR = {
  tree(o) {
    const r = rng(o.seed),
      sd = SC().shade && rt.SUN;
    const th = o.h * 0.64;
    if (sd) {
      R(-0.11, 0, 0.11, th, shc([88, 64, 44], shadeF(-0.9, 0, -0.4)));
      R(0, 0, 0.11, th, shc([88, 64, 44], shadeF(0.9, 0, -0.4)));
    } else R(-0.11, 0, 0.22, th, [88, 64, 44]);
    const base = SC().cond === 'overcast' ? [70, 104, 66] : [40, 92, 38];
    if (!sd && SC().ds >= 0.5) {
      E(-o.r * 0.5, 0.05, o.r * 1.5, 0.16, [58, 98, 40]);
    }
    const cy = o.h * 0.72,
      CR = o.r * 0.8;
    for (let i = 0; i < 13; i++) {
      const a = r() * 6.28,
        d = Math.sqrt(r());
      const bx = Math.cos(a) * o.r * 0.75 * d,
        by = cy + Math.sin(a) * o.r * 0.55 * d;
      E(
        bx,
        by,
        o.r * (0.3 + r() * 0.2),
        o.r * (0.26 + r() * 0.18),
        sd ? shc(jit(base, r, 34), sph(bx, by, 0, cy, CR)) : jit(base, r, 34)
      );
    }
    for (let i = 0; i < 46; i++) {
      const a = r() * 6.28,
        d = Math.sqrt(r());
      const bx = Math.cos(a) * o.r * d,
        by = cy + Math.sin(a) * o.r * 0.72 * d;
      const c = jit([base[0] + 34, base[1] + 44, base[2] + 16], r, 40);
      E(bx, by, 0.11, 0.11, sd ? shc(c, sph(bx, by, 0, cy, CR * 1.2)) : c);
    }
  },
  bush(o) {
    const r = rng(o.seed);
    const gc = [52, 106, 50],
      sd = SC().shade && rt.SUN,
      BR = o.w * 0.5;
    for (let i = 0; i < 8; i++) {
      const bx = (r() - 0.5) * o.w * 0.8,
        by = o.h * (0.35 + r() * 0.2);
      E(
        bx,
        by,
        o.w * (0.18 + r() * 0.1),
        o.h * (0.3 + r() * 0.2),
        sd ? shc(jit(gc, r, 30), sph(bx, by, 0, o.h * 0.5, BR)) : jit(gc, r, 30)
      );
    }
    const n = o.fl ? 26 : 40;
    for (let i = 0; i < n; i++) {
      const col = o.fl === 1 ? [238, 92, 140] : o.fl === 2 ? [250, 214, 70] : [86, 150, 66];
      const bx = (r() - 0.5) * o.w * 0.95,
        by = o.h * (0.2 + r() * 0.6);
      const c = jit(col, r, 30);
      E(bx, by, 0.05, 0.05, sd ? shc(c, sph(bx, by, 0, o.h * 0.5, BR)) : c);
    }
  },
  lamp(o) {
    const f = SC().shade && rt.SUN ? shadeF(0, 0, -1) : 1,
      c = shc([58, 58, 64], f);
    R(-0.06, 0, 0.12, o.h, c);
    R(-0.06, o.h - 0.1, 0.8, 0.1, c);
    E(0.74, o.h - 0.1, 0.24, 0.1, shc([72, 72, 78], f));
    if (o.on) {
      E(0.74, o.h - 0.2, 0.2, 0.14, [255, 232, 180], [255, 222, 160]);
    }
  },
  bench(o) {
    const f = SC().shade && rt.SUN ? shadeF(0, 0.3, -1) : 1,
      w = shc([120, 84, 56], f),
      m = shc([50, 50, 56], f);
    R(-0.85, 0.42, 1.7, 0.07, w);
    R(-0.85, 0.62, 1.7, 0.06, w);
    R(-0.85, 0.8, 1.7, 0.06, w);
    R(-0.8, 0, 0.07, 0.42, m);
    R(0.73, 0, 0.07, 0.42, m);
    R(-0.8, 0.42, 0.07, 0.5, m);
    R(0.73, 0.42, 0.07, 0.5, m);
  },
  building(o) {
    const r = rng(o.seed),
      sd = SC().shade && rt.SUN,
      fb = sd ? shadeF(0, 0, -1) : 1,
      col = fb !== 1 ? shc(o.col, fb) : o.col,
      lit = o.win === 'lit',
      W = o.w,
      H = o.h,
      x0 = -W / 2,
      sh = 3,
      glass = lit ? [92, 72, 50] : [54, 66, 84];
    // wall in bands: darker near the street (occlusion), lighter higher up
    for (let i = 0; i < 8; i++) R(x0, (H * i) / 8, W, H / 8 + 0.02, shc(col, 0.84 + 0.2 * (i / 7)));
    R(x0 - 0.3, H, W + 0.6, 0.5, shc(col, 0.7));
    R(x0 - 0.2, H - 0.45, W + 0.4, 0.16, shc(col, 0.9));
    if (r() < 0.65) R(x0 + W * (0.12 + 0.55 * r()), H + 0.5, 1.6 + 1.4 * r(), 0.9 + r(), shc(col, 0.62));
    // shop front: glass bays with an awning, one door
    R(x0, 0, W, sh, shc(col, 0.74));
    const aw = [
        [168, 52, 48],
        [52, 98, 140],
        [60, 120, 80],
        [200, 160, 60]
      ],
      door = Math.floor(r() * Math.max(1, Math.floor((W - 3) / 3.1)));
    let bay = 0;
    for (let xx = x0 + 0.5; xx < x0 + W - 2.4; xx += 3.1, bay++) {
      const ac = shc(aw[Math.floor(r() * 4)], fb);
      if (bay === door) R(xx + 0.3, 0, 1.3, 2.4, shc([40, 36, 34], fb));
      else R(xx, 0.3, 2.6, 2.1, shc(glass, 1), lit ? [52 - 10 * r(), 36 - 7 * r(), 20] : null);
      R(xx - 0.1, 2.55, 2.8, 0.5, ac);
      R(xx - 0.1, 2.55, 0.35, 0.5, shc(ac, 1.25));
      R(xx + 0.95, 2.55, 0.35, 0.5, shc(ac, 1.25));
      R(xx + 2.05, 2.55, 0.35, 0.5, shc(ac, 1.25));
    }
    // upper floors: framed windows with lintel, sill and some balconies
    for (let yy = sh + 1.1; yy < H - 1.6; yy += 3.2) {
      const bal = r() < 0.4;
      for (let xx = x0 + 1; xx < x0 + W - 1.4; xx += 2.3) {
        R(xx - 0.12, yy - 0.12, 1.54, 1.94, shc(col, 1.12));
        if (lit && r() > (o.lt || 0.6)) R(xx, yy, 1.3, 1.7, [110, 90, 64], [170 - r() * 50, 125 - r() * 40, 70]);
        else R(xx, yy, 1.3, 1.7, [62, 76, 94]);
        R(xx, yy + 1.5, 1.3, 0.2, [40, 50, 66]);
        R(xx - 0.18, yy - 0.26, 1.66, 0.14, shc(col, 1.2));
        if (bal) {
          R(xx - 0.3, yy - 0.42, 1.9, 0.1, shc(col, 0.6));
          for (let k = 0; k < 5; k++) R(xx - 0.25 + k * 0.45, yy - 0.42, 0.05, 0.4, shc(col, 0.6));
        }
      }
    }
  },
  backdrop(o) {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const t = i / n,
        c = Math.round(240 - t * 16);
      R(-o.w / 2, (i * o.h) / n, o.w, o.h / n + 0.02, [c, c - 1, c - 4]);
    }
    E(0, 3.2, 6, 3.6, [244, 243, 240]);
    R(-o.w / 2, 0, o.w, 0.35, [214, 212, 208]);
    E(0, 0.4, o.w * 0.4, 0.55, [228, 226, 222]);
  },
  softbox(o) {
    L(0, 0, 0, o.h - 0.1, 0.05, [40, 40, 44]);
    L(-0.5, 0, 0, 0.4, 0.04, [40, 40, 44]);
    L(0.5, 0, 0, 0.4, 0.04, [40, 40, 44]);
    P(
      [
        [-0.35, o.h - 0.1],
        [0.35, o.h - 0.1],
        [0.62, o.h + 0.45],
        [0.35, o.h + 1.05],
        [-0.35, o.h + 1.05],
        [-0.62, o.h + 0.45]
      ],
      [34, 34, 38]
    );
    P(
      [
        [-0.28, o.h],
        [0.28, o.h],
        [0.5, o.h + 0.45],
        [0.28, o.h + 0.95],
        [-0.28, o.h + 0.95],
        [-0.5, o.h + 0.45]
      ],
      [236, 234, 230],
      [255, 240, 214]
    );
  },
  reflector(o) {
    L(0, 0, 0, 1.2, 0.04, [40, 40, 44]);
    L(-0.5, 0, 0, 0.35, 0.035, [40, 40, 44]);
    L(0.5, 0, 0, 0.35, 0.035, [40, 40, 44]);
    E(0, 1.75, 0.62, 0.8, [44, 44, 48]);
    E(0, 1.75, 0.56, 0.74, [214, 176, 96]);
  },
  plant(o) {
    const r = rng(o.seed),
      s = o.s,
      sd = SC().shade && rt.SUN;
    R(-0.22 * s, 0, 0.44 * s, 0.5 * s, sd ? shc([150, 92, 60], shadeF(0, 0, -1)) : [150, 92, 60]);
    for (let i = 0; i < 14; i++) {
      const a = (r() - 0.5) * 2.2,
        bx = Math.sin(a) * 0.5 * s,
        by = (0.9 + r() * 0.9) * s,
        c = jit([54, 120, 58], r, 36);
      E(bx, by, 0.14 * s, 0.4 * s, sd ? shc(c, sph(bx, by, 0, 1.3 * s, 0.7 * s)) : c);
    }
  },
  stool(o) {
    const f = SC().shade && rt.SUN ? shadeF(0, 0.4, -1) : 1;
    R(-0.3, 0.55, 0.6, 0.07, shc([112, 80, 56], f));
    L(-0.24, 0, -0.2, 0.55, 0.04, shc([60, 60, 64], f));
    L(0.24, 0, 0.2, 0.55, 0.04, shc([60, 60, 64], f));
  },
  neon(o) {
    R(-o.w / 2, o.y, o.w, o.h, [40, 30, 40], o.col);
    L(0, 0, 0, o.y, 0.05, [40, 40, 44]);
  },
  bulb(o) {
    E(0, o.h, 0.13, 0.13, [255, 236, 190], [255, 232, 180]);
  },
  cartail(o) {
    R(-1.05, 0.28, 2.1, 0.95, [34, 34, 42]);
    E(-0.75, 0.72, 0.11, 0.08, [120, 20, 20], [255, 40, 30]);
    E(0.75, 0.72, 0.11, 0.08, [120, 20, 20], [255, 40, 30]);
    R(-0.7, 1.1, 1.4, 0.5, [30, 30, 38]);
  },
  model(o) {
    const sd = SC().shade && rt.SUN,
      F = (a, b, c) => (sd ? shadeF(a, b, c) : 1),
      sh = shc([236, 232, 224], F(0, 0.3, -1)),
      jk = shc([58, 86, 128], F(0, 0.35, -0.9)),
      jn = shc([40, 44, 60], F(0, 0.05, -1)),
      sk = shc([226, 178, 146], F(0, 0.3, -1)),
      hr = shc([52, 36, 28], F(0, 1, -0.2)),
      shoe = shc([30, 30, 34], F(0, 0.1, -1)),
      eye = shc([30, 30, 34], F(0, 0.3, -1));
    R(-0.2, 0, 0.15, 0.06, shoe);
    R(0.05, 0, 0.15, 0.06, shoe);
    L(-0.12, 0.06, -0.13, 0.9, 0.15, jn);
    L(0.12, 0.06, 0.13, 0.9, 0.15, jn);
    L(-0.3, 1.02, -0.02, 1.02, 0.1, jn);
    P(
      [
        [-0.3, 0.86],
        [0.3, 0.86],
        [0.34, 1.42],
        [0.2, 1.5],
        [-0.2, 1.5],
        [-0.34, 1.42]
      ],
      jk
    );
    P(
      [
        [-0.1, 1.5],
        [0.1, 1.5],
        [0, 1.28]
      ],
      sh
    );
    L(-0.34, 1.4, -0.4, 0.95, 0.1, jk);
    L(0.34, 1.4, 0.4, 0.95, 0.1, jk);
    E(-0.4, 0.9, 0.05, 0.06, sk);
    E(0.4, 0.9, 0.05, 0.06, sk);
    R(-0.045, 1.5, 0.09, 0.1, sk);
    E(0, 1.74, 0.11, 0.14, sk);
    P(
      [
        [-0.125, 1.76],
        [-0.11, 1.9],
        [0, 1.93],
        [0.11, 1.9],
        [0.125, 1.76],
        [0.09, 1.82],
        [-0.09, 1.82]
      ],
      hr
    );
    E(-0.04, 1.74, 0.012, 0.012, eye);
    E(0.04, 1.74, 0.012, 0.012, eye);
  },
  cyclist(o) {
    const sd = SC().shade && rt.SUN,
      F = (a, b, c) => (sd ? shadeF(a, b, c) : 1),
      red = shc([208, 52, 48], F(0, 0.4, -0.9)),
      dk = shc([30, 30, 36], F(0, 0.2, -1)),
      sk = shc([224, 176, 140], F(0, 0.3, -1)),
      gr = shc([150, 150, 156], F(0, 0.2, -1)),
      sp = shc([170, 170, 176], F(0, 0.2, -1)),
      pn = shc([40, 40, 60], F(0, 0.1, -1)),
      hl = shc([240, 214, 60], F(0, 0.8, -0.6));
    for (const wx of [-0.5, 0.5]) {
      RING(wx, 0.34, 0.33, 0.035, dk);
      RING(wx, 0.34, 0.3, 0.012, gr);
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        L(wx, 0.34, wx + Math.cos(a) * 0.3, 0.34 + Math.sin(a) * 0.3, 0.006, sp);
      }
    }
    const fr = shc([40, 70, 150], F(0, 0.2, -1));
    L(-0.05, 0.3, -0.26, 0.78, 0.04, fr);
    L(-0.26, 0.78, 0.38, 0.74, 0.035, fr);
    L(-0.05, 0.3, 0.38, 0.74, 0.04, fr);
    L(0.38, 0.74, 0.5, 0.34, 0.035, shc([60, 60, 66], F(0, 0.2, -1)));
    L(-0.05, 0.3, -0.5, 0.34, 0.025, fr);
    L(-0.26, 0.78, -0.5, 0.34, 0.025, fr);
    L(0.36, 0.74, 0.36, 0.86, 0.03, dk);
    L(0.3, 0.88, 0.5, 0.88, 0.035, dk);
    L(-0.3, 0.8, -0.18, 0.8, 0.05, dk);
    L(-0.28, 0.9, 0.14, 0.6, 0.13, pn);
    L(0.14, 0.6, 0.1, 0.22, 0.1, sk);
    L(0.1, 0.22, 0.16, 0.2, 0.05, dk);
    L(-0.28, 0.92, 0.2, 1.34, 0.27, red);
    L(0.2, 1.3, 0.47, 0.9, 0.08, red);
    L(0.47, 0.9, 0.5, 0.88, 0.07, dk);
    E(0.3, 1.48, 0.12, 0.115, sk);
    P(
      [
        [0.17, 1.5],
        [0.2, 1.64],
        [0.34, 1.67],
        [0.43, 1.56],
        [0.42, 1.5]
      ],
      hl
    );
    E(0.34, 1.5, 0.05, 0.03, dk);
  }
};
