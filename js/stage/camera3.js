import { SW } from './view.js';
import { camYaw, loc2w } from '../state.js';
import { $ } from '../util.js';

/* the camera body drawn in the 3D stage views */
export function camera3(g, P3, cam, f) {
  const S3 = 3,
    hy = 1.5,
    yw = camYaw(),
    fx = Math.sin(yw),
    fz = Math.cos(yw),
    barrel = (0.05 + f * 0.0011) * S3;
  const top = P3(cam.x, hy - 0.2, cam.z),
    c0 = P3(cam.x, hy, cam.z);
  if (!c0) return;
  const fvv = SW * 0.95,
    u = fvv / c0[2];
  // tripod
  g.strokeStyle = '#222';
  g.lineWidth = 2.5;
  for (const l of [
    [-0.45, -0.3],
    [0.45, -0.3],
    [0, 0.45]
  ]) {
    const w = loc2w(l[0], l[1]),
      q = P3(w[0], 0, w[1]);
    if (q && top) {
      g.beginPath();
      g.moveTo(top[0], top[1]);
      g.lineTo(q[0], q[1]);
      g.stroke();
    }
  }
  const bw = 0.5 * S3 * 0.55 * u,
    bh = 0.34 * S3 * 0.55 * u;
  // lens barrel runs away from the viewer: draw it first, the body covers its start
  const front = P3(cam.x + fx * barrel * 0.55, hy, cam.z + fz * barrel * 0.55),
    fr = front || c0,
    fu = fvv / (front ? front[2] : c0[2]);
  const rb = 0.19 * S3 * 0.55 * u,
    rf = 0.19 * S3 * 0.55 * fu;
  g.fillStyle = '#3d3e45';
  g.strokeStyle = '#000';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(c0[0] - rb, c0[1]);
  g.lineTo(fr[0] - rf, fr[1]);
  g.lineTo(fr[0] + rf, fr[1]);
  g.lineTo(c0[0] + rb, c0[1]);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#16171a';
  g.beginPath();
  g.ellipse(fr[0], fr[1], rf, rf * 0.9, 0, 0, 6.3);
  g.fill();
  g.stroke();
  g.fillStyle = '#4b6aa8';
  g.beginPath();
  g.ellipse(fr[0], fr[1], rf * 0.6, rf * 0.54, 0, 0, 6.3);
  g.fill();
  // body seen from behind, with its screen facing the viewer
  g.fillStyle = '#2a2b2f';
  g.beginPath();
  g.roundRect(c0[0] - bw / 2, c0[1] - bh / 2, bw, bh, 5);
  g.fill();
  g.stroke();
  g.fillStyle = '#202125';
  g.fillRect(c0[0] - bw * 0.2, c0[1] - bh / 2 - bh * 0.1, bw * 0.4, bh * 0.12);
  const sw = bw * 0.86,
    sh = Math.min(bh * 0.84, sw / 1.5),
    sx = c0[0] - sw / 2,
    sy = c0[1] - sh / 2;
  const l = $('#lcd');
  if (l && l.width) {
    g.imageSmoothingQuality = 'high';
    g.drawImage(l, sx, sy, sw, sh);
  }
  g.strokeStyle = '#0a0a0b';
  g.lineWidth = 1.5;
  g.strokeRect(sx, sy, sw, sh);
  g.fillStyle = '#fff';
  g.font = '600 11px system-ui';
  g.fillText(f + ' mm', c0[0] + bw / 2 + 8, c0[1] + 4);
}
