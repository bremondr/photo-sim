import { clamp } from './util.js';

export const LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  LUT[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
export const OETF = new Uint8Array(4097);
for (let i = 0; i <= 4096; i++) {
  const c = i / 4096;
  OETF[i] = Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055));
}
export function kRGB(K) {
  const t = K / 100;
  let r, g, b;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }
  const a = [r, g, b].map(v => LUT[Math.round(clamp(v, 1, 255))]);
  return [a[0] / a[1], 1, a[2] / a[1]];
}
export function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const css = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
export const gray = z => {
  const g = Math.round((255 * Math.log(clamp(z, 0.5, 4000) / 0.5)) / Math.log(8000));
  return `rgb(${g},${g},${g})`;
};
export const zOf = g => 0.5 * Math.exp((g / 255) * Math.log(8000));
