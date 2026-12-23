// welt.js – die Insel: Gelände, Häuser, Bäume und alles, wogegen man laufen kann
import * as THREE from 'three';

export const KARTE = 420;          // Kantenlänge der Karte in Metern
export const SCHWIMM = -1.0;       // so tief sinkt man im Wasser höchstens ein
const HALB = KARTE / 2, FELD = 2, N = KARTE / FELD;

// Fester Zufall, damit die Insel immer gleich aussieht
let saat = 4711;
function zuf() { saat = (saat * 1664525 + 1013904223) >>> 0; return saat / 4294967296; }
const zw = (a, b) => a + zuf() * (b - a);
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const weich = (a, b, v) => { const t = klemm((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- Orte auf der Insel ----------
export const ORTE = [
  { name: 'Pommes-Stadt', x: 0, z: 10, r: 46, h: 5 },
  { name: 'Schnarch-Dorf', x: -98, z: -58, r: 32, h: 8 },
  { name: 'Turm-Trubel', x: 90, z: -78, r: 32, h: 9 },
  { name: 'Kisten-Kaff', x: 112, z: 48, r: 30, h: 3 },
  { name: 'Matsch-Farm', x: -92, z: 72, r: 34, h: 4 },
  { name: 'Käse-Kuppe', x: -8, z: -122, r: 12, h: 33 },
  { name: 'Glibber-See', x: 30, z: 112, r: 0, h: 0 },
];

// ---------- Gelände ----------
const zellen = new Float32Array(64 * 64).map(() => zuf());
function rausch(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z);
  let fx = x - xi, fz = z - zi; fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
  const g = (a, b) => zellen[(a & 63) + (b & 63) * 64];
  return (g(xi, zi) * (1 - fx) + g(xi + 1, zi) * fx) * (1 - fz) + (g(xi, zi + 1) * (1 - fx) + g(xi + 1, zi + 1) * fx) * fz;
}
function rohHoehe(x, z) {
  let h = 2 + rausch(x / 46 + 9, z / 46 + 9) * 13 + rausch(x / 17, z / 17) * 3.2;
  h += 28 * Math.exp(-((x + 8) ** 2 + (z + 122) ** 2) / (2 * 23 * 23));     // Berg
  h -= 17 * Math.exp(-((x - 30) ** 2 + (z - 112) ** 2) / (2 * 15 * 15));    // See
  const rand = 172 + (rausch(x / 30 + 40, z / 30 + 20) - .5) * 26;
  h = -7 + (h + 7) * (1 - weich(rand - 34, rand + 8, Math.hypot(x, z)));
  for (const o of ORTE) if (o.r) {
    const t = 1 - weich(o.r, o.r * 1.5, Math.hypot(x - o.x, z - o.z));
    h = h * (1 - t) + o.h * t;
  }
  return h;
}
const H = new Float32Array((N + 1) * (N + 1));
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[i + j * (N + 1)] = rohHoehe(i * FELD - HALB, j * FELD - HALB);

export function hoehe(x, z) {
  const u = klemm((x + HALB) / FELD, 0, N - .001), v = klemm((z + HALB) / FELD, 0, N - .001);
  const i = Math.floor(u), j = Math.floor(v), fx = u - i, fz = v - j, k = i + j * (N + 1);
  const a = H[k], d = H[k + 1], b = H[k + N + 1], c = H[k + N + 2];
  return fx + fz <= 1 ? a + fx * (d - a) + fz * (b - a) : c + (1 - fx) * (b - c) + (1 - fz) * (d - c);
}

// ---------- Hindernisse in einem Raster (damit das Suchen schnell geht) ----------
const ZELLE = 8, raster = new Map();
let stempel = 0;
const schluessel = (i, j) => i * 4096 + j;
function zellenVon(o, f) {
  for (let i = Math.floor(o.x0 / ZELLE); i <= Math.floor(o.x1 / ZELLE); i++)
    for (let j = Math.floor(o.z0 / ZELLE); j <= Math.floor(o.z1 / ZELLE); j++) f(schluessel(i, j));
}
export function fuegeEin(o) {
  o.st = 0;
  zellenVon(o, k => { let l = raster.get(k); if (!l) raster.set(k, l = []); l.push(o); });
  return o;
}
export function nimmRaus(o) {
  o.weg = true;
  zellenVon(o, k => { const l = raster.get(k); const i = l ? l.indexOf(o) : -1; if (i >= 0) l.splice(i, 1); });
}
const liste = [];
function nahe(x, z, r) {
  liste.length = 0; stempel++;
  for (let i = Math.floor((x - r) / ZELLE); i <= Math.floor((x + r) / ZELLE); i++)
    for (let j = Math.floor((z - r) / ZELLE); j <= Math.floor((z + r) / ZELLE); j++) {
      const l = raster.get(schluessel(i, j)); if (!l) continue;
      for (const o of l) if (o.st !== stempel) { o.st = stempel; liste.push(o); }
    }
  return liste;
}
export function inDerNaehe(x, z, r) { return nahe(x, z, r).slice(); }

export function rampenHoehe(o, x, z) {
  let t = o.achse === 'x' ? (x - o.x0) / (o.x1 - o.x0) : (z - o.z0) / (o.z1 - o.z0);
  if (o.dir < 0) t = 1 - t;
  return o.y0 + klemm(t, 0, 1) * (o.y1 - o.y0);
}

const RAD = .3, STUFE = .65, GROSS = 1.75;
// Worauf stehe ich? Gibt Höhe und Objekt zurück
export const stand = { y: 0, obj: null };
export function bodenBei(x, z, y) {
  stand.y = Math.max(hoehe(x, z), SCHWIMM); stand.obj = null;
  for (const o of nahe(x, z, RAD)) {
    const r = o.rampe ? 0 : RAD;
    if (x < o.x0 - r || x > o.x1 + r || z < o.z0 - r || z > o.z1 + r) continue;
    const oben = o.rampe ? rampenHoehe(o, x, z) : o.y1;
    if (oben <= y + STUFE && oben > stand.y) { stand.y = oben; stand.obj = o; }
  }
  return stand;
}
function drin(o, x, y, z) {
  return x > o.x0 - RAD && x < o.x1 + RAD && z > o.z0 - RAD && z < o.z1 + RAD && o.y1 > y + STUFE && o.y0 < y + GROSS;
}
// Bewegt eine Figur und stoppt sie an Wänden. Gibt true zurück, wenn etwas im Weg war.
export function schiebe(c, dx, dz) {
  let stoss = false;
  const l = nahe(c.x, c.z, 2).filter(o => !o.rampe && !drin(o, c.x, c.y, c.z));
  c.x += dx; if (l.some(o => drin(o, c.x, c.y, c.z))) { c.x -= dx; stoss = true; }
  c.z += dz; if (l.some(o => drin(o, c.x, c.y, c.z))) { c.z -= dz; stoss = true; }
  c.x = klemm(c.x, -HALB + 5, HALB - 5); c.z = klemm(c.z, -HALB + 5, HALB - 5);
  return stoss;
}
export function deckeUeber(c, bis) {
  for (const o of nahe(c.x, c.z, RAD)) if (!o.rampe && c.x > o.x0 - .2 && c.x < o.x1 + .2 && c.z > o.z0 - .2 && c.z < o.z1 + .2
    && o.y0 >= c.y + GROSS - .1 && o.y0 < bis + GROSS) return true;
  return false;
}

// Ein Strahl durch die Welt: was wird zuerst getroffen?
export function strahlBox(ox, oy, oz, dx, dy, dz, x0, y0, z0, x1, y1, z1, max) {
  let a = 0, b = max, t0, t1;
  const achse = (o, d, l, h) => {
    if (Math.abs(d) < 1e-9) return o >= l && o <= h;
    t0 = (l - o) / d; t1 = (h - o) / d; if (t0 > t1) { const s = t0; t0 = t1; t1 = s; }
    if (t0 > a) a = t0; if (t1 < b) b = t1; return a <= b;
  };
  if (!achse(ox, dx, x0, x1) || !achse(oy, dy, y0, y1) || !achse(oz, dz, z0, z1)) return -1;
  strahlBox.ende = b; return a;
}
export function strahl(o, d, max) {
  let best = max, obj = null, boden = false;
  stempel++;
  // Raster-Zellen entlang des Strahls ablaufen
  let i = Math.floor(o.x / ZELLE), j = Math.floor(o.z / ZELLE);
  const si = d.x > 0 ? 1 : -1, sj = d.z > 0 ? 1 : -1;
  const di = Math.abs(d.x) > 1e-9 ? ZELLE / Math.abs(d.x) : Infinity, dj = Math.abs(d.z) > 1e-9 ? ZELLE / Math.abs(d.z) : Infinity;
  let ti = di === Infinity ? Infinity : ((i + (si > 0 ? 1 : 0)) * ZELLE - o.x) / d.x;
  let tj = dj === Infinity ? Infinity : ((j + (sj > 0 ? 1 : 0)) * ZELLE - o.z) / d.z;
  let t = 0;
  while (t <= best) {
    const l = raster.get(schluessel(i, j));
    if (l) for (const k of l) {
      if (k.st === stempel) continue; k.st = stempel;
      const h = strahlBox(o.x, o.y, o.z, d.x, d.y, d.z, k.x0, k.y0, k.z0, k.x1, k.y1, k.z1, best);
      if (h < 0) continue;
      if (k.rampe) {
        const e = strahlBox.ende;
        const f = q => o.y + d.y * q - rampenHoehe(k, o.x + d.x * q, o.z + d.z * q);
        const f0 = f(h), f1 = f(e);
        if (f0 * f1 > 0) continue;
        const q = h + (e - h) * (Math.abs(f0) / (Math.abs(f0) + Math.abs(f1) + 1e-9));
        if (q < best) { best = q; obj = k; }
      } else if (h < best) { best = h; obj = k; }
    }
    if (ti === Infinity && tj === Infinity) break;
    if (ti < tj) { t = ti; ti += di; i += si; } else { t = tj; tj += dj; j += sj; }
  }
  // Gelände
  let vor = 0;
  for (let q = 1; q < best + 1; q += 1) {
    const w = Math.min(q, best), y = o.y + d.y * w;
    if (y > 45 && d.y >= 0) break;
    if (y < hoehe(o.x + d.x * w, o.z + d.z * w)) {
      let a = vor, b = w;
      for (let n = 0; n < 7; n++) { const m = (a + b) / 2; if (o.y + d.y * m < hoehe(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; }
      if (b < best) { best = b; obj = null; boden = true; }
      break;
    }
    vor = w;
  }
  return { t: best, obj, boden, nichts: !obj && !boden };
}

// ---------- Kisten-Bauer: alle Quader landen in EINEM Netz, das ist schnell ----------
const quader = [];
const q0 = new THREE.Quaternion(), hilf = new THREE.Object3D();
function box(x0, y0, z0, x1, y1, z1, farbe, extra = {}) {
  const o = { x0, y0, z0, x1, y1, z1, hp: 220, art: 'haus', holz: 6, farbe, ...extra };
  hilf.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); hilf.quaternion.copy(q0); hilf.scale.set(x1 - x0, y1 - y0, z1 - z0); hilf.updateMatrix();
  o.m = hilf.matrix.clone(); quader.push(o);
  if (!extra.deko) fuegeEin(o);
  return o;
}
function treppe(x0, x1, z0, z1, y0, y1, farbe) {
  const o = { rampe: true, achse: 'x', dir: 1, x0, x1, z0, z1, y0, y1, hp: 220, art: 'haus', holz: 6, farbe };
  const l = Math.hypot(x1 - x0, y1 - y0);
  hilf.position.set((x0 + x1) / 2, (y0 + y1) / 2 - .1, (z0 + z1) / 2); hilf.rotation.set(0, 0, Math.atan2(y1 - y0, x1 - x0)); hilf.scale.set(l, .18, z1 - z0); hilf.updateMatrix();
  o.m = hilf.matrix.clone(); hilf.rotation.set(0, 0, 0); quader.push(o); fuegeEin(o);
}
// Wand mit Löchern (Türen und Fenster). loch = [von, bis, unten, oben]
function wand(achse, fest, a0, a1, y, h, farbe, loecher = []) {
  const D = .13;
  const st = (a, b, u, o) => { if (b - a < .02 || o - u < .02) return; achse === 'x' ? box(a, y + u, fest - D, b, y + o, fest + D, farbe) : box(fest - D, y + u, a, fest + D, y + o, b, farbe); };
  let p = a0;
  for (const [v, b, u, o] of loecher) { st(p, v, 0, h); st(v, b, 0, u); st(v, b, o, h); p = b; }
  st(p, a1, 0, h);
}

export const truhenStellen = [], lootStellen = [];
const STOCK = 3.2;
function haus(x, z, w, d, stock, farbe, dach) {
  const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
  const b = hoehe(x, z) + .12;
  box(x0 - .3, b - 2, z0 - .3, x1 + .3, b, z1 + .3, 0x9a9488, { hp: 1e9, art: 'fest' });
  const hx0 = x0 + 1.3, hx1 = hx0 + 5.2, hz = z1 - 2.1;   // Loch für die Treppe
  for (let s = 0; s < stock; s++) {
    const y = b + s * STOCK, hell = new THREE.Color(farbe).offsetHSL(0, 0, s % 2 ? .04 : 0).getHex();
    const fen = m => [m - .8, m + .8, 1, 2.3], tuer = m => [m - 1, m + 1, 0, 2.5];
    const mx = x, mz = z0 + (hz - z0) / 2 + .3;
    wand('x', z0, x0, x1, y, STOCK, hell, s ? [fen(x0 + w * .28), fen(x0 + w * .72)] : [fen(x0 + w * .2), tuer(mx), fen(x0 + w * .82)]);
    wand('x', z1, x0, x1, y, STOCK, hell, [fen(x0 + w * .3), fen(x0 + w * .75)]);
    wand('z', x0, z0, z1, y, STOCK, hell, [fen(mz)]);
    wand('z', x1, z0, z1, y, STOCK, hell, [s ? fen(mz) : tuer(mz)]);
    // Decke mit Treppenloch
    const yo = y + STOCK, f = s === stock - 1 ? dach : 0xb98a5a;
    box(x0, yo - .22, z0, x1, yo, hz, f); box(x0, yo - .22, hz, hx0, yo, z1, f); box(hx1, yo - .22, hz, x1, yo, z1, f);
    treppe(hx0, hx1, hz + .05, z1 - .15, y, yo, 0x8a5a34);
    // Möbel und Beute
    if (zuf() < .8) box(x0 + .4, y, z0 + .4, x0 + 1.5, y + .9, z0 + 2, [0x5b7fd1, 0xd1605b, 0x58b368][s % 3], { hp: 80, holz: 8 });
    truhenStellen.push({ x: x1 - 1.1, y, z: z0 + 1.1, c: .62 });
    lootStellen.push({ x: x + zw(-2, 2), y, z: z0 + zw(1.5, 3.5) });
    if (zuf() < .6) lootStellen.push({ x: x0 + 2.2, y, z: z + zw(-1, .5) });
  }
  // Rand auf dem Dach
  const y = b + stock * STOCK, r = new THREE.Color(dach).multiplyScalar(.75).getHex();
  box(x0 - .25, y, z0 - .25, x1 + .25, y + .55, z0 + .1, r); box(x0 - .25, y, z1 - .1, x1 + .25, y + .55, z1 + .25, r);
  box(x0 - .25, y, z0 + .1, x0 + .1, y + .55, z1 - .1, r); box(x1 - .1, y, z0 + .1, x1 + .25, y + .55, z1 - .1, r);
  truhenStellen.push({ x: x - 1, y, z: z0 + 2, c: .5 });
  gebaeude.push([x0, z0, w, d, dach]);
}
export const gebaeude = [];

function auto(x, z, quer, farbe) {
  const y = hoehe(x, z), l = quer ? [1, 2.1] : [2.1, 1];
  box(x - l[0], y + .3, z - l[1], x + l[0], y + 1, z + l[1], farbe, { hp: 160, art: 'auto', holz: 8 });
  box(x - l[0] * .55, y + 1, z - l[1] * .75, x + l[0] * .55, y + 1.6, z + l[1] * .75, 0xbfe8ff, { hp: 100, art: 'auto', holz: 8 });
  for (const a of [-.7, .7]) for (const b of [-.95, .95]) {
    const [p, q] = quer ? [b * l[0], a * l[1]] : [a * l[0], b * l[1]];
    box(x + p - .28, y, z + q - .28, x + p + .28, y + .56, z + q + .28, 0x222222, { deko: true });
  }
}
function kiste(x, z, s, farbe = 0xb07b43, y = hoehe(x, z)) { return box(x - s / 2, y - .1, z - s / 2, x + s / 2, y + s, z + s / 2, farbe, { hp: 60, art: 'kiste', holz: 12 }); }

// ---------- Orte bebauen ----------
const F = [0xf4d58d, 0xe88d67, 0x8ecae6, 0xb5e48c, 0xf7a1c4, 0xcdb4db, 0xf1faee], R = [0xb5473c, 0x3d5a80, 0x2a9d8f, 0x9c5a2e, 0x6a4c93];
let hz = 0;
const h = (o, x, z, w, d, s) => { haus(ORTE[o].x + x, ORTE[o].z + z, w, d, s, F[hz % F.length], R[(hz * 2) % R.length]); hz++; };
// Pommes-Stadt
h(0, -27, -22, 11, 10, 2); h(0, 0, -29, 12, 10, 3); h(0, 27, -20, 11, 11, 2); h(0, -32, 8, 10, 11, 1); h(0, 32, 9, 11, 10, 3); h(0, -14, 31, 12, 10, 2); h(0, 13, 32, 11, 10, 1);
{ // Der Riesen-Pommes-Brunnen in der Mitte
  const y = hoehe(0, 10);
  box(-3, y - .5, 7, 3, y + .7, 13, 0xe63946, { hp: 600 }); box(-1.7, y + .7, 8.3, 1.7, y + 3, 11.7, 0xe63946, { hp: 600 });
  for (let i = 0; i < 9; i++) { const px = -1.3 + (i % 3) * 1.3, pz = 8.7 + Math.floor(i / 3) * 1.3; box(px - .25, y + 3, pz - .25, px + .25, y + 4.2 + zuf() * 2, pz + .25, 0xffd23f, { hp: 150 }); }
}
auto(-12, 0, false, 0xff595e); auto(14, 22, true, 0x1982c4); auto(12, -6, false, 0xffca3a); auto(-16, 20, true, 0x8ac926);
// Schnarch-Dorf
h(1, -14, -13, 10, 10, 1); h(1, 13, -14, 10, 10, 2); h(1, -15, 12, 11, 10, 2); h(1, 14, 13, 10, 10, 1);
auto(-98, -58, true, 0xb388eb);
// Turm-Trubel
h(2, -13, -11, 10, 10, 5); h(2, 13, -5, 10, 11, 4); h(2, -4, 16, 10, 10, 3);
// Kisten-Kaff: bunte Container
for (let i = 0; i < 11; i++) {
  const x = 112 + [-18, -6, 7, 19, -17, 18, -18, -5, 8, 19, 0][i], z = 48 + [-17, -20, -16, -14, -4, 0, 9, 14, 18, 12, -3][i], y = hoehe(x, z), q = i % 3 === 0, a = q ? 1.4 : 3.2, b = q ? 3.2 : 1.4;
  box(x - a, y - .5, z - b, x + a, y + 2.7, z + b, [0xe76f51, 0x2a9d8f, 0xe9c46a, 0x457b9d][i % 4], { hp: 400 });
  if (i % 2) { box(x - a, y + 2.7, z - b, x + a, y + 5.4, z + b, [0x457b9d, 0xe76f51, 0x2a9d8f][i % 3], { hp: 400 }); truhenStellen.push({ x, y: y + 5.4, z, c: .8 }); }
  else truhenStellen.push({ x: x + a + 1.2, y, z, c: .5 });
  kiste(x + a + .9, z + b + .6, 1.1); lootStellen.push({ x: x - a - 1, y, z });
}
// Matsch-Farm
h(4, -13, -12, 11, 10, 2); h(4, 14, 10, 14, 12, 1);
for (let i = 0; i < 9; i++) kiste(-92 + zw(-26, 4), 72 + zw(6, 26), zw(1.2, 2), 0xe9c46a);
for (let i = 0; i < 6; i++) { box(-92 + 2 + i * 4.2, hoehe(-90, 55) - .3, 72 - 24, -92 + 5.9 + i * 4.2, hoehe(-90, 55) + 1, 72 - 23.8, 0xffffff, { hp: 50, art: 'kiste' }); }
lootStellen.push({ x: -100, y: 4, z: 86 }, { x: -88, y: 4, z: 70 }); truhenStellen.push({ x: -105, y: 4, z: 92, c: .8 });
// Käse-Kuppe
h(5, 0, 0, 9, 9, 2);
// Steg am Glibber-See
box(29, -1, 88, 32, .75, 112, 0xa9743f, { hp: 300 }); truhenStellen.push({ x: 30.5, y: .75, z: 110, c: 1 });

// ---------- Bäume, Steine, Büsche ----------
const frei = (x, z, e) => !ORTE.some(o => o.r && Math.hypot(x - o.x, z - o.z) < o.r + e);
const pflanzen = { tanne: [], baum: [], palme: [], fels: [], busch: [] };
for (let i = 0; i < 1500; i++) {
  const x = zw(-185, 185), z = zw(-185, 185), y = hoehe(x, z);
  if (y < .9 || !frei(x, z, 2)) continue;
  if (Math.abs(hoehe(x + 1.5, z) - y) > 1.6) continue;
  const w = zuf(), s = zw(.8, 1.35);
  if (y < 2.2) { if (w < .3) pflanzen.palme.push({ x, y, z, s }); continue; }
  if (w < .1) pflanzen.fels.push({ x, y, z, s: zw(.8, 2) });
  else if (w < .27) pflanzen.busch.push({ x, y, z, s });
  else if (w < .62) (y > 11 || rausch(x / 40, z / 40) > .55 ? pflanzen.tanne : pflanzen.baum).push({ x, y, z, s });
}
for (let i = 0; i < 26; i++) { // einsame Truhen in der Wildnis
  const x = zw(-150, 150), z = zw(-150, 150), y = hoehe(x, z);
  if (y > 1.5 && frei(x, z, 4)) { truhenStellen.push({ x, y, z, c: .6 }); lootStellen.push({ x: x + 2, y: hoehe(x + 2, z), z }); }
}

// ---------- Alles in die 3D-Szene stellen ----------
export function farbeAmBoden(x, z, y, steil) {
  if (y < 1.35) return y < -.6 ? [.42, .62, .55] : [.96, .87, .6];
  if (y > 25) return [.95, .97, 1];
  if (steil > .85) return [.55, .53, .5];
  const n = rausch(x / 9, z / 9) * .12;
  for (const o of ORTE) if (o.r > 20 && Math.hypot(x - o.x, z - o.z) < o.r * .42) return [.78 + n * .3, .74 + n * .3, .62];
  if (y > 14) return [.36 + n, .6 + n, .36];
  return [.4 + n, .74 + n * .9, .33];
}

export function weltBauen(szene, verschmelze, teil) {
  const matFlach = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  // Boden
  const pos = [], col = [], idx = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = i * FELD - HALB, z = j * FELD - HALB, y = H[i + j * (N + 1)];
    pos.push(x, y, z);
    const st = Math.hypot(hoehe(x + 1, z) - hoehe(x - 1, z), hoehe(x, z + 1) - hoehe(x, z - 1)) / 2;
    const f = new THREE.Color().setRGB(...farbeAmBoden(x, z, y, st), THREE.SRGBColorSpace); col.push(f.r, f.g, f.b);
    if (i < N && j < N) { const a = i + j * (N + 1); idx.push(a, a + N + 1, a + 1, a + N + 1, a + N + 2, a + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const boden = new THREE.Mesh(g, matFlach); boden.receiveShadow = true; szene.add(boden);
  const wasser = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ color: 0x2f9be0, transparent: true, opacity: .78 }));
  wasser.rotation.x = -Math.PI / 2; szene.add(wasser);

  // Quader (Häuser, Container, Autos ...)
  const qn = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), quader.length);
  quader.forEach((o, i) => { qn.setMatrixAt(i, o.m); qn.setColorAt(i, new THREE.Color(o.farbe)); o.netz = qn; o.nr = i; });
  qn.castShadow = qn.receiveShadow = true; qn.frustumCulled = false; szene.add(qn);

  // Pflanzen
  const stamm = 0x7a4a26, form = {
    tanne: [teil('zyl', [.18, .28, 1.6], [0, .8, 0], stamm), teil('kegel', [1.6, 2.4], [0, 2.4, 0], 0x2d7d46), teil('kegel', [1.25, 2.1], [0, 3.7, 0], 0x35915a), teil('kegel', [.8, 1.7], [0, 4.9, 0], 0x43a868)],
    baum: [teil('zyl', [.2, .32, 2.4], [0, 1.2, 0], stamm), teil('ball', [1.5], [0, 3.3, 0], 0x5cb338), teil('ball', [1.05], [.8, 2.9, .5], 0x6fc748), teil('ball', [.95], [-.7, 3.9, -.4], 0x7bd152)],
    palme: [teil('zyl', [.14, .24, 3.6], [0, 1.8, 0], 0xb58a55), ...[0, 1, 2, 3, 4, 5].map(i => teil('box', [2, .08, .45], [Math.cos(i * 1.047) * .9, 3.6, Math.sin(i * 1.047) * .9], 0x3fae49, [0, -i * 1.047, -.35]))],
    fels: [teil('ball', [.9], [0, .35, 0], 0x8d8f94)],
    busch: [teil('ball', [.7], [0, .35, 0], 0x4c9e3a), teil('ball', [.5], [.5, .25, .2], 0x5ab046)],
  };
  for (const art in pflanzen) {
    const l = pflanzen[art], m = new THREE.InstancedMesh(verschmelze(form[art]), matFlach, l.length);
    l.forEach((p, i) => {
      hilf.position.set(p.x, p.y - .15, p.z); hilf.rotation.set(0, i * 1.7, 0); hilf.scale.setScalar(p.s); hilf.updateMatrix(); m.setMatrixAt(i, hilf.matrix);
      if (art === 'busch') return;
      const r = art === 'fels' ? p.s * .7 : .32, hh = art === 'fels' ? p.s * 1.05 : 4;
      fuegeEin({ x0: p.x - r, x1: p.x + r, z0: p.z - r, z1: p.z + r, y0: p.y - 1, y1: p.y + hh, hp: art === 'fels' ? 300 : 200, art, holz: art === 'fels' ? 6 : 12, netz: m, nr: i, farbe: art === 'fels' ? 0x8d8f94 : stamm });
    });
    m.castShadow = true; m.receiveShadow = art === 'fels'; m.frustumCulled = false; szene.add(m);
  }
  hilf.rotation.set(0, 0, 0); hilf.scale.setScalar(1);
  // Wolken
  const wg = verschmelze([teil('ball', [6], [0, 0, 0], 0xffffff), teil('ball', [4.5], [6, -.5, 1], 0xffffff), teil('ball', [4], [-6, -1, 0], 0xffffff)]);
  const wolken = new THREE.Group();
  for (let i = 0; i < 14; i++) { const w = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, fog: false })); w.position.set(zw(-260, 260), zw(125, 160), zw(-260, 260)); w.scale.set(zw(1, 2), .6, zw(1, 1.6)); wolken.add(w); }
  szene.add(wolken);
  return { wasser, wolken };
}
const nullM = new THREE.Matrix4().makeScale(0, 0, 0);
export function versteckeInstanz(o) { if (o.netz) { o.netz.setMatrixAt(o.nr, nullM); o.netz.instanceMatrix.needsUpdate = true; } }
