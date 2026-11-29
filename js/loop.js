import { compose } from './compose.js';
import { unfreeze } from './explain.js';
import { build } from './render/build.js';
import { rt } from './runtime.js';
import { drawStage } from './stage/view.js';
import { $ } from './util.js';

export const loopState = { geo: true, comp: true, full: true, last: 0 };
export const invGeo = () => {
  unfreeze();
  loopState.geo = true;
  loopState.last = performance.now();
};
export const invComp = () => {
  unfreeze();
  loopState.comp = true;
};
export function frame(now) {
  if (loopState.geo) {
    build(true);
    loopState.geo = false;
    loopState.comp = true;
    loopState.full = true;
  } else if (loopState.full && now - loopState.last > 240) {
    build(false);
    loopState.full = false;
    loopState.comp = true;
  }
  if (loopState.comp) {
    compose();
    loopState.comp = false;
    rt.stageDirty = true;
  }
  if (rt.stageDirty) {
    drawStage();
    rt.stageDirty = false;
  }
  requestAnimationFrame(frame);
}

export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.h);
  toast.h = setTimeout(() => t.classList.remove('show'), 1800);
}
