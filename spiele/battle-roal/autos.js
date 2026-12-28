// autos.js – alles zum Fahren: Autotypen, Aussehen, Fahrgefühl, Zusammenstöße
import * as THREE from 'three';
import { teil, verschmelze, farbMat } from './figuren.js';

// ================= Einstellungen (hier darf man herumprobieren!) =================
// tempo = Höchsttempo auf der Straße (Meter pro Sekunde), kraft = Beschleunigung, wiese = so schnell geht es abseits der Straße (1 = genauso schnell)
// wucht = wie gut es Sachen umfährt, halt = wie gut es in der Kurve klebt, sprung = Hüpfkraft, heilt = Leben pro Sekunde für den Fahrer
export const AUTOS = [
  { name: 'Flitze-Flunder', tempo: 34, kraft: 17, wiese: .62, hp: 260, wucht: 9, halt: 7, kamera: 8, lang: 2.2, breit: 1.05, sitz: [-.05, .28, .25], rad: .38, farben: [0xe63946, 0xffd23f, 0x3a86ff, 0xff5d8f] },
  { name: 'Matsch-Monster', tempo: 25, kraft: 15, wiese: .95, hp: 650, wucht: 17, halt: 6, kamera: 10.5, lang: 2.4, breit: 1.35, sitz: [0, 1.2, .2], rad: .85, farben: [0x57cc4b, 0xff7b00, 0xb14bff] },
  { name: 'Eis-Kutsche', tempo: 22, kraft: 11, wiese: .75, hp: 450, wucht: 13, halt: 7, kamera: 10, lang: 2.5, breit: 1.2, sitz: [-.35, .5, -1.05], rad: .42, heilt: 3, farben: [0xffc8dd, 0xbde0fe, 0xcaffbf] },
  { name: 'Hüpf-Buggy', tempo: 29, kraft: 17, wiese: .9, hp: 300, wucht: 9, halt: 5.5, kamera: 8.5, lang: 1.9, breit: 1.1, sitz: [0, .38, .15], rad: .52, sprung: 10, farben: [0xff924c, 0x2ec4b6, 0xffca3a] },
];
const TURBO = 1.45, TURBO_LEER = .4, TURBO_VOLL = .14; // so viel schneller / so schnell leer / so schnell wieder voll

// ---------- Aussehen (vorne ist -z) ----------
const DUNKEL = 0x22232b, SILBER = 0xd5dbe1, GLAS = 0x9fdcf5, LICHT = 0xfff6c2, ROT = 0xff3b3b;
const lampen = (b, y, v, h) => [-1, 1].flatMap(s => [teil('box', [.34, .2, .08], [s * b, y, -v], LICHT), teil('box', [.34, .16, .08], [s * b, y, h], ROT)]);
const FORM = [
  f => [teil('box', [2, .38, 4.3], [0, .5, 0], f), teil('box', [1.8, .2, 1.5], [0, .76, -1.25], f, [.09, 0, 0]), teil('box', [1.9, .3, 1.1], [0, .82, 1.45], f), teil('box', [.3, .02, 4.2], [0, .88, -.1], 0xffffff, [.03, 0, 0]),
    teil('box', [.14, .42, 1.6], [-.93, .85, .25], f), teil('box', [.14, .42, 1.6], [.93, .85, .25], f), teil('box', [1.6, .5, .06], [0, 1.12, -.55], GLAS, [-.6, 0, 0]), teil('box', [1.4, .5, .16], [0, 1, .85], DUNKEL),
    teil('box', [2.1, .08, .5], [0, 1.45, 1.95], f), teil('box', [.1, .5, .3], [-.7, 1.2, 1.95], DUNKEL), teil('box', [.1, .5, .3], [.7, 1.2, 1.95], DUNKEL), teil('box', [2.05, .14, .3], [0, .34, -2.12], DUNKEL), teil('zyl', [.09, .09, .3], [-.5, .4, 2.2], SILBER, [1.57, 0, 0]), teil('zyl', [.09, .09, .3], [.5, .4, 2.2], SILBER, [1.57, 0, 0]), ...lampen(.72, .62, 2.17, 2.17)],
  f => [teil('box', [1.5, .3, 3.8], [0, 1.05, 0], DUNKEL), teil('box', [2.1, .6, 4.4], [0, 1.5, 0], f), teil('box', [2, .3, 1.4], [0, 1.9, -1.4], f), teil('box', [2.1, .5, .14], [0, 2, 2.1], f), teil('box', [.14, .5, 1.6], [-.98, 2, 1.35], f), teil('box', [.14, .5, 1.6], [.98, 2, 1.35], f),
    teil('box', [1.8, .6, .07], [0, 2.3, -.6], GLAS, [-.35, 0, 0]), teil('box', [1.5, .6, .18], [0, 2, .7], DUNKEL), ...[-.9, .9].map(x => teil('box', [.12, 1.5, .12], [x, 2.5, .75], SILBER)), teil('box', [1.92, .12, .12], [0, 3.25, .75], SILBER), ...[-.6, -.2, .2, .6].map(x => teil('box', [.26, .22, .16], [x, 3.42, .72], LICHT)),
    teil('box', [2.2, .3, .3], [0, 1.25, -2.3], SILBER), ...[-.7, -.35, 0, .35, .7].map(x => teil('kegel', [.1, .3], [x, 1.62, -2.24], 0xffffff, [-1.57, 0, 0])), ...[-1, 1].flatMap(s => [teil('box', [.1, .3, .9], [s * 1.07, 1.55, -.3], 0xffd23f), teil('box', [.1, .2, .7], [s * 1.07, 1.5, .5], 0xff595e)]), ...lampen(.75, 1.6, 2.22, 2.22)],
  f => [teil('box', [2.2, .55, 4.8], [0, .65, 0], 0xffffff), teil('box', [2.24, .2, 4.84], [0, .8, 0], f), teil('box', [2.2, 1.7, 2.7], [0, 1.75, 1], f), teil('box', [2.4, .16, 4.7], [0, 2.7, -.1], 0xffffff), ...[-1, 1].flatMap(x => [-2.1, -.4].map(z => teil('box', [.1, 1.8, .1], [x * 1.04, 1.8, z], 0xffffff))),
    teil('box', [2, .75, .07], [0, 1.75, -2.2], GLAS), teil('box', [.1, .8, 1.5], [1.08, 1.9, 1], 0x5a4a6a), teil('box', [.7, .1, 1.7], [1.35, 1.45, 1], 0xffffff), ...[0, 1, 2, 3].map(i => teil('box', [.8, .07, .42], [1.4, 2.42, .37 + i * .42], i % 2 ? 0xffffff : ROT, [0, 0, -.35])),
    teil('kegel', [.42, 1.1], [0, 3.35, .6], 0xd9a05b, [Math.PI, 0, 0]), teil('ball', [.5], [0, 4.05, .6], 0xff8fab), teil('ball', [.42], [.12, 4.5, .6], 0xfff3b0), teil('ball', [.15], [.12, 4.95, .6], ROT), ...lampen(.8, .75, 2.42, 2.42)],
  f => [teil('box', [1.3, .22, 3.2], [0, .62, 0], DUNKEL), teil('box', [1.5, .3, 1.1], [0, .8, -1.2], f, [.2, 0, 0]), teil('box', [1.1, .6, .16], [0, 1.05, .72], DUNKEL), teil('box', [1.3, .5, .8], [0, .95, 1.3], SILBER), ...[-.72, .72].flatMap(x => [teil('box', [.1, 1.5, .1], [x, 1.55, .8], f), teil('box', [.1, .1, 1.7], [x, 2.28, 0], f), teil('box', [.1, 1.5, .1], [x, 1.6, -.95], f, [.25, 0, 0]), teil('box', [.1, .1, 1.9], [x, .95, 0], f)]),
    teil('box', [1.54, .1, .1], [0, 2.28, .8], f), teil('box', [1.54, .1, .1], [0, 2.28, -.78], f), teil('zyl', [.03, .03, 1.6], [-.65, 2.4, 1.6], 0xffffff), teil('box', [.05, .3, .5], [-.65, 3.05, 1.85], 0xff5d8f), ...lampen(.45, .95, 1.78, 1.72)],
];
const lager = {}, radLager = {};
function bauAuto(nr, farbe) {
  const t = AUTOS[nr], g = new THREE.Group(), koerper = new THREE.Mesh(lager[nr + '/' + farbe] ??= verschmelze([...FORM[nr](farbe), teil('zyl', [.2, .2, .05], [t.sitz[0], t.sitz[1] + 1.02, t.sitz[2] - .55], DUNKEL, [1.1, 0, 0])]), farbMat); koerper.castShadow = true; g.add(koerper);
  const r = t.rad, geo = radLager[nr] ??= verschmelze([teil('zyl', [r, r, r * .75], [0, 0, 0], DUNKEL, [0, 0, Math.PI / 2]), teil('zyl', [r * .55, r * .55, r * .8], [0, 0, 0], SILBER, [0, 0, Math.PI / 2]), ...[0, 1, 2].map(i => teil('box', [r * .84, r * 2.08, r * .22], [0, 0, 0], 0x33343d, [i * 1.047, 0, 0]))]);
  const raeder = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => { const m = new THREE.Mesh(geo, farbMat); m.castShadow = true; m.rotation.order = 'YXZ'; m.position.set(x * t.breit * .95, r, z * t.lang * .64); g.add(m); return m; });
  return { g, koerper, raeder };
}

// ================= Fahren =================
export function autosStarten(S) {
  const { W, szene, klemm, R, zw, $ } = S, liste = [], GRENZE = W.KARTE / 2 - 8;
  const oben = new THREE.Vector3(), seite = new THREE.Vector3(), nach = new THREE.Vector3(), mat = new THREE.Matrix4(), ziel = new THREE.Quaternion();
  let motor = null, fremd = null, weg = 0, nummer = 0;

  function neu(nr, x, z, yaw, farbe = S.wahl(AUTOS[nr].farben), id = nummer) {
    nummer = Math.max(nummer, id) + 1;
    const t = AUTOS[nr], a = { t, nr, id, farbe, lenk: 0, x, y: W.bodenBei(x, z, W.hoehe(x, z) + .5).y, z, yaw, vx: 0, vz: 0, vy: 0, v: 0, tempo: 0, hp: t.hp, turbo: 1, fahrer: null, ...bauAuto(nr, farbe), q: new THREE.Quaternion(), amBoden: true };
    szene.add(a.g); liste.push(a); neigen(a, 1); parke(a); return a;
  }
  // Auf den Straßen und Parkplätzen verteilen
  function verteilen() {
    const frei = (x, z) => W.hoehe(x, z) > .8 && !liste.some(a => Math.hypot(a.x - x, a.z - z) < 7) && !W.inDerNaehe(x, z, 3).some(o => o.x1 > x - 2.5 && o.x0 < x + 2.5 && o.z1 > z - 2.5 && o.z0 < z + 2.5 && o.y1 > W.hoehe(x, z) + .4 && o.y0 < W.hoehe(x, z) + 3);
    for (const [x, z, w, nr] of W.parkPlaetze) if (R() < .85 && frei(x, z)) neu(nr, x, z, w);
    for (const s of W.strassen) if (!s.eben) for (const i of [5, Math.floor(s.p.length / 2), s.p.length - 6]) {
      if (R() > .5 || !s.p[i + 1]) continue; const [x, z] = s.p[i], [x2, z2] = s.p[i + 1], l = Math.hypot(x2 - x, z2 - z), X = x - (z2 - z) / l * 2.2, Z = z + (x2 - x) / l * 2.2;
      if (frei(X, Z)) neu(S.wahl([0, 0, 1, 2, 3, 3]), X, Z, Math.atan2(-(x2 - x), -(z2 - z)));
    }
  }
  // Ein parkendes Auto ist ein Hindernis: man kann dagegen laufen, draufstehen und draufschießen
  function parke(a) {
    const s = Math.abs(Math.sin(a.yaw)), c = Math.abs(Math.cos(a.yaw)), hx = s * a.t.lang + c * a.t.breit, hz = c * a.t.lang + s * a.t.breit;
    a.vx = a.vz = a.vy = a.v = a.tempo = 0; a.y = Math.max(W.hoehe(a.x, a.z) < -.4 ? -.4 : -9, W.bodenBei(a.x, a.z, a.y + .3).y);
    a.kasten = W.fuegeEin({ x0: a.x - hx, x1: a.x + hx, z0: a.z - hz, z1: a.z + hz, y0: a.y, y1: a.y + (a.nr === 1 ? 2 : 1.3), hp: 1e6, art: 'wagen', holz: 3, farbe: SILBER, wagen: a });
  }
  const raus = a => { if (a.kasten) { W.nimmRaus(a.kasten); a.kasten = null; } };

  function nahe(c) { let b = 3.6, w = null; for (const a of liste) { const d = Math.hypot(a.x - c.x, a.z - c.z); if (!a.fahrer && d < b && Math.abs(a.y - c.y) < 2.5) { b = d; w = a; } } return w; }
  function einsteigen(c, a) {
    if (!c.fern) S.sende({ t: 'ein', z: c.nr, a: a.id }); raus(a); a.lenk = 0; a.fahrer = c; a.seit = S.zeit(); c.wagen = a; Object.assign(c, { x: a.x, y: a.y, z: a.z, vy: 0, amBoden: true, boden: null, laden: 0 });
    if (S.istIch(c)) { S.gross(a.t.name + '!'); S.piep(120, .5, .3, 'sawtooth', 260); S.zisch(500, .5, .3); motorAn(); }
  }
  function aussteigen(c) {
    const a = c.wagen; if (!a) return; c.wagen = null; a.fahrer = null; const y0 = a.y, vy = a.vy; if (!a.kaputt) { parke(a); neigen(a, 1); if (!c.fern) S.sende({ t: 'aus', z: c.nr, a: a.id, p: [a.x, a.y, a.z, a.yaw, a.hp] }); } if (S.istIch(c)) leise(); if (c.fern) return;
    // Platz neben dem Auto suchen, sonst aufs Dach
    const k = a.kasten || { x0: a.x, x1: a.x, z0: a.z, z1: a.z }; let gefunden = false;
    for (const [x, z] of [[k.x0 - .6, a.z], [k.x1 + .6, a.z], [a.x, k.z0 - .6], [a.x, k.z1 + .6]].sort((p, q) => seitlich(a, q) - seitlich(a, p))) {
      const y = Math.max(W.hoehe(x, z), -1); if (Math.abs(y - a.y) > 1.6 || W.inDerNaehe(x, z, 1).some(o => !o.rampe && x > o.x0 - .35 && x < o.x1 + .35 && z > o.z0 - .35 && z < o.z1 + .35 && o.y1 > a.y + .5 && o.y0 < a.y + 1.8)) continue;
      Object.assign(c, { x, z, y: W.bodenBei(x, z, a.y + .3).y }); gefunden = true; break;
    }
    if (!gefunden) Object.assign(c, { x: a.x, z: a.z, y: a.kasten ? a.kasten.y1 + .05 : y0 + 1 });
    c.vy = Math.min(0, vy); c.amBoden = true; c.warLuft = 0; c.px = undefined;
  }
  const seitlich = (a, [x, z]) => Math.abs((x - a.x) * Math.cos(a.yaw) - (z - a.z) * Math.sin(a.yaw));

  function treffer(a, x, von) {
    if (a.kaputt || a.fahrer?.fern) return; a.hp -= x; if (a.hp > 0) { if (!a.fahrer) S.sende({ t: 'wagenHau', a: a.id, x }); return; } a.kaputt = true; S.sende({ t: 'wagenKaputt', a: a.id }); const c = a.fahrer; raus(a); liste.splice(liste.indexOf(a), 1); szene.remove(a.g);
    if (c) { aussteigen(c); c.y = a.y + 1.4; c.vy = 9; c.amBoden = false; if (S.istIch(c)) S.gross('Dein Auto ist explodiert!'); }
    S.spritz(a.x, a.y + 1, a.z, [SILBER, DUNKEL, ...a.t.farben], 24, 8, .25); S.knall(new THREE.Vector3(a.x, a.y + .8, a.z), von || c, 60, !von || von === c);
  }

  // Was die Autos der anderen Spieler machen, kommt übers Internet
  function ausDemNetz(m, c) {
    const a = liste.find(a => a.id === m.a); if (!a) return;
    if (m.t === 'ein' && c) { if (a.fahrer && !a.fahrer.fern) { if (a.fahrer.nr < c.nr) return; aussteigen(a.fahrer); } if (c.wagen !== a) { if (c.wagen) aussteigen(c); einsteigen(c, a); } }
    if (m.t === 'aus') { const f = a.fahrer; if (f && f !== c) return; [a.x, a.y, a.z, a.yaw, a.hp] = m.p.map(Number); if (f) aussteigen(f); }
    if (m.t === 'wagenHau') a.hp = Math.max(1, a.hp - m.x);
    if (m.t === 'wagenKaputt') { a.kaputt = true; if (a.fahrer) aussteigen(a.fahrer); raus(a); liste.splice(liste.indexOf(a), 1); szene.remove(a.g); S.spritz(a.x, a.y + 1, a.z, [SILBER, DUNKEL, ...a.t.farben], 24, 8, .25); }
  }

  // Stößt das Auto irgendwo an? Drei Kreise hintereinander (vorne, Mitte, hinten)
  function anstoss(a, x, z, ausser) {
    const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw), r = a.t.breit * .92;
    for (const k of [1, 0, -1]) {
      const px = x + fx * k * (a.t.lang - r), pz = z + fz * k * (a.t.lang - r);
      for (const o of W.inDerNaehe(px, pz, r + .2)) {
        if (o.rampe || o.weg || ausser?.has(o) || o.y1 <= a.y + .75 || o.y0 >= a.y + 1.7) continue;
        const dx = px - klemm(px, o.x0, o.x1), dz = pz - klemm(pz, o.z0, o.z1); if (dx * dx + dz * dz < r * r) return o;
      }
    }
    return null;
  }

  function fahre(a, dt, gas, lenk, taste, turbo) {
    const t = a.t, c = a.fahrer, mich = S.istIch(c), strasse = W.aufStrasse(a.x, a.z), nass = W.hoehe(a.x, a.z) < -.4 && a.y < 0;
    a.lenk += (lenk - a.lenk) * Math.min(1, dt * 7);
    const drift = taste && !t.sprung, schnell = turbo && a.turbo > 0 && gas > 0 && !a.leer; a.turbo = klemm(a.turbo + dt * (schnell ? -TURBO_LEER : TURBO_VOLL), 0, 1); if (a.turbo <= 0) a.leer = true; if (a.turbo > .3) a.leer = false;
    // Lenken
    let fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw), v = a.vx * fx + a.vz * fz; const s0 = Math.hypot(a.vx, a.vz);
    const w = a.lenk * klemm(v / 7, -1, 1) * (drift ? 2.7 : 2.1) / (1 + s0 / 38) * dt * (a.amBoden ? 1 : .35); a.yaw += w; if (mich) S.drehBlick(w); if (c.bot) c.yaw += w;
    fx = -Math.sin(a.yaw); fz = -Math.cos(a.yaw); v = a.vx * fx + a.vz * fz; let q = a.vx * -fz + a.vz * fx; // v = vorwärts, q = seitwärts rutschen
    // Gas und Bremse
    const spitze = t.tempo * (nass ? .28 : strasse ? 1 : t.wiese) * (schnell ? TURBO : 1) * (c?.flink > 0 ? 1.2 : 1), kraft = t.kraft * (schnell ? 1.7 : 1);
    if (a.amBoden) {
      if (gas > 0) v += (v < 0 ? 30 : kraft * Math.max(-.5, 1 - v / spitze)) * dt; else if (gas < 0) v += (v > 1 ? -32 : -t.kraft * .7 * Math.max(0, 1 + v / 8)) * dt; else v -= Math.sign(v) * Math.min(Math.abs(v), (3 + Math.abs(v) * .25) * dt);
      const l = 1.5; v -= klemm((W.hoehe(a.x + fx * l, a.z + fz * l) - W.hoehe(a.x - fx * l, a.z - fz * l)) / (2 * l), -.8, .8) * (nass ? 0 : 9) * dt;
      if (v > spitze) v += (spitze - v) * Math.min(1, dt * (nass ? 4 : 1.2)); if (drift) v -= v * .35 * dt; q *= Math.exp(-dt * (drift ? 1.3 : t.halt));
      if (taste && t.sprung && !nass) { a.vy = t.sprung; a.y += .05; a.amBoden = false; if (mich) S.piep(220, .2, .3, 'sine', 640); S.spritz(a.x, a.y, a.z, 0xffffff, 8, 3, .15); }
    }
    a.vx = fx * v - fz * q; a.vz = fz * v + fx * q; a.v = v; a.tempo = Math.hypot(a.vx, a.vz);
    // Bewegen in kleinen Schritten, damit man nicht durch Wände fährt
    const drin = new Set(); for (let o; drin.size < 12 && (o = anstoss(a, a.x, a.z, drin)); ) drin.add(o); // steckt schon drin? Dann darf es wieder raus
    const n = Math.max(1, Math.ceil(a.tempo * dt / .4)); let zurueck = false;
    for (let i = 0; i < n && !zurueck; i++) for (const achse of ['x', 'z']) {
      const schritt = a['v' + achse] * dt / n; if (!schritt) continue; const nx = achse === 'x' ? a.x + schritt : a.x, nz = achse === 'z' ? a.z + schritt : a.z, o = anstoss(a, nx, nz, drin);
      if (!o) { a.x = nx; a.z = nz; continue; }
      const wumms = Math.abs(a['v' + achse]), l = S.lautBei(a.x, a.z), x = (o.x0 + o.x1) / 2, z = (o.z0 + o.z1) / 2;
      if (!o.wagen && o.hp < 1e8 && wumms > 5 && o.hp <= wumms * t.wucht * (o.art === 'haus' ? 1 : 1.6)) { // umgefahren!
        S.beschaedige(o, 1e5, c); a.vx *= .82; a.vz *= .82; treffer(a, o.art === 'haus' ? 14 : 5, null); if (mich) S.wackle(.35); S.zisch(1200, .3, .5 * l);
      } else {
        a['v' + achse] *= -.35; if (wumms > 7) { if (o.wagen) treffer(o.wagen, wumms * 5, c); treffer(a, (wumms - 6) * 3, null); if (mich) S.wackle(.5); S.zisch(700, .35, .7 * l); S.piep(110, .2, .35 * l, 'square', 50); S.spritz((a.x + klemm(a.x, o.x0, o.x1)) / 2, a.y + .8, (a.z + klemm(a.z, o.z0, o.z1)) / 2, [0xffd23f, 0xffffff], 9, 5, .1); }
      }
      if (a.kaputt) return; if (o.wagen && wumms > 7) zurueck = true;
    }
    // Andere fahrende Autos: beide prallen ab
    for (const b of liste) if (b !== a && b.fahrer && Math.abs(b.y - a.y) < 2) {
      const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz) || 1, m = 3.1 - d; if (m <= 0) continue; const nx = dx / d, nz = dz / d, rein = -((a.vx - b.vx) * nx + (a.vz - b.vz) * nz);
      if (!anstoss(a, a.x + nx * m, a.z + nz * m, drin)) { a.x += nx * m; a.z += nz * m; } if (rein <= 0) continue; a.vx += nx * rein * .8; a.vz += nz * rein * .8;
      if (rein > 6 && !(a.bums > S.zeit())) { a.bums = S.zeit() + .5; if (mich) S.wackle(.5); S.zisch(700, .35, .7 * S.lautBei(a.x, a.z)); S.spritz(a.x - nx * 1.5, a.y + .8, a.z - nz * 1.5, [0xffd23f, 0xffffff], 9, 5, .1); if (!b.fahrer.fern && !S.freund(c, b.fahrer)) treffer(b, rein * t.wucht * .4, c); treffer(a, rein * 2, b.fahrer.fern ? null : b.fahrer); if (a.kaputt) return; }
    }
    a.x = klemm(a.x, -GRENZE, GRENZE); a.z = klemm(a.z, -GRENZE, GRENZE);
    // Hoch und runter: Über Kuppen hebt das Auto ab
    const alt = a.y, boden = Math.max(W.bodenBei(a.x, a.z, a.y + .1).y, W.hoehe(a.x, a.z) < -.4 ? -.45 : -9), fall = a.vy - 21 * dt, frei = alt + fall * dt;
    if (frei > boden + .03) { a.y = frei; a.vy = fall; if (a.y > boden + .25) a.amBoden = false; }
    else { if (!a.amBoden && a.vy < -7) { S.spritz(a.x, boden + .1, a.z, nass ? 0xffffff : 0xb9ae9c, 14, 4, .2); if (mich) { S.wackle(.3); S.zisch(500, .25, .4); } } a.amBoden = true; a.y = boden; a.vy = klemm((boden - alt) / dt, -12, Math.min(7, a.tempo * .45)); }
    // Jemanden angefahren?
    if (a.tempo > 7) for (const f of S.alle) {
      if (f === c || f.zustand !== 'laufen' || f.wagen || S.freund(c, f) || (f.umgefahren || 0) > S.zeit() || Math.abs(f.y - a.y) > 1.9) continue; const dx = f.x - a.x, dz = f.z - a.z;
      if (Math.abs(dx * fx + dz * fz) > t.lang + .45 || Math.abs(dx * -fz + dz * fx) > t.breit + .45) continue;
      f.umgefahren = S.zeit() + .8; f.vy = 7; f.amBoden = false; W.schiebe(f, a.vx * .12, a.vz * .12); S.piep(160, .2, .4 * S.lautBei(f.x, f.z), 'square', 70); S.schade(f, (18 + a.tempo * 2.6) * (c.bot ? .5 : 1), c); if (a.kaputt) return;
    }
    // Staub, Spritzer und Turbo-Feuer
    const hx = a.x - fx * t.lang, hz = a.z - fz * t.lang;
    if (a.amBoden && a.tempo > 6 && R() < dt * (nass ? 40 : drift || !strasse ? 22 : 4)) S.spritz(hx + zw(-.7, .7), a.y + .15, hz + zw(-.7, .7), nass ? 0xffffff : drift ? 0xeeeeee : 0xc9b891, 1, 1.5, drift ? .3 : .18);
    if (schnell && R() < dt * 45) S.spritz(hx, a.y + t.rad, hz, [0xff7b2e, 0xffe14d, 0xb14bff], 1, 1.6, .22);
    if (a.hp < t.hp * .35 && R() < dt * 14) S.spritz(a.x + fx * 1.4, a.y + 1.2, a.z + fz * 1.4, [0x444444, 0x777777], 1, 1.4, .28);
    // Der Fahrer fährt mit
    Object.assign(c, { x: a.x, y: a.y, z: a.z, vy: 0, amBoden: true, tempo: a.tempo }); if (t.heilt && c.leben < 100) c.leben = Math.min(100, c.leben + t.heilt * dt);
    if (mich) { weg += a.tempo * dt; if (weg > 25) { S.zaehle('fahren', 25); weg -= 25; } if (motor) { const z = S.audio().currentTime; motor.o.frequency.setTargetAtTime(45 + a.tempo * 5.5 + (schnell ? 45 : 0) + (gas ? 12 : 0), z, .06); motor.g.gain.setTargetAtTime(gas ? .13 : .07, z, .08); } }
  }

  // Schräg stellen, passend zum Boden
  function neigen(a, wie) {
    const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw), l = a.t.lang * .65, b = a.t.breit * .9;
    if (a.amBoden && !(W.hoehe(a.x, a.z) < -.4)) {
      const h = (x, z) => { const q = W.bodenBei(x, z, a.y + .25).y; return klemm(q, a.y - 1.6, a.y + 1.6); }, v = h(a.x + fx * l, a.z + fz * l), n = h(a.x - fx * l, a.z - fz * l), re = h(a.x - fz * b, a.z + fx * b), li = h(a.x + fz * b, a.z - fx * b);
      nach.set(-fx * 2 * l, n - v, -fz * 2 * l).normalize(); seite.set(-fz * 2 * b, re - li, fx * 2 * b).normalize();
    } else { nach.set(-fx, klemm(-a.vy * .03, -.5, .5), -fz).normalize(); seite.set(-fz, 0, fx); }
    oben.crossVectors(nach, seite).normalize(); seite.crossVectors(oben, nach).normalize(); mat.makeBasis(seite, oben, nach); ziel.setFromRotationMatrix(mat); a.q.slerp(ziel, wie);
    a.g.position.set(a.x, a.y, a.z); a.g.quaternion.copy(a.q);
  }
  function lauf(dt) {
    let b = 70, nah = null; for (const a of liste) if (a.fahrer) { neigen(a, Math.min(1, dt * 11)); const d = Math.hypot(a.x - S.kam.position.x, a.z - S.kam.position.z); if (!S.istIch(a.fahrer) && d < b) { b = d; nah = a; } }
    // Man hört, wenn ein anderes Auto kommt
    if (nah && !fremd) fremd = motorBauen(); if (fremd) { const z = S.audio().currentTime; fremd.g.gain.setTargetAtTime(nah ? .14 * (1 - b / 70) ** 2 : 0, z, .1); if (nah) fremd.o.frequency.setTargetAtTime(50 + Math.abs(nah.v) * 5, z, .1); }
  }
  function zeigen(dt) {
    for (const a of liste) {
      a.g.visible = Math.hypot(a.x - S.kam.position.x, a.z - S.kam.position.z) < 230; if (!a.fahrer) continue;
      a.raeder.forEach((r, i) => { r.rotation.x -= a.v / a.t.rad * dt; r.rotation.y = i < 2 ? (a.lenk || 0) * .45 : 0; });
      a.koerper.rotation.z = klemm((a.lenk || 0) * a.tempo * .004, -.1, .1); a.koerper.position.y = Math.sin(S.zeit() * 31) * .012;
    }
  }
  function hinsetzen(c, G) { const a = c.wagen, s = a.t.sitz; G.position.set(s[0], s[1] - .12, s[2]).applyQuaternion(a.q).add(a.g.position); G.quaternion.copy(a.q); }

  // ---------- Motorgeräusch und Anzeige ----------
  const motorAn = () => { motor ??= motorBauen(); };
  function motorBauen() {
    const ton = S.audio(); if (!ton) return null; { const o = ton.createOscillator(), k = ton.createBiquadFilter(), g = ton.createGain(); o.type = 'sawtooth'; o.frequency.value = 45; k.type = 'lowpass'; k.frequency.value = 420; g.gain.value = 0; o.connect(k).connect(g).connect(ton.aus); o.start(); return { o, g }; }
  }
  function leise() { if (motor) motor.g.gain.setTargetAtTime(0, S.audio().currentTime, .05); }
  function tacho() {
    const a = S.ich().wagen; $('tacho').classList.toggle('weg', !a); $('bauTasten').classList.toggle('weg', !!a); if (!a) return;
    $('tachoZahl').textContent = Math.round(a.tempo * 3.6) + ' km/h'; $('tachoName').textContent = a.t.name; $('wagenB').style.width = klemm(a.hp / a.t.hp, 0, 1) * 100 + '%'; $('turboB').style.width = a.turbo * 100 + '%';
  }
  return { liste, neu, verteilen, nahe, einsteigen, aussteigen, treffer, fahre, lauf, zeigen, hinsetzen, leise, tacho, ausDemNetz };
}
