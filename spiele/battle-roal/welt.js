// welt.js – die Insel: Gelände, Häuser, Bäume und alles, wogegen man laufen kann
import * as THREE from 'three';

export const KARTE = 900;          // Kantenlänge der Karte in Metern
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
  // Der neue äußere Ring (immer hinten anhängen, die Nummern werden unten gebraucht!)
  { name: 'Hafen Haifischzahn', x: 329, z: 20, r: 28, h: 2.2 },
  { name: 'Burg Rülpsstein', x: -322, z: -30, r: 34, h: 12 },
  { name: 'Bibber-Dorf', x: 70, z: -300, r: 32, h: 14, biom: 'schnee' },
  { name: 'Rummel-Platz', x: 205, z: -150, r: 34, h: 6 },
  { name: 'Mücken-Camp', x: -185, z: -165, r: 28, h: 7 },
  { name: 'Mumien-Wüste', x: -190, z: 215, r: 36, h: 5, biom: 'sand' },
  { name: 'Flipflop-Strand', x: 175, z: 275, r: 28, h: 2.6, biom: 'strand' },
  { name: 'Wackel-Gipfel', x: 0, z: 208, r: 11, h: 27 },
  { name: 'Vollgas-Ring', x: -215, z: 62, r: 50, h: 5 },
  { name: 'Flughafen Flatterstein', x: 300, z: -75, r: 40, h: 4 },
  { name: 'Dino-Park', x: -60, z: -225, r: 32, h: 10 },
  { name: 'Klötzchen-Wiese', x: 60, z: 310, r: 30, h: 4 },
  { name: 'Tankstelle Tröpfel', x: 190, z: 122, r: 26, h: 5 },
  { name: 'Ufo-Krater', x: -215, z: -262, r: 26, h: 6 },
  // Schatz-Orte (gold: true): hier gibt es goldene Truhen mit besonders guter Beute
  { name: 'Bonzen-Bank', x: 100, z: -185, r: 24, h: 8, gold: true },
  { name: 'Geheim-Bunker', x: -270, z: 150, r: 22, h: 6, gold: true },
  { name: 'Museum Mumpitz', x: 90, z: 205, r: 24, h: 6, gold: true },
  { name: 'Goldmine Glitzerloch', x: -285, z: -145, r: 22, h: 8, gold: true },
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
  h += 20 * Math.exp(-(x ** 2 + (z - 208) ** 2) / (2 * 19 * 19));            // Wackel-Gipfel
  const rand = 385 + (rausch(x / 30 + 40, z / 30 + 20) - .5) * 26;
  h = -7 + (h + 7) * (1 - weich(rand - 34, rand + 8, Math.hypot(x, z)));
  for (const o of ORTE) if (o.r) {
    const t = 1 - weich(o.r, o.r * 1.5, Math.hypot(x - o.x, z - o.z));
    h = h * (1 - t) + o.h * t;
  }
  return h;
}
// Wüste und Schnee rund um manche Orte (mit welligem Rand)
export function biomBei(x, z) {
  for (const o of ORTE) if (o.biom && Math.hypot(x - o.x, z - o.z) < o.r * 1.8 + (rausch(x / 14, z / 14) - .5) * 24) return o.biom;
  return null;
}
const H = new Float32Array((N + 1) * (N + 1));
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[i + j * (N + 1)] = rohHoehe(i * FELD - HALB, j * FELD - HALB);

// ---------- Straßen: verbinden die Orte, das Gelände wird darunter glatt gezogen ----------
const WEGE = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 11], [1, 8], [4, 15], [15, 8], [4, 12], [11, 17], [17, 9], [11, 20], [2, 10], [10, 9], [10, 16], [16, 7], [3, 7], [2, 3], [3, 19], [19, 7], [19, 13], [13, 18], [18, 12], [8, 11], [2, 21], [21, 10], [15, 22], [22, 12], [13, 23], [23, 18], [11, 24], [24, 8]];
export const strassen = []; // jede Straße: { p: [[x, z], ...], breit, rund }
const asphalt = new Float32Array((N + 1) * (N + 1)); // 1 = Straße, 0 = Wiese
WEGE.forEach(([a, b], n) => {
  const A = ORTE[a], B = ORTE[b], dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz), t0 = A.r * .95 / l, t1 = 1 - B.r * .95 / l, m = Math.round(l * (t1 - t0) / 2), p = [];
  for (let i = 0; i <= m; i++) { const t = t0 + (t1 - t0) * i / m, q = (t - t0) / (t1 - t0), s = Math.sin(q * Math.PI) ** 2 * Math.sin(q * 6.3 * (1 + n % 2 * .5) + n) * Math.min(16, l * .07); p.push([A.x + dx * t - dz / l * s, A.z + dz * t + dx / l * s]); }
  strassen.push({ p, breit: 3.6 });
});
{ // Rennstrecke und Landebahn
  const o = ORTE[15], f = ORTE[16], p = []; for (let i = 0; i < 120; i++) { const w = i * Math.PI / 60; p.push([o.x + Math.cos(w) * (41 + Math.sin(w * 3) * 3), o.z + Math.sin(w) * (31 + Math.sin(w * 2) * 4)]); }
  strassen.push({ p, breit: 5, rund: true, eben: true }, { p: Array.from({ length: 36 }, (_, i) => [f.x - 35 + i * 2, f.z + 16]), breit: 6.5, eben: true });
}
{
  const roh = H.slice(), hoeheRoh = (x, z) => roh[klemm(Math.round((x + HALB) / FELD), 0, N) + klemm(Math.round((z + HALB) / FELD), 0, N) * (N + 1)];
  const wieviel = new Float32Array(H.length), summe = new Float32Array(H.length), staerke = new Float32Array(H.length);
  for (const s of strassen) {
    let y = s.p.map(([x, z]) => Math.max(1.6, hoeheRoh(x, z)));
    if (!s.eben) for (let k = 0; k < 5; k++) y = y.map((v, i) => { if (!i || i === y.length - 1) return v; let a = 0, n = 0; for (let j = Math.max(0, i - 6); j <= Math.min(y.length - 1, i + 6); j++) { a += y[j]; n++; } return a / n; });
    s.p.forEach(([x, z], k) => {
      const ci = Math.round((x + HALB) / FELD), cj = Math.round((z + HALB) / FELD), R = Math.ceil((s.breit + 9) / FELD);
      for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) {
        if (i < 0 || j < 0 || i > N || j > N) continue; const d = Math.hypot(i * FELD - HALB - x, j * FELD - HALB - z), q = i + j * (N + 1), w = 1 - weich(s.breit + 1.5, s.breit + 9, d);
        if (d < s.breit + .6) asphalt[q] = 1; if (w <= 0) continue; const g = 1 / (1 + d * d * d * d); wieviel[q] += g; summe[q] += g * y[k]; staerke[q] = Math.max(staerke[q], w);
      }
    });
  }
  for (let q = 0; q < H.length; q++) if (staerke[q] > 0) H[q] = roh[q] * (1 - staerke[q]) + summe[q] / wieviel[q] * staerke[q];
}
export function aufStrasse(x, z) { return asphalt[klemm(Math.round((x + HALB) / FELD), 0, N) + klemm(Math.round((z + HALB) / FELD), 0, N) * (N + 1)] > 0; }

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
export const objekte = []; let zaehlen = true; // Teile der Insel haben bei allen Spielern die gleiche Nummer (fürs Online-Spiel)
export function fuegeEin(o) {
  o.st = 0; if (zaehlen) { o.id = objekte.length; objekte.push(o); }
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
export const haeuser = []; let dasHaus = null, derStock = 0; // für die Haus-Physik: welches Teil gehört zu welchem Haus und Stockwerk
const merke = o => { if (dasHaus) { o.haus = dasHaus; o.stock = derStock; dasHaus.stuecke.push(o); } };
const q0 = new THREE.Quaternion(), hilf = new THREE.Object3D();
function box(x0, y0, z0, x1, y1, z1, farbe, extra = {}) {
  const o = { x0, y0, z0, x1, y1, z1, hp: 220, art: 'haus', holz: 6, farbe, ...extra };
  hilf.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); hilf.quaternion.copy(q0); hilf.scale.set(x1 - x0, y1 - y0, z1 - z0); hilf.updateMatrix();
  o.m = hilf.matrix.clone(); quader.push(o);
  if (!extra.deko) { fuegeEin(o); merke(o); }
  return o;
}
function treppe(x0, x1, z0, z1, y0, y1, farbe, dir = 1) { // dir = -1: geht andersherum hoch
  const o = { rampe: true, achse: 'x', dir, x0, x1, z0, z1, y0, y1, hp: 220, art: 'haus', holz: 6, farbe };
  const l = Math.hypot(x1 - x0, y1 - y0);
  hilf.position.set((x0 + x1) / 2, (y0 + y1) / 2 - .1, (z0 + z1) / 2); hilf.rotation.set(0, 0, dir * Math.atan2(y1 - y0, x1 - x0)); hilf.scale.set(l, .18, z1 - z0); hilf.updateMatrix();
  o.m = hilf.matrix.clone(); hilf.rotation.set(0, 0, 0); quader.push(o); fuegeEin(o); merke(o);
}
// Schräger Balken von a nach b (nur zum Anschauen)
function balken(a, b, dick, farbe) {
  const v = new THREE.Vector3(...a), w = new THREE.Vector3(...b);
  hilf.position.copy(v).add(w).multiplyScalar(.5); hilf.lookAt(w); hilf.scale.set(dick, dick, v.distanceTo(w)); hilf.updateMatrix();
  quader.push({ m: hilf.matrix.clone(), farbe }); hilf.quaternion.copy(q0);
}
// Wand mit Löchern (Türen und Fenster). loch = [von, bis, unten, oben]
function wand(achse, fest, a0, a1, y, h, farbe, loecher = [], aussen = 1, laden = 0x3d5a80) {
  const D = .13, stuecke = [];
  const quad = (a, b, u, o, t0, t1, f, x) => achse === 'x' ? box(a, y + u, fest + t0, b, y + o, fest + t1, f, x) : box(fest + t0, y + u, a, fest + t1, y + o, b, f, x);
  const st = (a, b, u, o) => { if (b - a < .02 || o - u < .02) return null; const q = quad(a, b, u, o, -D, D, farbe); q.anhang = []; stuecke.push(q); return q; };
  // Verzierung hängt an einem Wandstück und verschwindet mit ihm
  const zier = (an, a, b, u, o, tief, f, nurAussen) => an.anhang.push(quad(a, b, u, o, nurAussen ? Math.min(aussen * D, aussen * tief) : -tief, nurAussen ? Math.max(aussen * D, aussen * tief) : tief, f, { deko: true }));
  let p = a0;
  for (const [v, b, u, o] of loecher) {
    st(p, v, 0, h); const unten = st(v, b, 0, u), oben = st(v, b, o, h), W = 0xfdf6e3, an = unten || oben; p = b;
    zier(oben, v - .1, b + .1, o - .06, o + .1, D + .06, W); zier(an, v - .1, v + .04, u, o, D + .05, W); zier(an, b - .04, b + .1, u, o, D + .05, W);
    if (unten) { // Fenster: Sims, Fensterläden und manchmal ein Blumenkasten
      zier(unten, v - .16, b + .16, u - .08, u + .04, D + .12, W);
      for (const q of [v - .55, b + .13]) { zier(unten, q, q + .42, u - .02, o + .02, D + .06, laden, true); for (let i = 0; i < 4; i++) zier(unten, q + .06, q + .36, u + .12 + i * .28, u + .2 + i * .28, D + .09, 0xffffff, true); }
      if (Math.abs(Math.round(v * 7 + fest)) % 3 === 0) { zier(unten, v + .1, b - .1, u - .34, u - .08, D + .34, 0x8a5a34, true); for (let i = 0; i < 5; i++) zier(unten, v + .18 + i * .26, v + .36 + i * .26, u - .1, u + .06 + (i % 2) * .07, D + .28 - (i % 2) * .08, [0xff5d8f, 0xffd23f, 0xff7b54, 0xffffff, 0xb388eb][i], true); }
    } else { // Tür: Vordach mit Streifen und Lampe
      for (let i = 0; i < 6; i++) zier(oben, v - .25 + i * (b - v + .5) / 6, v - .25 + (i + 1) * (b - v + .5) / 6, o + .14, o + .24, 1.15, i % 2 ? 0xffffff : laden, true);
      zier(oben, b + .16, b + .34, o - .5, o - .2, D + .2, 0xffe98a, true);
    }
  }
  st(p, a1, 0, h);
  for (const [a, q] of [[a0, stuecke[0]], [a1, stuecke[stuecke.length - 1]]]) zier(q, a - .2, a + .2, 0, h, D + .07, 0xfdf6e3); // Hausecken
  return stuecke;
}

export const parkPlaetze = []; // [x, z, Drehung, Autotyp]
export const truhenStellen = [], lootStellen = [];
const STOCK = 3.2;
function haus(x, z, w, d, stock, farbe, dach) {
  const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
  const b = hoehe(x, z) + .12;
  dasHaus = { stuecke: [], stock, rechteck: [x0, z0, w, d] }; haeuser.push(dasHaus); let teppichAuf = null; derStock = 0;
  teppichAuf = box(x0 - .3, b - 2, z0 - .3, x1 + .3, b, z1 + .3, 0x9a9488, { hp: 1e9, art: 'fest' });
  const hx0 = x0 + 1.3, hx1 = hx0 + 5.2, hz = z1 - 2.1;   // Loch für die Treppe
  for (let s = 0; s < stock; s++) {
    derStock = s; const y = b + s * STOCK, hell = new THREE.Color(farbe).offsetHSL(0, 0, s % 2 ? .04 : 0).getHex();
    const fen = m => [m - .8, m + .8, 1, 2.3], tuer = m => [m - 1, m + 1, 0, 2.5];
    const mx = x, mz = z0 + (hz - z0) / 2 + .3;
    wand('x', z0, x0, x1, y, STOCK, hell, s ? [fen(x0 + w * .28), fen(x0 + w * .72)] : [fen(x0 + w * .2), tuer(mx), fen(x0 + w * .82)], -1, dach);
    wand('x', z1, x0, x1, y, STOCK, hell, [fen(x0 + w * .3), fen(x0 + w * .75)], 1, dach);
    wand('z', x0, z0, z1, y, STOCK, hell, [fen(mz)], -1, dach);
    wand('z', x1, z0, z1, y, STOCK, hell, [s ? fen(mz) : tuer(mz)], 1, dach);
    // Decke mit Treppenloch
    const yo = y + STOCK, f = s === stock - 1 ? dach : 0xb98a5a;
    const decke = box(x0, yo - .22, z0, x1, yo, hz, f); decke.anhang = []; teppichAuf.anhang ??= []; box(x0, yo - .22, hz, hx0, yo, z1, f); box(hx1, yo - .22, hz, x1, yo, z1, f);
    treppe(hx0, hx1, hz + .05, z1 - .15, y, yo, 0x8a5a34);
    // Möbel und Beute
    if (zuf() < .8) { // Sofa oder Bett mit Kissen
      const f = [0x5b7fd1, 0xd1605b, 0x58b368][s % 3], sx = x0 + .4, sz = z0 + .4, k = box(sx, y, sz, sx + 1.1, y + .5, sz + 1.8, f, { hp: 80, holz: 8 }), d = (...a) => k.anhang.push(box(...a, { deko: true })); k.anhang = [];
      if (s % 2) { d(sx - .02, y + .5, sz + .5, sx + 1.12, y + .6, sz + 1.82, 0xffffff); d(sx + .15, y + .5, sz + .06, sx + .95, y + .68, sz + .42, 0xfff3d6); d(sx, y + .3, sz - .08, sx + 1.1, y + 1.05, sz, 0x8a5a34); }
      else { d(sx, y + .5, sz, sx + .3, y + 1.05, sz + 1.8, f); d(sx, y + .5, sz, sx + 1.1, y + .75, sz + .22, f); d(sx, y + .5, sz + 1.58, sx + 1.1, y + .75, sz + 1.8, f); d(sx + .3, y + .5, sz + .3, sx + .5, y + .85, sz + .75, 0xffd23f); d(sx + .3, y + .5, sz + 1.05, sx + .5, y + .85, sz + 1.5, 0xffffff); }
    }
    const zeugAn = o => (...a) => o.anhang.push(box(...a, { deko: true })); let zeug = zeugAn(teppichAuf);
    zeug(x - 1.7, y + .005, z0 + 1.6, x + 1.7, y + .025, z0 + 4, 0xfdf6e3); zeug(x - 1.5, y + .02, z0 + 1.8, x + 1.5, y + .04, z0 + 3.8, dach); // Teppich
    zeug = zeugAn(decke); teppichAuf = decke; zeug(x - .03, y + 2.55, z0 + 2.77, x + .03, y + 2.98, z0 + 2.83, 0x333333); zeug(x - .22, y + 2.35, z0 + 2.58, x + .22, y + 2.57, z0 + 3.02, 0xffe98a); // Lampe
    truhenStellen.push({ x: x1 - 1.1, y, z: z0 + 1.1, c: .62 });
    lootStellen.push({ x: x + zw(-2, 2), y, z: z0 + zw(1.5, 3.5) });
    if (zuf() < .6) lootStellen.push({ x: x0 + 2.2, y, z: z + zw(-1, .5) });
  }
  // Rand auf dem Dach
  const y = b + stock * STOCK, r = new THREE.Color(dach).multiplyScalar(.75).getHex();
  box(x0 - .25, y, z0 - .25, x1 + .25, y + .55, z0 + .1, r); box(x0 - .25, y, z1 - .1, x1 + .25, y + .55, z1 + .25, r);
  box(x0 - .25, y, z0 + .1, x0 + .1, y + .55, z1 - .1, r); box(x1 - .1, y, z0 + .1, x1 + .25, y + .55, z1 - .1, r);
  // Schornstein und Dachkante
  const sch = box(x0 + .5, y, z0 + .5, x0 + 1.4, y + 1.7, z0 + 1.4, 0xb5654a, { hp: 120 }); sch.anhang = [box(x0 + .4, y + 1.7, z0 + .4, x0 + 1.5, y + 1.9, z0 + 1.5, 0x6d6a66, { deko: true }), box(x0 + .49, y + .8, z0 + .49, x0 + 1.41, y + .88, z0 + 1.41, 0xe0b8a0, { deko: true })];
  truhenStellen.push({ x: x - 1, y, z: z0 + 2, c: .5 });
  gebaeude.push([x0, z0, w, d, dach]);
  // Tragende Wandstücke = die vom Boden bis zur Decke gehen
  dasHaus.stuecke.forEach(o => { o.traegt = !o.rampe && o.art === 'haus' && Math.abs(o.y1 - o.y0 - STOCK) < .05 ? Math.max(o.x1 - o.x0, o.z1 - o.z0) : 0; });
  dasHaus.ganz = Array.from({ length: stock }, (_, s) => dasHaus.stuecke.reduce((a, o) => a + (o.stock === s ? o.traegt : 0), 0)); dasHaus = null;
}
export const gebaeude = [];

function auto(x, z, quer, farbe) {
  const y = hoehe(x, z), l = quer ? [1, 2.1] : [2.1, 1];
  const K = box(x - l[0], y + .3, z - l[1], x + l[0], y + 1, z + l[1], farbe, { hp: 160, art: 'auto', holz: 8 }), G = box(x - l[0] * .55, y + 1, z - l[1] * .75, x + l[0] * .55, y + 1.6, z + l[1] * .75, 0x9fdcf5, { hp: 100, art: 'auto', holz: 8 });
  // d baut Teile in Auto-Richtung: a = längs, b = quer
  const d = (o, a0, a1, y0, y1, b0, b1, f) => (o.anhang ??= []).push(quer ? box(x + b0, y + y0, z + a0, x + b1, y + y1, z + a1, f, { deko: true }) : box(x + a0, y + y0, z + b0, x + a1, y + y1, z + b1, f, { deko: true }));
  const L = 2.1, B = 1;
  d(G, -L * .57, L * .57, 1.55, 1.66, -B * .78, B * .78, farbe); for (const a of [-L * .55, 0, L * .55]) d(G, a - .05, a + .05, 1, 1.6, -B * .77, B * .77, farbe);
  for (const s of [-1, 1]) {
    d(K, s * L - .08, s * L + .08, .32, .5, -B * .95, B * .95, 0xd5dbe1); for (const b of [-.72, .72]) d(K, s * L - .05, s * L + .05, .65, .85, b - .18, b + .18, s > 0 ? 0xfff6c2 : 0xff3b3b);
    d(K, -.35, -.1, .78, .83, s * B - .04, s * B + .04, 0xd5dbe1); d(K, .62, .78, 1, 1.16, s * 1.1 - .08, s * 1.1 + .08, farbe);
    for (const a of [-1.3, 1.3]) { d(K, a - .32, a + .32, 0, .64, s * .92 - .14, s * .92 + .14, 0x222226); d(K, a - .15, a + .15, .17, .47, s * 1.0 - .09, s * 1.0 + .09, 0xd5dbe1); }
  }
  d(K, L - .02, L + .1, .52, .66, -.3, .3, 0xffffff); d(K, .3, L - .1, 1, 1.03, -.12, .12, 0xffffff);
}
function kiste(x, z, s, farbe = 0xb07b43, y = hoehe(x, z)) {
  const h = s / 2, k = box(x - h, y - .1, z - h, x + h, y + s, z + h, farbe, { hp: 60, art: 'kiste', holz: 12 }), r = new THREE.Color(farbe).multiplyScalar(.68).getHex(), b = s * .1, e = .04; k.anhang = [];
  const d = (...a) => k.anhang.push(box(...a, r, { deko: true }));
  for (const u of [y, y + s - b]) d(x - h - e, u, z - h - e, x + h + e, u + b + .02, z + h + e); for (const p of [-1, 1]) for (const q of [-1, 1]) d(x + p * (h - b / 2) - b / 2 - e, y, z + q * (h - b / 2) - b / 2 - e, x + p * (h - b / 2) + b / 2 + e, y + s, z + q * (h - b / 2) + b / 2 + e);
  return k;
}
function container(x0, y0, z0, x1, y1, z1, farbe) {
  const k = box(x0, y0, z0, x1, y1, z1, farbe, { hp: 400 }), r = new THREE.Color(farbe).multiplyScalar(.78).getHex(), e = .06; k.anhang = []; const d = (...a) => k.anhang.push(box(...a, { deko: true })), lang = x1 - x0 > z1 - z0, n = 9;
  for (let i = 0; i < n; i++) { const t = (i + .5) / n; if (lang) { const m = x0 + (x1 - x0) * t; d(m - .16, y0, z0 - e, m + .16, y1 - .1, z1 + e, r); } else { const m = z0 + (z1 - z0) * t; d(x0 - e, y0, m - .16, x1 + e, y1 - .1, m + .16, r); } }
  d(x0 - .09, y1 - .16, z0 - .09, x1 + .09, y1 + .01, z1 + .09, 0x4a5568);
}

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
  container(x - a, y - .5, z - b, x + a, y + 2.7, z + b, [0xe76f51, 0x2a9d8f, 0xe9c46a, 0x457b9d][i % 4]);
  if (i % 2) { container(x - a, y + 2.7, z - b, x + a, y + 5.4, z + b, [0x457b9d, 0xe76f51, 0x2a9d8f][i % 3]); truhenStellen.push({ x, y: y + 5.4, z, c: .8 }); }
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

// ---------- Der äußere Ring ----------
const FEST = { hp: 1e9, art: 'fest' }, truhe = (x, y, z, c = .6) => truhenStellen.push({ x, y, z, c }), beute = (x, y, z) => lootStellen.push({ x, y, z });
const aufKarte = (x0, z0, x1, z1, f) => gebaeude.push([x0, z0, x1 - x0, z1 - z0, f]);
{ // Hafen Haifischzahn: Lagerhäuser, Container, Kran, Steg und ein Schiff
  const { x, z, h: y } = ORTE[7];
  h(7, -13, -15, 13, 11, 2); h(7, -14, 13, 12, 10, 1);
  [[4, -18, 0], [4, -14.8, 1], [12, -17, 2], [6, 14, 3], [6, 17.2, 0], [14, 15, 1]].forEach(([a, b, f], i) => {
    const F4 = [0xe76f51, 0x2a9d8f, 0xe9c46a, 0x457b9d]; container(x + a - 3.2, y - .5, z + b - 1.4, x + a + 3.2, y + 2.7, z + b + 1.4, F4[f]); aufKarte(x + a - 3.2, z + b - 1.4, x + a + 3.2, z + b + 1.4, F4[f]);
    if (i % 2) { container(x + a - 3.2, y + 2.7, z + b - 1.4, x + a + 3.2, y + 5.4, z + b + 1.4, F4[(f + 1) % 4]); truhe(x + a, y + 5.4, z + b, .8); } else beute(x + a - 4.2, y, z + b);
  });
  for (const a of [-1, 1]) for (const b of [-1, 1]) { box(x + 16 + a * 2.5 - .25, y - 1, z - 8 + b * 2 - .25, x + 16 + a * 2.5 + .25, y + 9, z - 8 + b * 2 + .25, 0xffb703, FEST); balken([x + 16 + a * 2.5, y, z - 8 + b * 2], [x + 16 - a * 2.5, y + 9, z - 8 + b * 2], .16, 0xffb703); }
  box(x + 13, y + 9, z - 10.5, x + 19, y + 11, z - 5.5, 0xfb8500, FEST); balken([x + 15, y + 11, z - 8], [x + 38, y + 17, z - 2], .6, 0xffb703); balken([x + 36.5, y + 16.5, z - 2.4], [x + 36.5, y + 7, z - 2.4], .12, 0x333333);
  box(x + 22, y - .4, z - 6, x + 78, y, z - 1, 0xa9743f, FEST); aufKarte(x + 22, z - 6, x + 78, z - 1, 0xa9743f);
  for (let i = 0; i < 8; i++) for (const b of [-5.8, -1.2]) box(x + 25 + i * 7 - .2, -8, z + b - .2, x + 25 + i * 7 + .2, y + .7, z + b + .2, 0x7a4a26, FEST);
  for (let i = 0; i < 4; i++) kiste(x + 30 + i * 11, z - 5, 1.1, 0xb07b43, y); truhe(x + 76, y, z - 3.5, 1);
  // Das Schiff liegt neben dem Steg
  const s0 = x + 52, s1 = x + 72, a0 = z - .8, a1 = z + 6, d = y + .4; aufKarte(s0, a0, s1 + 4, a1, 0xc1121f);
  box(s0, -1.6, a0, s1, d - .5, a1, 0xc1121f, FEST); box(s0, d - .5, a0, s1, d, a1, 0xc99a5b, FEST); box(s1, -1.2, a0 + 1, s1 + 2.4, d, a1 - 1, 0xc1121f, FEST); box(s1 + 2.4, -.6, a0 + 2.3, s1 + 4.4, d + .4, a1 - 2.3, 0xc1121f, FEST);
  box(s0, d, a1 - .2, s1, d + .7, a1, 0xffffff, { hp: 120 }); box(s0, d, a0, s0 + .2, d + .7, a1, 0xffffff, { hp: 120 });
  box(s0 + 1.5, d, a0 + 1.6, s0 + 7, d + 2.6, a1 - 1.6, 0xffffff, { hp: 400 }); box(s0 + 2.5, d + 2.6, a0 + 2.2, s0 + 5, d + 4.6, a1 - 2.2, 0x14213d, { hp: 200 });
  box(s0 + 12.8, d, a0 + 3.2, s0 + 13.2, d + 11, a0 + 3.6, 0x7a4a26, FEST); box(s0 + 12.9, d + 4, a0 + .2, s0 + 13.1, d + 10, a0 + 6.6, 0xfdf6e3, { deko: true }); box(s0 + 12.86, d + 6, a0 + .2, s0 + 13.14, d + 7.5, a0 + 6.6, 0xe63946, { deko: true });
  truhe(s0 + 10, d, a0 + 3.4, 1); beute(s0 + 17, d, a0 + 3); beute(x, y, z);
}
{ // Burg Rülpsstein: Mauer mit Zinnen, vier Türme, Tor nach Osten
  const { x, z, h: y } = ORTE[8], S = 0xa8a9ad, S2 = 0x8f9196, W = 24;
  const mauer = (a0, b0, a1, b1, u = -3, o = 5) => {
    const m = box(x + a0, y + u, z + b0, x + a1, y + o, z + b1, (a0 + b0) % 8 ? S : 0xb3b4b8, { hp: 500 }); m.anhang = []; aufKarte(x + a0, z + b0, x + a1, z + b1, S2);
    const lang = a1 - a0 > b1 - b0; for (const t of [.25, .75]) for (const q of [0, 1]) { const mx = lang ? a0 + (a1 - a0) * t : q ? a1 - .15 : a0 + .15, mz = lang ? (q ? b1 - .15 : b0 + .15) : b0 + (b1 - b0) * t, l = lang ? [.6, .15] : [.15, .6]; if ((lang ? Math.sign(b0) : Math.sign(a0)) === (q ? 1 : -1)) m.anhang.push(box(x + mx - l[0], y + o, z + mz - l[1], x + mx + l[0], y + o + .8, z + mz + l[1], S2, { deko: true })); }
  };
  for (let k = -W; k < W; k += 4) { mauer(k, -W - .9, k + 4, -W + .9); mauer(k, W - .9, k + 4, W + .9); mauer(-W - .9, k, -W + .9, k + 4); if (k !== -4 && k !== 0) mauer(W - .9, k, W + .9, k + 4); }
  mauer(W - .9, -4, W + .9, 4, 3.6); box(x + W - .5, y - 3, z - 4, x + W + .5, y + 3.6, z - 2.6, 0x7a4a26, { hp: 200 }); box(x + W - .5, y - 3, z + 2.6, x + W + .5, y + 3.6, z + 4, 0x7a4a26, { hp: 200 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const tx = x + a * W, tz = z + b * W, t = box(tx - 2.8, y - 6, tz - 2.8, tx + 2.8, y + 8.5, tz + 2.8, S2, FEST); t.anhang = []; aufKarte(tx - 2.8, tz - 2.8, tx + 2.8, tz + 2.8, 0x6d6f75);
    for (let i = 0; i < 4; i++) box(tx - 3 + i * 1.7, y + 8.5, tz - 3, tx - 2.1 + i * 1.7, y + 9.5, tz - 2.5, S), box(tx - 3 + i * 1.7, y + 8.5, tz + 2.5, tx - 2.1 + i * 1.7, y + 9.5, tz + 3, S);
    box(tx - .08, y + 8.5, tz - .08, tx + .08, y + 13, tz + .08, 0x7a4a26, FEST); box(tx + .08, y + 11.4, tz - .04, tx + 2.2, y + 12.8, tz + .04, a * b > 0 ? 0xe63946 : 0x3a86ff, { deko: true });
    truhe(tx + 1.3, y + 8.5, tz + 1, .5);
  }
  treppe(x - 14, x - 5, z - W + .9, z - W + 2.9, y, y + 5, S2); treppe(x + 5, x + 14, z + W - 2.9, z + W - .9, y, y + 5, S2, -1);
  haus(x - 8, z, 14, 13, 4, 0xc9c6bd, 0x3d5a80); haus(x + 11, z - 14, 10, 10, 1, 0xf4d58d, 0xb5473c); haus(x + 11, z + 13, 10, 9, 2, 0xe88d67, 0x9c5a2e);
  kiste(x + 4, z + 9, 1.4); kiste(x + 5.6, z + 9, 1.1); beute(x + 8, y, z); beute(x - 18, y, z + 17); truhe(x - 19, y, z - 18, .9); truhe(x, y + 5, z - W, .7);
}
{ // Bibber-Dorf: Häuser mit Schneedach und Schneemänner
  const { x, z, h: y } = ORTE[9];
  [[-15, -12, 11, 10, 2, 0x8ecae6], [13, -14, 10, 10, 1, 0xe88d67], [-14, 13, 10, 11, 1, 0xf4d58d], [14, 12, 12, 11, 3, 0xcdb4db]].forEach(([a, b, w, d, s, f]) => haus(x + a, z + b, w, d, s, f, 0xe4f3ff));
  for (const [a, b] of [[0, 0], [-3, -20], [2, 21], [22, 0]]) {
    const u = box(x + a - .8, y - .2, z + b - .8, x + a + .8, y + 1.3, z + b + .8, 0xffffff, { hp: 90 }), d = (...q) => u.anhang.push(box(...q, { deko: true })), X = x + a, Z = z + b; u.anhang = [];
    d(X - .58, y + 1.3, Z - .58, X + .58, y + 2.3, Z + .58, 0xf4faff); d(X - .4, y + 2.3, Z - .4, X + .4, y + 3, Z + .4, 0xffffff); d(X - .62, y + 2.2, Z - .62, X + .62, y + 2.4, Z + .62, 0xe63946);
    d(X - .55, y + 3, Z - .55, X + .55, y + 3.08, Z + .55, 0x22223b); d(X - .34, y + 3.08, Z - .34, X + .34, y + 3.6, Z + .34, 0x22223b); d(X - .07, y + 2.55, Z + .4, X + .07, y + 2.69, Z + .95, 0xff7b00);
    for (const q of [-.18, .18]) d(X + q - .05, y + 2.75, Z + .38, X + q + .05, y + 2.86, Z + .44, 0x111111); for (const q of [1.5, 1.85, .9]) d(X - .06, y + q, Z + (q < 1.3 ? .78 : .56), X + .06, y + q + .12, Z + (q < 1.3 ? .85 : .63), 0x111111);
  }
  for (const [a, b] of [[4, -3], [-5, 4], [-22, 2]]) kiste(x + a, z + b, 1.3, 0xbfe6ff); beute(x + 3, y, z + 2); beute(x - 4, y, z - 4); truhe(x + 22, y, z + 3, .8);
}
{ // Rummel-Platz: Riesenrad (dreht sich in weltBauen), Zirkuszelt und Buden
  const { x, z, h: y } = ORTE[10];
  box(x - 5, y - 1, z - 21, x + 5, y + .5, z - 15, 0x6a4c93, FEST); aufKarte(x - 10, z - 19, x + 10, z - 17, 0xffd23f);
  for (const b of [-20, -16]) { for (const a of [-4.5, 4.5]) balken([x + a, y + .5, z + b], [x, y + 12, z + b], .4, 0xf1faee); } balken([x, y + 12, z - 20.4], [x, y + 12, z - 15.6], .6, 0xffd23f); truhe(x, y + .5, z - 18, 1);
  // Zirkuszelt
  const cx = x - 14, cz = z + 12; aufKarte(cx - 7, cz - 7, cx + 7, cz + 7, 0xe63946);
  for (const a of [-6.4, 0, 6.4]) for (const b of [-6.4, 0, 6.4]) if (a || b) box(cx + a - .2, y - .5, cz + b - .2, cx + a + .2, y + 4, cz + b + .2, 0xffd23f, FEST);
  for (let i = 0; i < 7; i++) box(cx - 7.2 + i, y + 4 + i * .6, cz - 7.2 + i, cx + 7.2 - i, y + 4.6 + i * .6, cz + 7.2 - i, i % 2 ? 0xffffff : 0xe63946, FEST);
  box(cx - 2, y - .3, cz - 2, cx + 2, y + .45, cz + 2, 0x3a86ff, FEST); truhe(cx, y + .45, cz, 1); beute(cx + 4, y, cz + 3); beute(cx - 4, y, cz - 3);
  // Buden
  [[10, 6, 0xff5d8f], [18, 6, 0x3a86ff], [10, 17, 0x8ac926], [18, 17, 0xff924c], [-20, -9, 0xb14bff]].forEach(([a, b, f]) => {
    const X = x + a, Z = z + b; box(X - 2, y - .3, Z + 1, X + 2, y + 1.1, Z + 1.5, f, { hp: 90, art: 'kiste' }); box(X - 2, y - .3, Z - 1.6, X + 2, y + 2.8, Z - 1.4, f, { hp: 140 });
    for (const q of [-1.95, 1.8]) box(X + q, y - .3, Z + 1.3, X + q + .15, y + 2.8, Z + 1.45, 0xffffff, { hp: 90 }); const dach = box(X - 2.3, y + 2.8, Z - 1.8, X + 2.3, y + 3, Z + 2, 0xffffff, { hp: 140 });
    dach.anhang = [0, 1, 2, 3].map(i => box(X - 2.32 + i * 1.18, y + 2.6, Z - 1.82, X - 1.74 + i * 1.18, y + 3.03, Z + 2.02, f, { deko: true })); aufKarte(X - 2.3, Z - 1.8, X + 2.3, Z + 2, f); if (R2()) truhe(X, y, Z - .4, .6); else beute(X, y, Z);
  });
  h(10, 18, -14, 11, 10, 2);
}
{ // Mücken-Camp: Zelte (zwei Rampen aneinander), Lagerfeuer und Hütten
  const { x, z, h: y } = ORTE[11];
  [[-9, -8, 0xff924c], [0, -13, 0x3a86ff], [10, -8, 0x8ac926], [12, 5, 0xff5d8f], [-12, 5, 0xffd23f]].forEach(([a, b, f]) => { const X = x + a, Z = z + b; treppe(X - 2.3, X, Z - 2.4, Z + 2.4, y - .1, y + 2.5, f); treppe(X, X + 2.3, Z - 2.4, Z + 2.4, y - .1, y + 2.5, f, -1); aufKarte(X - 2.3, Z - 2.4, X + 2.3, Z + 2.4, f); if (R2()) truhe(X, y, Z, .8); else beute(X, y, Z); });
  for (let i = 0; i < 8; i++) { const w = i * .785; box(x + Math.cos(w) * 1.5 - .3, y - .2, z + Math.sin(w) * 1.5 - .3, x + Math.cos(w) * 1.5 + .3, y + .3, z + Math.sin(w) * 1.5 + .3, 0x8d8f94, { hp: 60, art: 'kiste' }); balken([x + Math.cos(w) * .9, y + .1, z + Math.sin(w) * .9], [x, y + 1, z], .16, 0x7a4a26); balken([x + Math.cos(w) * .35, y + .2, z + Math.sin(w) * .35], [x, y + 1.5 + (i % 3) * .3, z], .22, i % 2 ? 0xff7b00 : 0xffd23f); }
  for (const b of [-4, 4]) box(x - 2, y - .1, z + b - .35, x + 2, y + .55, z + b + .35, 0x7a4a26, { hp: 90, art: 'kiste' });
  haus(x - 11, z + 17, 11, 9, 1, 0xa9743f, 0x5a7d3a); haus(x + 10, z + 17, 10, 9, 2, 0x9a6a3f, 0x5a7d3a); beute(x + 3, y, z);
}
{ // Mumien-Wüste: Stufen-Pyramide mit Geheimgang, Säulen und Lehmhäuser
  const { x, z, h: y } = ORTE[12], hell = 0xe9c98a, dunkel = 0xdab573;
  for (let i = 0; i < 9; i++) {
    const w = 15 - i * 1.6, u = y + i * 1.1 - (i ? 0 : 1), o = y + (i + 1) * 1.1, f = i % 2 ? dunkel : hell; aufKarte(x - w, z - w, x + w, z + w, f);
    if (i < 3) { box(x - w, u, z - w, x + w, o, z - 1.6, f, FEST); box(x - w, u, z + 1.6, x + w, o, z + w, f, FEST); } // unten ist der Gang frei
    else box(x - w, u, z - w, x + w, o, z + w, f, FEST);
  }
  box(x - 1.2, y + 9.9, z - 1.2, x + 1.2, y + 11, z + 1.2, 0xffd23f, FEST); truhe(x, y + 11, z, 1); truhe(x, y, z - .6, 1); beute(x + 5, y, z); beute(x - 5, y, z);
  for (const a of [-18, 18]) for (const b of [-5, 5]) { box(x + a - .8, y - 1, z + b - .8, x + a + .8, y + 6, z + b + .8, dunkel, FEST); box(x + a - .5, y + 6, z + b - .5, x + a + .5, y + 7, z + b + .5, 0xffd23f, FEST); }
  haus(x - 14, z - 24, 11, 10, 2, hell, 0xc08a4a); haus(x + 13, z - 24, 10, 10, 1, 0xf0d9a8, 0x2a9d8f); haus(x + 4, z + 25, 12, 10, 2, hell, 0xb5473c);
}
{ // Flipflop-Strand: bunte Strandhäuser, Sonnenschirme und Handtücher
  const { x, z, h: y } = ORTE[13];
  haus(x - 13, z - 12, 11, 10, 2, 0xffc8dd, 0x2a9d8f); haus(x + 9, z - 15, 10, 10, 1, 0xbde0fe, 0xe76f51); haus(x - 15, z + 9, 10, 10, 1, 0xfff1a8, 0x3a86ff);
  for (let i = 0; i < 7; i++) {
    const X = x + 2 + (i % 3) * 8, Z = z + 1 + Math.floor(i / 3) * 8, f = [0xe63946, 0x3a86ff, 0xffd23f, 0x8ac926][i % 4], p = box(X - .07, y - .3, Z - .07, X + .07, y + 2.5, Z + .07, 0xffffff, { hp: 30, art: 'kiste' });
    p.anhang = [box(X - 1.5, y + 2.4, Z - 1.5, X + 1.5, y + 2.55, Z + 1.5, f, { deko: true }), box(X - 1, y + 2.55, Z - 1, X + 1, y + 2.7, Z + 1, 0xffffff, { deko: true }), box(X - .5, y + 2.7, Z - .5, X + .5, y + 2.85, Z + .5, f, { deko: true }), box(X + .5, y, Z - 1, X + 1.5, y + .05, Z + 1.1, f, { deko: true })]; if (i % 3 === 0) beute(X - 1, y, Z);
  }
  truhe(x + 19, y, z + 18, .9); auto(x - 1, z - 8, true, 0xffca3a);
}
h(14, 0, 0, 9, 9, 3); // Wackel-Gipfel
{ // Vollgas-Ring: Rennstrecke mit Startbogen, Tribüne und Reifenstapeln
  const { x, z, h: y } = ORTE[15];
  haus(x - 14, z - 4, 12, 10, 2, 0xf1faee, 0xe63946);
  for (let i = 0; i < 5; i++) { box(x - 2, y - .5, z - 12 - i * 1.4, x + 18, y + .55 * (i + 1), z - 10.6 - i * 1.4, i % 2 ? 0x3a86ff : 0xffd23f, FEST); } aufKarte(x - 2, z - 17.6, x + 18, z - 10.6, 0x3a86ff); truhe(x + 8, y + 2.75, z - 17, .9);
  for (const b of [23, 37.5]) box(x - .4, y - 1, z + b - .4, x + .4, y + 7, z + b + .4, 0xffffff, FEST);
  for (let i = 0; i < 14; i++) for (let k = 0; k < 2; k++) box(x - .3, y + 5.4 + k * .8, z + 23.2 + i, x + .3, y + 6.2 + k * .8, z + 24.2 + i, (i + k) % 2 ? 0x111111 : 0xffffff, FEST);
  for (let i = 0; i < 18; i++) { const w = i * Math.PI / 9 + .1, X = x + Math.cos(w) * 33, Z = z + Math.sin(w) * (23 + Math.sin(w * 2) * 4); const t = box(X - .6, y - .1, Z - .6, X + .6, y + 1.1, Z + .6, i % 2 ? 0x22223b : 0xe63946, { hp: 40, art: 'kiste' }); t.anhang = [box(X - .64, y + .45, Z - .64, X + .64, y + .6, Z + .64, 0xffffff, { deko: true })]; }
  kiste(x + 4, z + 6, 1.4); kiste(x + 5.7, z + 6, 1.1); beute(x + 2, y, z); beute(x + 14, y, z + 6); truhe(x + 12, y, z + 10, .8);
  for (const a of [4, 9, 14]) parkPlaetze.push([x + a, z + 28.5, Math.PI / 2, a === 9 ? 3 : 0], [x + a, z + 32, Math.PI / 2, a === 9 ? 0 : 3]);
}
{ // Flughafen Flatterstein: Landebahn, zwei Flugzeuge, Halle und Turm
  const { x, z, h: y } = ORTE[16];
  haus(x - 24, z - 6, 10, 10, 4, 0xf1faee, 0x457b9d);
  const hx = x + 12, hz = z - 20; aufKarte(hx - 9, hz - 6, hx + 9, hz + 6, 0x8d99ae); // Halle, vorne offen
  box(hx - 9, y - .5, hz - 6, hx + 9, y + 6, hz - 5.6, 0x8d99ae, { hp: 500 }); for (const a of [-9, 8.6]) box(hx + a, y - .5, hz - 5.6, hx + a + .4, y + 6, hz + 6, 0x8d99ae, { hp: 500 });
  box(hx - 9.3, y + 6, hz - 6.3, hx + 9.3, y + 6.4, hz + 6.3, 0xe63946, FEST); box(hx - 6, y + 6.4, hz - 6.3, hx + 6, y + 7.2, hz + 6.3, 0xe63946, FEST);
  const flieger = (X, Z, f) => {
    box(X - 6, y + 1, Z - 1.1, X + 5, y + 3, Z + 1.1, 0xffffff, FEST); box(X + 5, y + 1.2, Z - .8, X + 6.6, y + 2.5, Z + .8, f, FEST); box(X + 3.2, y + 3, Z - .8, X + 4.8, y + 3.6, Z + .8, 0x9fdcf5, FEST);
    box(X - 1.6, y + 1.5, Z - 7.5, X + 1.4, y + 1.8, Z + 7.5, f, FEST); box(X - 6, y + 2.4, Z - 3, X - 4.4, y + 2.65, Z + 3, f, FEST); box(X - 6, y + 3, Z - .15, X - 4.2, y + 5.4, Z + .15, f, FEST);
    for (const [a, b] of [[4, 0], [-1, 2], [-1, -2]]) box(X + a - .3, y - .1, Z + b - .15, X + a + .3, y + 1.5, Z + b + .15, 0x22222b, FEST);
    for (let i = 0; i < 7; i++) box(X - 3.6 + i, y + 2.2, Z - 1.13, X - 3.1 + i, y + 2.6, Z + 1.13, 0x3d5a80, { deko: true });
    truhe(X, y + 1.8, Z + 5, .8); aufKarte(X - 6, Z - 1.1, X + 6.6, Z + 1.1, 0xffffff); aufKarte(X - 1.6, Z - 7.5, X + 1.4, Z + 7.5, f);
  };
  flieger(x - 6, z + 1, 0xff924c); flieger(hx, hz + 1.8, 0x8ac926);
  kiste(x + 24, z - 18, 1.5); kiste(x + 25.8, z - 18, 1.2); beute(x + 24, y, z - 14); beute(x + 6, y, z - 4); truhe(x + 27, y, z, .8);
  parkPlaetze.push([x + 18, z + 5, 0, 1], [x + 23, z + 5, 0, 2]);
}
{ // Dino-Park
  const { x, z, h: y } = ORTE[17];
  const lang = (X, Z, f, f2, s) => { // Langhals
    const b = (a0, u, b0, a1, o, b1, q = f) => box(X + (s > 0 ? a0 : -a1), y + u, Z + b0, X + (s > 0 ? a1 : -a0), y + o, Z + b1, q, FEST);
    for (const a of [-2.6, 1.6]) for (const c of [-1.5, .5]) b(a, -.5, c, a + 1, 2.6, c + 1, f2); b(-3.2, 2.6, -1.7, 3.2, 5, 1.7); b(-4.6, 2.9, -.9, -3.2, 4.4, .9); b(-6, 2.7, -.55, -4.6, 3.7, .55); b(-7.4, 2.3, -.3, -6, 2.9, .3);
    b(3.2, 3.6, -.8, 4.2, 6, .8); b(4, 5, -.65, 4.9, 8, .65); b(4.6, 7, -.6, 5.4, 10, .6); b(4.6, 10, -.8, 7.2, 11.2, .8); for (const c of [-.86, .74]) box(X + s * 6 - .15, y + 10.7, Z + c, X + s * 6 + .15, y + 11, Z + c + .12, 0x111111, { deko: true }); aufKarte(X - 4, Z - 1.7, X + 4, Z + 1.7, f);
  };
  const rex = (X, Z, f, f2) => { // T-Rex schaut nach Süden
    const b = (a0, u, b0, a1, o, b1, q = f) => box(X + a0, y + u, Z + b0, X + a1, y + o, Z + b1, q, FEST);
    b(-1.5, -.5, -.6, -.5, 3, .6, f2); b(.5, -.5, -.6, 1.5, 3, .6, f2); b(-1.6, 3, -1.6, 1.6, 6, 1.4); b(-.9, 3, -3.4, .9, 4.4, -1.6); b(-.5, 2.8, -5.2, .5, 3.7, -3.4); b(-1.2, 6, -.4, 1.2, 8.4, 2); b(-1, 6.9, 2, 1, 8, 4.4); b(-.9, 6, 2, .9, 6.5, 4, f2);
    for (const a of [-1.9, 1.6]) b(a, 4.4, 1, a + .3, 4.8, 2.3, f2); for (const a of [-1.24, 1.1]) box(X + a, y + 7.6, Z + 1, X + a + .14, y + 8, Z + 1.4, 0xffffff, { deko: true }); for (let i = 0; i < 4; i++) box(X - .9 + i * .5, y + 6.6, Z + 4.1, X - .65 + i * .5, y + 6.9, Z + 4.35, 0xffffff, { deko: true }); aufKarte(X - 1.6, Z - 3, X + 1.6, Z + 4, f);
  };
  lang(x - 12, z - 9, 0x5aa9e6, 0x3f88c5, 1); lang(x + 14, z - 13, 0x9bc53d, 0x7aa02c, -1); rex(x + 13, z + 9, 0xe76f51, 0xbc4b30); haus(x - 13, z + 13, 11, 10, 2, 0xd9c2a0, 0x5a7d3a);
  for (const [a, b] of [[-1, -3], [1, -2.2], [0, -4.6]]) { const e = box(x + a - .5, y - .1, z + b - .5, x + a + .5, y + 1.3, z + b + .5, 0xfdf6e3, { hp: 60, art: 'kiste' }); e.anhang = [box(x + a - .54, y + .3, z + b - .2, x + a + .54, y + .7, z + b + .2, 0x8ac926, { deko: true })]; }
  truhe(x - 12, y, z - 9, 1); truhe(x + 14, y, z - 13, .8); truhe(x + 13, y, z + 13, .8); beute(x, y, z + 3); beute(x + 5, y, z - 4); parkPlaetze.push([x + 3, z + 20, 0, 1]);
}
{ // Klötzchen-Wiese: riesige Bauklötze und eine Riesen-Ente
  const { x, z, h: y } = ORTE[18], K = [0xe63946, 0x3a86ff, 0xffd23f, 0x8ac926, 0xff924c, 0xb14bff];
  const klotz = (a, b, u, f, w = 1.6) => { const k = box(x + a - w, y + u - (u ? 0 : .3), z + b - w, x + a + w, y + u + w * 2, z + b + w, K[f % 6], { hp: 260 }), q = w * .55; k.anhang = [box(x + a - q, y + u + w * .45, z + b - w - .06, x + a + q, y + u + w * 1.55, z + b + w + .06, 0xffffff, { deko: true }), box(x + a - w - .06, y + u + w * .45, z + b - q, x + a + w + .06, y + u + w * 1.55, z + b + q, 0xffffff, { deko: true })]; if (!u) aufKarte(x + a - w, z + b - w, x + a + w, z + b + w, K[f % 6]); };
  [[-16, -12], [-12.4, -12], [-8.8, -12], [-14.2, -12, 3.2], [-10.6, -12, 3.2], [-12.4, -12, 6.4], [14, -14], [17.6, -14], [15.8, -14, 3.2], [15, 13], [15, 16.6], [18.6, 13], [15, 14.8, 3.2], [-3, 18], [-18, 5], [6, -20]].forEach(([a, b, u = 0], i) => klotz(a, b, u, i));
  treppe(x + 6.2, x + 12.2, z - 15.4, z - 12.6, y - .1, y + 3.2, 0xffffff); truhe(x + 17.6, y + 3.2, z - 14, .9); truhe(x - 12.4, y + 9.6, z - 12, 1); beute(x + 14, y, z + 9);
  const E = (a0, u, b0, a1, o, b1, f = 0xffd23f) => box(x + a0, y + u, z + b0, x + a1, y + o, z + b1, f, FEST); // Ente
  E(-4, -.5, -2.6, 3, 3.4, 2.6); E(-5.4, 2, -1.6, -4, 4.4, 1.6); E(1, 3.4, -1.8, 4.6, 6.8, 1.8); E(4.6, 4.4, -1.1, 6.2, 5.2, 1.1, 0xff7b00); E(-2.6, 1, -3.1, 1.4, 2.7, 3.1, 0xffbf1f); for (const b of [-1.86, 1.74]) box(x + 3.4, y + 5.4, z + b, x + 4, y + 6, z + b + .12, 0x111111, { deko: true }); aufKarte(x - 5.4, z - 2.6, x + 4.6, z + 2.6, 0xffd23f);
  truhe(x - 1.5, y + 3.4, z, 1); haus(x - 14, z + 17, 10, 10, 2, 0xf7a1c4, 0x3a86ff); beute(x, y, z + 6); beute(x + 8, y, z - 5);
}
{ // Tankstelle Tröpfel
  const { x, z, h: y } = ORTE[19];
  for (const a of [-6, 6]) for (const b of [-3, 3]) box(x + a - .3, y - .5, z + b - .3, x + a + .3, y + 4.6, z + b + .3, 0xffffff, FEST);
  box(x - 8, y + 4.6, z - 5, x + 8, y + 5.4, z + 5, 0xe63946, FEST); box(x - 8.1, y + 4.85, z - 5.1, x + 8.1, y + 5.15, z + 5.1, 0xffffff, { deko: true }); aufKarte(x - 8, z - 5, x + 8, z + 5, 0xe63946);
  for (const a of [-3, 3]) { const p = box(x + a - .5, y - .2, z - .7, x + a + .5, y + 2, z + .7, 0xffd23f, { hp: 90 }); p.anhang = [box(x + a - .54, y + 1.2, z - .45, x + a + .54, y + 1.75, z + .45, 0x14213d, { deko: true }), box(x + a - .7, y + .5, z + .2, x + a + .7, y + 1.1, z + .35, 0x222222, { deko: true })]; }
  haus(x + 1, z - 16, 14, 10, 1, 0xf1faee, 0xe63946); haus(x - 13, z + 13, 10, 10, 2, 0xb5e48c, 0x9c5a2e); truhe(x, y + 5.4, z, .9); beute(x + 10, y, z - 6); beute(x, y, z + 7); truhe(x + 17, y, z - 10, .7);
  parkPlaetze.push([x + 9, z + 12, 0, 1], [x + 14, z + 12, 0, 2], [x + 19, z + 12, 0, 0]);
}
{ // Ufo-Krater: ein Ufo ist abgestürzt
  const { x, z, h: y } = ORTE[20], G = 0x9aa5b8;
  for (const [a, b] of [[8, 3.3], [6.2, 6.2], [3.3, 8]]) box(x - a, y + .9, z - b, x + a, y + 2, z + b, G, FEST); for (const [a, b] of [[5.4, 2.2], [4.1, 4.1], [2.2, 5.4]]) { box(x - a, y - .5, z - b, x + a, y + .9, z + b, 0x6b7489, FEST); box(x - a, y + 2, z - b, x + a, y + 2.9, z + b, 0xb9c3d3, FEST); }
  for (const [a, b] of [[3, 1.3], [2.3, 2.3], [1.3, 3]]) box(x - a, y + 2.9, z - b, x + a, y + 4.6, z + b, 0x7ae7ff, { hp: 300 });
  for (let i = 0; i < 12; i++) { const w = i * .5236, r = 7.3; box(x + Math.cos(w) * r - .3, y + 2, z + Math.sin(w) * r - .3, x + Math.cos(w) * r + .3, y + 2.35, z + Math.sin(w) * r + .3, i % 2 ? 0xb8ff3b : 0xff5dff, { deko: true }); }
  for (let i = 0; i < 9; i++) { const w = i * .7 + .3, r = 12 + (i % 3) * 3, s = .5 + (i % 3) * .35; box(x + Math.cos(w) * r - s, y - .3, z + Math.sin(w) * r - s, x + Math.cos(w) * r + s, y + s * 1.6, z + Math.sin(w) * r + s, i % 2 ? 0x7dff6b : 0x4cd137, { hp: 60, art: 'kiste' }); }
  aufKarte(x - 6.2, z - 6.2, x + 6.2, z + 6.2, G); truhe(x + 6.4, y + 2, z, 1); truhe(x - 6.4, y + 2, z, 1); truhe(x, y, z + 14, .8); beute(x + 10, y, z - 6); beute(x - 11, y, z + 4); parkPlaetze.push([x + 17, z + 8, 0, 3]);
}
// ---------- Schatz-Orte ----------
const goldTruhe = (x, y, z) => truhenStellen.push({ x, y, z, c: 1, gold: true }), goldBeute = (x, y, z) => lootStellen.push({ x, y, z, gold: true });
const ABC = { A: '010101111101101', B: '110101110101110', D: '110101101101110', E: '111100110100111', G: '011100101101011', H: '101101111101101', I: '111010010010111', K: '101101110101101', L: '100100100100111', M: '1000111011101011000110001', N: '10011101101110011001', O: '010101101101010', S: '011100010001110', U: '101101101101111' };
function schrift(wort, mx, y, z, g, farbe) { // Leuchtschrift aus kleinen Würfeln, man liest sie von vorne (+z)
  const breit = [...wort].map(b => ABC[b].length / 5); let x = mx - (breit.reduce((a, b) => a + b + 1, 0) - 1) * g / 2;
  [...wort].forEach((b, n) => { [...ABC[b]].forEach((p, i) => { if (p === '1') { const X = x + i % breit[n] * g, Y = y + (4 - Math.floor(i / breit[n])) * g; box(X, Y, z, X + g, Y + g, z + .15, farbe, { deko: true }); } }); x += (breit[n] + 1) * g; });
}
function barren(x, y, z, n = 3) { for (let r = 0; r < n; r++) for (let i = 0; i < n - r; i++) box(x + (i - (n - r) / 2) * .46, y + r * .2, z - .4, x + (i - (n - r) / 2) * .46 + .4, y + r * .2 + .18, z + .4, i % 2 ? 0xffd23f : 0xffc021, { deko: true }); }
function tresorTuer(x0, y, z, x1, h, ort, hp) { // dicke Stahltür: erst kaputt machen, dann geht der Alarm los
  const t = box(x0, y, z - .22, x1, y + h, z + .22, 0x8d99ae, { hp, art: 'tresor', holz: 2, alarm: ort }), m = (x0 + x1) / 2, d = (...a) => t.anhang.push(box(...a, { deko: true })); t.anhang = [];
  d(m - .7, y + h / 2 - .1, z + .22, m + .7, y + h / 2 + .1, z + .42, 0xffd23f); d(m - .1, y + h / 2 - .7, z + .22, m + .1, y + h / 2 + .7, z + .42, 0xffd23f); d(m - .22, y + h / 2 - .22, z + .22, m + .22, y + h / 2 + .22, z + .5, 0xe0a100);
  for (const a of [x0 + .1, x1 - .25]) for (const b of [.2, h / 2, h - .4]) d(a, y + b, z + .22, a + .15, y + b + .2, z + .3, 0x4a5568);
}
{ // Bonzen-Bank: Säulen, Schalterhalle und hinten ein Tresorraum
  const { x, z, h } = ORTE[21], y = h + .25, M = 0xf1ece0, G = 0xffd23f, S = 0x5c677d;
  box(x - 12, h - 2, z - 10, x + 12, y, z + 13, 0xd9d3c4, FEST); box(x - 6, h - 2, z + 13, x + 6, h + .12, z + 14.2, 0xc9c2b0, FEST); aufKarte(x - 12, z - 10, x + 12, z + 13, 0xe9d8a6);
  const f = m => [m - 1, m + 1, 1.2, 3.6];
  wand('x', z + 8, x - 11, x + 11, y, 6, M, [f(x - 7), [x - 1.6, x + 1.6, 0, 3.4], f(x + 7)], 1, 0x1d6f42); wand('x', z - 9, x - 11, x + 11, y, 6, M, [], -1, 0x1d6f42);
  wand('z', x - 11, z - 9, z + 8, y, 6, M, [f(z + 3)], -1, 0x1d6f42); wand('z', x + 11, z - 9, z + 8, y, 6, M, [[z + 2, z + 4, 0, 3]], 1, 0x1d6f42);
  box(x - 12, y + 6, z - 10, x + 12, y + 6.6, z + 13, 0xe6dfcd, FEST); for (let i = 0; i < 4; i++) box(x - 11 + i * 2.6, y + 6.6 + i * .7, z + 9, x + 11 - i * 2.6, y + 7.3 + i * .7, z + 12.6, i % 2 ? 0xe6dfcd : M, FEST);
  for (const a of [-10.5, -6.5, -3, 3, 6.5, 10.5]) { box(x + a - .5, y, z + 11.3, x + a + .5, y + 6, z + 12.3, 0xffffff, FEST); box(x + a - .7, y, z + 11.1, x + a + .7, y + .4, z + 12.5, G, { deko: true }); box(x + a - .7, y + 5.5, z + 11.1, x + a + .7, y + 6, z + 12.5, G, { deko: true }); }
  schrift('BANK', x, y + 6.8, z + 12.65, .36, G);
  // Tresorraum aus Stahl, da kommt nur durch die Tür rein
  box(x - 6, y, z - 8.8, x - 5.4, y + 4.4, z - 1, S, FEST); box(x + 5.4, y, z - 8.8, x + 6, y + 4.4, z - 1, S, FEST); box(x - 5.4, y, z - 8.8, x + 5.4, y + 4.4, z - 8.4, S, FEST); box(x - 6, y + 4.4, z - 8.8, x + 6, y + 4.8, z - 1, S, FEST);
  box(x - 5.4, y, z - 1.5, x - 1.3, y + 4.4, z - 1, S, FEST); box(x + 1.3, y, z - 1.5, x + 5.4, y + 4.4, z - 1, S, FEST); box(x - 1.3, y + 3, z - 1.5, x + 1.3, y + 4.4, z - 1, S, FEST); tresorTuer(x - 1.3, y, z - 1.25, x + 1.3, 3, 'Bonzen-Bank', 900);
  box(x - 5.3, y, z - 8.3, x + 5.3, y + .03, z - 1.6, 0x7f1d1d, { deko: true }); for (const a of [-4.4, 4.4]) for (const b of [-7.4, -5.6, -3.8]) barren(x + a, y, z + b, 4);
  goldTruhe(x - 2.3, y, z - 5.6); goldTruhe(x, y, z - 5.6); goldTruhe(x + 2.3, y, z - 5.6);
  // Schalter, Teppich und Seile
  for (const a of [-9.5, 6.5]) { const t = box(x + a, y, z - .4, x + a + 3, y + 1.15, z + .5, 0x7a4a26, { hp: 120 }); t.anhang = [box(x + a - .1, y + 1.15, z - .5, x + a + 3.1, y + 1.25, z + .6, M, { deko: true }), box(x + a + .3, y + 1.25, z - .1, x + a + 2.7, y + 2.1, z - .04, 0x9fdcf5, { deko: true })]; }
  box(x - 1.4, y, z - .8, x + 1.4, y + .03, z + 12, 0xb3202c, { deko: true }); for (const a of [-1.9, 1.9]) for (const b of [1, 3.5, 6]) box(x + a - .07, y, z + b - .07, x + a + .07, y + 1, z + b + .07, G, { deko: true });
  goldBeute(x - 8, y, z + 3); goldBeute(x + 8, y, z + 5.5); goldBeute(x - 8, y, z - 5); truhe(x + 9, y, z - 6, 1); beute(x + 4, y, z + 4);
  parkPlaetze.push([x + 17, z + 6, 0, 2], [x - 17, z + 6, 0, 0]);
}
{ // Geheim-Bunker: Beton, Stahltür, Sandsäcke und eine Antenne
  const { x, z, h } = ORTE[22], y = h + .1, B = 0x7d8471, B2 = 0x69705f;
  box(x - 9, h - 2, z - 8, x + 9, y, z + 7, 0x8a8f80, FEST); aufKarte(x - 9, z - 8, x + 9, z + 7, B);
  box(x - 9, y, z - 8, x - 8, y + 4, z + 7, B, FEST); box(x + 8, y, z - 8, x + 9, y + 4, z + 7, B, FEST); box(x - 8, y, z - 8, x + 8, y + 4, z - 7, B, FEST); box(x - 8, y, z + 6, x - 1.4, y + 4, z + 7, B, FEST); box(x + 1.4, y, z + 6, x + 8, y + 4, z + 7, B, FEST); box(x - 1.4, y + 2.9, z + 6, x + 1.4, y + 4, z + 7, B, FEST);
  box(x - 9.4, y + 4, z - 8.4, x + 9.4, y + 4.7, z + 7.4, B2, FEST); box(x - 6, y + 4.7, z - 5, x + 6, y + 5.5, z + 4, 0x5f7a45, FEST); tresorTuer(x - 1.4, y, z + 6.6, x + 1.4, 2.9, 'Geheim-Bunker', 600);
  schrift('GEHEIM', x, y + 5.6, z + 3.6, .3, 0xff4d4d); for (let i = 0; i < 8; i++) box(x - 9.4 + i * 2.35, y + 4.2, z + 7.4, x - 8.2 + i * 2.35, y + 4.5, z + 7.46, 0xffd23f, { deko: true });
  goldTruhe(x - 3.5, y, z - 3.5); goldTruhe(x + 3.5, y, z - 3.5); goldBeute(x, y, z - 5); goldBeute(x, y, z + 1); goldBeute(x + 4.5, y, z + 2.5);
  kiste(x - 6.6, z - 5.6, 1.3, 0x5c6b45, y); kiste(x - 6.6, z - 4, 1, 0x5c6b45, y); kiste(x + 6.6, z - 5.6, 1.4, 0x5c6b45, y); box(x - 7.4, y, z + 1, x - 6, y + 1.5, z + 4, 0x343a40, { hp: 120 }); for (let i = 0; i < 6; i++) box(x - 6, y + .5 + i % 2 * .5, z + 1.2 + i * .45, x - 5.95, y + .7 + i % 2 * .5, z + 1.45 + i * .45, [0x7dff6b, 0xff4d4d, 0xffd23f][i % 3], { deko: true });
  for (const [a, b] of [[-7, 12], [-4.6, 12.6], [4.6, 12.6], [7, 12], [-13, 3], [13, 3], [-13, -4], [13, -4]]) { const s = box(x + a - 1.1, h - .3, z + b - .5, x + a + 1.1, h + 1, z + b + .5, 0xcbb88a, { hp: 140, art: 'kiste' }); s.anhang = [box(x + a - 1.15, h + .3, z + b - .55, x + a + 1.15, h + .38, z + b + .55, 0x9c8a5e, { deko: true })]; }
  box(x + 12, h - 1, z - 11, x + 12.4, h + 12, z - 10.6, 0xb0bec5, FEST); for (let i = 0; i < 4; i++) box(x + 10.8 + i * .3, h + 5 + i * 2, z - 10.9, x + 13.6 - i * .3, h + 5.15 + i * 2, z - 10.7, 0xe63946, { deko: true }); truhe(x - 13, h, z - 9, .8); parkPlaetze.push([x + 16, z + 9, 0, 1]);
}
{ // Museum Mumpitz: große Halle mit Saurier-Skelett und goldenen Pokalen
  const { x, z, h } = ORTE[23], y = h + .2, M = 0xe8c7a0, D = 0x7b2d42, W = 0xfdf6e3, G = 0xffd23f, f = m => [m - 1, m + 1, 1.2, 3.8];
  box(x - 14, h - 2, z - 10, x + 14, y, z + 10, 0xcfc4b2, FEST); aufKarte(x - 13, z - 9, x + 13, z + 9, D);
  wand('x', z + 9, x - 13, x + 13, y, 6, M, [f(x - 9), f(x - 4.5), [x - 1.8, x + 1.8, 0, 3.6], f(x + 4.5), f(x + 9)], 1, D); wand('x', z - 9, x - 13, x + 13, y, 6, M, [f(x - 7), [x - 1, x + 1, 0, 2.8], f(x + 7)], -1, D);
  wand('z', x - 13, z - 9, z + 9, y, 6, M, [f(z - 4), f(z + 4)], -1, D); wand('z', x + 13, z - 9, z + 9, y, 6, M, [f(z - 4), f(z + 4)], 1, D);
  for (const a of [-12.7, 12.7]) for (const b of [-8.7, 8.7]) box(x + a - .5, y, z + b - .5, x + a + .5, y + 6, z + b + .5, W, FEST);
  box(x - 13.6, y + 6, z - 9.6, x + 13.6, y + 6.5, z - 3, D, FEST); box(x - 13.6, y + 6, z + 3, x + 13.6, y + 6.5, z + 9.6, D, FEST); box(x - 13.6, y + 6, z - 3, x - 8, y + 6.5, z + 3, D, FEST); box(x + 8, y + 6, z - 3, x + 13.6, y + 6.5, z + 3, D, FEST); // in der Mitte ist das Dach offen: da kann man reinfliegen!
  schrift('MUSEUM', x, y + 6.7, z + 9.3, .4, G);
  // Skelett auf einem Podest
  box(x - 4.5, y, z - 1.3, x + 4.5, y + .5, z + 1.3, 0x5a3e2b, FEST); const k = (...a) => box(...a, W, { deko: true }); for (let i = 0; i < 9; i++) k(x - 3.6 + i * .75, y + 2.5 + Math.sin(i * .5) * .35, z - .14, x - 3 + i * .75, y + 2.8 + Math.sin(i * .5) * .35, z + .14);
  for (let i = 0; i < 4; i++) for (const q of [-1, 1]) k(x - 1.4 + i * .75, y + 1.6, z + q * .55 - .07, x - 1.25 + i * .75, y + 2.8, z + q * .55 + .07); for (const a of [-1.5, 1.4]) for (const q of [-.5, .5]) k(x + a - .13, y + .5, z + q - .13, x + a + .13, y + 1.7, z + q + .13);
  k(x + 3.1, y + 2.6, z - .4, x + 4.4, y + 3.4, z + .4); k(x + 3.3, y + 2.25, z - .3, x + 4.3, y + 2.45, z + .3); for (const q of [-.42, .36]) box(x + 3.6, y + 3, z + q, x + 3.85, y + 3.22, z + q + .06, 0x111111, { deko: true });
  for (const [a, b] of [[-9, -5], [9, -5], [-9, 5], [9, 5]]) { const p = box(x + a - .5, y, z + b - .5, x + a + .5, y + 1.1, z + b + .5, W, { hp: 100 }), d = (...q) => p.anhang.push(box(...q, G, { deko: true })), X = x + a, Z = z + b; p.anhang = []; d(X - .1, y + 1.1, Z - .1, X + .1, y + 1.5, Z + .1); d(X - .3, y + 1.5, Z - .3, X + .3, y + 2, Z + .3); d(X - .5, y + 1.6, Z - .06, X + .5, y + 1.8, Z + .06); goldBeute(X + (a > 0 ? -1.5 : 1.5), y, Z); }
  goldTruhe(x - 10.5, y, z); goldTruhe(x + 10.5, y, z); truhe(x + 4, y, z - 7, .8); beute(x - 4, y, z + 6); parkPlaetze.push([x - 18, z + 5, 0, 3], [x + 18, z + 5, 0, 0]);
}
{ // Goldmine: ein Felsberg mit Tunnel, Schienen und Lore
  const { x, z, h: y } = ORTE[24], S = [0x7d7f86, 0x8d8f94, 0x6f7178], G = 0xffd23f;
  box(x - 11, y - 1, z - 11, x - 2.6, y + 3.4, z + 9, S[0], FEST); box(x + 7, y - 1, z - 11, x + 12, y + 3.4, z + 9, S[0], FEST); box(x + 2.6, y - 1, z + 1.5, x + 7, y + 3.4, z + 9, S[1], FEST); box(x + 2.6, y - 1, z - 11, x + 7, y + 3.4, z - 6.5, S[1], FEST); aufKarte(x - 11, z - 11, x + 12, z + 9, S[0]); // rechts vom Gang ist die Schatzkammer
  box(x - 11, y + 3.4, z - 11, x + 12, y + 5, z + 9, S[2], FEST); box(x - 8.5, y + 5, z - 9, x + 9, y + 6.8, z + 6.5, S[1], FEST); box(x - 5.5, y + 6.8, z - 6.5, x + 5, y + 8.6, z + 3.5, S[0], FEST); box(x - 3, y + 8.6, z - 4, x + 2, y + 10, z + 1, 0xe9ecef, FEST);
  for (const b of [-10.8, -5, .5, 5, 8.9]) { for (const q of [-2.6, 2.3]) box(x + q, y, z + b, x + q + .3, y + 3, z + b + .3, 0x7a4a26, { deko: true }); box(x - 2.8, y + 2.95, z + b - .05, x + 2.8, y + 3.35, z + b + .35, 0x8a5a34, { deko: true }); }
  for (const q of [-.75, .65]) box(x + q, y, z - 13, x + q + .1, y + .16, z + 16, 0xb0bec5, { deko: true }); for (let i = 0; i < 20; i++) box(x - 1.1, y, z - 12.6 + i * 1.45, x + 1.1, y + .08, z - 12.3 + i * 1.45, 0x6b4423, { deko: true });
  const l = box(x - .9, y + .3, z + 11.5, x + .9, y + 1.3, z + 13.7, 0x4a5568, { hp: 140, art: 'kiste' }); l.anhang = [box(x - .75, y + 1.3, z + 11.7, x + .75, y + 1.6, z + 13.5, G, { deko: true }), box(x - .4, y + 1.6, z + 12.1, x + .5, y + 1.85, z + 13, 0xffc021, { deko: true })];
  for (let i = 0; i < 26; i++) { const a = i % 2 ? 2.6 : -2.72, b = zw(-10, 8), v = zw(.3, 2.6), g = zw(.15, .4); if (a > 0 && b > -6.8 && b < 1.8) continue; box(x + a - .06, y + v, z + b, x + a + .16, y + v + g, z + b + g, G, { deko: true }); } for (let i = 0; i < 16; i++) { const w = i * .39, a = zw(.2, .5); box(x + Math.cos(w) * 9, y + 5, z - 1 + Math.sin(w) * 8, x + Math.cos(w) * 9 + a, y + 5 + a * 1.5, z - 1 + Math.sin(w) * 8 + a, G, { deko: true }); }
  schrift('GOLD', x, y + 3.6, z + 9.02, .26, G); for (const b of [-5.6, .7]) barren(x + 5.8, y, z + b, 4); goldTruhe(x + 5, y, z - 4); goldTruhe(x + 5, y, z - 1.2); goldBeute(x, y, z - 7); goldBeute(x - 1, y, z + 4); goldBeute(x, y + 10, z - 1.5); truhe(x - 14, y, z + 6, .8);
  kiste(x + 5, z + 13, 1.3); kiste(x + 6.5, z + 12.4, 1); parkPlaetze.push([x - 14, z + 13, 0, 1]);
}
function R2() { return zuf() < .5; }

// ---------- Bäume, Steine, Büsche ----------
const frei = (x, z, e) => !aufStrasse(x, z) && !aufStrasse(x + 4, z) && !aufStrasse(x - 4, z) && !aufStrasse(x, z + 4) && !aufStrasse(x, z - 4) && !ORTE.some(o => o.r && Math.hypot(x - o.x, z - o.z) < o.r + e);
const pflanzen = { tanne: [], baum: [], palme: [], fels: [], busch: [], schneetanne: [], kaktus: [] };
for (let i = 0; i < 7000; i++) {
  const x = zw(-400, 400), z = zw(-400, 400), y = hoehe(x, z);
  if (y < .9 || !frei(x, z, 2)) continue;
  if (Math.abs(hoehe(x + 1.5, z) - y) > 1.6) continue;
  const w = zuf(), s = zw(.8, 1.35);
  if (y < 2.2) { if (w < .3) pflanzen.palme.push({ x, y, z, s }); continue; }
  const bio = biomBei(x, z);
  if (bio === 'sand') { if (w < .1) pflanzen.fels.push({ x, y, z, s }); else if (w < .34) pflanzen.kaktus.push({ x, y, z, s }); else if (w < .4) pflanzen.palme.push({ x, y, z, s }); continue; }
  if (bio === 'strand') { if (w < .3) pflanzen.palme.push({ x, y, z, s }); else if (w < .34) pflanzen.fels.push({ x, y, z, s }); continue; }
  if (bio === 'schnee') { if (w < .08) pflanzen.fels.push({ x, y, z, s }); else if (w < .5) pflanzen.schneetanne.push({ x, y, z, s }); continue; }
  if (w < .1) pflanzen.fels.push({ x, y, z, s: zw(.8, 2) });
  else if (w < .27) pflanzen.busch.push({ x, y, z, s });
  else if (w < .62) (y > 11 || rausch(x / 40, z / 40) > .55 ? pflanzen.tanne : pflanzen.baum).push({ x, y, z, s });
}
for (let i = 0; i < 115; i++) { // einsame Truhen in der Wildnis
  const x = zw(-335, 335), z = zw(-335, 335), y = hoehe(x, z);
  if (y > 1.5 && frei(x, z, 4)) { truhenStellen.push({ x, y, z, c: .6 }); lootStellen.push({ x: x + 2, y: hoehe(x + 2, z), z }); }
}

// ---------- Alles in die 3D-Szene stellen ----------
export function farbeAmBoden(x, z, y, steil) {
  if (y < 1.35) return y < -.6 ? [.42, .62, .55] : [.96, .87, .6];
  if (y > 25) return [.95, .97, 1];
  if (steil > .85) return [.55, .53, .5];
  const n = rausch(x / 9, z / 9) * .12, bio = biomBei(x, z);
  if (bio === 'sand') return [.93 + n * .4, .8 + n * .4, .52]; if (bio === 'strand') return [.96, .87 + n * .3, .6]; if (bio === 'schnee') return [.88 + n * .5, .93 + n * .4, 1];
  for (const o of ORTE) if (o.r > 20 && Math.hypot(x - o.x, z - o.z) < o.r * .42) return [.78 + n * .3, .74 + n * .3, .62];
  if (y > 14) return [.36 + n, .6 + n, .36];
  return [.4 + n, .74 + n * .9, .33];
}

// Wind und Wellen: die Grafikkarte verbiegt Bäume, Gras und Wasser
export const windZeit = { value: 0 };
function windMat(staerke) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), k = { value: staerke };
  m.onBeforeCompile = s => { s.uniforms.uZeit = windZeit; s.uniforms.uWind = k; s.vertexShader = 'uniform float uZeit; uniform float uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vec3 ort = instanceMatrix[3].xyz; float hh = max(0., transformed.y), boe = .6 + .4 * sin(uZeit * .5 + ort.x * .03);
    transformed.x += sin(uZeit * 1.7 + ort.x * .35 + ort.z * .2) * hh * hh * uWind * boe; transformed.z += cos(uZeit * 1.3 + ort.z * .3) * hh * hh * uWind * .7 * boe;`); };
  return m;
}
function wasserMat() {
  const m = new THREE.MeshLambertMaterial({ color: 0x2f9be0, transparent: true, opacity: .8, flatShading: true });
  m.onBeforeCompile = s => {
    s.uniforms.uZeit = windZeit;
    s.vertexShader = 'uniform float uZeit; varying vec2 vOrt;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vOrt = position.xy; transformed.z += (sin(uZeit * 1.1 + position.x * .11) + cos(uZeit * .9 + position.y * .13)) * .11 - .1;`);
    s.fragmentShader = 'uniform float uZeit; varying vec2 vOrt;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float wl = sin(vOrt.x * .55 + uZeit * 1.2 + sin(vOrt.y * .21) * 2.) + sin(vOrt.y * .62 - uZeit + sin(vOrt.x * .17) * 2.) + sin((vOrt.x + vOrt.y) * .27 + uZeit * .7);
      diffuseColor.rgb += smoothstep(2.05, 2.6, wl) * .4;`);
  };
  return m;
}

// Alles wird in Kacheln aufgeteilt: Was hinter dir oder zu weit weg ist, wird gar nicht erst gemalt
const KACHEL = 64, sicht = [];
function inKacheln(l, wo) {
  const k = new Map(); for (const o of l) { const [x, z] = wo(o), a = Math.floor(x / KACHEL), b = Math.floor(z / KACHEL), s = a + ',' + b; let q = k.get(s); if (!q) { k.set(s, q = []); q.mitte = [(a + .5) * KACHEL, (b + .5) * KACHEL]; } q.push(o); }
  return k.values();
}
export function sichtPruefen(kam) {
  const lupe = 62 / kam.fov; // beim Zielen durchs Fernrohr sieht man weiter
  for (const s of sicht) { const d = Math.hypot(Math.max(0, Math.abs(kam.position.x - s.l[0]) - KACHEL / 2), Math.max(0, Math.abs(kam.position.z - s.l[1]) - KACHEL / 2), Math.max(0, kam.position.y - 40)) / lupe; s.m.visible = d < s.bis; if (s.fern) s.fern.visible = !s.m.visible && d < 540; }
}

export function weltBauen(szene, verschmelze, teil) {
  const matFlach = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  // Boden
  const pos = [], col = [], KB = 40, kacheln = new Map();
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = i * FELD - HALB, z = j * FELD - HALB, y = H[i + j * (N + 1)];
    pos.push(x, y, z);
    const st = Math.hypot(hoehe(x + 1, z) - hoehe(x - 1, z), hoehe(x, z + 1) - hoehe(x, z - 1)) / 2;
    const f = new THREE.Color().setRGB(...farbeAmBoden(x, z, y, st), THREE.SRGBColorSpace); col.push(f.r, f.g, f.b);
    if (i < N && j < N) { const a = i + j * (N + 1), k = Math.floor(i / KB) + ',' + Math.floor(j / KB); let idx = kacheln.get(k); if (!idx) kacheln.set(k, idx = []); idx.push(a, a + N + 1, a + 1, a + N + 1, a + N + 2, a + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex([...kacheln.values()].flat()); g.computeVertexNormals();
  for (const idx of kacheln.values()) { // jede Kachel ist ein eigenes Netz, dann malt die Grafikkarte nur, was man sieht
    const t = new THREE.BufferGeometry(), b = new THREE.Box3(), v = new THREE.Vector3(); for (const a in g.attributes) t.setAttribute(a, g.attributes[a]); t.setIndex(idx);
    for (const k of idx) b.expandByPoint(v.set(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2])); t.boundingBox = b; t.boundingSphere = b.getBoundingSphere(new THREE.Sphere());
    const boden = new THREE.Mesh(t, matFlach); boden.receiveShadow = true; szene.add(boden);
  }
  // Straßen: ein Band, das auf dem Boden liegt, mit Strichen in der Mitte
  const strMat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
  strassen.forEach((s, nr) => {
    const P = [], C = [], n = s.p.length, m = s.rund ? n : n - 1, quer = [-1, -.9, -.03, .03, .9, 1], grau = [.34, .35, .39], weiss = [.93, .92, .86], gelb = [1, .8, .2];
    const punkt = (i, q) => { const [x, z] = s.p[(i + n) % n], a = s.p[s.rund ? (i + n - 1) % n : Math.max(0, i - 1)], b = s.p[s.rund ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, X = x - (b[1] - a[1]) / l * q * s.breit, Z = z + (b[0] - a[0]) / l * q * s.breit; return [X, hoehe(X, Z) + .09 + nr % 6 * .006, Z]; };
    for (let i = 0; i < m; i++) for (let k = 0; k < 5; k++) {
      const a = punkt(i, quer[k]), b = punkt(i, quer[k + 1]), c = punkt(i + 1, quer[k]), d = punkt(i + 1, quer[k + 1]), rot = s.rund && Math.floor(i / 2) % 2; let f = k === 2 ? (i % 4 < 2 ? gelb : grau) : k === 1 || k === 3 ? grau : s.rund ? (rot ? [.85, .15, .2] : weiss) : weiss;
      f = new THREE.Color().setRGB(...f, THREE.SRGBColorSpace); P.push(...a, ...b, ...c, ...b, ...d, ...c); for (let q = 0; q < 6; q++) C.push(f.r, f.g, f.b);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    const b = new THREE.Mesh(g, strMat); b.receiveShadow = true; szene.add(b);
  });
  const wasser = new THREE.Mesh(new THREE.PlaneGeometry(2200, 2200, 170, 170), wasserMat());
  wasser.rotation.x = -Math.PI / 2; szene.add(wasser);

  // Quader (Häuser, Container, Autos ...)
  // Große Teile sieht man von weitem, Verzierungen (deko) nur aus der Nähe
  const wuerfel = new THREE.BoxGeometry(1, 1, 1), qMat = new THREE.MeshLambertMaterial(), qF = new THREE.Color();
  for (const deko of [false, true]) for (const l of inKacheln(quader.filter(o => !!o.deko === deko), o => [o.m.elements[12], o.m.elements[14]])) {
    const qn = new THREE.InstancedMesh(wuerfel, qMat, l.length);
    l.forEach((o, i) => { qn.setMatrixAt(i, o.m); qn.setColorAt(i, qF.set(o.farbe)); o.netz = qn; o.nr = i; });
    qn.castShadow = qn.receiveShadow = true; qn.computeBoundingSphere(); szene.add(qn); sicht.push({ m: qn, l: l.mitte, bis: deko ? 110 : 540 });
  }

  // Pflanzen
  const stamm = 0x7a4a26, kringel = (n, f) => Array.from({ length: n }, (_, i) => f(i * 6.283 / n, i)), form = {
    tanne: [teil('zyl', [.16, .3, 1.8], [0, .8, 0], stamm), ...kringel(4, a => teil('box', [.5, .16, .14], [Math.cos(a) * .3, .12, Math.sin(a) * .3], 0x68401f, [0, -a, -.4])),
      ...[[1.7, 1.7, 1.9, 0x256b3b], [1.45, 1.6, 2.8, 0x2d7d46], [1.15, 1.5, 3.7, 0x35915a], [.85, 1.35, 4.5, 0x3d9d62], [.5, 1.1, 5.3, 0x49ae70]].flatMap(([r, hh, y, f], k) => [teil('kegel', [r, hh], [0, y, 0], f, [0, k * .7, 0]), ...kringel(6, a => teil('halm', [r * .2, r * .5], [Math.cos(a + k) * r * .84, y - hh * .5, Math.sin(a + k) * r * .84], f, [0, -a - k, -1.9]))])],
    baum: [teil('zyl', [.18, .34, 2.5], [0, 1.2, 0], stamm), ...kringel(5, a => teil('box', [.55, .18, .16], [Math.cos(a) * .34, .14, Math.sin(a) * .34], 0x68401f, [0, -a, -.4])), teil('zyl', [.07, .11, 1.1], [.4, 2.2, .1], stamm, [0, 0, -.8]), teil('zyl', [.06, .1, 1], [-.35, 2.3, -.1], stamm, [0, 0, .8]),
      teil('ball', [1.35], [0, 3.4, 0], 0x4fa52f), teil('ball', [1], [1, 2.95, .4], 0x5cb338), teil('ball', [.95], [-1, 3.1, -.3], 0x58ad35), teil('ball', [.9], [.1, 3, -1], 0x4fa52f), teil('ball', [.85], [-.2, 2.9, 1], 0x63bb3d), teil('ball', [.9], [.3, 4.3, .2], 0x7bd152), teil('ball', [.7], [-.6, 4.1, .4], 0x72c94a),
      ...kringel(7, (a, i) => teil('ball', [.1], [Math.cos(a) * 1.55, 2.6 + (i % 3) * .5, Math.sin(a) * 1.4], 0xe63946))],
    palme: [...[0, 1, 2, 3, 4, 5].map(i => teil('zyl', [.15, .2, .66], [i * i * .018, .3 + i * .6, 0], i % 2 ? 0xb58a55 : 0xa67b48, [0, 0, -.03 * i])), ...kringel(8, a => teil('box', [1.1, .06, .42], [.45 + Math.cos(a) * .6, 3.78, Math.sin(a) * .6], 0x3fae49, [0, -a, .12])), ...kringel(8, a => teil('box', [1.1, .05, .32], [.45 + Math.cos(a) * 1.5, 3.5, Math.sin(a) * 1.5], 0x52c25c, [0, -a, -.65])), ...kringel(3, a => teil('ball', [.16], [.45 + Math.cos(a) * .22, 3.52, Math.sin(a) * .22], 0x6b4423))],
    fels: [teil('ball', [.85], [0, .35, 0], 0x8d8f94), teil('ball', [.5], [.6, .15, .3], 0x7c7e84), teil('ball', [.36], [-.55, .12, .45], 0x9b9da3), teil('box', [.7, .12, .6], [-.05, 1.05, 0], 0x6fae45, [.1, .5, .1])],
    busch: [teil('ball', [.7], [0, .35, 0], 0x4c9e3a), teil('ball', [.5], [.5, .25, .2], 0x5ab046), teil('ball', [.45], [-.45, .22, .3], 0x55a942), ...kringel(8, (a, i) => teil('ball', [.07], [Math.cos(a) * .6, .5 + (i % 3) * .16, Math.sin(a) * .55], i % 2 ? 0xff5d8f : 0xffffff))],
  };
  form.schneetanne = [teil('zyl', [.16, .3, 1.8], [0, .8, 0], stamm), ...[[1.7, 1.7, 1.9], [1.45, 1.6, 2.8], [1.15, 1.5, 3.7], [.85, 1.35, 4.5], [.5, 1.1, 5.3]].flatMap(([r, hh, y], k) => [teil('kegel', [r, hh], [0, y, 0], 0x3b7d63, [0, k * .7, 0]), teil('kegel', [r * .72, hh * .72], [0, y + hh * .2, 0], 0xffffff, [0, k * .7, 0])])];
  form.kaktus = [teil('zyl', [.3, .36, 3], [0, 1.5, 0], 0x4f9d4a), teil('ball', [.3], [0, 3, 0], 0x5cb356), teil('box', [.8, .3, .3], [.6, 1.5, 0], 0x4f9d4a), teil('zyl', [.19, .19, 1.2], [.95, 2, 0], 0x5cb356), teil('box', [.7, .28, .28], [-.55, 1.1, 0], 0x4f9d4a), teil('zyl', [.17, .17, .9], [-.85, 1.5, 0], 0x5cb356), teil('ball', [.16], [0, 3.35, 0], 0xff5d8f), teil('ball', [.12], [.95, 2.68, 0], 0xff5d8f)];
  const fernForm = { // ganz einfache Bäume für die Ferne
    tanne: [teil('kegel', [1.7, 2.6], [0, 2.2, 0], 0x2b7843), teil('kegel', [1.05, 2.6], [0, 4.4, 0], 0x3d9d62)], schneetanne: [teil('kegel', [1.7, 2.6], [0, 2.2, 0], 0x8fbcae), teil('kegel', [1.05, 2.6], [0, 4.4, 0], 0xe8f5f5)],
    baum: [teil('box', [.4, 2.4, .4], [0, 1.2, 0], stamm), teil('ball', [1.75], [0, 3.3, 0], 0x5cb338)], palme: [teil('box', [.3, 3.6, .3], [.2, 1.8, 0], 0xa67b48), teil('kegel', [2, .8], [.45, 3.6, 0], 0x4ab854)],
    kaktus: [teil('box', [.55, 3.2, .55], [0, 1.6, 0], 0x55a550), teil('box', [1.9, .35, .35], [0, 1.4, 0], 0x4f9d4a)], fels: [teil('ball', [.95], [0, .3, 0], 0x85878c)],
  }, wieArt = { schneetanne: 'tanne', kaktus: 'palme' };
  const fT = new THREE.Color();
  for (const art in pflanzen) { const nahForm = verschmelze(form[art]), weitForm = fernForm[art] && verschmelze(fernForm[art]), pMat = art === 'fels' ? matFlach : art === 'busch' ? windMat(.05) : windMat(.0045);
   for (const l of inKacheln(pflanzen[art], p => [p.x, p.z])) {
    const m = new THREE.InstancedMesh(nahForm, pMat, l.length);
    l.forEach((p, i) => {
      hilf.position.set(p.x, p.y - .15, p.z); hilf.rotation.set(0, i * 1.7, 0); hilf.scale.setScalar(p.s); hilf.updateMatrix(); m.setMatrixAt(i, hilf.matrix); m.setColorAt(i, fT.setHSL(.12 + (i % 7) * .03, .25, .86 + (i % 5) * .03));
      if (art === 'busch') return;
      const r = art === 'fels' ? p.s * .7 : .32, hh = art === 'fels' ? p.s * 1.05 : 4;
      fuegeEin({ x0: p.x - r, x1: p.x + r, z0: p.z - r, z1: p.z + r, y0: p.y - 1, y1: p.y + hh, hp: art === 'fels' ? 300 : 200, art: wieArt[art] || art, holz: art === 'fels' ? 6 : 12, netz: m, nr: i, farbe: art === 'fels' ? 0x8d8f94 : stamm });
    });
    m.castShadow = true; m.receiveShadow = art === 'fels'; m.computeBoundingSphere(); szene.add(m);
    let fern = null; if (weitForm) { fern = new THREE.InstancedMesh(weitForm, pMat, l.length); fern.instanceMatrix = m.instanceMatrix; fern.instanceColor = m.instanceColor; fern.computeBoundingSphere(); fern.visible = false; szene.add(fern); }
    sicht.push({ m, fern, l: l.mitte, bis: weitForm ? 60 : 130 });
   }
  }
  // Gras, Blumen und Pilze (nur zum Anschauen)
  const klein = {
    gras: [18000, kringel(5, (a, i) => teil('halm', [.05, .34 + (i % 3) * .1], [Math.cos(a) * .12, .17, Math.sin(a) * .12], i % 2 ? 0x6cc644 : 0x58b03a, [Math.sin(a) * .35, 0, -Math.cos(a) * .35]))],
    blume: [3800, [teil('box', [.03, .34, .03], [0, .17, 0], 0x3f8f35), ...kringel(5, a => teil('box', [.11, .03, .09], [Math.cos(a) * .09, .35, Math.sin(a) * .09], 0xffffff, [0, -a, 0])), teil('ball', [.05], [0, .37, 0], 0xffd23f)]],
    pilz: [700, [teil('zyl', [.05, .07, .2], [0, .1, 0], 0xfdf6e3), teil('kegel', [.19, .17], [0, .27, 0], 0xe63946), teil('ball', [.03], [.08, .29, -.05], 0xffffff), teil('ball', [.03], [-.06, .3, .06], 0xffffff)]],
  };
  for (const art in klein) {
    const [n, form2] = klein[art], kForm = verschmelze(form2), kMat = windMat(.4), da = []; let i = 0;
    for (let v = 0; v < n * 6 && i < n; v++) {
      const x = zw(-395, 395), z = zw(-395, 395), y = hoehe(x, z); if (y < 2 || y > 22 || aufStrasse(x, z) || biomBei(x, z) || gebaeude.some(b => x > b[0] - 1 && x < b[0] + b[2] + 1 && z > b[1] - 1 && z < b[1] + b[3] + 1) || ORTE.some(o => o.r > 20 && Math.hypot(x - o.x, z - o.z) < o.r * .46)) continue;
      hilf.position.set(x, y - .02, z); hilf.rotation.set(0, zuf() * 6, 0); hilf.scale.setScalar(zw(.8, 1.6)); hilf.updateMatrix(); da.push({ x, z, m: hilf.matrix.clone(), f: art === 'blume' ? [0xff8fb3, 0xffffff, 0xffe066, 0xb9a1ff, 0xff9b6a][i % 5] : 0xffffff }); i++;
    }
    for (const l of inKacheln(da, p => [p.x, p.z])) { const m = new THREE.InstancedMesh(kForm, kMat, l.length); l.forEach((p, k) => { m.setMatrixAt(k, p.m); m.setColorAt(k, fT.set(p.f)); }); m.computeBoundingSphere(); szene.add(m); sicht.push({ m, l: l.mitte, bis: 75 }); }
  }
  hilf.rotation.set(0, 0, 0); hilf.scale.setScalar(1);
  // Riesenrad auf dem Rummel-Platz
  const o = ORTE[10], rad = new THREE.Group(), rt = [], RR = 9.5, bunt = [0xff5d8f, 0xffd23f, 0x3a86ff, 0x8ac926, 0xff924c];
  for (const z of [-1.2, 1.2]) for (let i = 0; i < 20; i++) { const w = i * Math.PI / 10; rt.push(teil('box', [.3, 3.05, .3], [Math.cos(w) * RR, Math.sin(w) * RR, z], i % 2 ? 0xffffff : 0xe63946, [0, 0, w])); if (i % 2 === 0) rt.push(teil('box', [RR, .16, .16], [Math.cos(w) * RR / 2, Math.sin(w) * RR / 2, z], 0xf1faee, [0, 0, w])); }
  const radNetz = new THREE.Mesh(verschmelze(rt), matFlach); radNetz.castShadow = true; rad.add(radNetz); rad.position.set(o.x, o.h + 12, o.z - 18); szene.add(rad);
  const gondeln = Array.from({ length: 10 }, (_, i) => { const w = i * Math.PI / 5, f = bunt[i % 5], n = new THREE.Mesh(verschmelze([teil('box', [1.7, .8, 1.7], [0, -1.6, 0], f), teil('box', [1.9, .16, 1.9], [0, -.1, 0], f), teil('box', [.1, 1.2, .1], [.75, -.7, .75], 0xffffff), teil('box', [.1, 1.2, .1], [-.75, -.7, -.75], 0xffffff)]), matFlach); n.position.set(Math.cos(w) * RR, Math.sin(w) * RR, 0); n.castShadow = true; rad.add(n); return n; });
  const radDrehen = dt => { rad.rotation.z += dt * .16; for (const n of gondeln) n.rotation.z = -rad.rotation.z; };
  // Wolken
  const wg = verschmelze([teil('ball', [6], [0, 0, 0], 0xffffff), teil('ball', [4.5], [6, -.5, 1], 0xffffff), teil('ball', [4], [-6, -1, 0], 0xffffff)]);
  const wolken = new THREE.Group();
  for (let i = 0; i < 34; i++) { const w = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, fog: false })); w.position.set(zw(-520, 520), zw(125, 160), zw(-520, 520)); w.scale.set(zw(1, 2), .6, zw(1, 1.6)); wolken.add(w); }
  szene.add(wolken);
  zaehlen = false; return { wasser, wolken, radDrehen };
}
// Welche Teile eines Hauses halten nicht mehr? Es fällt um, wenn zu wenig Wand trägt oder ein Teil in der Luft hängt
export function wackelt(haus, mindest) {
  const da = haus.stuecke.filter(o => !o.weg && !o.faellt), fallen = new Set();
  for (let s = 0; s < haus.stock; s++) {
    const rest = da.reduce((a, o) => a + (o.stock === s ? o.traegt : 0), 0);
    if (rest < haus.ganz[s] * mindest) { for (const o of da) if (o.stock >= s && o.art !== 'fest') fallen.add(o); break; }
  }
  const offen = da.filter(o => o.art === 'fest'), haelt = new Set(offen), e = .06;
  while (offen.length) { const a = offen.pop(); for (const o of da) if (!haelt.has(o) && !fallen.has(o) && a.x0 <= o.x1 + e && a.x1 >= o.x0 - e && a.y0 <= o.y1 + e && a.y1 >= o.y0 - e && a.z0 <= o.z1 + e && a.z1 >= o.z0 - e) { haelt.add(o); offen.push(o); } }
  for (const o of da) if (!haelt.has(o)) fallen.add(o);
  return [...fallen];
}
const nullM = new THREE.Matrix4().makeScale(0, 0, 0);
export function versteckeInstanz(o) { o.anhang?.forEach(versteckeInstanz); if (o.netz) { o.netz.setMatrixAt(o.nr, nullM); o.netz.instanceMatrix.needsUpdate = true; } }
