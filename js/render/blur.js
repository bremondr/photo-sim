/* buffers */
const cvPool = {};
export const mk = (n, w, h) => {
  let c = cvPool[n];
  if (!c) {
    c = cvPool[n] = document.createElement('canvas');
  }
  if (c.width !== w) c.width = w;
  if (c.height !== h) c.height = h;
  return c;
};
let buf = {};
export const fa = (n, len) => {
  let a = buf[n];
  if (!a || a.length !== len) a = buf[n] = new Float32Array(len);
  return a;
};
export const LV = [0, 2, 4, 8, 14, 24, 40, 64];

export function boxH(src, dst, W, H, ch, r, zero) {
  const n = 2 * r + 1;
  for (let y = 0; y < H; y++) {
    const row = y * W * ch;
    for (let c = 0; c < ch; c++) {
      let s = 0;
      for (let i = -r; i <= r; i++) {
        const x = i < 0 ? (zero ? -1 : 0) : i >= W ? (zero ? -1 : W - 1) : i;
        if (x >= 0) s += src[row + x * ch + c];
        else if (!zero) s += src[row + c];
      }
      for (let x = 0; x < W; x++) {
        dst[row + x * ch + c] = s / n;
        const xa = x + r + 1,
          xb = x - r;
        if (xa < W) s += src[row + xa * ch + c];
        else if (!zero) s += src[row + (W - 1) * ch + c];
        if (xb >= 0) s -= src[row + xb * ch + c];
        else if (!zero) s -= src[row + c];
      }
    }
  }
}
export function boxV(src, dst, W, H, ch, r, zero) {
  const n = 2 * r + 1,
    st = W * ch;
  for (let x = 0; x < W; x++)
    for (let c = 0; c < ch; c++) {
      const o = x * ch + c;
      let s = 0;
      for (let i = -r; i <= r; i++) {
        const y = i < 0 ? (zero ? -1 : 0) : i >= H ? (zero ? -1 : H - 1) : i;
        if (y >= 0) s += src[o + y * st];
        else if (!zero) s += src[o];
      }
      for (let y = 0; y < H; y++) {
        dst[o + y * st] = s / n;
        const ya = y + r + 1,
          yb = y - r;
        if (ya < H) s += src[o + ya * st];
        else if (!zero) s += src[o + (H - 1) * st];
        if (yb >= 0) s -= src[o + yb * st];
        else if (!zero) s -= src[o];
      }
    }
}
export const rad = w => Math.max(1, Math.round((w - 1) / 2));
// disc-ish blur, diameter D (px). src/dst/tmp: distinct arrays, result in returned array
export function blurD(a, b, W, H, ch, D, zero) {
  if (D < 1.3) return a;
  const w1 = rad(0.72 * D),
    w2 = rad(0.45 * D);
  boxH(a, b, W, H, ch, w1, zero);
  boxV(b, a, W, H, ch, w1, zero);
  boxH(a, b, W, H, ch, w2, zero);
  boxV(b, a, W, H, ch, w2, zero);
  return a;
}
