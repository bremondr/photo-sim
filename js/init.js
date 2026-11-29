import './interactions.js'; // registers the stage and camera-screen handlers (drag, tap to focus, zoom); nothing else imports it
import { drawCompass } from './compass.js';
import './interactions.js'; // registers the stage and camera-picture pointer listeners on load (nothing else imports it)
import { compose, dofLimits, info } from './compose.js';
import { buildChips, setFocal, setScene } from './controls.js';
import { explainItems, renderExplain, shoot, shot, snap } from './explain.js';
import { openFeedback } from './feedback.js';
import { APS, ISOS, SHS, fmtSh } from './lists.js';
import { frame, invComp, invGeo, loopState } from './loop.js';
import { build } from './render/build.js';
import { drawRing, ring } from './ring.js';
import { rt } from './runtime.js';
import { CONDS, PLACES, SC, mkScene } from './scenes.js';
import { resizeStage, stage } from './stage/view.js';
import { S, autoExpose, syncExp } from './state.js';
import { $ } from './util.js';
import { makeWheel, syncKnobs } from './wheels.js';

rt.CUR = mkScene(S.place, S.cond);

function ticks() {
  const t = $('#meter .ticks');
  t.innerHTML = '';
  for (let i = 0; i <= 18; i++) {
    const b = document.createElement('i');
    if (i % 3 === 0) b.className = 'big';
    t.appendChild(b);
  }
}
ticks();
makeWheel(
  $('#kAp'),
  APS,
  () => S.ai,
  i => {
    S.ai = i;
    syncExp();
  },
  v => 'f/' + v
);
makeWheel(
  $('#kSh'),
  SHS,
  () => S.si,
  i => {
    S.si = i;
    syncExp();
  },
  fmtSh
);
makeWheel(
  $('#kIso'),
  ISOS,
  () => S.ii,
  i => {
    S.ii = i;
    syncExp();
  },
  v => v
);
document.documentElement.dataset.level = S.level;
S.sunAz = SC().az;
S.lightK = SC().K;
S.wb = SC().K;
$('#wb').value = S.wb;
$('#lightK').value = S.lightK;
autoExpose();
shot.base = snap();
buildChips();
syncKnobs();
renderExplain();
new ResizeObserver(() => {
  resizeStage();
  drawRing();
}).observe(stage);
new ResizeObserver(() => drawRing()).observe(ring);
window.addEventListener('resize', () => {
  resizeStage();
  drawRing();
});
resizeStage();
drawRing();
drawCompass();
build(false);
compose();
loopState.geo = false;
loopState.full = false;
loopState.comp = false;
requestAnimationFrame(frame);
window.__sim = {
  openFeedback,
  shot,
  shoot,
  explainItems,
  S,
  SC,
  setScene,
  PLACES,
  CONDS,
  build,
  compose,
  invGeo,
  invComp,
  setFocal,
  buildChips,
  autoExpose,
  syncKnobs,
  syncExp,
  dofLimits,
  info,
  get cache() {
    return rt.cache;
  },
  drawRing
};
