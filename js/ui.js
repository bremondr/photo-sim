import { info } from './compose.js';
import { T } from './i18n.js';
import { fmtSh } from './lists.js';
import { rt } from './runtime.js';
import { EVcam, EVscene, S, subjDepth } from './state.js';
import { $, clamp } from './util.js';

export const fmtM = v => (!isFinite(v) ? '∞' : v < 10 ? v.toFixed(1) : v < 100 ? Math.round(v) + '' : '100+');
export function updateUI(dEV, dl) {
  $('#readout').textContent = `f/${S.N} · ${fmtSh(S.t)} · ISO ${S.iso} · ${S.f}mm`;
  const c = clamp(dEV, -3, 3);
  $('#caret').style.left = ((c + 3) / 6) * 100 + '%';
  const e = Math.abs(dEV);
  $('#mval').textContent = (dEV >= 0 ? '+' : '−') + Math.abs(dEV).toFixed(1) + ' EV';
  $('#caret').style.borderTopColor = e < 0.4 ? '#4cd37f' : dEV > 0 ? '#ff6b5a' : '#ffb347';
  const v = $('#verdict');
  v.className = e < 0.4 ? 'ok' : dEV > 0 ? 'over' : 'under';
  v.textContent = e < 0.4 ? T('ok') : T(dEV > 0 ? 'over' : 'under').replace('{x}', e.toFixed(1));
  {
    const th = -clamp(dEV, -3, 3) * 5,
      dy = 140 * Math.sin((th * Math.PI) / 180);
    $('#beam').style.transform = `rotate(${th}deg)`;
    $('#panL').style.transform = `translateY(${-dy}px)`;
    $('#panR').style.transform = `translateY(${dy}px)`;
  }
  $('#tL1').textContent = T('sceneLight');
  $('#tL2').textContent = 'EV ' + EVscene().toFixed(1);
  $('#tR1').textContent = T('camSet');
  $('#tR2').textContent = 'EV ' + EVcam().toFixed(1);
  $('#info').textContent =
    `${T('inFocus')} ${fmtM(dl.near)}–${fmtM(dl.far)} m · ${T('fov')} ${info.fov.toFixed(0)}° · f ${S.f} mm`;
  $('#wbTxt').textContent = S.wb + ' K';
  $('#fpill').textContent = S.f + ' mm';
  $('#lvTxt').textContent = (S.lightEV >= 0 ? '+' : '−') + Math.abs(S.lightEV).toFixed(1) + ' EV';
  $('#lkTxt').textContent = S.lightK + ' K';
  const a = ((S.sunAz % 360) + 360) % 360,
    dd = Math.min(a, 360 - a);
  $('#azTxt').textContent = T('az') + ': ' + (dd < 40 ? T('front') : dd < 130 ? T('side') : T('back'));
  placeFbox();
}
function placeFbox() {
  const fb = $('#fbox'),
    C = rt.cache;
  if (!C) return;
  let p = S.fpt;
  if (S.focus.mode === 'subj') {
    const sz = subjDepth();
    if (sz > 0.6) {
      const fx = 0.5;
      const fy = 0.5 + (((S.f / 36) * (1.5 - 1.0)) / sz) * (720 / 480);
      p = { x: fx, y: fy };
    }
  }
  fb.style.left = clamp(p.x, 0.03, 0.97) * 100 + '%';
  fb.style.top = clamp(p.y, 0.05, 0.95) * 100 + '%';
}
