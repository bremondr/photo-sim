// Mutable values that more than one module writes (an ES module import is read-only, so these live on one object).
export const rt = {
  lang: 'en',
  CUR: null,
  GRD: null,
  PM: 'c',
  PG: null,
  PZ: 1,
  PK: 1,
  HZ: 0,
  HC: [200, 200, 200],
  SUN: null,
  cache: null,
  stageDirty: true
};
