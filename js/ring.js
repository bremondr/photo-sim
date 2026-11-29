import { setFocal } from './controls.js';
import { S } from './state.js';
import { $ } from './util.js';

export const ring = $('#ring');
const FT = [24, 28, 35, 50, 70, 85, 100, 135, 200];
const KR = 230;
export function drawRing() {
  const g = ring.getContext('2d'),
    r = ring.getBoundingClientRect(),
    d = Math.min(window.devicePixelRatio || 1, 2),
    W = r.width,
    H = r.height;
  if (!W) return;
  if (ring.width !== Math.round(W * d)) {
    ring.width = Math.round(W * d);
    ring.height = Math.round(H * d);
  }
  g.setTransform(d, 0, 0, d, 0, 0);
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#3a3b41');
  gr.addColorStop(0.5, '#2a2b30');
  gr.addColorStop(1, '#1c1d20');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  const lf = Math.log(S.f),
    xOf = f => W / 2 + (Math.log(f) - lf) * KR;
  // knurl
  g.strokeStyle = 'rgba(255,255,255,.07)';
  g.lineWidth = 1;
  const off = (((-lf * KR) % 5) + 5) % 5;
  for (let x = off; x < W; x += 5) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  for (let f = 24; f <= 200; f += f < 50 ? 2 : f < 100 ? 5 : 10) {
    const x = xOf(f);
    if (x < -4 || x > W + 4) continue;
    const big = FT.includes(f);
    g.strokeStyle = big ? '#e4e4ea' : '#8b8c94';
    g.lineWidth = big ? 1.8 : 1;
    g.beginPath();
    g.moveTo(x, H);
    g.lineTo(x, H - (big ? 14 : 8));
    g.stroke();
  }
  g.fillStyle = '#d8d8de';
  g.font = '600 11px ui-monospace,Menlo,monospace';
  g.textAlign = 'center';
  for (const f of FT) {
    const x = xOf(f);
    if (x > 8 && x < W - 8) g.fillText(f, x, 16);
  }
  g.fillStyle = '#ff4d3d';
  g.fillRect(W / 2 - 1.5, 0, 3, H);
}
let rdrag = null;
ring.addEventListener('pointerdown', e => {
  ring.setPointerCapture(e.pointerId);
  rdrag = { x: e.clientX, lf: Math.log(S.f) };
});
ring.addEventListener('pointermove', e => {
  if (!rdrag) return;
  setFocal(Math.exp(rdrag.lf - (e.clientX - rdrag.x) / KR));
});
ring.addEventListener('pointerup', () => (rdrag = null));
ring.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    setFocal(S.f * Math.exp(-e.deltaY * 0.0012));
  },
  { passive: false }
);
ring.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') {
    setFocal(S.f + 1);
    e.preventDefault();
  }
  if (e.key === 'ArrowLeft') {
    setFocal(S.f - 1);
    e.preventDefault();
  }
});
