import { rt } from '../runtime.js';
import { drawAbove } from './above.js';
import { drawTop } from './top.js';
import { S } from '../state.js';
import { $, clamp } from '../util.js';

export const stage = $('#stage'),
  scv = $('#stageCv');
export let sg = scv.getContext('2d'),
  SW = 0,
  SH = 0,
  dpr = 1;
export function resizeStage() {
  const r = stage.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  SW = r.width;
  SH = r.height;
  scv.width = Math.round(SW * dpr);
  scv.height = Math.round(SH * dpr);
  rt.stageDirty = true;
}
export const sunPos = () => {
  const a = (S.sunAz * Math.PI) / 180;
  return { x: 9.5 * Math.sin(a), z: 11 - 9.5 * Math.cos(a) };
};
export const topScale = () => clamp(SH / 28, 14, 30);
export const TX = x => SW / 2 + x * topScale(),
  TZ = z => SH - (z + 2.2) * topScale();

export function drawStage() {
  const g = sg;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (S.view === 'top') drawTop(g);
  else drawAbove(g, S.view);
}
