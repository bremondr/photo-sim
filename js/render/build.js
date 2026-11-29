import { LUT, css, gray, kRGB, rng } from '../colour.js';
import { LV, blurD, fa, mk } from './blur.js';
import { DR } from './paint.js';
import { shadowCasters, shadowPolys } from './shadows.js';
import { rt } from '../runtime.js';
import { SC, sceneObjs } from '../scenes.js';
import { PATH_W, S, camYaw, groundCol, groundK, pathCol, pathX, subjDepth, subjT, sunLit } from '../state.js';

export function build(low) {
  const W = low ? 360 : 720,
    H = low ? 240 : 480,
    n = W * H;
  const sc = SC(),
    f = S.f,
    fpx = (W * f) / 36,
    cx = W / 2,
    cy = H / 2,
    camH = 1.5,
    cam = S.cam;
  const yaw = camYaw(),
    cyw = Math.cos(yaw),
    syw = Math.sin(yaw);
  const rot = (X, Z) => {
    const dx = X - cam.x,
      dz = Z - cam.z;
    return [dx * cyw - dz * syw, dx * syw + dz * cyw];
  };
  const lf = sunLit();

  const eRad = (sc.elev * Math.PI) / 180,
    aS = (S.sunAz * Math.PI) / 180 + yaw;
  rt.SUN = sc.shade
    ? {
        x: Math.sin(aS) * Math.cos(eRad),
        y: Math.sin(eRad),
        z: -Math.cos(aS) * Math.cos(eRad),
        amb: 1 - sc.ds * 0.6,
        hemi: 0.12 + (1 - sc.ds) * 0.2
      }
    : null;
  const dm = sc.dim || 1,
    kObj = rt.SUN ? dm : 1 - sc.ds * 0.6 * (1 - lf),
    kSub = rt.SUN ? dm : 1 - sc.ds * 0.72 * (1 - lf),
    kGnd = groundK(sc);
  const illum = kRGB(S.lightK);
  const cC = mk('c', W, H),
    eC = mk('e', W, H),
    dC = mk('d', W, H);
  const cg = cC.getContext('2d', { willReadFrequently: true }),
    eg = eC.getContext('2d', { willReadFrequently: true }),
    dg = dC.getContext('2d', { willReadFrequently: true });
  for (const g of [cg, eg, dg]) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
  }
  rt.HC = sc.haze;
  rt.GRD = sc.sat != null ? { s: sc.sat, t: sc.tint || [1, 1, 1] } : null;
  /* sky + hills + ground */
  const gr = cg.createLinearGradient(0, 0, 0, cy);
  gr.addColorStop(0, css(sc.sky[0]));
  gr.addColorStop(1, css(sc.sky[1]));
  cg.fillStyle = gr;
  cg.fillRect(0, 0, W, cy + 1);
  dg.fillStyle = gray(4000);
  dg.fillRect(0, 0, W, cy + 1);
  if (sc.cloudy) {
    const r = rng(14);
    for (let i = 0; i < 160; i++) {
      const x = r() * W * 1.3 - W * 0.15,
        y = r() * cy,
        rx = W * (0.06 + r() * 0.16),
        ry = cy * (0.03 + r() * 0.09);
      cg.fillStyle = r() < 0.5 ? 'rgba(238,240,244,.1)' : 'rgba(112,120,134,.09)';
      cg.beginPath();
      cg.ellipse(x, y, rx, ry, 0, 0, 6.3);
      cg.fill();
    }
  }
  if (sc.stars) {
    const r = rng(5);
    eg.fillStyle = 'rgb(200,200,220)';
    for (let i = 0; i < 60; i++) {
      eg.fillRect(r() * W, r() * cy * 0.85, 1.2, 1.2);
    }
  }
  if (sc.clouds) {
    cg.fillStyle = 'rgba(255,255,255,.75)';
    const r = rng(9);
    for (let i = 0; i < 6; i++) {
      const x = r() * W * 1.2 - W * 0.1,
        y = cy * (0.2 + r() * 0.5),
        s = ((fpx * 0.00022 * (8 + r() * 10) * W) / 720) * 100;
      for (let j = 0; j < 5; j++) {
        cg.beginPath();
        cg.ellipse(x + j * s * 0.45, y + (r() - 0.5) * s * 0.2, s * 0.5, s * 0.22, 0, 0, 6.3);
        cg.fill();
      }
    }
  }
  if (sc.hills) {
    // distant hills
    const r = rng(77),
      hz = cy,
      hh = (fpx * 180) / 3000;
    cg.fillStyle = css(
      sc.cond === 'night' ? [16, 18, 34] : [120, 150, 170].map((v, i) => v * 0.55 + sc.haze[i] * 0.45)
    );
    dg.fillStyle = gray(3000);
    const pts = [];
    for (let x = -10; x <= W + 10; x += 8) {
      const wx = ((x - cx) / fpx + yaw) * 3000 + cam.x;
      pts.push([
        x,
        hz - hh * (0.4 + 0.6 * (Math.sin(wx * 0.0019) * 0.5 + 0.5) * (0.6 + 0.4 * Math.sin(wx * 0.0071 + 1)))
      ]);
    }
    for (const g of [cg, dg]) {
      g.beginPath();
      g.moveTo(-10, hz);
      pts.forEach(p => g.lineTo(p[0], p[1]));
      g.lineTo(W + 10, hz);
      g.closePath();
      g.fill();
    }
  }
  // ground rows
  {
    for (let y = Math.floor(cy); y < H; y++) {
      const dy = y - cy + 0.5;
      const z = (camH * fpx) / dy;
      cg.fillStyle = css(groundCol(sc, kGnd, z));
      cg.fillRect(0, y, W, 1.5);
      dg.fillStyle = gray(z);
      dg.fillRect(0, y, W, 1.5);
    }
    // path + texture
    const proj = (X, Z) => {
      const r = rot(X, Z);
      if (r[1] < 0.4) return null;
      return [cx + (fpx * r[0]) / r[1], cy + (fpx * camH) / r[1]];
    };
    const line = (p1, p2, w, col) => {
      if (!p1 || !p2) return;
      if (p1[1] > H + 6 && p2[1] > H + 6) return;
      cg.strokeStyle = col;
      cg.lineWidth = w;
      cg.beginPath();
      cg.moveTo(p1[0], p1[1]);
      cg.lineTo(p2[0], p2[1]);
      cg.stroke();
    };
    if (sc.path) {
      const pw = PATH_W;
      for (let y = Math.floor(cy) + 1; y < H; y++) {
        const z = (camH * fpx) / (y - cy + 0.5);
        const cX = pathX(sc, cam.z + z * cyw + ((cam.x + z * syw) / cyw) * syw);
        const x0 = (cX - pw - cam.x - z * syw) / cyw,
          x1 = (cX + pw - cam.x - z * syw) / cyw;
        const p0 = cx + (x0 * fpx) / z,
          p1 = cx + (x1 * fpx) / z;
        cg.fillStyle = css(pathCol(sc, kGnd, z));
        cg.fillRect(p0, y, p1 - p0, 1.5);
      }
      for (let zz = 0; zz < 70; zz += 1) {
        const Z = cam.z + zz;
        line(
          proj(pathX(sc, Z) - pw, Z),
          proj(pathX(sc, Z) + pw, Z),
          Math.max(0.6, (fpx * 0.03) / Math.max(1, rot(0, Z)[1])),
          'rgba(0,0,0,.16)'
        );
      }
      for (let zz = 0; zz < 70; zz += 3) {
        const Z = Math.floor(cam.z) + zz;
        line(
          proj(pathX(sc, Z), Z),
          proj(pathX(sc, Z + 1.4), Z + 1.4),
          Math.max(0.7, (fpx * 0.05) / Math.max(1, rot(0, Z)[1])),
          'rgba(255,255,255,.35)'
        );
      }
    } else {
      for (let zz = 0; zz < 40; zz += 1.5) {
        const Z = Math.floor(cam.z) + zz;
        line(proj(-30, Z), proj(30, Z), Math.max(0.6, (fpx * 0.02) / Math.max(1, rot(0, Z)[1])), 'rgba(0,0,0,.10)');
      }
    }
    if (sc.grass) {
      const r = rng(3);
      cg.lineCap = 'round';
      for (let i = 0; i < 900; i++) {
        const X = cam.x + (r() - 0.5) * 40,
          Z = cam.z + 1 + Math.pow(r(), 2) * 70;
        if (Math.abs(X - pathX(sc, Z)) < 1.5) continue;
        const p = proj(X, Z);
        if (!p || p[0] < 0 || p[0] > W || p[1] > H) continue;
        const u = fpx / rot(X, Z)[1];
        cg.strokeStyle = `rgba(${(60 + r() * 50) | 0},${(110 + r() * 60) | 0},${(40 + r() * 30) | 0},.8)`;
        cg.lineWidth = Math.max(0.7, u * 0.02);
        cg.beginPath();
        cg.moveTo(p[0], p[1]);
        cg.lineTo(p[0] + (r() - 0.5) * u * 0.1, p[1] - u * (0.08 + r() * 0.1));
        cg.stroke();
      }
    }
  }
  /* objects */
  const objs = sceneObjs(sc).map(o => ({ ...o }));
  const subj = { t: subjT(), x: S.subj.x, z: S.subj.z };
  const dObj = o => rot(o.x, o.z)[1];
  const zS = subjDepth();
  const drawObj = (o, g, mode, k) => {
    const rr = rot(o.x, o.z),
      z = rr[1];
    if (z < 0.6) return;
    const u = fpx / z,
      px = cx + u * rr[0],
      py = cy + u * camH;
    const ext = ((o.w || (o.r || 1) * 2) + 2) * u;
    if (px + ext < 0 || px - ext > W) return;
    rt.PM = mode;
    rt.PG = g;
    rt.PZ = z;
    rt.PK = k;
    rt.HZ = sc.hazeL > 1e8 ? 0 : 1 - Math.exp(-z / sc.hazeL);
    g.save();
    g.translate(px, py);
    g.scale(u, -u);
    DR[o.t](o, z);
    g.restore();
  };
  /* cast shadows on the ground (shaded places): union of discs per object, feathered by the light's softness */
  if (sc.shade) {
    const projG = (X, Z) => {
      const q = rot(X, Z);
      if (q[1] < 0.4) return null;
      return [cx + (fpx * q[0]) / q[1], cy + (fpx * camH) / q[1]];
    };
    const sa = (S.sunAz * Math.PI) / 180,
      dX = -Math.sin(sa),
      dZ = Math.cos(sa),
      cot = sc.elev >= 89 ? 0 : Math.min(30, 1 / Math.tan(eRad)),
      LX = [cyw, -syw],
      LZ = [syw, cyw];
    const cs = shadowCasters(objs, subj);
    const SHN = 4,
      sl = mk('sh', W, H),
      sg = sl.getContext('2d');
    for (let pass = 0; pass < SHN; pass++) {
      const sf = 1 + sc.soft * (pass / (SHN - 1) - 0.35);
      sg.setTransform(1, 0, 0, 1, 0, 0);
      sg.clearRect(0, 0, W, H);
      sg.fillStyle = 'rgb(10,16,34)';
      for (const poly of shadowPolys(sc, cs, sf)) {
        let ok = true;
        sg.beginPath();
        for (let k = 0; k < poly.length; k++) {
          const q = projG(poly[k][0], poly[k][1]);
          if (!q) {
            ok = false;
            break;
          }
          k ? sg.lineTo(q[0], q[1]) : sg.moveTo(q[0], q[1]);
        }
        if (ok) {
          sg.closePath();
          sg.fill();
        }
      }
      if (sc.soft < 0.5) {
        sg.globalCompositeOperation = 'destination-out';
        for (const [o, c] of cs) {
          if (o.t !== 'tree') continue;
          const dr = rng(o.seed + 300),
            cr = c[c.length - 3];
          for (let k = 0; k < 16; k++) {
            const t = dr() * 6.283,
              d = Math.sqrt(dr()) * 0.85,
              rr = 0.25 + dr() * 0.3;
            const ox = o.x + dX * cr[2] * cot + cr[3] * d * Math.cos(t),
              oz = o.z + dZ * cr[2] * cot + cr[4] * d * Math.sin(t);
            sg.beginPath();
            let ok = true;
            for (let j = 0; j < 8; j++) {
              const u = (j / 8) * 6.283;
              const q = projG(ox + Math.cos(u) * rr, oz + Math.sin(u) * rr);
              if (!q) {
                ok = false;
                break;
              }
              j ? sg.lineTo(q[0], q[1]) : sg.moveTo(q[0], q[1]);
            }
            if (ok) {
              sg.closePath();
              sg.fill();
            }
          }
        }
        sg.globalCompositeOperation = 'source-over';
      }
      cg.globalAlpha = ((0.12 + 0.5 * sc.ds) / SHN) * 1.4;
      cg.drawImage(sl, 0, 0);
      cg.globalAlpha = 1;
    }
  }
  const bg = objs.filter(o => dObj(o) >= zS).sort((p, q) => dObj(q) - dObj(p));
  const fgl = objs.filter(o => dObj(o) < zS).sort((p, q) => dObj(q) - dObj(p));
  for (const o of bg) {
    drawObj(o, cg, 'c', kObj);
    drawObj(o, dg, 'd', 1);
    drawObj(o, eg, 'e', 1);
  }
  /* extract BG */
  const ci = cg.getImageData(0, 0, W, H).data,
    ei = eg.getImageData(0, 0, W, H).data,
    di = dg.getImageData(0, 0, W, H).data;
  const EG = 5;
  const bgA = fa('bg0', n * 3),
    Zb = new Uint8Array(n);
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    const ea = ei[p + 3] / 255;
    bgA[i * 3] = LUT[ci[p]] * illum[0] + LUT[ei[p]] * ea * EG;
    bgA[i * 3 + 1] = LUT[ci[p + 1]] * illum[1] + LUT[ei[p + 1]] * ea * EG;
    bgA[i * 3 + 2] = LUT[ci[p + 2]] * illum[2] + LUT[ei[p + 2]] * ea * EG;
    Zb[i] = di[p];
  }
  /* blur stack */
  const stack = [bgA],
    tB = fa('tB', n * 3);
  const sc2 = W / 720;
  for (let l = 1; l < LV.length; l++) {
    const out = fa('bg' + l, n * 3);
    out.set(bgA);
    const r = blurD(out, tB, W, H, 3, LV[l] * sc2, false);
    stack.push(out);
  }
  /* layers (RGBA premult) */
  const mkLayer = (o, k) => {
    const lc = mk('l', W, H),
      lg = lc.getContext('2d', { willReadFrequently: true });
    lg.setTransform(1, 0, 0, 1, 0, 0);
    lg.clearRect(0, 0, W, H);
    drawObj(o, lg, 'c', k);
    const id = lg.getImageData(0, 0, W, H).data;
    const d = new Float32Array(n * 4);
    for (let i = 0, p = 0; i < n; i++, p += 4) {
      const al = id[p + 3] / 255;
      d[i * 4] = LUT[id[p]] * al * illum[0];
      d[i * 4 + 1] = LUT[id[p + 1]] * al * illum[1];
      d[i * 4 + 2] = LUT[id[p + 2]] * al * illum[2];
      d[i * 4 + 3] = al;
    }
    return { d, z: rot(o.x, o.z)[1], o };
  };
  const layers = [mkLayer(subj, kSub), ...fgl.map(o => mkLayer(o, kObj))];
  layers[0].subj = true;
  rt.cache = { W, H, n, stack, Zb, layers, low, fpx, key: 0 };
}
