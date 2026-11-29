import { drawCompass } from './compass.js';
import { drawHl, renderExplain, shot, snap } from './explain.js';
import { T } from './i18n.js';
import { invComp, invGeo, loopState, toast } from './loop.js';
import { drawRing } from './ring.js';
import { rt } from './runtime.js';
import { PLACES, SC, mkScene } from './scenes.js';
import { S, autoExpose } from './state.js';
import { $, clamp } from './util.js';
import { syncKnobs } from './wheels.js';

export function setFocal(v) {
  S.f = Math.round(clamp(v, 24, 200));
  invGeo();
  drawRing();
}

/* scenes / chips */
export function setScene(place, cond) {
  S.place = place;
  S.cond = cond;
  rt.CUR = mkScene(place, cond);
  const s = SC();
  S.sunAz = s.az;
  S.lightK = s.K;
  S.wb = s.K;
  S.lightEV = 0;
  $('#wb').value = S.wb;
  $('#lightK').value = S.lightK;
  $('#lightEV').value = 0;
  autoExpose();
  shot.base = snap();
  shot.baseN = null;
  syncKnobs();
  buildChips();
  invGeo();
}
export function buildChips() {
  const sb = $('#scenes');
  sb.innerHTML = '';
  Object.keys(PLACES).forEach(pl => {
    const b = document.createElement('button');
    b.className = 'chip' + (pl === S.place ? ' on' : '');
    b.textContent = T('places')[pl];
    b.onclick = () => {
      const P = PLACES[pl];
      setScene(pl, P.conds.includes(S.cond) ? S.cond : P.conds[0]);
    };
    sb.appendChild(b);
  });
  const tb = $('#times');
  tb.innerHTML = '';
  const cl = PLACES[S.place].conds;
  tb.hidden = cl.length < 2;
  cl.forEach(c => {
    const b = document.createElement('button');
    b.className = 'chip' + (c === S.cond ? ' on' : '');
    b.textContent = T('conds')[c];
    b.onclick = () => setScene(S.place, c);
    tb.appendChild(b);
  });
  const v = $('#views');
  v.innerHTML = '';
  T('views').forEach((n, i) => {
    const id = ['top', 'above', 'eye'][i];
    const b = document.createElement('button');
    b.textContent = n;
    b.className = S.view === id ? 'on' : '';
    b.onclick = () => {
      S.view = id;
      buildChips();
      rt.stageDirty = true;
    };
    v.appendChild(b);
  });
  $('#shakeBtn').textContent = (S.handheld ? '🤲 ' : '📐 ') + T(S.handheld ? 'handheld' : 'tripod');
  $('#moveBtn').textContent =
    (S.moving ? (SC().subj === 'model' ? '🙂 ' : '🚴 ') : '🧍 ') + T(S.moving ? 'moving' : 'still');
  $('#lightBtn').textContent = T('lightBtn');
  $('#balHint').textContent = '· ' + T('balHint');
  $('#tapHint').textContent = T('tapFocus');
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = T(el.dataset.i18n);
  });
  document.querySelectorAll('[data-later]').forEach(b => {
    b.title = T('later');
    b.setAttribute('aria-disabled', 'true');
  });
}
$('#shakeBtn').onclick = () => {
  S.handheld = !S.handheld;
  buildChips();
  invComp();
};
$('#moveBtn').onclick = () => {
  S.moving = !S.moving;
  buildChips();
  invComp();
  rt.stageDirty = true;
};
$('#lightBtn').onclick = () => {
  const p = $('#lightPop');
  p.classList.toggle('open');
  $('#lightBtn').classList.toggle('on', p.classList.contains('open'));
  drawCompass();
};
$('#lightEV').oninput = e => {
  S.lightEV = +e.target.value;
  invComp();
};
$('#lightK').oninput = e => {
  S.lightK = +e.target.value;
  invGeo();
};
$('#wb').oninput = e => {
  S.wb = +e.target.value;
  invComp();
};
document.querySelectorAll('[data-later]').forEach(b => b.addEventListener('click', () => toast(T('later'))));
document.querySelectorAll('#langSeg button').forEach(
  b =>
    (b.onclick = () => {
      rt.lang = b.dataset.l;
      document.documentElement.lang = rt.lang;
      document.querySelectorAll('#langSeg button').forEach(x => x.classList.toggle('on', x === b));
      buildChips();
      loopState.comp = true;
      rt.stageDirty = true;
      renderExplain();
      drawHl();
    })
);
