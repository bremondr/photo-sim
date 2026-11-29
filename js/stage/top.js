import { css } from '../colour.js';
import { dofLimits } from '../compose.js';
import { T } from '../i18n.js';
import { paintShadows } from '../render/shadows.js';
import { SC, sceneObjs } from '../scenes.js';
import { SH, SW, TX, TZ, sunPos, topScale } from './view.js';
import { PATH_W, S, camYaw, focusDist, groundK, loc2w, pathX, subjT } from '../state.js';
import { fmtM } from '../ui.js';

export function drawTop(g) {
  const sc = SC(),
    s = topScale();
  const kT = groundK(sc),
    gm = [0, 1, 2].map(i => (sc.gnd[0][i] * 0.35 + sc.gnd[1][i] * 0.65) * kT);
  g.fillStyle = css(gm);
  g.fillRect(0, 0, SW, SH);
  const dark = 0.3 * gm[0] + 0.59 * gm[1] + 0.11 * gm[2] < 110,
    ink = dark ? '255,255,255' : '0,0,0';
  if (sc.path) {
    const pc = sc.path.map(v => v * kT);
    g.fillStyle = css(pc);
    if (sc.curve) {
      g.beginPath();
      for (let z = -4; z <= 70; z += 1) g[z > -4 ? 'lineTo' : 'moveTo'](TX(pathX(sc, z) - PATH_W), TZ(z));
      for (let z = 70; z >= -4; z -= 1) g.lineTo(TX(pathX(sc, z) + PATH_W), TZ(z));
      g.closePath();
      g.fill();
    } else g.fillRect(TX(-PATH_W), 0, 2 * PATH_W * s, SH);
  }
  g.strokeStyle = `rgba(${ink},.09)`;
  g.lineWidth = 1;
  g.fillStyle = `rgba(${ink},.45)`;
  g.font = '11px system-ui';
  for (let z = 0; z <= 40; z += 5) {
    const y = TZ(z);
    if (y < 0) break;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(SW, y);
    g.stroke();
    g.fillText(z + ' m', 6, y - 3);
  }
  g.beginPath();
  g.moveTo(SW / 2, 0);
  g.lineTo(SW / 2, SH);
  g.stroke();
  const f = S.f,
    cam = S.cam,
    al = Math.atan(18 / f),
    yaw = camYaw();
  const barrel = 0.5 + f * 0.0125,
    tip = 0.35 + barrel,
    zTop = 70,
    tn = Math.tan(al);
  const dl = dofLimits(),
    zn = dl.near,
    zf = isFinite(dl.far) ? dl.far : zTop + 5,
    fz = focusDist();
  const L2 = z => -z * s;
  g.save();
  g.translate(TX(cam.x), TZ(cam.z));
  g.rotate(yaw);
  const wedge = () => {
    g.beginPath();
    g.moveTo(0, L2(tip));
    g.lineTo(-tn * (zTop - tip) * s, L2(zTop));
    g.lineTo(tn * (zTop - tip) * s, L2(zTop));
    g.closePath();
  };
  wedge();
  g.fillStyle = 'rgba(60,110,210,.12)';
  g.fill();
  g.strokeStyle = 'rgba(60,110,210,.5)';
  g.lineWidth = 1;
  g.stroke();
  g.save();
  wedge();
  g.clip();
  g.fillStyle = 'rgba(46,170,100,.28)';
  g.fillRect(-4000, L2(Math.min(zf, zTop)), 8000, L2(zn) - L2(Math.min(zf, zTop)));
  g.setLineDash([5, 4]);
  g.strokeStyle = 'rgba(30,120,70,.9)';
  g.lineWidth = 1.5;
  for (const z of [zn, zf]) {
    if (z > zTop) continue;
    g.beginPath();
    g.moveTo(-4000, L2(z));
    g.lineTo(4000, L2(z));
    g.stroke();
  }
  g.setLineDash([]);
  g.strokeStyle = 'rgba(20,80,50,.9)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-tn * (fz - tip) * s, L2(fz));
  g.lineTo(tn * (fz - tip) * s, L2(fz));
  g.stroke();
  g.restore();
  g.restore();
  {
    const mid = isFinite(dl.far) ? (zn + zf) / 2 : zn + 2,
      w = loc2w(tn * mid + 1.2, mid);
    g.fillStyle = 'rgba(20,90,55,.95)';
    g.font = '600 12px system-ui';
    g.fillText(`${T('inFocus')} ${fmtM(dl.near)}–${fmtM(dl.far)} m`, TX(w[0]), TZ(w[1]));
  }
  paintShadows(g, SW, SH, (X, Z) => [TX(X), TZ(Z)], sceneObjs(sc), { t: subjT(), x: S.subj.x, z: S.subj.z });
  /* objects */
  for (const o of sceneObjs(sc)) {
    const y = TZ(o.z);
    if (y < -30 || y > SH + 30) continue;
    const x = TX(o.x);
    if (o.t === 'tree') {
      g.fillStyle = 'rgba(50,120,60,.85)';
      g.beginPath();
      g.arc(x, y, o.r * s * 0.8, 0, 6.3);
      g.fill();
      g.fillStyle = '#4a3a2a';
      g.beginPath();
      g.arc(x, y, 3, 0, 6.3);
      g.fill();
    } else if (o.t === 'bush') {
      g.fillStyle = o.fl ? 'rgba(220,100,140,.9)' : 'rgba(70,140,70,.9)';
      g.beginPath();
      g.ellipse(x, y, (o.w * s) / 2, o.w * s * 0.3, 0, 0, 6.3);
      g.fill();
    } else if (o.t === 'building') {
      const w = o.w * s,
        d = Math.min(o.w * 0.7, 10) * s,
        c = o.col;
      g.fillStyle = `rgb(${(c[0] * 0.8) | 0},${(c[1] * 0.8) | 0},${(c[2] * 0.8) | 0})`;
      g.fillRect(x - w / 2, y, w, d);
      g.strokeStyle = 'rgba(0,0,0,.35)';
      g.lineWidth = 1;
      g.strokeRect(x - w / 2, y, w, d);
    } else if (o.t === 'backdrop') {
      const w = o.w * s;
      g.fillStyle = 'rgba(250,249,246,.95)';
      g.fillRect(x - w / 2, y - 2, w, 5);
      g.strokeStyle = 'rgba(0,0,0,.25)';
      g.strokeRect(x - w / 2, y - 2, w, 5);
    } else if (o.t === 'lamp' || o.t === 'bulb' || o.t === 'softbox' || o.t === 'neon') {
      g.fillStyle = o.t === 'lamp' && !o.on ? '#555' : '#ffd34d';
      g.beginPath();
      g.arc(x, y, 4, 0, 6.3);
      g.fill();
    } else if (o.t === 'bench' || o.t === 'stool' || o.t === 'plant' || o.t === 'cartail') {
      g.fillStyle = 'rgba(110,80,50,.9)';
      g.fillRect(x - 6, y - 3, 12, 6);
    }
  }
  /* sun */
  const sp = sunPos(),
    sx = TX(sp.x),
    sy = TZ(sp.z);
  g.strokeStyle = 'rgba(240,170,20,.7)';
  g.setLineDash([4, 4]);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(sx, sy);
  g.lineTo(TX(0), TZ(11));
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = '#ffc933';
  g.strokeStyle = '#d98f00';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(sx, sy, 13, 0, 6.3);
  g.fill();
  g.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    g.beginPath();
    g.moveTo(sx + Math.cos(a) * 17, sy + Math.sin(a) * 17);
    g.lineTo(sx + Math.cos(a) * 23, sy + Math.sin(a) * 23);
    g.stroke();
  }
  g.fillStyle = 'rgba(80,50,0,.8)';
  g.font = '11px system-ui';
  g.fillText(T('sunLbl'), sx + 28, sy + 4);
  /* subject */
  const jx = TX(S.subj.x),
    jy = TZ(S.subj.z);
  g.fillStyle = '#e8643c';
  g.strokeStyle = '#fff';
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(jx, jy, 0.55 * s + 3, 0, 6.3);
  g.fill();
  g.stroke();
  if (S.moving) {
    g.strokeStyle = '#e8643c';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(jx + 0.8 * s + 6, jy);
    g.lineTo(jx + 1.9 * s + 6, jy);
    g.lineTo(jx + 1.5 * s + 6, jy - 5);
    g.moveTo(jx + 1.9 * s + 6, jy);
    g.lineTo(jx + 1.5 * s + 6, jy + 5);
    g.stroke();
  }
  g.fillStyle = 'rgba(0,0,0,.65)';
  g.font = '11px system-ui';
  g.fillText(T(subjT()), jx - 34, jy + 0.55 * s + 17);
  if (S.focus.mode === 'subj') {
    g.strokeStyle = '#2fe68a';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(jx, jy, 0.55 * s + 8, 0, 6.3);
    g.stroke();
  }
  /* camera */
  g.save();
  g.translate(TX(cam.x), TZ(cam.z));
  g.rotate(yaw);
  const kx = 0,
    ky = 0;
  g.fillStyle = '#2a2b2f';
  g.strokeStyle = '#000';
  g.lineWidth = 1.5;
  g.beginPath();
  g.roundRect(kx - 0.55 * s, ky - 0.2 * s, 1.1 * s, 0.7 * s, 3);
  g.fill();
  g.stroke();
  g.fillStyle = '#3a3b41';
  g.beginPath();
  g.roundRect(kx - 0.3 * s, ky - (0.35 + barrel) * s, 0.6 * s, (0.2 + barrel) * s + 2, 2);
  g.fill();
  g.stroke();
  g.strokeStyle = '#777';
  g.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const yy = ky - (0.15 + (barrel * i) / 6) * s;
    g.beginPath();
    g.moveTo(kx - 0.3 * s, yy);
    g.lineTo(kx + 0.3 * s, yy);
    g.stroke();
  }
  g.fillStyle = '#8fb4ff';
  g.fillRect(kx - 0.24 * s, ky - (0.35 + barrel) * s, 0.48 * s, 2.5);
  g.restore();
  g.fillStyle = 'rgba(0,0,0,.65)';
  g.font = '11px system-ui';
  g.fillText(T('cc') + ' · ' + f + ' mm', TX(cam.x) + 0.9 * s, TZ(cam.z) + 0.5 * s);
}
