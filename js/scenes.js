import { rt } from './runtime.js';
import { pathX } from './state.js';

/* A scene = PLACE (what stands where) + CONDITION (time of day / weather). SC() is the merged object. */
export const CONDS = {
  midday: {
    ev: 15,
    K: 5600,
    ds: 1,
    sky: [
      [85, 140, 224],
      [150, 196, 236]
    ],
    hazeL: 600,
    haze: [200, 222, 240],
    az: 32,
    ap: 5.6,
    iso: 100,
    clouds: 1,
    elev: 55,
    soft: 0.25
  },
  overcast: {
    ev: 12,
    K: 6500,
    ds: 0.15,
    sat: 0.75,
    tint: [0.96, 0.99, 1.04],
    sky: [
      [188, 195, 200],
      [232, 234, 230]
    ],
    hazeL: 420,
    haze: [214, 218, 216],
    az: 20,
    ap: 4,
    iso: 100,
    cloudy: 1,
    elev: 90,
    soft: 1.6
  },
  dusk: {
    ev: 8,
    K: 4200,
    ds: 0.6,
    sky: [
      [40, 52, 116],
      [252, 146, 86]
    ],
    hazeL: 380,
    haze: [232, 150, 110],
    az: 78,
    ap: 2.8,
    iso: 800,
    lamps: 1,
    elev: 10,
    soft: 0.7
  },
  night: {
    ev: 3,
    K: 3500,
    ds: 0.3,
    sky: [
      [6, 26, 38],
      [18, 64, 78]
    ],
    hazeL: 240,
    haze: [14, 44, 54],
    az: 22,
    ap: 2,
    iso: 3200,
    lamps: 1,
    stars: 1,
    elev: 40,
    soft: 1.2
  },
  lamp: {
    ev: 7,
    K: 2900,
    ds: 0.8,
    sky: [
      [226, 225, 222],
      [238, 237, 234]
    ],
    hazeL: 1e9,
    haze: [230, 229, 226],
    az: 42,
    ap: 2.8,
    iso: 400,
    elev: 50,
    soft: 1.1
  }
};
export const PLACES = {
  park: {
    conds: ['midday', 'overcast', 'dusk', 'night'],
    subj: 'cyclist',
    v: 5,
    grass: 1,
    hills: 1,
    shade: 1,
    curve: 0.012,
    look: {
      midday: {
        gnd: [
          [92, 138, 50],
          [150, 170, 68]
        ],
        path: [150, 156, 160]
      },
      overcast: {
        gnd: [
          [54, 112, 40],
          [104, 146, 56]
        ],
        path: [100, 98, 94]
      },
      dusk: {
        gnd: [
          [30, 42, 22],
          [72, 74, 40]
        ],
        path: [92, 86, 82],
        dim: 0.8
      },
      night: {
        gnd: [
          [14, 20, 14],
          [30, 38, 26]
        ],
        path: [40, 42, 46],
        dim: 0.38
      }
    }
  },
  street: {
    conds: ['midday', 'overcast', 'dusk', 'night'],
    subj: 'cyclist',
    v: 5,
    hills: 1,
    shade: 1,
    look: {
      midday: {
        gnd: [
          [98, 102, 110],
          [128, 134, 142]
        ],
        path: [104, 114, 126],
        sky: [
          [118, 152, 198],
          [196, 212, 226]
        ]
      },
      overcast: {
        gnd: [
          [84, 88, 94],
          [116, 120, 126]
        ],
        path: [104, 104, 108]
      },
      dusk: {
        gnd: [
          [58, 58, 68],
          [96, 84, 84]
        ],
        path: [100, 96, 98]
      },
      night: {
        gnd: [
          [16, 22, 26],
          [34, 44, 48]
        ],
        path: [28, 34, 38]
      }
    }
  },
  studio: {
    conds: ['lamp'],
    subj: 'model',
    v: 0.7,
    shade: 1,
    look: {
      lamp: {
        gnd: [
          [206, 204, 200],
          [228, 226, 222]
        ],
        path: null
      }
    }
  }
};

export function mkScene(place, cond) {
  const P = PLACES[place],
    C = CONDS[cond],
    L = P.look[cond];
  return {
    ...C,
    ...L,
    place,
    cond,
    subj: P.subj,
    v: P.v,
    grass: P.grass,
    hills: P.hills,
    shade: P.shade,
    curve: P.curve
  };
}
export const SC = () => rt.CUR;

export function sceneObjs(sc) {
  const place = sc.place,
    cond = sc.cond,
    on = sc.lamps ? 1 : 0;
  if (place === 'park') {
    return [
      { t: 'tree', x: -2.3, z: 13, h: 7, r: 2.1, seed: 1 },
      { t: 'tree', x: 2.6, z: 18.5, h: 8.5, r: 2.4, seed: 2 },
      { t: 'tree', x: -4.4, z: 25, h: 9, r: 3, seed: 3 },
      { t: 'tree', x: 8, z: 12, h: 7.5, r: 2.4, seed: 4 },
      { t: 'tree', x: -9, z: 10, h: 8, r: 2.7, seed: 5 },
      { t: 'tree', x: 10.5, z: 33, h: 10, r: 3.2, seed: 6 },
      { t: 'tree', x: -12, z: 30, h: 10, r: 3, seed: 7 },
      { t: 'bush', x: -3.3, z: 11, w: 2.6, h: 1.4, seed: 8 },
      { t: 'bush', x: 3.4, z: 14, w: 3, h: 1.5, seed: 9 },
      { t: 'lamp', x: 3.1, z: 10.5, h: 4.4, on: 0 },
      { t: 'bench', x: -1.8, z: 7, seed: 3 },
      ...Array.from({ length: 16 }, (_, i) => ({
        t: 'tree',
        x: -46 + i * 6.3 + (((i * 37) % 5) - 2),
        z: 62 + ((i * 53) % 11),
        h: 9 + ((i * 7) % 5),
        r: 3.4 + (i % 3) * 0.5,
        seed: 40 + i
      })).filter(o => Math.abs(o.x - pathX(sc, o.z)) > 4),
      { t: 'bush', x: -0.7, z: 3.2, w: 1.4, h: 0.95, seed: 21, fl: 1 },
      { t: 'bush', x: 0.95, z: 4.6, w: 1.2, h: 0.8, seed: 22, fl: 2 }
    ].map(o => (o.t === 'lamp' ? { ...o, on } : o));
  }
  if (place === 'studio') {
    return [
      { t: 'backdrop', x: 0, z: 17, w: 26, h: 9 },
      { t: 'softbox', x: -3.4, z: 11, h: 2.2 },
      { t: 'softbox', x: 3.6, z: 13, h: 2.2 },
      { t: 'reflector', x: -4.4, z: 11.5 },
      { t: 'plant', x: 4.6, z: 16, seed: 4, s: 1.2 },
      { t: 'stool', x: -2.3, z: 9.6 },
      { t: 'plant', x: -0.9, z: 3.4, seed: 5, s: 0.7 }
    ];
  }
  if (cond === 'night') {
    return [
      { t: 'building', x: -16, z: 90, w: 30, h: 50, col: [16, 30, 36], win: 'lit', lt: 0.84, seed: 31 },
      { t: 'building', x: 2, z: 100, w: 26, h: 70, col: [14, 26, 34], win: 'lit', lt: 0.84, seed: 32 },
      { t: 'building', x: 20, z: 85, w: 24, h: 42, col: [18, 30, 38], win: 'lit', lt: 0.84, seed: 33 },
      { t: 'building', x: -8, z: 40, w: 12, h: 26, col: [20, 36, 42], win: 'lit', lt: 0.84, seed: 34 },
      { t: 'building', x: 9, z: 34, w: 11, h: 20, col: [26, 34, 42], win: 'lit', lt: 0.84, seed: 35 },
      { t: 'lamp', x: 2.8, z: 6.5, h: 4.8, on: 1 },
      { t: 'lamp', x: -3, z: 11.5, h: 4.8, on: 1 },
      { t: 'lamp', x: 3.2, z: 19, h: 4.8, on: 1 },
      { t: 'lamp', x: -3.4, z: 27, h: 4.8, on: 1 },
      { t: 'lamp', x: 3.5, z: 36, h: 4.8, on: 1 },
      { t: 'neon', x: -5, z: 16, w: 2.6, h: 0.9, y: 3, col: [255, 44, 70] },
      { t: 'neon', x: 5.6, z: 23, w: 2.2, h: 0.8, y: 4, col: [255, 70, 160] },
      { t: 'neon', x: -6.5, z: 30, w: 2.4, h: 0.8, y: 5, col: [60, 220, 230] },
      { t: 'cartail', x: 1.6, z: 20 },
      { t: 'cartail', x: -1.2, z: 31 },
      { t: 'bulb', x: -1.6, z: 15, h: 2.2 },
      { t: 'bulb', x: 1.1, z: 22, h: 2.8 },
      { t: 'bulb', x: -0.2, z: 29, h: 3.2 },
      { t: 'bulb', x: -2.5, z: 37, h: 2.4 },
      { t: 'bulb', x: 2, z: 45, h: 3 },
      { t: 'bulb', x: -0.8, z: 52, h: 2.6 }
    ];
  }
  // street: dusk layout; by day the windows are unlit, lamps off, no neon
  const day = !sc.lamps;
  return [
    { t: 'building', x: -7, z: 15, w: 7, h: 17, col: [150, 120, 106], win: 'lit', seed: 21 },
    { t: 'building', x: 6.4, z: 13, w: 6, h: 12, col: [128, 112, 120], win: 'lit', seed: 22 },
    { t: 'building', x: -9, z: 27, w: 11, h: 24, col: [116, 106, 124], win: 'lit', seed: 23 },
    { t: 'building', x: 9.5, z: 25, w: 10, h: 19, col: [140, 118, 112], win: 'lit', seed: 24 },
    { t: 'building', x: 0, z: 52, w: 18, h: 32, col: [100, 98, 116], win: 'lit', seed: 25 },
    { t: 'lamp', x: 2.8, z: 7.5, h: 4.8, on: 1 },
    { t: 'lamp', x: -2.9, z: 12.5, h: 4.8, on: 1 },
    { t: 'lamp', x: 3.2, z: 18, h: 4.8, on: 1 },
    { t: 'lamp', x: -3.3, z: 25, h: 4.8, on: 1 },
    { t: 'lamp', x: 3.4, z: 33, h: 4.8, on: 1 },
    { t: 'neon', x: -4.6, z: 14, w: 2.4, h: 0.8, y: 3.2, col: [255, 70, 150] },
    { t: 'neon', x: 4.4, z: 21, w: 2, h: 0.7, y: 3.8, col: [80, 200, 255] },
    { t: 'bench', x: -1.9, z: 7, seed: 3 }
  ]
    .filter(o => !(day && o.t === 'neon'))
    .map(o => (day ? { ...o, on: 0, win: undefined } : o));
}
