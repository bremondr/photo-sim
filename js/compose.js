import { OETF, kRGB, rng, zOf } from './colour.js';
import { SENSOR } from './lists.js';
import { LV, boxH, boxV, fa, rad } from './render/blur.js';
import { rt } from './runtime.js';
import { EVcam, EVscene, S, focusDist, subjV } from './state.js';
import { updateUI } from './ui.js';
import { $, clamp } from './util.js';

let noise = null,
  noiseN = 0;
function getNoise(n) {
  if (noise && noiseN === n) return noise;
  noise = new Float32Array(n * 3);
  noiseN = n;
  const r = rng(1234);
  const g = () => {
    let u = 0;
    for (let i = 0; i < 4; i++) u += r();
    return (u - 2) * 1.732;
  };
  for (let i = 0; i < n; i++) {
    const s = g();
    for (let c = 0; c < 3; c++) noise[i * 3 + c] = 0.8 * s + 0.6 * g();
  }
  return noise;
}
export let outImg = null;
export const info = { near: 0, far: 0, fov: 0, dEV: 0 };
function cocPx(zm, sm, k, W, base) {
  const d = zm * 1000;
  const b = ((k * Math.abs(d - sm)) / d) * (W / 36);
  return Math.sqrt(b * b + base * base);
}
export function dofLimits(N = S.N, f = S.f, d = focusDist()) {
  const c = SENSOR.diag / 1500,
    s = Math.max(d * 1000, f * 1.6);
  const Hh = (f * f) / (N * c) + f;
  const near = (s * (Hh - f)) / (Hh + s - 2 * f);
  const far = s >= Hh ? Infinity : (s * (Hh - f)) / (Hh - s);
  return { near: near / 1000, far: far / 1000, H: Hh / 1000, s: s / 1000 };
}

export function compose() {
  const C = rt.cache;
  if (!C) return;
  const { W, H, n } = C;
  const f = S.f,
    N = S.N,
    t = S.t,
    iso = S.iso;
  const sm = Math.max(focusDist() * 1000, f * 1.6),
    k = (f * f) / (N * (sm - f)),
    pxmm = W / 36;
  const base = (0.3 * W) / 720 + 0.0054 * N * pxmm,
    maxD = (70 * W) / 720;
  const Dz = z => Math.min(cocPx(z, sm, k, W, base), maxD);
  const sc2 = W / 720,
    lv = LV.map(v => v * sc2);
  const li = new Uint8Array(256),
    lf = new Float32Array(256);
  for (let b = 0; b < 256; b++) {
    const D = Dz(zOf(b));
    let i = 0;
    while (i < lv.length - 2 && D >= lv[i + 1]) i++;
    li[b] = i;
    lf[b] = clamp((D - lv[i]) / (lv[i + 1] - lv[i]), 0, 1);
  }
  const out = fa('out', n * 3);
  const st = C.stack,
    Zb = C.Zb;
  for (let i = 0; i < n; i++) {
    const b = Zb[i],
      A = st[li[b]],
      B = st[li[b] + 1],
      t2 = lf[b],
      q = i * 3;
    out[q] = A[q] + (B[q] - A[q]) * t2;
    out[q + 1] = A[q + 1] + (B[q + 1] - A[q + 1]) * t2;
    out[q + 2] = A[q + 2] + (B[q + 2] - A[q + 2]) * t2;
  }
  /* layers: subject (motion + defocus), foreground objects */
  const fpx = (W * f) / 36,
    tA = fa('lA', n * 4),
    tB = fa('lB', n * 4);
  for (const Ly of C.layers) {
    let Lm = 0;
    if (Ly.subj && S.moving) Lm = Math.min((subjV() * t * fpx) / Ly.z, W * 0.3);
    const D = Dz(Ly.z);
    if (Lm < 1.3 && D < 1.3) {
      compo(out, Ly.d, n);
      continue;
    }
    tA.set(Ly.d);
    let A = tA,
      B = tB;
    if (Lm >= 1.3) {
      const r = rad(Lm);
      boxH(A, B, W, H, 4, r, true);
      const x = A;
      A = B;
      B = x;
    }
    if (D >= 1.3) {
      const w1 = rad(0.72 * D),
        w2 = rad(0.45 * D);
      boxH(A, B, W, H, 4, w1, true);
      boxV(B, A, W, H, 4, w1, true);
      boxH(A, B, W, H, 4, w2, true);
      boxV(B, A, W, H, 4, w2, true);
    }
    compo(out, A, n);
  }
  /* camera shake */
  let Ls = S.handheld ? Math.min(f * 0.12 * t * pxmm, 60 * sc2) : 0;
  if (Ls >= 1.3) {
    const o2 = fa('o2', n * 3),
      o3 = fa('o3', n * 3);
    const rh = rad(Ls * 0.94),
      rv = rad(Ls * 0.34);
    boxH(out, o2, W, H, 3, rh, false);
    if (Ls * 0.34 >= 1.3) {
      boxV(o2, o3, W, H, 3, rv, false);
      out.set(o3);
    } else out.set(o2);
  }
  /* exposure */
  const dEV = EVscene() - EVcam();
  const gain = Math.pow(2, dEV);
  const wbg = kRGB(S.wb),
    gR = 1 / wbg[0],
    gG = 1,
    gB = 1 / wbg[2];
  const crop = 43.27 / SENSOR.diag,
    isoF = iso / 100,
    nz = getNoise(n);
  const kS = 2.5e-5 * isoF,
    kR = 1e-7 * isoF * isoF,
    nk = crop * 1.6;
  if (!outImg || outImg.width !== W) outImg = new ImageData(W, H);
  const od = outImg.data;
  const hist = new Float32Array(64);
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    let q = i * 3;
    let r = out[q] * gain * gR,
      g = out[q + 1] * gain * gG,
      b = out[q + 2] * gain * gB;
    r += nz[q] * nk * Math.sqrt(kS * Math.max(r, 0) + kR);
    g += nz[q + 1] * nk * Math.sqrt(kS * Math.max(g, 0) + kR);
    b += nz[q + 2] * nk * Math.sqrt(kS * Math.max(b, 0) + kR);
    r = tone(r);
    g = tone(g);
    b = tone(b);
    const R8 = OETF[(r * 4096) | 0],
      G8 = OETF[(g * 4096) | 0],
      B8 = OETF[(b * 4096) | 0];
    od[p] = R8;
    od[p + 1] = G8;
    od[p + 2] = B8;
    od[p + 3] = 255;
    hist[(0.2126 * R8 + 0.7152 * G8 + 0.0722 * B8) >> 2]++;
  }
  const lcd = $('#lcd');
  if (lcd.width !== W || lcd.height !== H) {
    lcd.width = W;
    lcd.height = H;
  }
  lcd.getContext('2d').putImageData(outImg, 0, 0);
  drawHist(hist, n);
  const dl = dofLimits();
  info.near = dl.near;
  info.far = dl.far;
  info.dEV = dEV;
  info.fov = (2 * Math.atan(36 / (2 * f)) * 180) / Math.PI;
  updateUI(dEV, dl);
}
function compo(out, L, n) {
  for (let i = 0; i < n; i++) {
    const a = L[i * 4 + 3];
    if (a <= 0) continue;
    const ia = 1 - a,
      q = i * 3,
      p = i * 4;
    out[q] = L[p] + ia * out[q];
    out[q + 1] = L[p + 1] + ia * out[q + 1];
    out[q + 2] = L[p + 2] + ia * out[q + 2];
  }
}
function tone(x) {
  if (x <= 0.72) return x < 0 ? 0 : x;
  return 0.72 + 0.28 * (1 - Math.exp(-(x - 0.72) / 0.28));
}
function drawHist(h, n) {
  const c = $('#hist'),
    g = c.getContext('2d'),
    W = c.width,
    H = c.height;
  g.clearRect(0, 0, W, H);
  let m = 0;
  for (let i = 1; i < 63; i++) m = Math.max(m, h[i]);
  m = Math.max(m, n * 0.02);
  g.fillStyle = 'rgba(255,255,255,.85)';
  const bw = W / 64;
  for (let i = 0; i < 64; i++) {
    const v = (Math.sqrt(Math.min(h[i] / m, 1.6)) * (H - 6)) / 1.26;
    g.fillRect(i * bw, H - v, bw - 0.4, v);
  }
  g.fillStyle = 'rgba(255,90,70,.9)';
  if (h[63] > n * 0.004) g.fillRect(W - 4, 0, 4, H);
  g.fillStyle = 'rgba(80,160,255,.9)';
  if (h[0] > n * 0.004) g.fillRect(0, 0, 4, H);
}
