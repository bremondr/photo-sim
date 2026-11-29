import { T } from './i18n.js';
import { invGeo } from './loop.js';
import { rt } from './runtime.js';
import { S } from './state.js';
import { $ } from './util.js';

/* compass */
const cmp = $('#compass');
export function drawCompass() {
  const g = cmp.getContext('2d'),
    W = 168,
    c = 84;
  g.clearRect(0, 0, W, W);
  g.fillStyle = '#e9e6de';
  g.beginPath();
  g.arc(c, c, 76, 0, 6.3);
  g.fill();
  g.strokeStyle = '#bdb9ae';
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = '#6c6c72';
  g.font = '600 18px system-ui';
  g.textAlign = 'center';
  g.fillText('▲', c, 34);
  g.font = '11px system-ui';
  g.fillText(T('subjLbl'), c, 52);
  g.fillStyle = '#2a2b2f';
  g.fillRect(c - 9, c + 34, 18, 14);
  g.fillRect(c - 4, c + 26, 8, 10);
  const a = (S.sunAz * Math.PI) / 180,
    sx = c + Math.sin(a) * 58,
    sy = c + Math.cos(a) * 58;
  g.strokeStyle = 'rgba(240,170,20,.8)';
  g.setLineDash([5, 4]);
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(sx, sy);
  g.lineTo(c, c - 6);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = '#ffc933';
  g.strokeStyle = '#d98f00';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(sx, sy, 15, 0, 6.3);
  g.fill();
  g.stroke();
}
let cdrag = false;
const cmpSet = e => {
  const r = cmp.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2;
  S.sunAz = (Math.atan2(x, y) * 180) / Math.PI;
  drawCompass();
  invGeo();
  rt.stageDirty = true;
};
cmp.addEventListener('pointerdown', e => {
  cmp.setPointerCapture(e.pointerId);
  cdrag = true;
  cmpSet(e);
});
cmp.addEventListener('pointermove', e => {
  if (cdrag) cmpSet(e);
});
cmp.addEventListener('pointerup', () => (cdrag = false));
