import { zOf } from './colour.js';
import { drawCompass } from './compass.js';
import { setFocal } from './controls.js';
import { T } from './i18n.js';
import { invComp, invGeo, toast } from './loop.js';
import { rt } from './runtime.js';
import { SC, sceneObjs } from './scenes.js';
import { aboveHits } from './stage/above.js';
import { SH, SW, TX, TZ, scv, sunPos, topScale } from './stage/view.js';
import { S, dep, loc2w, subjDepth, subjT } from './state.js';
import { fmtM } from './ui.js';
import { $, clamp } from './util.js';

function setFocusAt(d, subj) {
  S.focus = subj ? { mode: 'subj', d } : { mode: 'dist', d };
  invComp();
  pulseFocus(d);
}
function pulseFocus(d) {
  const fb = $('#fbox');
  try {
    fb.animate(
      [
        { transform: 'translate(-50%,-50%) scale(2.1)', opacity: 0.2 },
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }
      ],
      { duration: 280, easing: 'ease-out' }
    );
  } catch (e) {}
  toast(T('focusAt') + fmtM(d) + ' m');
}

/* stage pointer */
let drag = null;
const pos = e => {
  const r = scv.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
};
scv.addEventListener('pointerdown', e => {
  scv.setPointerCapture(e.pointerId);
  const p = pos(e);
  drag = { moved: false, sx: p.x, sy: p.y, kind: null };
  if (S.view === 'top') {
    const s = topScale(),
      sp = sunPos(),
      h = (x, z, r) => Math.hypot(p.x - TX(x), p.y - TZ(z)) < r;
    if (h(sp.x, sp.z, 30)) drag.kind = 'sun';
    else if (h(S.subj.x, S.subj.z, 0.55 * s + 14)) drag.kind = 'subj';
    else if (
      h(S.cam.x, S.cam.z, 1.1 * s + 14) ||
      (() => {
        const w = loc2w(0, 0.6 + S.f * 0.0125);
        return h(w[0], w[1], 0.9 * s + 12);
      })()
    )
      drag.kind = 'cam';
    else drag.kind = 'tap';
  } else drag.kind = 'tapA';
});
scv.addEventListener('pointermove', e => {
  if (!drag) return;
  const p = pos(e);
  if (Math.hypot(p.x - drag.sx, p.y - drag.sy) > 4) drag.moved = true;
  if (!drag.moved) return;
  const s = topScale(),
    wx = (p.x - SW / 2) / s,
    wz = (SH - p.y) / s - 2.2;
  if (drag.kind === 'cam') {
    S.cam.x = clamp(wx, -8, 8);
    S.cam.z = clamp(wz, -1, Math.min(16, S.subj.z - 2.5));
    invGeo();
  } else if (drag.kind === 'subj') {
    S.subj.x = clamp(wx, -5, 5);
    S.subj.z = clamp(wz, Math.max(2, S.cam.z + 2.5), 24);
    invGeo();
  } else if (drag.kind === 'sun') {
    S.sunAz = (Math.atan2(wx, 11 - wz) * 180) / Math.PI;
    invGeo();
    drawCompass();
  }
});
scv.addEventListener('pointerup', e => {
  if (!drag) return;
  const p = pos(e);
  if (!drag.moved) {
    if (drag.kind === 'subj') {
      setFocusAt(subjDepth(), true);
    } else if (drag.kind === 'tap') {
      const s = topScale();
      let best = null,
        bd = 1e9;
      for (const o of sceneObjs(SC())) {
        const d = Math.hypot(p.x - TX(o.x), p.y - TZ(o.z));
        if (d < bd && d < (o.r ? o.r * s : 24) + 10) {
          bd = d;
          best = o;
        }
      }
      if (best && dep(best.x, best.z) > 0.7) setFocusAt(dep(best.x, best.z), false);
      else if (p.y < TZ(S.cam.z + 1)) {
        const wx = (p.x - SW / 2) / s,
          wz = (SH - p.y) / s - 2.2;
        setFocusAt(clamp(dep(wx, wz), 1, 60), false);
      }
    } else if (drag.kind === 'tapA') {
      let best = null,
        bd = 1e9;
      for (const h of aboveHits) {
        const d = Math.hypot(p.x - h.x, p.y - (h.y - h.u * 1.2));
        if (d < bd && d < Math.max(40, h.u * 1.5)) {
          bd = d;
          best = h;
        }
      }
      if (best) {
        if (best.o.t === subjT()) setFocusAt(subjDepth(), true);
        else setFocusAt(dep(best.o.x, best.o.z), false);
      }
    }
  }
  drag = null;
  rt.stageDirty = true;
});

function camTap(nx, ny) {
  if (nx < 0 || nx > 1 || ny < 0 || ny > 1 || !rt.cache) return;
  const C = rt.cache;
  const x = Math.floor(nx * (C.W - 1)),
    y = Math.floor(ny * (C.H - 1)),
    i = y * C.W + x;
  for (let k = C.layers.length - 1; k >= 0; k--) {
    const L = C.layers[k];
    if (L.d[i * 4 + 3] > 0.35) {
      S.fpt = { x: nx, y: ny };
      if (L.subj) setFocusAt(L.z, true);
      else setFocusAt(L.z, false);
      return;
    }
  }
  S.fpt = { x: nx, y: ny };
  setFocusAt(zOf(C.Zb[i]), false);
}
$('#lcd').addEventListener('pointerdown', e => {
  const r = e.currentTarget.getBoundingClientRect();
  camTap((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
});
$('#lcd').addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    setFocal(S.f * Math.exp(-e.deltaY * 0.0012));
  },
  { passive: false }
);
