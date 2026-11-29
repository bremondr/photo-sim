import { zOf } from './colour.js';
import { compose, dofLimits, outImg } from './compose.js';
import { T } from './i18n.js';
import { fmtSh } from './lists.js';
import { loopState } from './loop.js';
import { build } from './render/build.js';
import { rt } from './runtime.js';
import { EVcam, EVscene, S, focusDist, subjDepth, subjT, subjV } from './state.js';
import { fmtM } from './ui.js';
import { $ } from './util.js';

export const shot = { n: 0, frozen: false, show: false, base: null, baseN: null, vsN: null, items: [], res: null };
export const snap = () => ({
  N: S.N,
  t: S.t,
  iso: S.iso,
  f: S.f,
  wb: S.wb,
  lightEV: S.lightEV,
  lightK: S.lightK,
  d: focusDist()
});
const fill = (tpl, o) => tpl.replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));
const fmtV = v => '' + Math.round(Math.abs(v) * 10) / 10;
const fmtX = r => (r >= 10 ? '' + Math.round(r) : '' + Math.round(r * 10) / 10);
const sgnEV = v => (v >= 0 ? '+' : '−') + fmtV(v);
export function explainItems(a, b) {
  const it = [],
    lg = Math.log2,
    sid = subjT();
  const subj = () => T(sid === 'model' ? 'sModel' : 'sCyclist'),
    cmF = cm => (cm < 10 ? Math.round(cm * 10) / 10 : Math.round(cm));
  const add = (mag, chip, text, hl) => it.push({ mag, chip, text, hl });
  const wid = d => (isFinite(d.far) ? d.far - d.near : 1e9);
  if (a.N !== b.N) {
    const st = lg((a.N * a.N) / (b.N * b.N)),
      da = dofLimits(a.N, a.f, a.d),
      db = dofLimits(b.N, b.f, b.d);
    add(
      Math.abs(st),
      () => T('dAp') + ' f/' + a.N + ' → f/' + b.N,
      () =>
        fill(T('sAp'), {
          N: b.N,
          lt: T(st >= 0 ? 'wMore' : 'wLess'),
          v: fmtV(st),
          dz: T(wid(db) > wid(da) ? 'wLongerZ' : 'wShorterZ'),
          near: fmtM(db.near),
          far: fmtM(db.far)
        }),
      'dof'
    );
  }
  if (a.t !== b.t) {
    const st = lg(b.t / a.t),
      r = Math.max(b.t / a.t, a.t / b.t),
      mv = S.moving,
      cm = subjV() * b.t * 100,
      Lm = mv ? (subjV() * b.t * 20 * b.f) / subjDepth() : 0,
      Ls = S.handheld ? Math.min(b.f * 0.12 * b.t * 20, 60) : 0;
    add(
      Math.abs(st),
      () => T('dSh') + ' ' + fmtSh(a.t) + ' → ' + fmtSh(b.t),
      () => {
        let txt = fill(T('sSh'), {
          t: fmtSh(b.t),
          r: fmtX(r),
          lg: T(st > 0 ? 'wLonger' : 'wShorter'),
          lt: T(st > 0 ? 'wMore' : 'wLess'),
          v: fmtV(st)
        });
        if (mv) txt += fill(T(Lm >= 1.3 ? 'sShBlur' : 'sShSharp'), { s: subj(), d: cmF(cm) });
        if (Ls >= 1.3) txt += T('sShShake');
        return txt;
      },
      (mv && Lm >= 1.3) || Ls >= 1.3 ? 'blur' : null
    );
  }
  if (a.iso !== b.iso) {
    const st = lg(b.iso / a.iso),
      r = Math.max(b.iso / a.iso, a.iso / b.iso);
    add(
      Math.abs(st),
      () => 'ISO ' + a.iso + ' → ' + b.iso,
      () =>
        fill(T(st > 0 ? 'sIsoUp' : 'sIsoDown'), {
          n: b.iso,
          r: fmtX(r),
          v: fmtV(st),
          bd: T(st > 0 ? 'wBrighter' : 'wDarker'),
          nz: T(st > 0 ? 'wHigher' : 'wLower')
        }),
      b.iso >= 800 ? 'noise' : null
    );
  }
  if (a.f !== b.f) {
    const fov = Math.round((2 * Math.atan(18 / b.f) * 180) / Math.PI),
      up = b.f > a.f;
    add(
      Math.abs(lg(b.f / a.f)),
      () => T('dZoom') + ' ' + a.f + ' → ' + b.f + ' mm',
      () =>
        fill(T('sZoom'), {
          f: b.f,
          a: fov,
          s: subj(),
          cf: T(up ? 'wCloser' : 'wFarther'),
          bl: T(up ? 'wMoreBl' : 'wLessBl')
        }),
      'dof'
    );
  }
  if (a.wb !== b.wb) {
    const near = Math.abs(b.wb - b.lightK) < 300;
    add(
      Math.abs(b.wb - a.wb) / 1500,
      () => T('dWb') + ' ' + a.wb + ' → ' + b.wb + ' K',
      () =>
        near
          ? fill(T('sWbMatch'), { K: b.wb, L: b.lightK })
          : fill(T('sWb'), { K: b.wb, L: b.lightK, w: T(b.wb < b.lightK ? 'wBluer' : 'wWarmer') }),
      null
    );
  }
  if (a.lightEV !== b.lightEV) {
    const dl = b.lightEV - a.lightEV,
      dEV = EVscene() - EVcam();
    add(
      Math.abs(dl),
      () => T('dLight') + ' ' + sgnEV(a.lightEV) + ' → ' + sgnEV(b.lightEV) + ' EV',
      () => fill(T('sLight'), { x: sgnEV(dl), bd: T(dl > 0 ? 'wBrighter' : 'wDarker'), y: sgnEV(dEV) }),
      null
    );
  }
  if (a.lightK !== b.lightK) {
    add(
      Math.abs(b.lightK - a.lightK) / 1500,
      () => T('dLightK') + ' ' + a.lightK + ' → ' + b.lightK + ' K',
      () => fill(T('sLightK'), { K: b.lightK, wc: T(b.lightK < a.lightK ? 'wWarmer' : 'wCooler') }),
      null
    );
  }
  return it.sort((p, q) => q.mag - p.mag);
}
function resultItem() {
  const dEV = EVscene() - EVcam(),
    e = Math.abs(dEV);
  if (e < 0.4) return { text: () => T('rOk'), hl: null };
  return { text: () => fill(T(dEV > 0 ? 'rOver' : 'rUnder'), { v: fmtV(e) }), hl: dEV > 0 ? 'clip' : 'dark' };
}
export function shoot() {
  build(false);
  compose();
  loopState.geo = false;
  loopState.full = false;
  loopState.comp = false;
  const now = snap(),
    prev = shot.base || now;
  shot.items = explainItems(prev, now);
  shot.res = resultItem();
  shot.n++;
  shot.vsN = shot.baseN;
  shot.base = now;
  shot.baseN = shot.n;
  shot.frozen = true;
  shot.show = false;
  try {
    $('#lcd').animate([{ filter: 'brightness(2.4)' }, { filter: 'none' }], { duration: 180 });
  } catch (e) {}
  renderExplain();
  drawHl();
}
export function unfreeze() {
  if (!shot.frozen) return;
  shot.frozen = false;
  shot.show = false;
  renderExplain();
  drawHl();
}
const hlList = () => [...shot.items, shot.res].filter(x => x && x.hl);
export function renderExplain() {
  const body = $('#exBody'),
    btn = $('#exShow'),
    mk = (tag, cls, txt) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      e.textContent = txt;
      return e;
    };
  body.textContent = '';
  body.classList.toggle('dim', !shot.frozen && shot.n > 0);
  if (!shot.n) body.appendChild(mk('p', 'exempty', T('exEmpty')));
  else {
    if (!shot.items.length) body.appendChild(mk('p', 'exempty', T('exNone')));
    for (const x of shot.items) {
      const r = mk('div', 'exrow', '');
      r.appendChild(mk('span', 'exchip', x.chip()));
      r.appendChild(mk('p', '', x.text()));
      body.appendChild(r);
    }
    const r = mk('div', 'exrow res', '');
    r.appendChild(mk('p', '', shot.res.text()));
    body.appendChild(r);
  }
  $('#exStat').textContent = !shot.n
    ? ''
    : shot.frozen
      ? shot.vsN
        ? fill(T('exVs'), { n: shot.n, m: shot.vsN })
        : fill(T('exVsBase'), { n: shot.n })
      : fill(T('exEarlier'), { n: shot.n });
  const can = shot.frozen && hlList().length > 0;
  btn.disabled = !can;
  btn.textContent = T(shot.show ? 'exHide' : 'exShow');
  $('#exHint').textContent = shot.frozen ? (can ? T('exHint') : T('exNoMark')) : '';
  const bd = $('#shotBadge');
  bd.style.display = shot.frozen ? 'block' : 'none';
  bd.textContent = fill(T('exFrozen'), { n: shot.n });
  $('#shutterBtn').setAttribute('aria-label', T('takeShot'));
}
export function drawHl() {
  const cv = $('#hl'),
    g = cv.getContext('2d'),
    Wd = cv.width,
    Hd = cv.height;
  g.clearRect(0, 0, Wd, Hd);
  const C = rt.cache;
  if (!C || !shot.frozen || !shot.show) return;
  const l = hlList();
  if (!l.length) return;
  const type = l[0].hl,
    k = Wd / C.W;
  const pill = (x, y, txt, bg, fg) => {
    g.font = '700 22px ui-monospace,Menlo,monospace';
    const w = g.measureText(txt).width + 16;
    g.fillStyle = bg;
    g.fillRect(x, y, w, 32);
    g.fillStyle = fg;
    g.textBaseline = 'middle';
    g.fillText(txt, x + 8, y + 17);
  };
  g.setLineDash([12, 8]);
  g.lineWidth = 4;
  if (type === 'blur') {
    const L0 = C.layers[0],
      d = L0.d;
    let x0 = C.W,
      x1 = -1,
      y0 = C.H,
      y1 = -1;
    for (let i = 0; i < C.n; i++) {
      if (d[i * 4 + 3] > 0.1) {
        const x = i % C.W,
          y = (i / C.W) | 0;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const Lm = S.moving ? Math.min((subjV() * S.t * C.fpx) / L0.z, C.W * 0.3) : 0,
      Ls = S.handheld ? Math.min((S.f * 0.12 * S.t * C.W) / 36, (60 * C.W) / 720) : 0;
    g.strokeStyle = '#ff9a1f';
    if (Lm >= 1.3 && x1 >= 0) {
      g.strokeRect((x0 - Lm / 2) * k, y0 * k, (x1 - x0 + Lm) * k, (y1 - y0) * k);
      const cm = subjV() * S.t * 100;
      pill(
        (x0 - Lm / 2) * k,
        Math.max(2, y0 * k - 38),
        fill(T('hlBlur'), { d: cm < 10 ? Math.round(cm * 10) / 10 : Math.round(cm), px: Math.round(Lm * k) }),
        '#ff9a1f',
        '#111'
      );
    } else {
      g.strokeRect(6, 6, Wd - 12, Hd - 12);
      pill(12, 44, fill(T('hlShake'), { px: Math.round(Ls * k) }), '#ff9a1f', '#111');
    }
  } else if (type === 'clip' || type === 'dark') {
    const od = outImg.data,
      off = document.createElement('canvas');
    off.width = C.W;
    off.height = C.H;
    const og = off.getContext('2d'),
      mk = og.createImageData(C.W, C.H),
      m = mk.data;
    let cnt = 0;
    const cl = type === 'clip';
    for (let i = 0, p = 0; i < C.n; i++, p += 4) {
      const hi = Math.max(od[p], od[p + 1], od[p + 2]);
      if (cl ? hi >= 250 : hi <= 6) {
        m[p] = cl ? 214 : 70;
        m[p + 1] = cl ? 69 : 150;
        m[p + 2] = cl ? 69 : 255;
        m[p + 3] = 150;
        cnt++;
      }
    }
    og.putImageData(mk, 0, 0);
    g.drawImage(off, 0, 0, Wd, Hd);
    pill(
      12,
      44,
      fill(T(cl ? 'hlClip' : 'hlDark'), { p: Math.round((cnt / C.n) * 100) }),
      cl ? '#d64545' : '#2f6fed',
      '#fff'
    );
  } else if (type === 'noise') {
    const sw = 60,
      sh = 40,
      sx = Math.round(0.06 * Wd),
      sy = Math.round(0.66 * Hd);
    g.imageSmoothingEnabled = false;
    g.drawImage(
      $('#lcd'),
      (sx * C.W) / Wd,
      (sy * C.H) / Hd,
      (sw * C.W) / Wd,
      (sh * C.H) / Hd,
      8,
      Hd - 8 - 160,
      240,
      160
    );
    g.setLineDash([]);
    g.strokeStyle = '#fff';
    g.lineWidth = 4;
    g.strokeRect(8, Hd - 8 - 160, 240, 160);
    g.strokeRect(sx, sy, sw, sh);
    pill(8, Hd - 8 - 160 - 38, T('hlNoise'), '#fff', '#111');
  } else if (type === 'dof') {
    const dl = dofLimits(),
      zt = new Float32Array(256);
    for (let v = 0; v < 256; v++) zt[v] = zOf(v);
    const off = document.createElement('canvas');
    off.width = C.W;
    off.height = C.H;
    const og = off.getContext('2d'),
      mk = og.createImageData(C.W, C.H),
      m = mk.data;
    for (let i = 0; i < C.n; i++) {
      let z = zt[C.Zb[i]];
      for (const L of C.layers) if (L.d[i * 4 + 3] > 0.1) z = L.z;
      if (z >= dl.near && z <= dl.far) {
        const p = i * 4;
        m[p] = 46;
        m[p + 1] = 200;
        m[p + 2] = 110;
        m[p + 3] = 95;
      }
    }
    og.putImageData(mk, 0, 0);
    g.drawImage(off, 0, 0, Wd, Hd);
    pill(12, 44, fill(T('hlDof'), { a: fmtM(dl.near), b: fmtM(dl.far) }), '#2ec86e', '#06210f');
  }
  g.setLineDash([]);
}
$('#shutterBtn').addEventListener('click', shoot);
$('#exShow').addEventListener('click', () => {
  if ($('#exShow').disabled) return;
  shot.show = !shot.show;
  renderExplain();
  drawHl();
});
