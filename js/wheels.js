import { T } from './i18n.js';
import { ISOS, SHS } from './lists.js';
import { invComp, toast } from './loop.js';
import { EVcam, EVscene, S, syncExp } from './state.js';
import { $, clamp } from './util.js';

const knobs = [];
export function syncKnobs() {
  knobs.forEach(k => k());
}

/* A horizontal strip like the zoom ring: drag sideways (left = higher index), tap left or right of the centre value, scroll, or use the arrow keys. */
export function makeWheel(el, list, getI, setI, fmt) {
  const H = 36,
    PX = 50;
  let pos = null;
  const draw = () => {
    const r = el.getBoundingClientRect(),
      W = r.width;
    if (!W) return;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    if (el.width !== Math.round(W * d) || el.height !== Math.round(H * d)) {
      el.width = Math.round(W * d);
      el.height = Math.round(H * d);
    }
    const g = el.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    const v = pos == null ? getI() : pos;
    g.clearRect(0, 0, W, H);
    g.save();
    g.beginPath();
    g.roundRect(0, 0, W, H, 8);
    g.clip();
    g.fillStyle = '#303137';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.08)';
    g.lineWidth = 1;
    const off = (((-v * PX) % 5) + 5) % 5;
    for (let x = off; x < W; x += 5) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,.07)';
    g.fillRect(W / 2 - PX / 2, 0, PX, H);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = Math.floor(v) - 3; i <= Math.ceil(v) + 3; i++) {
      if (i < 0 || i >= list.length) continue;
      const dd = i - v,
        ad = Math.abs(dd),
        x = W / 2 + dd * PX;
      if (x < -PX || x > W + PX) continue;
      g.globalAlpha = Math.max(0.15, 1 - ad * 0.45);
      g.fillStyle = ad < 0.5 ? '#fff' : '#c9c9d0';
      g.font = `${ad < 0.5 ? 700 : 600} ${ad < 0.5 ? 15 : 12}px ui-monospace,Menlo,monospace`;
      g.fillText(fmt(list[i]), x, H / 2);
    }
    g.globalAlpha = 1;
    const sh = g.createLinearGradient(0, 0, W, 0);
    sh.addColorStop(0, 'rgba(0,0,0,.6)');
    sh.addColorStop(0.25, 'rgba(0,0,0,0)');
    sh.addColorStop(0.75, 'rgba(0,0,0,0)');
    sh.addColorStop(1, 'rgba(0,0,0,.6)');
    g.fillStyle = sh;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#ff4d3d';
    g.fillRect(W / 2 - 1, 0, 2, 6);
    g.fillRect(W / 2 - 1, H - 6, 2, 6);
    g.restore();
    g.strokeStyle = '#4d4e56';
    g.lineWidth = 1.5;
    g.beginPath();
    g.roundRect(0.75, 0.75, W - 1.5, H - 1.5, 8);
    g.stroke();
    el.setAttribute('aria-valuetext', fmt(list[getI()]));
  };
  const step = n => {
    const i = clamp(getI() + n, 0, list.length - 1);
    if (i !== getI()) {
      setI(i);
      invComp();
    }
    draw();
  };
  let st = null;
  el.addEventListener('pointerdown', e => {
    el.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    st = { x: e.clientX, v: getI(), left: r.left, w: r.width, moved: false };
  });
  el.addEventListener('pointermove', e => {
    if (!st) return;
    const dx = e.clientX - st.x;
    if (Math.abs(dx) > 4) st.moved = true;
    if (!st.moved) return;
    pos = clamp(st.v - dx / PX, 0, list.length - 1);
    const i = Math.round(pos);
    if (i !== getI()) {
      setI(i);
      invComp();
    }
    draw();
  });
  el.addEventListener('pointerup', e => {
    if (st && !st.moved) {
      const x = e.clientX - st.left;
      if (x < st.w / 2 - PX / 2) step(-1);
      else if (x > st.w / 2 + PX / 2) step(1);
    }
    st = null;
    pos = null;
    draw();
  });
  el.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      step(e.deltaY < 0 ? 1 : -1);
    },
    { passive: false }
  );
  el.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      step(1);
      e.preventDefault();
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      step(-1);
      e.preventDefault();
    }
  });
  new ResizeObserver(draw).observe(el);
  knobs.push(draw);
  draw();
}

/* balance: one tap sets the shutter (then ISO if needed) so the meter reads 0 */
function balance() {
  const lg = Math.log2,
    ev = EVscene();
  const nearest = (list, v) => {
    let b = 0,
      bd = 1e9;
    list.forEach((x, i) => {
      const d = Math.abs(lg(x / v));
      if (d < bd) {
        bd = d;
        b = i;
      }
    });
    return b;
  };
  const need = (S.N * S.N) / Math.pow(2, ev + lg(S.iso / 100));
  if (need <= SHS[0] * 1.26 && need >= SHS[SHS.length - 1] / 1.26) S.si = nearest(SHS, need);
  else {
    const slow = need > SHS[0];
    S.si = slow ? 0 : SHS.length - 1;
    const t = SHS[S.si];
    S.ii = nearest(ISOS, 100 * Math.pow(2, lg((S.N * S.N) / t) - ev));
  }
  syncExp();
  syncKnobs();
  invComp();
  const d = Math.abs(ev - EVcam());
  toast(T(d < 0.4 ? 'balanced' : 'cantBalance'));
}
$('#scale').addEventListener('click', balance);
