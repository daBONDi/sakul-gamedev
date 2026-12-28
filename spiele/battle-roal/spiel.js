// spiel.js – Battle Roal: Regeln, Steuerung, Bots, Bauen, Sturm und Anzeigen
import * as THREE from 'three';
import * as W from './welt.js';
import { ladenStarten } from './pass.js';
import { autosStarten } from './autos.js';
import { lebenStarten } from './leben.js';
import { onlineStarten } from './online.js';
import { aufgabenStarten } from './aufgaben.js';
import { TIERE, baueTier } from './tiere.js';
import { GLEITER, tanzPose, SKINS, WAFFEN_SKINS, skinsBewegen, baueFigur, baueGleiter, modell, baueTruhe, lichtstrahl, farbMat, baueLuftschiff, teil, verschmelze } from './figuren.js';

// ================= Einstellungen (hier darf man herumprobieren!) =================
const SPIELER = 40;                 // du + 39 Bots
const TEMPO = 5.6, RENNEN = 8, SPRUNG = 8.2, SCHWERKRAFT = 21;
const BOT_GEGEN_BOT = .13;           // so viel Schaden machen Bots untereinander (1 = voll)
const HAUS_HAELT = .45;             // so viel Wand muss ein Stockwerk noch haben, sonst stürzt es ein (0.45 = 45 Prozent)
const START_HOLZ = 50, BAU_KOSTEN = 10, BAU_HP = 150;
const SELTEN = [                    // Seltenheit der Waffen
  { name: 'Gewöhnlich', farbe: 0xb8bec7, mal: 1, gewicht: 42 }, { name: 'Ungewöhnlich', farbe: 0x57cc4b, mal: 1.08, gewicht: 28 }, { name: 'Selten', farbe: 0x3a9bff, mal: 1.16, gewicht: 17 },
  { name: 'Episch', farbe: 0xb14bff, mal: 1.25, gewicht: 9 }, { name: 'Legendär', farbe: 0xffa722, mal: 1.35, gewicht: 4 }];
const WAFFEN = {
  pistole: { name: 'Knall-Pistole', schaden: 24, takt: .24, magazin: 14, laden: 1.3, muni: 'leicht', streu: .010, weite: 80, ton: [420, .10], gew: 20 },
  mp: { name: 'Flitz-MP', schaden: 15, takt: .085, magazin: 30, laden: 1.9, muni: 'leicht', streu: .026, weite: 55, auto: true, ton: [560, .06], gew: 20 },
  gewehr: { name: 'Ratter-Gewehr', schaden: 28, takt: .17, magazin: 30, laden: 2.2, muni: 'mittel', streu: .012, weite: 140, auto: true, ton: [300, .11], gew: 27 },
  flinte: { name: 'Wumms-Flinte', schaden: 11, kugeln: 9, takt: .9, magazin: 5, laden: 2.6, muni: 'schrot', streu: .05, weite: 28, ton: [140, .25], gew: 22 },
  sniper: { name: 'Adler-Auge', schaden: 105, takt: 1.5, magazin: 3, laden: 2.8, muni: 'schwer', streu: .0008, weite: 400, zoom: 16, ton: [200, .4], gew: 8 },
  rakete: { name: 'Raketen-Rohr', schaden: 95, takt: 1.2, magazin: 1, laden: 2.4, muni: 'raketen', streu: .003, weite: 400, rakete: true, ton: [90, .4], gew: 4 },
  revolver: { name: 'Donner-Revolver', schaden: 48, takt: .5, magazin: 6, laden: 1.9, muni: 'mittel', streu: .005, weite: 110, ton: [180, .22], gew: 14 },
  armbrust: { name: 'Zack-Armbrust', schaden: 82, takt: .3, magazin: 1, laden: 1.35, muni: 'schwer', streu: .002, weite: 160, zoom: 30, ton: [950, .07], leise: true, gew: 10 },
  minigun: { name: 'Rattata-Kanone', schaden: 13, takt: .055, magazin: 90, laden: 4, muni: 'leicht', streu: .034, weite: 70, auto: true, schwer: .72, ton: [380, .06], gew: 6 },      // schwer = man läuft langsamer
  laser: { name: 'Pieps-Laser', schaden: 17, takt: .12, magazin: 25, laden: 1.8, muni: 'energie', streu: .001, weite: 180, auto: true, spur: 0xff3b6b, ton: [1500, .09], gew: 12 },
  eis: { name: 'Bibber-Blaster', schaden: 13, takt: .13, magazin: 24, laden: 1.9, muni: 'energie', streu: .02, weite: 45, auto: true, spur: 0x8be9ff, eis: 1.6, ton: [1100, .1], gew: 12 },     // eis = so lange wird man langsam
  konfetti: { name: 'Konfetti-Kanone', schaden: 5.5, kugeln: 16, takt: 1.05, magazin: 3, laden: 2.4, muni: 'schrot', streu: .075, weite: 20, spur: 0xffffff, konfetti: true, ton: [240, .3], gew: 10 },
  plopp: { name: 'Plopp-Werfer', schaden: 70, takt: .8, magazin: 4, laden: 3, muni: 'raketen', streu: .004, weite: 200, rakete: true, bogen: true, ton: [330, .16], gew: 6 },            // bogen = fliegt im Bogen
  dreifach: { name: 'Dreifach-Dachs', schaden: 23, takt: .065, salve: 3, pause: .38, magazin: 27, laden: 2, muni: 'mittel', streu: .009, weite: 130, auto: true, ton: [340, .09], gew: 16 },             // salve = immer 3 Schüsse schnell nacheinander
  doppel: { name: 'Doppel-Dackel', dash: 2, schaden: 19, takt: .11, magazin: 28, laden: 2.1, muni: 'leicht', streu: .028, weite: 60, auto: true, beide: true, ton: [470, .08], gew: 14 },                        // beide = schießt abwechselnd links und rechts
  bumerang: { name: 'Bananen-Bumerang', schaden: 42, takt: 1.1, magazin: 3, laden: 1.6, muni: 'schwer', streu: .002, weite: 45, rakete: true, wurf: 'bumerang', tempo: 30, fall: 0, leise: true, ton: [700, .12], gew: 9 }, // kommt zurück und trifft zweimal
  blasen: { name: 'Blubber-Blaster', schaden: 9, takt: .16, magazin: 20, laden: 1.8, muni: 'energie', streu: .03, weite: 38, auto: true, spur: 0x9be7ff, heb: 1.5, blasen: true, leise: true, ton: [620, .08], gew: 9 },   // heb = so lange schwebt der Gegner
  feuer: { name: 'Fauch-Föhn', schaden: 5, takt: .07, magazin: 60, laden: 2.6, muni: 'energie', streu: .05, weite: 13, auto: true, spur: 0xff7b2e, brand: 2.5, flammen: true, ton: [70, .12], gew: 8 },                    // brand = so lange brennt der Gegner
  blitz: { name: 'Zapp-Zepter', schaden: 20, takt: .27, magazin: 16, laden: 1.9, muni: 'energie', streu: .006, weite: 60, auto: true, spur: 0xfff27a, kette: 2, ton: [1900, .12], gew: 8 },                               // kette = springt auf so viele Gegner über
  schnee: { name: 'Schneeball-Schleuder', schaden: 36, takt: .42, magazin: 8, laden: 2, muni: 'schrot', streu: .008, weite: 90, rakete: true, wurf: 'schneeball', tempo: 42, fall: 13, eis: 2.2, ton: [260, .1], gew: 10 },
  huhn: { name: 'Hühner-Werfer', schaden: 88, takt: .9, magazin: 3, laden: 2.8, muni: 'raketen', streu: .004, weite: 90, rakete: true, wurf: 'huehnchen', tempo: 21, fall: 16, ton: [880, .18], gew: 6 },                    // das Huhn hüpft und macht dann Bumm
  wusch: { name: 'Wusch-Kanone', schaden: 24, takt: .85, magazin: 5, laden: 1.9, muni: 'schrot', streu: 0, weite: 14, spur: 0xffffff, welle: 19, ton: [110, .35], gew: 8 },                                                // welle = so doll schubst sie. Schieß auf den Boden, dann fliegst du hoch!
};
const HEIL = {
  verband: { name: 'Verband', leben: 20, bis: 75, dauer: 2.5, max: 10 }, medkit: { name: 'Medizinkoffer', leben: 100, bis: 100, dauer: 6, max: 3 },
  trank: { name: 'Kleiner Schildtrank', schild: 25, bis: 50, dauer: 2, max: 6 }, fass: { name: 'Großer Schildtrank', schild: 50, bis: 100, dauer: 4, max: 2 },
};
// Beim Finden entscheidet der Zufall, ob eine Waffe unendlich Munition hat (d.ewig). Alle anderen brauchen Munitionskisten
const EWIG = .25;   // 0 = nie, 1 = immer
const MUNI = { leicht: ['Leichte Munition', 60], mittel: ['Mittlere Munition', 45], schrot: ['Schrot', 12], schwer: ['Schwere Munition', 6], raketen: ['Raketen', 3], energie: ['Energie-Zellen', 50] };
const STUFEN = { leicht: { name: 'Leicht', fehler: .085, schaden: .4, reaktion: 1.1 }, normal: { name: 'Normal', fehler: .055, schaden: .6, reaktion: .7 }, schwer: { name: 'Schwer', fehler: .034, schaden: .9, reaktion: .4 } };
// Sturm: warten, schrumpfen, neuer Radius, Schaden pro Sekunde
const STURM = [[70, 55, 230, 1], [50, 45, 150, 1], [45, 38, 100, 1], [35, 30, 65, 2], [30, 25, 38, 4], [25, 22, 19, 6], [18, 18, 8, 8], [12, 20, 0, 10]];
const NAMEN = ['Keks-König', 'Wackelpudding', 'Turbo-Toast', 'Schnitzel99', 'Socken-Sam', 'Pups-Panda', 'Lord Lauch', 'Brezel-Bernd', 'Käsefuß', 'Mops-Mops', 'Zocker-Zoe', 'Dino-Dieter', 'Gurken-Gabi', 'Blitz-Biene', 'Nudel-Nils', 'Krümel', 'Waffel-Willi', 'Ketchup-Kim', 'Bubble-Tom', 'Rüben-Rita', 'Flausch-Fuchs', 'Pommes-Paul', 'Eis-Emma', 'Quatsch-Quinn', 'Mega-Muffin', 'Sir Spinat', 'Donut-Dora', 'Pudding-Pit', 'Möhren-Max', 'Glitzer-Gnu', 'Wurst-Wanda', 'Hüpf-Hugo', 'Tacco-Tim', 'Schoko-Schaf', 'Käpt\'n Knödel', 'Popcorn-Pia', 'Raketen-Rolf', 'Stinke-Socke', 'Mampf-Marie', 'Brumm-Bär', 'Gummi-Gustav', 'Zimt-Ziege', 'Erbsen-Ede'];

// ================= Kleine Helfer =================
const $ = id => document.getElementById(id), R = Math.random, zw = (a, b) => a + R() * (b - a), klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const wahl = l => l[Math.floor(R() * l.length)], V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const dreh = (a, b, t) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * Math.min(1, t); };
const gauss = () => (R() + R() + R() - 1.5) * 1.15;
const hex = f => '#' + f.toString(16).padStart(6, '0');
function gewichtet(l, g) { let s = l.reduce((a, x) => a + g(x), 0) * R(); for (const x of l) if ((s -= g(x)) <= 0) return x; return l[0]; }
const lade = () => { try { return JSON.parse(localStorage.getItem('battle-roal')) || {}; } catch { return {}; } };
const stand = { xp: 0, siege: 0, kills: 0, spiele: 0, skin: 0, stufe: 'normal', waffenSkins: {}, taler: 0, besitz: [], geholt: [], goldPass: false, gleiter: 0, tanz: 0, tier: 0, ...lade() };
stand.passXp ??= stand.xp; // wer schon gespielt hat, startet nicht bei null
const sichere = () => { try { localStorage.setItem('battle-roal', JSON.stringify(stand)); } catch { /* egal */ } };
const levelVon = xp => Math.floor(Math.sqrt(xp / 60)) + 1, xpFuer = l => 60 * (l - 1) ** 2;

// ================= Szene =================
const maler = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let schaerfe = Math.min(devicePixelRatio, 1.5);
maler.setPixelRatio(schaerfe); maler.setSize(innerWidth, innerHeight); maler.shadowMap.enabled = true; maler.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(maler.domElement);
const szene = new THREE.Scene(); szene.background = new THREE.Color(0x9fdcff); szene.fog = new THREE.Fog(0xaee1ff, 130, 540);
const kam = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .1, 1200);
szene.add(new THREE.HemisphereLight(0xe8f6ff, 0x8a9a62, 1.9));
const sonne = new THREE.DirectionalLight(0xfff0d0, 2.4); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048);
Object.assign(sonne.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 10, far: 260 }); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .05;
szene.add(sonne, sonne.target);
const inselLeben = lebenStarten(szene, W);
const { wolken, radDrehen } = W.weltBauen(szene, verschmelze, teil);
addEventListener('resize', () => { kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix(); maler.setSize(innerWidth, innerHeight); });

// ================= Icons: jedes 3D-Modell wird einmal von der Seite fotografiert =================
const ikonBilder = {}, foto = {};
function posiere(m, p) { m.al.rotation.set(p.al, 0, p.zl); m.ar.rotation.set(p.ar, 0, p.zr); m.bl.rotation.x = p.bl; m.br.rotation.x = p.br; m.ober.rotation.set(p.ox, p.oy, p.oz); }
function ikonBild(typ, skin = 0) {
  const k = typ + skin + (typ === 'tanz' || typ === 'gleiter' ? '/' + stand.skin : ''); if (ikonBilder[k]) return ikonBilder[k];
  if (!foto.maler) {
    foto.maler = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); foto.maler.setSize(160, 160, false); foto.szene = new THREE.Scene(); foto.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 20);
    const l = new THREE.DirectionalLight(0xffffff, 2.6); l.position.set(-2, 4, 5); foto.szene.add(new THREE.HemisphereLight(0xffffff, 0x9aa4c0, 2.6), l);
  }
  const g = new THREE.Group();
  if (typ === 'skin' || typ === 'tanz') { const f = baueFigur(SKINS[typ === 'skin' ? skin : stand.skin]); g.add(f.gruppe); f.hand.visible = false; f.gruppe.rotation.y = Math.PI + .35; if (typ === 'tanz') posiere(f, tanzPose(skin, [1.2, 1.2, 1, 1, .9, 2, 1.4, 1][skin] || 1)); else { f.al.rotation.z = -.25; f.ar.rotation.z = .25; } g.updateMatrixWorld(true); f.gleiter.removeFromParent(); }
  else if (typ === 'tier') { const f = baueTier(skin); f.rotation.set(.2, Math.PI + .45, 0, 'XYZ'); g.add(f); }
  else if (typ === 'gleiter') { const f = baueGleiter(skin, SKINS[stand.skin].hemd); f.rotation.set(.5, .3, 0); g.add(f); }
  else { const m = modell(typ, 0xe8edf2, skin), heil = !!HEIL[typ] || ['holz', 'muni', 'taler'].includes(typ); m.rotation.set(heil ? .35 : 0, heil ? .4 : -Math.PI / 2 + .3, 0, 'XYZ'); g.add(m); g.rotation.z = heil ? 0 : typ === 'hacke' ? -.5 : .5; }
  foto.szene.add(g);
  const b = new THREE.Box3().setFromObject(g, true), c = b.getCenter(V()), s = b.getSize(V()), h = Math.max(s.x, s.y) / 2 * 1.1;
  Object.assign(foto.kam, { left: -h, right: h, top: h, bottom: -h }); foto.kam.position.set(c.x, c.y, c.z + 8); foto.kam.updateProjectionMatrix(); foto.maler.render(foto.szene, foto.kam); foto.szene.remove(g);
  const roh = atob(foto.maler.domElement.toDataURL('image/png').split(',')[1]), z = new Uint8Array(roh.length); for (let i = 0; i < z.length; i++) z[i] = roh.charCodeAt(i);
  return ikonBilder[k] = URL.createObjectURL(new Blob([z], { type: 'image/png' }));
}
const ikon = (typ, skin = 0) => `<img class="ikon" alt="" src="${ikonBild(typ, skin)}">`;
const meinIkon = typ => ikon(typ, HEIL[typ] ? 0 : stand.waffenSkins[typ] || 0);

// ================= Töne (alles selbst gemacht mit Web Audio) =================
let ton = null, rauschen;
function tonAn() {
  if (ton) { ton.resume(); return; }
  try {
    ton = new AudioContext(); ton.aus = ton.createGain(); ton.aus.gain.value = .35; ton.aus.connect(ton.destination);
    rauschen = ton.createBuffer(1, ton.sampleRate, ton.sampleRate); const d = rauschen.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
  } catch { ton = null; }
}
function piep(f, dauer, laut = .3, art = 'square', bis = f, wann = 0) {
  if (!ton || laut < .01) return; const t = ton.currentTime + wann, o = ton.createOscillator(), g = ton.createGain();
  o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, bis), t + dauer);
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(.001, t + dauer); o.connect(g).connect(ton.aus); o.start(t); o.stop(t + dauer);
}
function zisch(f, dauer, laut = .4) {
  if (!ton || laut < .01) return; const t = ton.currentTime, s = ton.createBufferSource(), g = ton.createGain(), k = ton.createBiquadFilter();
  s.buffer = rauschen; k.type = 'lowpass'; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(80, t + dauer);
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(.001, t + dauer); s.connect(k).connect(g).connect(ton.aus); s.start(t, R() * .5); s.stop(t + dauer);
}
const lautBei = (x, z) => { const d = Math.hypot(x - kam.position.x, z - kam.position.z); return klemm(1 - d / 130, 0, 1) ** 2; };
const melodie = (l, s = .12) => l.forEach((f, i) => f && piep(f, s * 1.8, .25, 'triangle', f, i * s));

// ================= Effekte =================
const teilchen = [], TN = 800, tNetz = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), TN);
for (let i = 0; i < TN; i++) { tNetz.setColorAt(i, new THREE.Color(1, 1, 1)); teilchen.push({ t: 0 }); }
tNetz.frustumCulled = false; szene.add(tNetz);
let tNr = 0; const mH = new THREE.Object3D(), fH = new THREE.Color();
function spritz(x, y, z, farbe, anzahl = 8, kraft = 4, groesse = .13) {
  for (let i = 0; i < anzahl; i++) {
    const p = teilchen[tNr]; Object.assign(p, { x, y, z, vx: (R() - .5) * kraft * 2, vy: R() * kraft * 1.4, vz: (R() - .5) * kraft * 2, leicht: false, t: zw(.4, .9), g: groesse * zw(.6, 1.4) });
    tNetz.setColorAt(tNr, fH.setHex(Array.isArray(farbe) ? wahl(farbe) : farbe)); tNr = (tNr + 1) % TN;
  }
  tNetz.instanceColor.needsUpdate = true;
}
const KONFETTI = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0xb14bff, 0xffffff];
const spuren = [], SN = 80, sNetz = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xfff3a0, transparent: true, opacity: .85 }), SN); sNetz.material.color.set(0xffffff); for (let i = 0; i < SN; i++) sNetz.setColorAt(i, new THREE.Color(0xfff3a0));
for (let i = 0; i < SN; i++) spuren.push({ t: 0 });
sNetz.frustumCulled = false; szene.add(sNetz); let sNr = 0;
function spur(a, b, farbe = 0xfff3a0) { spuren[sNr] = { a: a.clone(), b: b.clone(), t: .07 }; sNetz.setColorAt(sNr, fH.setHex(farbe)); sNetz.instanceColor.needsUpdate = true; sNr = (sNr + 1) % SN; }
const blitze = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(verschmelze([teil('kegel', [.09, .42], [0, 0, -.2], 0xffe98a, [-Math.PI / 2, 0, 0]), ...[0, 1, 2, 3].map(i => teil('kegel', [.05, .26], [Math.cos(i * 1.571) * .12, Math.sin(i * 1.571) * .12, 0], 0xffb12e, [0, 0, i * 1.571 - 1.571]))]), new THREE.MeshBasicMaterial({ vertexColors: true })); m.visible = false; szene.add(m); return { m, t: 0 }; }); let blNr = 0;
function muendung(p, r, farbe) { const b = blitze[blNr = (blNr + 1) % blitze.length]; b.t = .055; b.m.visible = true; b.m.position.copy(p); b.m.lookAt(p.x - r.x, p.y - r.y, p.z - r.z); b.m.rotateZ(R() * 6); b.m.scale.setScalar(zw(.8, 1.4)); b.m.material.color.set(farbe || 0xffffff); }
const blasen = [];
function blase(x, y, z, farbe, r, dauer = .4) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: .7 })); m.position.set(x, y, z); szene.add(m); blasen.push({ m, r, t: 0, dauer });
}
function saeule(x, y, z) { // Lichtsäule, wenn jemand ausscheidet
  const m = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 12, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0x7ae7ff, transparent: true, opacity: .6, side: 2 })); m.position.set(x, y + 6, z); szene.add(m); blasen.push({ m, saeule: true, t: 0, dauer: 1 });
}
function effekte(dt) {
  for (const b of blitze) if (b.t > 0 && (b.t -= dt) <= 0) b.m.visible = false;
  for (let i = bauPop.length - 1; i >= 0; i--) { const b = bauPop[i]; b.y ||= b.m.scale.y; b.t += dt * 5; const q = Math.min(1, b.t), k = q >= 1 ? 1 : 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2; b.m.scale.set(k, b.y * k, k); if (q >= 1) bauPop.splice(i, 1); } // hüpft beim Bauen auf
  baeumeLauf(dt); W.windZeit.value += dt;
  teilchen.forEach((p, i) => {
    if (p.t <= -1) return;
    if (p.t > 0) { p.t -= dt; if (!p.leicht) p.vy -= 12 * dt; else { p.vx *= 1 - dt * 1.6; p.vz *= 1 - dt * 1.6; p.vy += (1.2 - p.vy) * dt * 1.6; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; mH.position.set(p.x, p.y, p.z); mH.rotation.set(p.t * 6, p.t * 5, 0); mH.scale.setScalar(p.t > 0 ? p.g * Math.min(1, p.t * 3) : 0); }
    else { p.t = -1; mH.scale.setScalar(0); }
    mH.updateMatrix(); tNetz.setMatrixAt(i, mH.matrix);
  });
  tNetz.instanceMatrix.needsUpdate = true;
  spuren.forEach((s, i) => {
    s.t -= dt;
    if (s.t > 0) { mH.position.copy(s.a).lerp(s.b, .5); mH.lookAt(s.b); mH.scale.set(.035, .035, s.a.distanceTo(s.b)); } else mH.scale.setScalar(0);
    mH.updateMatrix(); sNetz.setMatrixAt(i, mH.matrix);
  });
  sNetz.instanceMatrix.needsUpdate = true;
  for (let i = blasen.length - 1; i >= 0; i--) {
    const b = blasen[i], q = (b.t += dt) / b.dauer;
    if (q >= 1) { szene.remove(b.m); b.m.geometry.dispose(); b.m.material.dispose(); blasen.splice(i, 1); continue; }
    if (b.saeule) b.m.scale.set(1 - q, 1, 1 - q); else b.m.scale.setScalar(b.r * (.3 + .7 * Math.sqrt(q))); b.m.material.opacity = .7 * (1 - q);
  }
}

// ================= Spielstand =================
const alle = [];                // alle Figuren, alle[0] bist du
let phase = 'menu', pause = false, zeit = 0, ich, zuschauer = null, hatGewonnen = false;
const flug = { t: 0, a: V(), b: V(), dauer: 38, netz: baueLuftschiff() }; flug.netz.visible = false; szene.add(flug.netz);
const lebende = () => alle.filter(c => c.zustand !== 'tot');
function neueFigur(name, skin, bot, gleiter = stand.gleiter, waffenSkin = 0) {
  const m = baueFigur(skin, gleiter); szene.add(m.gruppe);
  const c = { nr: alle.length, fern: false, gleiter, name, skin, bot, m, x: 0, y: 0, z: 0, vy: 0, yaw: 0, pitch: 0, leben: 100, schild: 0, faecher: [null, null, null, null, null], hand: 0, muni: { leicht: 0, mittel: 0, schrot: 0, schwer: 0, raketen: 0, energie: 0 },
    holz: START_HOLZ, kills: 0, zustand: 'schiff', amBoden: false, laden: 0, takt: 0, heilt: 0, schwung: 0, geh: 0, tempo: 0, tanz: 0, zielt: false, boden: null, sturmT: 0, eis: 0, waffenSkin };
  alle.push(c); nimmHand(c, 0); return c;
}
const ding = c => c.hand ? c.faecher[c.hand - 1] : null;
const waffe = c => { const d = ding(c); return d?.art === 'waffe' ? WAFFEN[d.typ] : null; };
function nimmHand(c, n) {
  c.hand = n; c.zieh = 1; c.laden = 0; c.heilt = 0; c.tanz = 0; c.takt = Math.max(c.takt, .15);
  if (c.m.inHand) c.m.hand.remove(c.m.inHand);
  const d = ding(c); c.m.inHand = n && !d ? null : modell(d ? d.typ : 'hacke', d?.art === 'waffe' ? SELTEN[d.selten].farbe : 0xffffff, d?.art === 'heil' ? 0 : c !== ich ? c.waffenSkin : stand.waffenSkins[d ? d.typ : 'hacke'] || 0);
  if (c.m.inHand) c.m.hand.add(c.m.inHand);
}

// ================= Beute =================
const beute = [], truhen = [];
const scheibe = new THREE.CircleGeometry(.55, 20).rotateX(-Math.PI / 2), scheibenMat = {};
const neueWaffe = (glueck = 0, mindest = 0, ewig = EWIG) => { const typ = gewichtet(Object.keys(WAFFEN), k => WAFFEN[k].gew); return { art: 'waffe', typ, selten: Math.max(mindest, Math.min(4, SELTEN.indexOf(gewichtet(SELTEN, s => s.gewicht)) + (R() < glueck ? 1 : 0))), mag: WAFFEN[typ].magazin, ewig: R() < ewig }; };
const neuesHeil = () => { const typ = gewichtet(['verband', 'medkit', 'trank', 'fass'], k => ({ verband: 4, medkit: 2, trank: 5, fass: 2 })[k]); return { art: 'heil', typ, anzahl: typ === 'verband' ? 5 : typ === 'trank' ? 3 : 1 }; };
const neueMuni = (typ = wahl(Object.keys(MUNI))) => ({ art: 'muni', typ, anzahl: MUNI[typ][1] });
const muniDazu = (w, x, y, z) => { if (w && !w.ewig) legeHin(neueMuni(WAFFEN[w.typ].muni), x, y, z, 1.3); };
const bildVon = d => ['holz', 'muni', 'taler'].includes(d.art) ? d.art : d.typ;
function legeHin(d, x, y, z, streu = 0) {
  const von = streu ? V(x, y + .5, z) : null;
  if (streu) { const w = R() * 6.28, h = { x, y, z }; W.schiebe(h, Math.cos(w) * streu, Math.sin(w) * streu); x = h.x; z = h.z; }
  y = W.bodenBei(x, z, y + .3).y; const id = netz.neueNummer(); netz.sende({ t: 'hin', i: id, d, p: [x, y, z], v: von && [von.x, von.y, von.z] });
  return beuteBauen(d, x, y, z, von, id);
}
const ewigForm = new THREE.TorusGeometry(.12, .035, 6, 18), ewigMat = new THREE.MeshBasicMaterial({ color: 0xffd23f });
function beuteBauen(d, x, y, z, von, id) {
  const g = new THREE.Group(), m = modell(bildVon(d), d.art === 'waffe' ? SELTEN[d.selten].farbe : 0xffffff);
  m.position.y = .55; if (d.art === 'waffe') m.scale.setScalar(1.25); g.add(m);
  if (d.ewig) for (const q of [-1, 1]) { const e = new THREE.Mesh(ewigForm, ewigMat); e.position.set(0, .42, q * .135); e.rotation.y = Math.PI / 2; m.add(e); } // goldene Acht: unendlich Munition
  const f = d.art === 'waffe' ? SELTEN[d.selten].farbe : d.art === 'heil' ? 0x7ae7ff : 0xffe08a;
  scheibenMat[f] ??= new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: .5, depthWrite: false });
  const s = new THREE.Mesh(scheibe, scheibenMat[f]); s.position.y = .06; g.add(s);
  if (d.art === 'waffe' && d.selten) g.add(lichtstrahl(f, .22 + d.selten * .04, .8 + d.selten * .55, .4)); // je seltener, desto höher leuchtet es
  g.position.set(x, y, z); szene.add(g); const b = { id, d, x, y, z, g, m, sperre: von ? .6 : 0, von, flug: von ? 0 : 1 }; beute.push(b); return b;
}
function beuteWeg(b, still) { if (!still) netz.sende({ t: 'nimm', i: b.id }); szene.remove(b.g); beute.splice(beute.indexOf(b), 1); }
const beschreib = d => d.art === 'waffe' ? `${SELTEN[d.selten].name}: ${WAFFEN[d.typ].name}${d.ewig ? ' ∞' : ''}` : d.art === 'heil' ? `${HEIL[d.typ].name} (${d.anzahl})` : d.art === 'holz' ? 'Holz' : d.art === 'taler' ? `${d.anzahl} Taler` : MUNI[d.typ][0];
// Versucht etwas einzustecken. true = geklappt
function steckEin(c, d) {
  if (d.art === 'holz') { c.holz = Math.min(999, c.holz + d.anzahl); return true; }
  if (d.art === 'taler') { if (c === ich) { stand.taler += d.anzahl; c.taler = (c.taler || 0) + d.anzahl; sichere(); piep(1319, .12, .25, 'triangle'); piep(1760, .2, .25, 'triangle', 1760, .08); } return true; }
  if (d.art === 'muni') { c.muni[d.typ] += d.anzahl; return true; }
  if (d.art === 'heil') {
    const s = c.faecher.find(f => f?.typ === d.typ && f.anzahl < HEIL[d.typ].max);
    if (s) { const n = Math.min(d.anzahl, HEIL[d.typ].max - s.anzahl); s.anzahl += n; d.anzahl -= n; if (!d.anzahl) return true; }
  }
  const i = c.faecher.indexOf(null); if (i < 0) return false;
  c.faecher[i] = d; if (c.hand === i + 1 || (c.hand === 0 && d.art === 'waffe' && !c.faecher.some((f, j) => j !== i && f?.art === 'waffe'))) nimmHand(c, i + 1);
  return true;
}
function truheAuf(t) {
  if (naheTruhe === t) ich.greif = 1;
  if (t.offen) return; t.offen = true; t.auf = .001; const x = t.x, z = t.z; truheFunkelt(t); netz.sende({ t: 'truhe', n: t.nr });
  if (t.gold) { // Goldene Truhe: zwei epische oder legendäre Waffen, viel Heilung und Taler
    for (let i = 0; i < 2; i++) { const w = neueWaffe(.3, R() < .35 ? 4 : 3, .5); legeHin(w, x, t.y, z, 1.6); muniDazu(w, x, t.y, z); legeHin(neuesHeil(), x, t.y, z, 1.7); legeHin({ art: 'taler', anzahl: 8 }, x, t.y, z, 1.5); }
    legeHin({ art: 'holz', anzahl: 90 }, x, t.y, z, 1.6); return;
  }
  const w = neueWaffe(.45);
  legeHin(w, x, t.y, z, 1.2); muniDazu(w, x, t.y, z); legeHin(neuesHeil(), x, t.y, z, 1.4); legeHin({ art: 'holz', anzahl: 40 }, x, t.y, z, 1.3); legeHin({ art: 'taler', anzahl: Math.round(zw(3, 8)) }, x, t.y, z, 1.2);
}
function truheFunkelt(t) { spritz(t.x, t.y + .7, t.z, [0xffd23f, 0xffffff], t.gold ? 45 : 18, t.gold ? 6 : 3.5); if (t.g.userData.schein) t.g.userData.schein.visible = false; const l = lautBei(t.x, t.z); if (l > .3) melodie([523, 659, 784, 1047], .07); }
function truheHin(nr) {
  const s = W.truhenStellen[nr], g = baueTruhe(s.gold), y = W.bodenBei(s.x, s.z, s.y + .3).y; g.position.set(s.x, y, s.z); g.rotation.y = Math.PI; szene.add(g); truhen.push({ nr, x: s.x, y, z: s.z, g, gold: !!s.gold, offen: false, auf: 0 });
}
function beuteVerteilen() {
  W.truhenStellen.forEach((s, nr) => { if (R() < s.c) truheHin(nr); });
  for (const s of W.lootStellen) {
    const r = R(), d = s.gold ? neueWaffe(.4, 2, .4) : r < .5 ? neueWaffe() : r < .72 ? neuesHeil() : r < .84 ? neueMuni() : { art: 'holz', anzahl: 30 };
    legeHin(d, s.x, s.y, s.z); if (d.art === 'waffe') muniDazu(d, s.x + .8, s.y, s.z + .3);
  }
}

// ================= Bauen =================
const bauPop = []; // frisch gebaute Teile springen auf
const RAST = 4, HOCH = 3, bauten = new Map();
const bretter = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 5; i++) { g.fillStyle = ['#c8935a', '#b98149', '#d09c62', '#bd874f', '#c48e54'][i]; g.fillRect(0, i * 25.6, 128, 25); g.fillStyle = '#6b4423'; g.fillRect(0, i * 25.6 + 24, 128, 2); g.fillRect(6, i * 25.6 + 10, 3, 3); g.fillRect(118, i * 25.6 + 10, 3, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const bauForm = { wand: new THREE.BoxGeometry(RAST, 1, .2).translate(0, .5, 0), boden: new THREE.BoxGeometry(RAST, .2, RAST), rampe: new THREE.BoxGeometry(5, .2, RAST) };
const bauMat = new THREE.MeshLambertMaterial({ map: bretter }), bauMatKaputt = new THREE.MeshLambertMaterial({ map: bretter, color: 0xb08070 });
const geist = new THREE.Mesh(bauForm.wand, new THREE.MeshBasicMaterial({ color: 0x4cc9f0, transparent: true, opacity: .42, depthWrite: false })); geist.visible = false; szene.add(geist);
function bauPlan(c, art) {
  const vx = -Math.sin(c.yaw), vz = -Math.cos(c.yaw), quer = Math.abs(vx) > Math.abs(vz), dir = quer ? Math.sign(vx) : Math.sign(vz);
  // Bauteile in der Nähe geben die Höhe vor, sonst der Boden
  let basis = null, best = 9;
  for (const o of W.inDerNaehe(c.x, c.z, 7)) if (o.art === 'bau') { const d = Math.hypot((o.x0 + o.x1) / 2 - c.x, (o.z0 + o.z1) / 2 - c.z); if (d < best) { best = d; basis = o.ebene; } }
  if (basis === null) basis = c.boden ? c.y : Math.max(W.hoehe(c.x, c.z), 0);
  let y = basis + Math.round((c.y - basis) / HOCH) * HOCH;
  const auf = c.boden?.rampe && c.boden.achse === (quer ? 'x' : 'z') && c.boden.dir === dir ? c.boden : null;
  if (auf && art !== 'wand') y = auf.y1;
  const p = { art, quer, dir, ebene: y };
  const name = () => p.schluessel = `${art === 'wand' ? (quer ? 'wx' : 'wz') : art[0]}:${Math.round(p.x * 2)}:${Math.round(p.z * 2)}:${Math.round(p.ebene * 2)}`;
  const mitte = v => (Math.floor(v / RAST) + .5) * RAST;
  if (art === 'wand') {
    const a = quer ? c.x : c.z; let k = (Math.floor(a / RAST) + (dir > 0 ? 1 : 0)) * RAST; if (Math.abs(k - a) < .6) k += dir * RAST;
    p.x = quer ? k : mitte(c.x); p.z = quer ? mitte(c.z) : k;
    if (c.pitch > .5) p.ebene += HOCH; if (bauten.has(name()) && c.pitch > .05) { p.ebene += HOCH; name(); }
  } else {
    const s = auf ? RAST : 2.6; p.x = mitte(c.x + (auf ? (quer ? dir * s : 0) : vx * s)); p.z = mitte(c.z + (auf ? (quer ? 0 : dir * s) : vz * s));
    if (art === 'boden' && c.pitch > .5) p.ebene += HOCH;
    if (bauten.has(name()) && art === 'rampe' && bauten.get(p.schluessel).dir === dir) { if (quer) p.x += dir * RAST; else p.z += dir * RAST; p.ebene += HOCH; name(); }
  }
  p.unten = p.ebene;
  if (art === 'wand' && !bauten.has(p.schluessel.replace(/[^:]+$/, Math.round((p.ebene - HOCH) * 2)))) { const e = quer ? [0, 1.9] : [1.9, 0], t = Math.min(W.hoehe(p.x - e[0], p.z - e[1]), W.hoehe(p.x + e[0], p.z + e[1]), W.hoehe(p.x, p.z)) - .1; if (t < p.unten && t > p.unten - 3) p.unten = t; }
  p.haelt = gehalten(bauKasten(p)); p.geht = c.holz >= BAU_KOSTEN && !bauten.has(p.schluessel) && p.haelt; return p;
}
// Wie viel Platz nimmt ein Bauteil ein?
function bauKasten(p) {
  const h = RAST / 2, w = p.art === 'wand';
  return { x0: p.x - (w && p.quer ? .1 : h), x1: p.x + (w && p.quer ? .1 : h), z0: p.z - (w && !p.quer ? .1 : h), z1: p.z + (w && !p.quer ? .1 : h), ...(w ? { y0: p.unten, y1: p.ebene + HOCH } : p.art === 'rampe' ? { y0: p.ebene, y1: p.ebene + HOCH } : { y0: p.ebene - .15, y1: p.ebene + .05 }) };
}
const beruehrt = (a, b, e = .12) => a.x0 <= b.x1 + e && a.x1 >= b.x0 - e && a.y0 <= b.y1 + e && a.y1 >= b.y0 - e && a.z0 <= b.z1 + e && a.z1 >= b.z0 - e;
// Steht es fest auf der Erde oder an einem Haus, Felsen, Auto ...?
function verankert(k) {
  for (const x of [k.x0, (k.x0 + k.x1) / 2, k.x1]) for (const z of [k.z0, (k.z0 + k.z1) / 2, k.z1]) if (W.hoehe(x, z) >= k.y0 - 1) return true;
  return W.inDerNaehe((k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2, 2.4).some(o => !['bau', 'baum', 'tanne', 'palme', 'wagen'].includes(o.art) && !o.faellt && beruehrt(k, o)); // Bäume halten keinen Turm
}
const gehalten = k => verankert(k) || W.inDerNaehe((k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2, 2.4).some(o => o.art === 'bau' && !o.faellt && beruehrt(k, o));
// Was keine Verbindung mehr zum Boden hat, stürzt ab
function pruefeBauten(von) {
  const da = [...bauten.values()].filter(o => !o.faellt), offen = da.filter(verankert), haelt = new Set(offen);
  while (offen.length) { const a = offen.pop(); for (const o of da) if (!haelt.has(o) && beruehrt(a, o)) { haelt.add(o); offen.push(o); } }
  const l = da.filter(o => !haelt.has(o)); if (!l.length) return; const unten = Math.min(...l.map(o => o.y0)); let laut = 0;
  for (const o of l) { o.faellt = true; einsturz.push({ o, von, t: .12 + (o.y0 - unten) * .06 + R() * .15 }); laut = Math.max(laut, lautBei(o.x0, o.z0)); }
  zisch(500, 1, .5 * laut); if (l.length > 5) { wackeln = Math.max(wackeln, laut * .6); if (von === ich) gross('Der Turm stürzt ein!'); }
}
function stelleBau(m, p) {
  m.geometry = bauForm[p.art]; m.scale.set(1, 1, 1); m.rotation.set(0, 0, 0);
  if (p.art === 'wand') { m.position.set(p.x, p.unten, p.z); m.scale.y = p.ebene + HOCH - p.unten; if (p.quer) m.rotation.y = Math.PI / 2; }
  else if (p.art === 'boden') m.position.set(p.x, p.ebene - .05, p.z);
  else { m.position.set(p.x, p.ebene + HOCH / 2 - .1, p.z); m.rotation.set(0, p.quer ? (p.dir > 0 ? 0 : Math.PI) : (p.dir > 0 ? -Math.PI / 2 : Math.PI / 2), Math.atan2(HOCH, RAST), 'YXZ'); }
}
function baue(c, art) {
  const p = bauPlan(c, art); if (!p.geht) return false;
  c.bauT = 1; c.holz -= BAU_KOSTEN; if (c === ich) aufgaben.zaehle('bauen'); netz.sende({ t: 'bau', p }); bauHin(p); return true;
}
function bauHin(p) {
  const art = p.art, m = new THREE.Mesh(bauForm[art], bauMat); bauPop.push({ m, t: 0, y: 0 }); m.castShadow = m.receiveShadow = true; stelleBau(m, p); szene.add(m);
  const o = { art: 'bau', hp: BAU_HP, holz: 3, farbe: 0xc8935a, ebene: p.ebene, schluessel: p.schluessel, mesh: m, ...bauKasten(p), ...(art === 'rampe' ? { rampe: true, achse: p.quer ? 'x' : 'z', dir: p.dir } : {}) };
  W.fuegeEin(o); bauten.set(p.schluessel, o); const l = lautBei(p.x, p.z); piep(180, .09, .3 * l, 'square', 90); piep(320, .06, .2 * l, 'square', 200, .05);
}
function beschaedige(o, wieviel, von = null, ort = null, still = false) {
  if (!o || o.weg || o.hp > 1e8) return; if (o.wagen) return autos.treffer(o.wagen, wieviel, von);
  wieviel = Math.round(wieviel * 10) / 10; if (!still) netz.sende({ t: 'hau', o: o.schluessel || o.id, x: wieviel, v: von?.nr ?? -1, p: ort && [ort.x, ort.y, ort.z] });
  o.hp -= wieviel; if (o.mesh && o.hp < BAU_HP / 2) o.mesh.material = bauMatKaputt;
  if (o.hp > 0) { if (istBaum(o)) baumAnim(o, von, false); return; }
  zerstoere(o, von, ort); if (o.haus) pruefeHaus(o.haus, von);
}
// Tresortür kaputt: alle bekommen es mit!
function alarm(o) {
  const x = (o.x0 + o.x1) / 2, z = (o.z0 + o.z1) / 2, l = lautBei(x, z); melde(`🚨 <b>Alarm!</b> ${o.alarm}: Der Tresor ist offen!`); if (Math.hypot(x - ich.x, z - ich.z) < 60) gross('🚨 Alarm! Der Tresor ist offen!');
  if (l > .05) for (let i = 0; i < 12; i++) setTimeout(() => piep(i % 2 ? 620 : 880, .24, .28 * l, 'square', i % 2 ? 640 : 860), i * 260); spritz(x, o.y0 + 1.5, z, [0x8d99ae, 0xffd23f, 0xffffff], 40, 6, .22);
}
function zerstoere(o, von, ort) {
  pruefeVon = von || true; W.nimmRaus(o); if (o.alarm) alarm(o); if (istBaum(o)) { baumAnim(o, von, true); return; } W.versteckeInstanz(o); if (o.mesh) { szene.remove(o.mesh); bauten.delete(o.schluessel); }
  const x = (o.x0 + o.x1) / 2, y = (o.y0 + o.y1) / 2, z = (o.z0 + o.z1) / 2; spritz(x, y, z, o.farbe, 6, 4, .2); zisch(900, .25, .35 * lautBei(x, z)); zerbrich(o, von, ort);
  for (const b of beute) if (b.x > o.x0 - 1.5 && b.x < o.x1 + 1.5 && b.z > o.z0 - 1.5 && b.z < o.z1 + 1.5) { b.y = W.bodenBei(b.x, b.z, b.y).y; b.g.position.y = b.y; }
  for (const t of truhen) if (t.x > o.x0 - 1.5 && t.x < o.x1 + 1.5 && t.z > o.z0 - 1.5 && t.z < o.z1 + 1.5) { t.y = W.bodenBei(t.x, t.z, t.y).y; t.g.position.y = t.y; }
}

// ================= Haus-Physik: Einstürzen und Trümmer =================
const TR = 600, truemmer = [], trNetz = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), TR); let trNr = 0, wackeln = 0, pruefeVon = null;
for (let i = 0; i < TR; i++) { truemmer.push({ an: false }); trNetz.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); trNetz.setColorAt(i, new THREE.Color(1, 1, 1)); }
trNetz.castShadow = trNetz.receiveShadow = true; trNetz.frustumCulled = false; szene.add(trNetz);
const qx = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2), qz = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2), qH = new THREE.Quaternion(), oben = V(0, 1, 0), vH = V();
// Ein Teil zerbricht in Brocken, die wegfliegen, sich drehen, aufprallen und liegen bleiben
function zerbrich(o, von, ort) {
  const g = [o.x1 - o.x0, o.rampe ? .2 : o.y1 - o.y0, o.z1 - o.z0]; let teiler = 1.7; const n = () => g.map(v => Math.max(1, Math.round(v / teiler))); while (n().reduce((a, b) => a * b) > 14) teiler *= 1.15; const m = n(), f = new THREE.Color(o.farbe);
  for (let i = 0; i < m[0]; i++) for (let j = 0; j < m[1]; j++) for (let k = 0; k < m[2]; k++) {
    const x = o.x0 + (i + .5) / m[0] * g[0], z = o.z0 + (k + .5) / m[2] * g[2], y = o.rampe ? W.rampenHoehe(o, x, z) : o.y0 + (j + .5) / m[1] * g[1], v = V((R() - .5) * 2.4, R() * 1.5, (R() - .5) * 2.4);
    if (ort) { const d = V(x - ort.x, y - ort.y, z - ort.z), l = Math.max(1, d.length()); v.addScaledVector(d.normalize(), 13 / l); v.y += 3.5 / l; }
    const s = [g[0] / m[0], g[1] / m[1], g[2] / m[2]].map(a => a * zw(.82, .98)), klein = Math.min(...s);
    truemmer[trNr] = { an: true, p: V(x, y, z), v, s, h: klein / 2, r: Math.min(1, Math.max(...s) / 2) * .6, q: new THREE.Quaternion(), w: V((R() - .5) * 5, (R() - .5) * 3, (R() - .5) * 5), ruht: false, t: zw(7, 11), von, flach: s[1] === klein ? null : s[0] === klein ? qz : qx };
    trNetz.setColorAt(trNr, fH.copy(f).multiplyScalar(zw(.82, 1.08))); trNr = (trNr + 1) % TR;
  }
  trNetz.instanceColor.needsUpdate = true;
}
// Bäume wackeln beim Hacken und kippen beim Fällen um
const baeume = [], istBaum = o => ['baum', 'tanne', 'palme'].includes(o.art), bM = new THREE.Matrix4(), bO = new THREE.Vector3(), bA = new THREE.Vector3();
function baumAnim(o, von, faellt) {
  if (!o.m0) { o.m0 = new THREE.Matrix4(); o.netz.getMatrixAt(o.nr, o.m0); } const x = (o.x0 + o.x1) / 2, z = (o.z0 + o.z1) / 2, w = von ? Math.atan2(x - von.x, z - von.z) : R() * 6.28;
  const alt = baeume.findIndex(b => b.o === o); if (alt >= 0) baeume.splice(alt, 1); baeume.push({ o, x, z, w, t: 0, faellt }); spritz(x, o.y0 + 4, z, o.art === 'tanne' ? 0x35915a : 0x6fc748, faellt ? 10 : 4, 2, .16); if (faellt) { piep(190, .5, .3 * lautBei(x, z), 'sawtooth', 60); }
}
function baeumeLauf(dt) {
  for (let i = baeume.length - 1; i >= 0; i--) {
    const b = baeume[i], o = b.o; b.t += dt; let q, k = 1;
    if (b.faellt) { q = Math.min(1.5, b.t * b.t * 1.5); if (q >= 1.5 && !b.unten) { b.unten = b.t; for (let n = 1; n < 5; n++) spritz(b.x + Math.sin(b.w) * n * 1.2, o.y0 + 1.6, b.z + Math.cos(b.w) * n * 1.2, [0x5cb338, 0x7bd152, 0xb9ae9c], 6, 3, .18); zisch(600, .5, .6 * lautBei(b.x, b.z)); wackeln = Math.max(wackeln, lautBei(b.x, b.z) * .25); } if (b.unten) { q = 1.5 + Math.sin((b.t - b.unten) * 14) * .06 * Math.max(0, 1 - (b.t - b.unten) * 3); k = klemm((2.1 - (b.t - b.unten)) * 1.6, 0, 1); } }
    else q = Math.sin(b.t * 30) * .07 * Math.max(0, 1 - b.t * 2.2);
    bO.setFromMatrixPosition(o.m0); bM.makeTranslation(bO.x, bO.y, bO.z).multiply(mH.matrix.makeRotationAxis(bA.set(Math.cos(b.w), 0, -Math.sin(b.w)), q)).multiply(mH.matrix.makeScale(k, k, k)).multiply(mH.matrix.makeTranslation(-bO.x, -bO.y, -bO.z)).multiply(o.m0); o.netz.setMatrixAt(o.nr, bM); o.netz.instanceMatrix.needsUpdate = true;
    if (b.faellt ? k <= 0 : b.t > .5) { if (b.faellt) W.versteckeInstanz(o); else o.netz.setMatrixAt(o.nr, o.m0); baeume.splice(i, 1); }
  }
}
const einsturz = []; // Teile, die gleich herunterkrachen
function pruefeHaus(h, von) {
  const l = W.wackelt(h, HAUS_HAELT); if (!l.length) return; const unten = Math.min(...l.map(o => o.y0)); for (const o of l) { o.faellt = true; einsturz.push({ o, von, t: .15 + (o.y0 - unten) * .07 + R() * .2 }); }
  if (l.length < 12) return;
  const [x, z, b, t] = h.rechteck, mx = x + b / 2, mz = z + t / 2, laut = lautBei(mx, mz); zisch(420, 2.4, .9 * laut); piep(60, 1.6, .5 * laut, 'sawtooth', 28); wackeln = Math.max(wackeln, laut * 1.3);
  for (let i = 0; i < 9; i++) blase(x + R() * b, unten + zw(.5, 2.5), z + R() * t, 0xb9ae9c, zw(3, 5.5), zw(1.3, 2.4)); if (von === ich) gross('Das Haus stürzt ein!');
  if (!h.stuecke.some(o => o.art !== 'fest' && !o.faellt && !o.weg)) { const g = kartenBild.getContext('2d'); g.fillStyle = '#8d867a'; g.fillRect(x, z, b, t); } // auch auf der Karte ist es weg
}
function truemmerLauf(dt) {
  for (let i = einsturz.length - 1; i >= 0; i--) if ((einsturz[i].t -= dt) <= 0) { const e = einsturz[i]; einsturz.splice(i, 1); if (!e.o.weg) zerstoere(e.o, e.von); }
  if (pruefeVon) { const v = pruefeVon; pruefeVon = null; if (bauten.size) pruefeBauten(v === true ? null : v); }
  let neu = false;
  truemmer.forEach((b, i) => {
    if (!b.an) return; neu = true; b.t -= dt; if (b.t <= 0) b.an = false;
    if (!b.ruht) {
      b.v.y -= SCHWERKRAFT * dt; b.p.addScaledVector(b.v, dt); const w = b.w.length(); if (w > .01) b.q.premultiply(qH.setFromAxisAngle(vH.copy(b.w).divideScalar(w), w * dt));
      if (b.v.y < -5) for (const c of alle) if (c.zustand === 'laufen' && !c.fern && !(c.schutt > zeit) && Math.abs(c.x - b.p.x) < b.r + .3 && Math.abs(c.z - b.p.z) < b.r + .3 && b.p.y > c.y && b.p.y < c.y + 2.1) { c.schutt = zeit + .35; c.verschuettet = zeit; schade(c, 12, b.von === c ? null : b.von); }
      const g = W.bodenBei(b.p.x, b.p.z, b.p.y - b.h).y;
      if (b.p.y - b.h <= g) { b.p.y = g + b.h; if (b.v.y < -4) { b.v.set(b.v.x * .55, b.v.y * -.28, b.v.z * .55); b.w.multiplyScalar(.6); if (R() < .15) spritz(b.p.x, g + .1, b.p.z, 0xb9ae9c, 2, 1.5, .15); } else { b.ruht = true; const e = new THREE.Euler().setFromQuaternion(b.q, 'YXZ'); b.ziel = new THREE.Quaternion().setFromAxisAngle(oben, e.y); if (b.flach) b.ziel.multiply(b.flach); } }
    } else { b.q.slerp(b.ziel, Math.min(1, dt * 9)); if ((i + Math.floor(zeit * 60)) % 10 === 0 && b.p.y - b.h > W.bodenBei(b.p.x, b.p.z, b.p.y - b.h).y + .15) { b.ruht = false; b.v.set(0, 0, 0); } }
    const k = b.an ? Math.min(1, b.t) : 0; mH.position.copy(b.p); mH.quaternion.copy(b.q); mH.scale.set(b.s[0] * k, b.s[1] * k, b.s[2] * k); mH.updateMatrix(); trNetz.setMatrixAt(i, mH.matrix);
  });
  if (neu) trNetz.instanceMatrix.needsUpdate = true; mH.rotation.set(0, 0, 0);
}

// ================= Kämpfen =================
function trefferFigur(o, d, max, ausser) {
  let best = max, wer = null;
  for (const c of alle) {
    if (c === ausser || c.zustand === 'tot' || c.zustand === 'schiff' || netz.freund(c, ausser)) continue;
    const h = W.strahlBox(o.x, o.y, o.z, d.x, d.y, d.z, c.x - (c.wagen ? 1.3 : .36), c.y, c.z - (c.wagen ? 1.3 : .36), c.x + (c.wagen ? 1.3 : .36), c.y + (c.wagen ? 2.3 : 1.9), c.z + (c.wagen ? 1.3 : .36), best);
    if (h >= 0 && h < best) { best = h; wer = c; }
  }
  return { t: best, wer };
}
const auge = c => V(c.x, c.y + (c.wagen ? c.wagen.t.sitz[1] + 1.75 : 1.45), c.z);
const raketen = [], GRUENDE = ['wurde vom Sturm geschnappt', 'wurde verschüttet', 'ist gegangen'];
function schussTon(c, w) { const l = c === ich ? 1 : lautBei(c.x, c.z) * .7 * (w.leise ? .4 : 1); zisch(w.ton[0] * 9, w.ton[1] + .05, .45 * l); piep(w.ton[0], w.ton[1], .22 * l, 'sawtooth', w.ton[0] / 4); }
function raketeLos(art, p, v, werte) { const n = modell(art); n.position.copy(p); szene.add(n); raketen.push({ art, n, p: p.clone(), v, t: 0, ...werte }); if (!werte.nurBild) netz.sende({ t: 'rakete', a: art, z: werte.von.nr, p: [p.x, p.y, p.z], v: [v.x, v.y, v.z], f: werte.fall, w: werte.feuer ? 1 : 0 }); }
function schiesse(c, richtung) {
  const d = ding(c), w = WAFFEN[d.typ]; d.mag--; if (c.unsichtbar) c.unsichtbar = .01; c.takt = (w.salve && d.mag % w.salve === 0 ? w.pause : w.takt) * (c.bot ? 1.35 : 1); c.rueck = 1; c.tanz = 0; c.feuerT = zeit;
  schussTon(c, w);
  const o = auge(c), m = o.clone().addScaledVector(richtung, .9); m.y -= .12; { const q = w.beide && d.mag % 2 ? -.2 : .2; m.x += Math.cos(c.yaw) * q; m.z -= Math.sin(c.yaw) * q; }
  if (w.rakete) { if (!w.wurf) muendung(m, richtung, w.spur); raketeLos(w.wurf || (w.bogen ? 'granate' : 'trank'), o, richtung.clone().multiplyScalar(w.tempo || (w.bogen ? 34 : 45)), { fall: w.fall ?? (w.bogen ? 15 : 0), eis: w.eis, von: c, schaden: w.schaden * SELTEN[d.selten].mal }); return; }
  let s = w.streu * (c.zielt ? .45 : 1) * (c.tempo > 1 ? 1.35 : 1) * (c.amBoden ? 1 : 1.6); if (w.kugeln) s = w.streu; if (w.zoom && !c.zielt && !c.bot) s = .06;
  if (w.welle) return welle(c, w, d, o, m, richtung);
  const summe = new Map(), enden = [];
  for (let i = 0; i < (w.kugeln || 1); i++) {
    const r = richtung.clone(); r.x += gauss() * s; r.y += gauss() * s; r.z += gauss() * s; r.normalize();
    const h = W.strahl(o, r, w.weite * 1.6), f = trefferFigur(o, r, h.t, c), e = o.clone().addScaledVector(r, f.t); enden.push(e);
    if (f.wer) { const kopf = e.y > f.wer.y + 1.4; let x = w.schaden * SELTEN[d.selten].mal * (kopf ? (w.kugeln ? 1.3 : 1.75) : 1); if (f.t > w.weite) x *= .5; const a = summe.get(f.wer) || { x: 0, kopf: false }; a.x += x; a.kopf ||= kopf; summe.set(f.wer, a); }
    else if (!h.nichts) { spritz(e.x, e.y, e.z, h.obj ? h.obj.farbe : 0x9ccc65, 2, 1.6, .08); if (h.obj) beschaedige(h.obj, w.schaden * .8, c); }
  }
  schussBild(c, w, m, enden); netz.schuss(c, d.typ, [m.x, m.y, m.z], enden.map(e => [e.x, e.y, e.z]));
  for (const [wer, a] of summe) {
    if (w.eis) { bewirke(wer, 'eis', w.eis, c); spritz(wer.x, wer.y + 1, wer.z, [0xffffff, 0x8be9ff], 4, 2, .12); }
    if (w.brand) bewirke(wer, 'brand', w.brand, c); if (w.heb && R() < .45) bewirke(wer, 'heb', w.heb, c);
    if (w.kette) { // der Blitz springt weiter
      let von = wer; const schon = new Set([c, wer]); for (let k = 0; k < w.kette; k++) { let best = 13, n = null; for (const f of alle) { if (schon.has(f) || f.zustand !== 'laufen' || netz.freund(f, c)) continue; const q = Math.hypot(f.x - von.x, f.y - von.y, f.z - von.z); if (q < best) { best = q; n = f; } } if (!n) break; schon.add(n); const p = V(von.x, von.y + 1.1, von.z), z = V(n.x, n.y + 1.1, n.z); schussBild(c, w, p, [z]); netz.schuss(c, d.typ, p.toArray(), [z.toArray()]); schade(n, a.x * .6, c); von = n; }
    }
    schade(wer, a.x, c, a.kopf);
  }
}
// So sieht ein Schuss aus (auch bei den anderen Spielern)
function schussBild(c, w, m, enden) {
  const r = enden[0].clone().sub(m).normalize();
  if (w.flammen || w.blasen) { for (let i = 0; i < (w.flammen ? 5 : 3); i++) { const v = w.flammen ? zw(11, 17) : zw(7, 13), p = funke(m.x, m.y, m.z, w.flammen ? wahl([0xff3b1f, 0xff7b2e, 0xffe14d, 0xffb12e]) : wahl([0x9be7ff, 0xffffff, 0xffc8dd]), w.flammen ? zw(.2, .38) : zw(.14, .3), w.flammen ? zw(.35, .65) : zw(.7, 1.2)); p.vx = r.x * v + (R() - .5) * 3; p.vy = r.y * v + (R() - .5) * 2 + 2; p.vz = r.z * v + (R() - .5) * 3; p.leicht = true; } return; }
  muendung(m, r, w.spur);
  if (w.welle) { for (let i = 1; i < 4; i++) ring(m.clone().addScaledVector(r, i * 2.6), r, 1 + i * .9, 0xffffff, .22 + i * .07); for (let i = 0; i < 14; i++) { const p = funke(m.x, m.y, m.z, 0xffffff, .13, .5), v = zw(12, 24); p.vx = r.x * v + (R() - .5) * 9; p.vy = r.y * v + (R() - .5) * 7; p.vz = r.z * v + (R() - .5) * 9; p.leicht = true; } return; }
  if (w.konfetti) spritz(m.x, m.y, m.z, KONFETTI, 14, 3.5, .1);
  if (w.kette) for (const e of enden) { let a = m; const n = Math.max(3, Math.min(9, Math.round(m.distanceTo(e) / 2.5))); for (let i = 1; i <= n; i++) { const b = m.clone().lerp(e, i / n); if (i < n) b.add(V((R() - .5) * .9, (R() - .5) * .9, (R() - .5) * .9)); spur(a, b, i % 2 ? 0xfff27a : 0x9ff6ff); a = b; } }
  else for (const e of enden) spur(m, e, w.konfetti ? wahl(KONFETTI) : w.spur);
  if (w.muni !== 'energie' && !w.leise && !w.konfetti && Math.hypot(m.x - kam.position.x, m.z - kam.position.z) < 45) { const p = funke(m.x - r.x * .6, m.y, m.z - r.z * .6, w.muni === 'schrot' ? 0xe63946 : 0xffc53a, w.muni === 'leicht' ? .055 : .08, .8); p.vx = Math.cos(c.yaw) * zw(2, 3.4); p.vy = zw(2.5, 4); p.vz = -Math.sin(c.yaw) * zw(2, 3.4); } // Hülse fliegt raus
}
function funke(x, y, z, farbe, g, t) { const p = teilchen[tNr]; Object.assign(p, { x, y, z, vx: 0, vy: 0, vz: 0, t, g, leicht: false }); tNetz.setColorAt(tNr, fH.setHex(farbe)); tNetz.instanceColor.needsUpdate = true; tNr = (tNr + 1) % TN; return p; }
function ring(p, richtung, r, farbe, dauer) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 5, 26), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: .7 })); m.position.copy(p); m.lookAt(p.clone().add(richtung)); szene.add(m); blasen.push({ m, r, t: 0, dauer }); }
// Druckwelle der Wusch-Kanone: schubst alle weg, die davor stehen, und dich selbst ein bisschen zurück
function welle(c, w, d, o, m, r) {
  const ende = o.clone().addScaledVector(r, 6); schussBild(c, w, m, [ende]); netz.schuss(c, d.typ, m.toArray(), [ende.toArray()]);
  for (const f of alle) { if (f === c || f.zustand === 'tot' || f.zustand === 'schiff' || netz.freund(f, c)) continue; const z = V(f.x, f.y + 1, f.z).sub(o), l = z.length(); if (l > w.weite || z.divideScalar(l).dot(r) < .72 || W.strahl(o, z, l).t < l - .7) continue; const k = w.welle * (1 - l / w.weite * .5); bewirke(f, 'stoss', [z.x * k, Math.max(5, z.y * k + 7), z.z * k], c); schade(f, w.schaden * SELTEN[d.selten].mal * (1 - l / w.weite * .5), c); }
  const h = W.strahl(o, r, 6); if (h.obj) beschaedige(h.obj, 70, c); if (!c.wagen) wirkung(c, 'stoss', [-r.x * 9, h.nichts ? Math.max(0, -r.y * 6) : Math.max(0, -r.y * 17), -r.z * 9], c);
}
// Was Waffen mit einer Figur machen: eis = langsam, brand = brennt, heb = schwebt in einer Blase, stoss = fliegt weg
function bewirke(f, was, wert, von) { if (f.fern) { netz.sende({ t: 'wirk', z: f.nr, f: was, w: wert, v: von.nr }); f[was] = Math.max(f[was] || 0, was === 'stoss' ? 0 : .3); } else wirkung(f, was, wert, von); }
function wirkung(c, was, wert, von) {
  if (was === 'eis') { c.eis = wert; c.brand = 0; } if (was === 'brand') { c.brand = wert; c.brandVon = von; c.brandT ??= .4; }
  if (c.wagen || c.zustand !== 'laufen') return;
  if (was === 'heb' && !(c.schwebt > 0) && !(c.schwebPause > zeit)) { c.schwebt = wert; c.schwebPause = zeit + wert + 2.5; c.amBoden = false; c.boden = null; c.vy = 4; }
  if (was === 'stoss') { c.sx = wert[0]; c.sz = wert[2]; if (wert[1] > 1) { c.vy = wert[1]; c.amBoden = false; c.boden = null; } }
}
function wirkungLauf(dt) {
  for (const c of alle) {
    if (c.zustand !== 'laufen') { c.brand = c.schwebt = 0; continue; }
    if (c.brand > 0) { if (R() < dt * 26) spritz(c.x + zw(-.3, .3), c.y + zw(.3, 1.7), c.z + zw(-.3, .3), [0xff3b1f, 0xff7b2e, 0xffe14d], 1, 1, .2); if (c.fern) continue; c.brand -= dt; if (c.y < -.3) { c.brand = 0; spritz(c.x, .3, c.z, 0xffffff, 8, 2, .2); continue; } if ((c.brandT -= dt) <= 0) { c.brandT = .5; schade(c, 3, c.brandVon || null); } }
    if (c.schwebt > 0 && !c.fern) { c.schwebt -= dt; if (c.schwebt <= 0) { spritz(c.x, c.y + 1, c.z, [0x9be7ff, 0xffffff], 12, 3, .12); piep(900, .08, .25 * lautBei(c.x, c.z), 'sine', 1700); } }
    if (!c.fern && (c.sx || c.sz)) { W.schiebe(c, c.sx * dt, c.sz * dt); const q = Math.exp(-dt * (c.amBoden ? 5 : 1.6)); c.sx *= q; c.sz *= q; if (Math.hypot(c.sx, c.sz) < .4) c.sx = c.sz = 0; }
  }
}
// ---------- Alles, was fliegt: Raketen, Granaten, Bumerang, Schneebälle, Hühner ----------
function raketenLauf(dt) {
  for (let i = raketen.length - 1; i >= 0; i--) {
    const r = raketen[i], weg = () => { szene.remove(r.n); raketen.splice(i, 1); }; r.t += dt;
    if (r.art === 'bumerang') {
      const z = r.von; r.hat ??= new Map(); if (!r.heim && r.t > .75) { r.heim = true; r.hat.clear(); }
      if (r.heim) { if (!z || z.zustand === 'tot' || r.t > 4) { weg(); continue; } const q = V(z.x, z.y + 1.2, z.z).sub(r.p), l = q.length(); if (l < 1.3) { weg(); if (z === ich) piep(900, .07, .25, 'triangle', 1300); continue; } r.v.lerp(q.multiplyScalar(32 / l), Math.min(1, dt * 9)); }
      const s = r.v.length() * dt, d = r.v.clone().normalize(), h = r.heim ? { t: s, nichts: true } : W.strahl(r.p, d, s), f = r.nurBild ? {} : trefferFigur(r.p, d, h.t, r.von);
      if (f.wer && !r.hat.has(f.wer)) { r.hat.set(f.wer, 1); schade(f.wer, r.schaden, r.von); spritz(f.wer.x, f.wer.y + 1.1, f.wer.z, [0xffd23f, 0xffffff], 8, 3, .12); }
      if (!h.nichts) { if (h.obj && !r.nurBild) beschaedige(h.obj, 40, r.von); r.heim = true; r.hat.clear(); r.v.multiplyScalar(-1); zisch(1500, .1, .3 * lautBei(r.p.x, r.p.z)); } else r.p.addScaledVector(d, s);
      r.n.position.copy(r.p); r.n.rotation.y += dt * 24; if (R() < dt * 30) spritz(r.p.x, r.p.y, r.p.z, 0xffe98a, 1, .4, .1); continue;
    }
    r.v.y -= r.fall * dt; const s = r.v.length() * dt, d = r.v.clone().normalize(), h = W.strahl(r.p, d, s), f = r.nurBild ? { t: h.t } : trefferFigur(r.p, d, h.t, r.von), da = f.wer || !h.nichts;
    if (r.art === 'huehnchen') {
      if ((f.wer && r.t > .1) || r.t > 2.6) { r.p.addScaledVector(d, f.wer ? f.t : 0); weg(); spritz(r.p.x, r.p.y, r.p.z, 0xffffff, 26, 5, .16); if (!r.nurBild) knall(r.p, r.von, r.schaden); continue; }
      if (!h.nichts) { // hüpfen: vom Boden nach oben, von Wänden zurück
        r.p.addScaledVector(d, Math.max(0, h.t - .08)); const flach = h.boden || (h.obj && r.p.y >= (h.obj.rampe ? W.rampenHoehe(h.obj, r.p.x, r.p.z) : h.obj.y1) - .15); if (flach) { r.v.y = Math.min(9, Math.abs(r.v.y) * .45 + 4.5); r.v.x *= .85; r.v.z *= .85; r.p.y += .12; } else { r.v.x *= -.6; r.v.z *= -.6; } spritz(r.p.x, r.p.y, r.p.z, 0xffffff, 3, 2, .1); piep(zw(900, 1300), .09, .3 * lautBei(r.p.x, r.p.z), 'square', 700);
      } else r.p.addScaledVector(d, s);
      const q = 1 + Math.sin(r.t * 30) * .13; r.n.position.copy(r.p); r.n.scale.set(1.3 * q, 1.3 / q, 1.3 * q); r.n.rotation.set(0, Math.atan2(-r.v.x, -r.v.z), Math.sin(r.t * 22) * .35); continue;
    }
    if (da || r.t > 6) {
      r.p.addScaledVector(d, f.t); weg();
      if (r.art === 'schneeball') { spritz(r.p.x, r.p.y, r.p.z, [0xffffff, 0xdff3ff, 0xa5d8ff], 16, 3.5, .16); zisch(2600, .12, .4 * lautBei(r.p.x, r.p.z)); if (f.wer) { bewirke(f.wer, 'eis', r.eis || 2, r.von); schade(f.wer, r.schaden, r.von, r.p.y > f.wer.y + 1.4); } else if (h.obj && !r.nurBild) beschaedige(h.obj, 30, r.von); }
      else if (!r.nurBild) knall(r.p, r.von, r.schaden, r.feuer);
    } else { r.p.addScaledVector(d, s); r.n.rotation.x += dt * 9; r.n.position.copy(r.p); spritz(r.p.x, r.p.y, r.p.z, r.art === 'schneeball' ? 0xffffff : r.feuer ? [0xff7b2e, 0xffe14d] : r.fall ? 0x7dff6b : 0xdddddd, 1, .5, r.art === 'schneeball' ? .09 : .2); }
  }
}
function knallBild(p) {
  ring(V(p.x, p.y + .2, p.z), V(0, 1, 0), 7, 0xffe14d, .45); for (let i = 0; i < 9; i++) { const q = funke(p.x + zw(-1, 1), p.y + zw(0, 1), p.z + zw(-1, 1), wahl([0x555555, 0x777777, 0x999999]), zw(.4, .8), zw(.8, 1.5)); q.vx = zw(-2, 2); q.vy = zw(2, 5); q.vz = zw(-2, 2); q.leicht = true; }
  blase(p.x, p.y, p.z, 0xffa722, 5); blase(p.x, p.y, p.z, 0xffffff, 2.8, .25); spritz(p.x, p.y, p.z, [0xff595e, 0xffca3a, 0x555555], 30, 8, .25); zisch(1500, .8, .9 * lautBei(p.x, p.z) + .05);
}
function knall(p, von, schaden, sanft) { // sanft = tut dir selbst nicht weh
  knallBild(p); netz.sende({ t: 'knall', p: [p.x, p.y, p.z] });
  for (const o of W.inDerNaehe(p.x, p.z, 5)) { const d = Math.hypot(klemm(p.x, o.x0, o.x1) - p.x, klemm(p.y, o.y0, o.y1) - p.y, klemm(p.z, o.z0, o.z1) - p.z); if (d < 3.6) beschaedige(o, 260, von, p); }
  for (const c of alle) { if (c.zustand === 'tot' || c.zustand === 'schiff' || (sanft && c === von)) continue; const d = Math.hypot(c.x - p.x, c.y + 1 - p.y, c.z - p.z); if (d < 5.5) schade(c, schaden * (1 - d / 7), von); }
}
function schade(c, x, von, kopf = false, ausDemNetz = false) {
  if (c.zustand === 'tot' || (c === ich && hatGewonnen) || (von && netz.freund(c, von))) return;
  if (von?.bot && !ausDemNetz) x *= c.bot ? BOT_GEGEN_BOT : STUFEN[stand.stufe].schaden;
  if (c.fern) { // diese Figur gehört einem anderen Computer: Der rechnet den Treffer aus
    if (!von || von.fern) return; if (von === ich && ich.stark > 0) x *= 1.5; x = Math.max(1, Math.round(x)); netz.sende({ t: 'schade', z: c.nr, x, v: von.nr, k: kopf ? 1 : 0 });
    if (von === ich) { flugzahl(c, x, kopf ? '#ffd23f' : c.schild > 0 ? '#6cc7ff' : '#fff'); trefferZeig(kopf); piep(kopf ? 1300 : 850, .07, .3, 'triangle'); aufgaben.zaehle('schaden', Math.min(x, Math.ceil(c.leben + c.schild))); if (kopf) aufgaben.zaehle('kopf'); } return;
  }
  if (von === ich && c !== ich && ich.stark > 0) x *= 1.5; // Rumsi
  if (c.wagen && von) { autos.treffer(c.wagen, x * .6, von); if (c.zustand === 'tot') return; x *= .4; } // das Auto fängt mehr als die Hälfte ab
  x = Math.max(1, Math.round(x)); let rest = x; const hatteSchild = c.schild > 0;
  if (von) { const s = Math.min(c.schild, rest); c.schild -= s; rest -= s; } c.leben -= rest; c.getroffen = zeit; if (von) c.gegner = von; c.heilt = c === ich ? c.heilt : 0;
  if (von === ich && c !== ich) { flugzahl(c, x, kopf ? '#ffd23f' : hatteSchild ? '#6cc7ff' : '#fff'); trefferZeig(kopf); piep(kopf ? 1300 : 850, .07, .3, 'triangle'); if (hatteSchild && c.schild <= 0) zisch(6000, .2, .4); aufgaben.zaehle('schaden', Math.min(x, x + Math.ceil(c.leben))); if (kopf) aufgaben.zaehle('kopf'); }
  if (c === ich) { $('rot').style.opacity = klemm(.3 + x / 60, 0, .9); rotT = 1; piep(150, .12, .35, 'sawtooth', 70); }
  if (c === ich && von && von !== c && c.stachel > 0) { spritz(von.x, von.y + 1, von.z, 0xb98a62, 6, 3, .14); schade(von, x * .8 + 5, c); } // Pieksi
  if (c.leben <= 0) scheideAus(c, von);
}
function scheideAus(c, von, grund = null) {
  if (c.zustand === 'tot') return; grund ??= zeit - (c.verschuettet ?? -9) < 1 ? 'wurde verschüttet' : 'wurde vom Sturm geschnappt'; if (!c.fern) netz.sende({ t: 'tot', z: c.nr, v: von?.nr ?? -1, g: GRUENDE.indexOf(grund) });
  if (c.wagen) autos.aussteigen(c); const platz = lebende().length; c.leben = 0; c.zustand = 'tot'; c.platz = platz; c.stirbt = 0;
  saeule(c.x, c.y, c.z); spritz(c.x, c.y + 1, c.z, KONFETTI, 26, 5); piep(700, .5, .3 * lautBei(c.x, c.z) + (von === ich ? .15 : 0), 'triangle', 1600);
  if (von === ich && c !== ich) aufgaben.zaehle('kill');
  if (von && von !== c) { von.kills++; von.jubel = .9; melde(`<b>${von.name}</b> ${(t => ikon(t, von !== ich ? von.waffenSkin : stand.waffenSkins[t] || 0))(WAFFEN[ding(von)?.typ] ? ding(von).typ : 'hacke')} ${c.name}`, von === ich || c === ich); if (von === ich && !(grossT > 3)) gross(`${c.name} ausgeschaltet!`); } else melde(`${c.name} ${grund}`, c === ich);
  if (c !== ich && netz.freund(c, ich)) gross(`${c.name} ist raus!`);
  if (!c.fern) for (const f of c.faecher) if (f) legeHin(f, c.x, c.y, c.z, 1.3);
  if (c.bot && !c.fern) { muniDazu(c.faecher.find(f => f?.art === 'waffe'), c.x, c.y, c.z); if (R() < .6) legeHin(neuesHeil(), c.x, c.y, c.z, 1.5); legeHin({ art: 'holz', anzahl: 50 }, c.x, c.y, c.z, 1.2); if (von && !von.bot) legeHin({ art: 'taler', anzahl: 5 }, c.x, c.y, c.z, 1.1); }
  if (c === ich) { zuschauer = lebende().find(f => netz.freund(f, ich)) || (von && von !== ich ? von : null); ende(false); }
  else if (zuschauer === c) zuschauer = von || null;
  pruefeSieg();
}
function pruefeSieg() {
  const l = lebende(), team = netz.an && netz.team; if (phase === 'menu' || !l.length || !(team ? l.every(c => !c.bot) : l.length === 1)) return;
  netz.vorbei = true; if (ich.zustand !== 'tot') ende(true); else if (team) teamSieg();
}
function hacke(c) {
  c.schwung = 1; c.takt = .45; c.tanz = 0;
  const o = c === ich ? kam.position.clone().addScaledVector(blick(), kamAbstand) : auge(c), d = blickVon(c), f = trefferFigur(o, d, 3.2, c); let h = W.strahl(o, d, 3.2);
  // Zielhilfe: knapp daneben? Dann nimm, was direkt vor der Figur steht
  if (!h.obj && !f.wer) for (const w of [0, .25, -.25, .5, -.5, .75, -.75]) { const a = V(c.x, c.y + 1, c.z), e = V(-Math.sin(c.yaw + w), 0, -Math.cos(c.yaw + w)), g = W.strahl(a, e, 2.3); if (g.obj) { o.copy(a); d.copy(e); h = g; break; } }
  zisch(2500, .08, .12);
  if (f.wer && f.t <= h.t) { schade(f.wer, 20, c); return; }
  if (!h.obj) return;
  const p = o.addScaledVector(d, h.t); spritz(p.x, p.y, p.z, h.obj.farbe, 7, 3); piep(h.obj.art === 'fels' ? 600 : 220, .08, .35, 'square', 110);
  if (h.obj.hp < 1e8) { const n = h.obj.holz || 5; c.holz = Math.min(999, c.holz + n); if (c === ich) { flugzahlPos(p, `+${n} Holz`, '#ffe0a3'); aufgaben.zaehle('holz', n); } beschaedige(h.obj, 50, c); }
}
const blickVon = c => V(-Math.sin(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), -Math.cos(c.yaw) * Math.cos(c.pitch));
const blick = () => blickVon(ich);

// ================= Bewegung für alle Figuren =================
// Dash: blitzschnell ein Stück flitzen. Geht nur mit Waffen, die dash haben (dash = so oft hintereinander)
const DASH_TEMPO = 36, DASH_DAUER = .2, DASH_PAUSE = 2.5;
function dashe(c, x, z) {
  const w = waffe(c); if (!w?.dash || c.zustand !== 'laufen' || c.wagen || c.dash > 0 || c.schwebt > 0) return false; c.dashs ??= w.dash;
  if (c.dashs < 1) { if (c === ich) piep(200, .06, .2); return false; }
  const l = Math.hypot(x, z); if (l < .01) { x = -Math.sin(c.yaw); z = -Math.cos(c.yaw); } else { x /= l; z /= l; }
  Object.assign(c, { dash: DASH_DAUER, dashX: x, dashZ: z, dashs: c.dashs - 1, tanz: 0, heilt: 0, sx: 0, sz: 0, brand: 0 }); // der Fahrtwind pustet auch Feuer aus
  if (c === ich) c.dashZahl = (c.dashZahl || 0) + 1; return true;
}
function dashLauf(dt) {
  for (const c of alle) {
    const max = waffe(c)?.dash; if (max && !c.fern && c.dashs < max && !(c.dash > 0)) c.dashs = Math.min(max, c.dashs + dt / DASH_PAUSE);
    if (!(c.dash > 0)) { c.dashBild = false; continue; } if (c.zustand !== 'laufen') { c.dash = 0; continue; }
    if (!c.dashBild) { c.dashBild = true; const l = lautBei(c.x, c.z); zisch(3200, .22, .5 * l); piep(420, .16, .2 * l, 'sine', 1300); ring(V(c.x, c.y + 1, c.z), c.fern ? V(-Math.sin(c.yaw), 0, -Math.cos(c.yaw)) : V(c.dashX, 0, c.dashZ), 1.5, 0x9ff6ff, .3); }
    for (let i = 0; i < 3; i++) { const p = funke(c.x + zw(-.35, .35), c.y + zw(.2, 1.8), c.z + zw(-.35, .35), wahl([0xffffff, 0x9ff6ff, 0xffd23f]), .055, .4); p.leicht = true; }
  }
}
function bewege(c, dt, wx, wz, tempo, springen) {
  if (c.zustand === 'schiff' || c.zustand === 'tot') return;
  const l = Math.hypot(wx, wz); if (l > 1) { wx /= l; wz /= l; }
  if (c.zustand === 'fall' || c.zustand === 'gleiten') {
    const g = c.zustand === 'gleiten', h = Math.max(W.hoehe(c.x, c.z), 0);
    c.vx += (wx * 22 - c.vx) * dt * 2; c.vz += (wz * 22 - c.vz) * dt * 2; c.vy += ((g ? -6.5 : -27) - c.vy) * dt * 3;
    W.schiebe(c, c.vx * dt, c.vz * dt); const b = W.bodenBei(c.x, c.z, c.y); c.y += c.vy * dt;
    if (!g && c.y < h + 75) { c.zustand = 'gleiten'; c.m.gleiter.visible = true; zisch(800, .4, .3 * lautBei(c.x, c.z)); }
    if (c.y <= b.y) { c.y = b.y; c.zustand = 'laufen'; c.m.gleiter.visible = false; c.vy = 0; c.amBoden = true; spritz(c.x, c.y, c.z, 0xffffff, 10, 2.5); if (c === ich) { const o = W.ORTE.find(o => Math.hypot(o.x - c.x, o.z - c.z) < Math.max(26, o.r * 1.2)); if (o) aufgaben.zaehle('landen', 1, o.name); } }
    c.tempo = 0; return;
  }
  if (c.dash > 0) { // in kleinen Schritten, damit man nie durch Wände rutscht
    const t = Math.min(dt, c.dash), n = Math.ceil(DASH_TEMPO * t / .25); c.dash -= dt; c.vy = 0; springen = false; wx = wz = 0;
    for (let i = 0; i < n; i++) { W.schiebe(c, c.dashX * DASH_TEMPO * t / n, c.dashZ * DASH_TEMPO * t / n); const b = W.bodenBei(c.x, c.z, c.y); if (c.y < b.y) c.y = b.y; }
  }
  const imWasser = c.y < -.35 && W.hoehe(c.x, c.z) < -.4; if (imWasser) tempo *= .6;
  if (c.eis > 0) { c.eis -= dt; tempo *= .55; if (R() < dt * 8) spritz(c.x, c.y + 1, c.z, 0xbdf3ff, 1, 1, .1); } if (waffe(c)?.schwer) tempo *= waffe(c).schwer;
  c.tempo = Math.min(1, l) * tempo; c.stoss = false;
  if (l > .01) { c.stoss = W.schiebe(c, wx * tempo * dt, wz * tempo * dt); c.geh += tempo * dt; c.tanz = 0; }
  const b = W.bodenBei(c.x, c.z, c.y);
  if (springen && c.amBoden) { c.vy = SPRUNG; c.amBoden = false; c.tanz = 0; if (c === ich) piep(260, .1, .1, 'sine', 420); }
  if (c.amBoden && c.y - b.y < .55) { c.y = b.y; c.vy = 0; c.boden = b.obj; }
  else {
    c.amBoden = false; if (c.schwebt > 0) c.vy += (2 - c.vy) * Math.min(1, dt * 4); else c.vy -= SCHWERKRAFT * dt; const n = c.y + c.vy * dt;
    if (c.vy > 0 && W.deckeUeber(c, n)) c.vy = 0; else c.y = n;
    if (c.y <= b.y && c.vy <= 0) { if (c.vy < -19) schade(c, (-c.vy - 17) * 5, null); c.y = b.y; c.vy = 0; c.amBoden = true; c.boden = b.obj; }
  }
}
const blasenForm = new THREE.IcosahedronGeometry(1, 3), blasenMat = new THREE.MeshLambertMaterial({ color: 0xbdefff, emissive: 0x3a7fa0, transparent: true, opacity: .33, depthWrite: false });
const POSE = ['al', 'ar', 'zl', 'zr', 'bl', 'br', 'bz', 'ox', 'oy', 'oz', 'oh', 'gx', 'gz', 'gh', 'sy', 'hx', 'hy', 'hz', 'hr', 'hrz', 'kx', 'ky'];
function figurZeigen(c, dt) {
  const m = c.m, G = m.gruppe;
  if (c.zustand === 'tot') { if (c.blase) c.blase.visible = false; // Umkippen, hochschweben und im Licht verschwinden
    if (!(c.stirbt < 1)) { G.visible = false; return; } const q = c.stirbt = Math.min(1, c.stirbt + dt / 1.1), k = Math.min(1, q * 2.2);
    G.visible = true; G.position.set(c.x, c.y + (q > .45 ? (q - .45) * 5 : 0) + k * .2, c.z); G.rotation.set(k * k * 1.45, c.yaw + (q > .45 ? (q - .45) * 14 : 0), 0, 'YXZ'); G.scale.setScalar(q > .45 ? Math.max(.01, 1 - (q - .45) / .55) : 1); m.al.rotation.z = -k * 1.3; m.ar.rotation.z = k * 1.3; m.hand.visible = m.gleiter.visible = false; return;
  }
  const nah = Math.hypot(c.x - kam.position.x, c.z - kam.position.z) < 260; G.visible = nah && c.zustand !== 'schiff'; if (!G.visible) { if (c.blase) c.blase.visible = false; return; }
  // Wie schnell geht es nach vorn und zur Seite?
  const sn = Math.sin(c.yaw), cs = Math.cos(c.yaw), gx = c.px === undefined ? 0 : (c.x - c.px) / dt, gz = c.px === undefined ? 0 : (c.z - c.pz) / dt; c.px = c.x; c.pz = c.z;
  const seite = klemm(gx * cs - gz * sn, -9, 9), vorn = klemm(-gx * sn - gz * cs, -9, 9), rennt = c.tempo > 6.5;
  for (const k of ['schwung', 'zieh', 'greif', 'bauT']) c[k] = Math.max(0, (c[k] || 0) - dt * { schwung: 2.6, zieh: 4, greif: 2.6, bauT: 5 }[k]);
  c.rueck = Math.max(0, (c.rueck || 0) - dt * 9);
  if (!c.amBoden && !c.warLuft && c.zustand === 'laufen' && !c.wagen && c.vy > 4 && rennt && !c.zielt && zeit - (c.feuerT ?? -9) > .8 && Math.floor(zeit * 5 + c.nr) % 2 === 0) c.salto = .001; // Salto beim Springen aus dem Rennen
  if (c.amBoden && c.warLuft > .75 && c.tempo > 3 && !c.wagen && c.zustand === 'laufen') c.rolle = .001; // Abrollen nach hohem Fall
  if (c.amBoden && c.warLuft && c.zustand === 'laufen') { c.platsch = klemm(c.warLuft * .9, .25, 1); if (c.platsch > .5) spritz(c.x, c.y + .1, c.z, 0xd8cfb4, 5, 1.8, .1); } c.warLuft = c.amBoden ? 0 : (c.warLuft || 0) + dt; c.platsch = Math.max(0, (c.platsch || 0) - dt * 4);
  const lauf = c.tempo > .3, takt = c.geh * 1.7, s = lauf ? Math.sin(takt) : 0, atem = Math.sin(zeit * 2.1 + c.skin.haut), rw = vorn < -1 ? -1 : 1;
  const p = { al: 1.25 + c.pitch, ar: 1.25 + c.pitch, zl: .3, zr: -.1, bl: s * .85 * rw, br: -s * .85 * rw, bz: lauf ? s * klemm(seite * .05, -.4, .4) : 0, ox: 0, oy: 0, oz: 0, oh: .75, gx: 0, gz: lauf ? -seite * .018 : 0, gh: lauf ? Math.abs(Math.cos(takt)) * .07 : 0, sy: 1,
    hx: .36, hy: .5 + c.pitch * .3, hz: -.45 + c.rueck * .1, hr: c.pitch + c.rueck * .12, hrz: 0, kx: c.pitch * .7, ky: 0 }; let hand = true;
  if (lauf) { p.ox = rennt ? -.24 : -vorn * .014; p.oy = s * .1; p.hy += Math.abs(s) * .025; p.hr += s * .03; if (rennt && c.hand) { p.hr -= .35; p.hrz = .35; p.al -= .3; } } // beim Rennen Waffe schräg
  else { p.oh += atem * .012; p.al += atem * .03; p.ar += atem * .03; p.hy += atem * .01; p.ky = Math.sin(zeit * .6 + c.skin.haut) * .12; p.bl = .05; p.br = -.05; } // Atmen und Umschauen
  if (c.hand === 0) { const h = Math.sin(c.schwung * Math.PI); p.al = -s * .9 * rw + atem * .04; p.ar = .9 + h * 1.3 + s * .12; p.zl = -.08; p.hx = .33; p.hy = .3 + h * .25; p.hz = -.42; p.hr = -.2 - h * 1.2; p.oy += h * .45; p.ox -= h * .2; }
  if (c.zustand === 'fall') { const f = Math.sin(zeit * 9 + c.skin.haut) * .1; p.gx = vorn > 4 ? -1.35 : -1.05; p.al = p.ar = vorn > 4 ? .3 : 2.5 + f; p.zl = vorn > 4 ? -.35 : -.8 - f; p.zr = -p.zl; p.bl = .2 + f; p.br = -.2 + f; p.gz = -seite * .04; p.oy = p.ox = 0; hand = false; }
  else if (c.zustand === 'gleiten') { const f = Math.sin(zeit * 2.2 + c.skin.haut); p.al = p.ar = 3; p.zl = .1; p.zr = -.1; p.bl = f * .3 + vorn * .03; p.br = f * .22 - .1 + vorn * .03; p.gz = f * .07 - seite * .03; p.gx = -vorn * .02; hand = false; }
  else if (c.y < -.35 && W.hoehe(c.x, c.z) < -.4) { const t = lauf ? takt * .7 : zeit * 2; p.gx = lauf ? -1.15 : -.15; p.gh = (lauf ? .75 : .1) + Math.sin(zeit * 2.4) * .07; p.al = 1.6 + Math.sin(t) * 1.5; p.ar = 1.6 - Math.sin(t) * 1.5; p.zl = -.25; p.zr = .25; p.bl = Math.sin(zeit * 11) * .35; p.br = -p.bl; p.ox = 0; hand = false; if (lauf && R() < dt * 9) spritz(c.x, .05, c.z, 0xffffff, 1, 1.4, .12); } // Schwimmen
  else {
    if (!c.amBoden) { const hoch = c.vy > 0; p.bl = hoch ? 1 : .35; p.br = hoch ? -.35 : -.2; p.ox = hoch ? -.12 : .1; if (c.hand === 0) { p.al = hoch ? 2.2 : 1.7 + Math.sin(zeit * 16) * .4; p.zl = -.6; } }
    if (c.laden > 0) { const w = waffe(c), q = w ? 1 - c.laden / w.laden : 0, h = Math.sin(q * Math.PI * 3); p.al = .95 + h * .55; p.zl = .45; p.hr = -.35 + (q > .8 ? Math.sin((q - .8) * 15.7) * .5 : 0); p.hrz = -.5 * Math.sin(q * Math.PI); p.kx = -.3; } // Magazin raus, Magazin rein, Ruck
    if (c.heilt) { const h = Math.sin(zeit * 9) * .08; p.ar = 2.15 + h; p.zr = -.35; p.hx = .14; p.hy = .82 + h * .3; p.hz = -.4; p.hr = .9; p.kx = .3; } // Trinken
    if (c.greif) { const h = Math.sin(c.greif * Math.PI); p.al = 1.25 + h * .3; p.zl = .1; p.ox -= h * .35; p.oy -= h * .3; }
    if (c.bauT) { p.al = 2.2 - c.bauT * 1.2; p.zl = 0; p.oy -= c.bauT * .3; }
    if (c.platsch) { p.sy = 1 - c.platsch * .2; p.bl += c.platsch * .35; p.br += c.platsch * .35; p.ox -= c.platsch * .3; }
  }
  // ---------- Besondere Bewegungen ----------
  const wf = waffe(c), her = zeit - (c.feuerT ?? -9), inH = m.inHand;
  if (c.zustand === 'laufen' && !c.wagen) {
    c.ruheT = lauf || !c.amBoden || c.zielt || her < 3 || c.laden > 0 || c.heilt || c.tanz || c.schwung ? 0 : (c.ruheT || 0) + dt; // Langeweile: nach ein paar Sekunden passiert etwas
    const r = c.ruheT % 9 - 5; if (c.ruheT > 5 && r > 0) {
      const q = Math.sin(Math.min(1, r / 4) * Math.PI), k = Math.min(1, q * 2.5), welche = (Math.floor(c.ruheT / 9) + c.nr) % 4;
      if (welche === 0) { p.al += (2.9 - p.al) * k; p.ar += (2.9 - p.ar) * k; p.zl = -.35 * k; p.zr = .35 * k; p.ox = .18 * k; p.kx = .4 * k; p.gh += .04 * k; hand = hand && k < .2; } // strecken
      if (welche === 1) { p.hr += .6 * k; p.hrz = Math.sin(r * 2.2) * 1.1 * k; p.hy += .12 * k; p.hx -= .16 * k; p.kx = -.35 * k; p.ky = -.25 * k; } // Waffe bewundern
      if (welche === 2) { p.al += (2.5 + Math.sin(r * 16) * .2 - p.al) * k; p.zl = .35 * k; p.kx = -.15 * k; p.oz = .06 * k; } // am Kopf kratzen
      if (welche === 3) { p.bl = Math.max(0, Math.sin(r * 9)) * .4 * k; p.ky = Math.sin(r * 2) * .7 * k; p.ox = -.05 * k; } // mit dem Fuß tippen
    }
    if (c.eis > 0) { const z = Math.sin(zeit * 48); p.oz += z * .05; p.al += z * .12; p.ar -= z * .12; p.kx -= .2; p.zl += .25; p.sy = .96; } // zittern
    if (c.brand > 0) { p.al = 2.4 + Math.sin(zeit * 23) * .6; p.zl = -.5; p.oy += Math.sin(zeit * 17) * .25; p.ky += Math.sin(zeit * 21) * .5; } // Aua, heiß!
    if (c.schwebt > 0) { const q = Math.sin(zeit * 3); p.al = 1.9 + q * .7; p.ar = 1.9 - q * .7; p.zl = -.9; p.zr = .9; p.bl = .5 + q * .5; p.br = -.3 - q * .5; p.gx = Math.sin(zeit * 2.1) * .5; p.gz = Math.cos(zeit * 1.7) * .6; }
    if (c.dash > 0) { p.gx = -.55; p.al = -.8; p.zl = -.4; p.bl = .9; p.br = -.9; } // Dash: flach nach vorne
    if (c.jubel > 0) { c.jubel -= dt; const h = Math.sin(c.jubel * 14) * .25; p.al = 2.75 + h; p.zl = -.25; p.kx = .25; p.gh += Math.abs(Math.sin(c.jubel * 9)) * .12; } // Faust hoch nach einem Kill
    if (!c.amBoden && c.sx) { p.al = 2.4; p.zl = -.9; p.gx = .35; }
  }
  if (wf) { // jede Waffe stößt anders zurück
    const wucht = klemm((wf.schaden * (wf.kugeln || 1)) / 45, .35, 2.4), pump = her > .16 && her < .62 && ((wf.kugeln && !wf.konfetti) || wf.zoom) ? Math.sin((her - .16) / .46 * Math.PI) : 0;
    p.hz += c.rueck * .1 * (wucht - 1); p.hr += c.rueck * .16 * (wucht - .8); p.ox += c.rueck * .07 * wucht; if (pump) { p.al -= pump * .45; p.hr += pump * .22; p.hrz -= pump * .25; } // Flinte und Adler-Auge durchladen
    if (wf.wurf === 'bumerang' && her < .35) { p.ar = 2.8 - her * 6; p.oy = -.7 + her * 3; hand = false; } // Wurf mit Schwung
    if (wf.flammen && her < .2) { p.hz += Math.sin(zeit * 60) * .015; p.hr += Math.sin(zeit * 43) * .02; }
    if (c.laden > 0 && !c.ladeAlt && nah) { const q = funke(c.x + cs * .25, c.y + 1.1, c.z - sn * .25, 0x33343d, .13, .9); q.vy = 1; q.vx = cs; q.vz = -sn; } c.ladeAlt = c.laden > 0; // leeres Magazin fällt runter
  }
  if (inH) { // die Waffe selbst bewegt sich
    const klein = wf && ['pistole', 'revolver'].includes(ding(c).typ); inH.rotation.x = klein && c.zieh ? c.zieh * 6.283 : klein && c.laden > 0 ? Math.max(0, 1 - (1 - c.laden / wf.laden) * 2.4) * 6.283 : 0; // um den Finger drehen
    if (inH.userData.dreht) { c.dreh = klemm((c.dreh || 0) + dt * (her < .25 ? 5 : -1.2), 0, 1); inH.userData.dreht.rotation.z += dt * (1.2 + c.dreh * 30); }
  }
  if (c.zieh) { p.hr -= c.zieh * 1.3; p.hy -= c.zieh * .35; } // Waffe hochnehmen
  const getr = zeit - (c.getroffen ?? -9); if (getr < .22) { p.ox += (.22 - getr) * 1.3; p.kx += (.22 - getr) * 1.5; p.oz += (.22 - getr) * (c.name.length % 2 ? 1 : -1); } // Zucken bei Treffer
  let drehung = 0; if (c.tanz) { const q = tanzPose(c === ich ? stand.tanz : c.tanzNr || 0, (c.tanz += dt) * 7); Object.assign(p, { al: q.al, ar: q.ar, zl: q.zl, zr: q.zr, bl: q.bl, br: q.br, ox: q.ox, oy: q.oy, oz: q.oz, oh: .75, gh: q.h, gx: q.gx || 0, gz: 0, sy: 1, kx: 0, ky: 0 }); drehung = q.d; hand = false; }
  if (c.wagen) { Object.assign(p, { al: 1.35, ar: 1.35, zl: .12, zr: -.12, bl: 1.45, br: 1.45, bz: 0, ox: .08, oy: 0, oz: 0, oh: .75, gx: 0, gz: 0, gh: 0, sy: 1, kx: 0, ky: c.wagen.lenk * .5 }); drehung = 0; hand = false;
    if (waffe(c) && zeit - (c.feuerT ?? -9) < 1.6 || c.zielt) { hand = true; const w = Math.atan2(Math.sin(c.yaw - c.wagen.yaw), Math.cos(c.yaw - c.wagen.yaw)); Object.assign(p, { al: 1.25 + c.pitch, ar: 1.25 + c.pitch, zl: .3, zr: -.1, oy: w, ky: w }); } } // dreht sich zum Schießen um // sitzt am Steuer
  // Weich von der alten in die neue Haltung übergehen
  const a = c.pose ??= { ...p }, k = 1 - Math.exp(-dt * 20); for (const n of POSE) a[n] += (p[n] - a[n]) * k;
  G.position.set(c.x, c.y + a.gh, c.z); G.rotation.set(a.gx, c.yaw + drehung, a.gz, 'YXZ'); G.scale.set(2 - a.sy, a.sy, 2 - a.sy);
  m.al.rotation.set(a.al, 0, a.zl); m.ar.rotation.set(a.ar, 0, a.zr); m.bl.rotation.set(a.bl, 0, a.bz); m.br.rotation.set(a.br, 0, a.bz); m.ober.rotation.set(a.ox, a.oy, a.oz); m.ober.position.y = a.oh; m.kopf.rotation.set(a.kx, a.ky, 0);
  m.hand.position.set(a.hx, a.hy, a.hz); m.hand.rotation.set(a.hr, 0, a.hrz); m.hand.visible = hand;
  for (const [k, dauer] of [['salto', .62], ['rolle', .5]]) if (c[k]) { // einmal ganz herum, um die Körpermitte
    c[k] += dt / dauer; if (c[k] >= 1 || c.wagen || c.zustand !== 'laufen' || (k === 'salto' && c.amBoden)) { c[k] = 0; continue; } const q = c[k], e = q * q * (3 - 2 * q), hoch = k === 'salto' ? .95 : .55; G.rotation.x -= e * 6.283; bO.set(0, hoch, 0).applyEuler(G.rotation); G.position.x -= bO.x; G.position.y += hoch - bO.y; G.position.z -= bO.z;
    const zu = Math.sin(q * Math.PI); m.bl.rotation.x += (1.9 - m.bl.rotation.x) * zu; m.br.rotation.x += (1.9 - m.br.rotation.x) * zu; m.ober.rotation.x -= zu * .5; if (k === 'rolle') m.hand.visible = false; break;
  }
  if (c.schwebt > 0) { // Seifenblase um die Figur
    if (!c.blase) { c.blase = new THREE.Mesh(blasenForm, blasenMat); szene.add(c.blase); } const q = Math.sin(zeit * 6) * .05; c.blase.visible = true; c.blase.position.set(c.x, c.y + 1, c.z); c.blase.scale.set(1.35 + q, 1.35 - q, 1.35 + q);
  } else if (c.blase) c.blase.visible = false;
  if (c.wagen) { autos.hinsetzen(c, G); if (c.wagen !== c.sassIn) { c.sassIn = c.wagen; c.einT = 0; c.einVon = [c.vorX ?? G.position.x, c.vorY ?? G.position.y, c.vorZ ?? G.position.z]; } if (c.einT < 1) { c.einT = Math.min(1, c.einT + dt * 3.2); const q = c.einT; G.position.lerp(bO.set(...c.einVon), 1 - q); G.position.y += Math.sin(q * Math.PI) * 1.1; } } else { c.sassIn = null; c.vorX = c.x; c.vorY = c.y; c.vorZ = c.z; } // ins Auto hüpfen
  if (m.gleiter.visible) { m.gleiter.rotation.z = Math.sin(zeit * 3) * .05; m.gleiter.scale.setScalar(Math.min(1, m.gleiter.scale.x + dt * 3)); } else m.gleiter.scale.setScalar(.15); // Gleiter klappt auf
}
function ladeUndHeile(c, dt) {
  c.takt -= dt; const d = ding(c);
  if (c.laden > 0 && (c.laden -= dt) <= 0 && d?.art === 'waffe') { const w = WAFFEN[d.typ]; if (!d.ewig && !c.bot) { const n = Math.min(w.magazin - d.mag, c.muni[w.muni]); d.mag += n; c.muni[w.muni] -= n; } else d.mag = w.magazin; c.laden = 0; if (c === ich) piep(500, .06, .25, 'square', 900); }
}
function nachladen(c) { const d = ding(c), w = waffe(c); if (w && c.laden <= 0 && d.mag < w.magazin && (c.bot || d.ewig || c.muni[w.muni] > 0)) { c.laden = w.laden; if (c === ich) piep(700, .06, .2, 'square', 400); return true; } return false; }

// ================= Kuscheltiere =================
let nestNr = 0; const nester = [], tier = { nr: 0, m: null, pause: 0, hops: 0 }; // tier = dein Begleiter
function nesterVerteilen() {
  let v = 0; const start = Math.floor(R() * 12); while (nester.length < 48 && v++ < 2500) {
    const o = wahl(W.ORTE), nah = nester.length % 2, x = nah ? o.x + zw(-32, 32) : zw(-320, 320), z = nah ? o.z + zw(-32, 32) : zw(-320, 320), y = W.hoehe(x, z);
    if (y < 1.5 || Math.abs(W.hoehe(x + 1, z) - y) > .5 || W.inDerNaehe(x, z, 1).some(k => x > k.x0 - 1 && x < k.x1 + 1 && z > k.z0 - 1 && z < k.z1 + 1) || nester.some(n => Math.hypot(n.x - x, n.z - z) < 19)) continue;
    nestBauen(1 + (nester.length + start) % (TIERE.length - 1), x, y, z);
  }
}
function nestBauen(nr, x, y, z, id = 'n' + netz.nr + ':' + nestNr++) {
  const g = new THREE.Group(), m = baueTier(nr); m.position.y = .3; m.scale.setScalar(.95); g.add(baueTier(0), m, lichtstrahl(TIERE[nr].farbe, .55, 5, .4)); g.position.set(x, y, z); szene.add(g); nester.push({ id, nr, x, y, z, g, m });
}
function nimmTier(nr) { if (tier.m) szene.remove(tier.m); Object.assign(tier, { nr, m: nr ? baueTier(nr) : null, pause: 0, hops: 1 }); if (tier.m) { tier.m.scale.setScalar(.62); tier.m.position.set(ich.x, ich.y + 1, ich.z); szene.add(tier.m); } }
function nestNehmen(n) {
  szene.remove(n.g); nester.splice(nester.indexOf(n), 1); const alt = tier.nr, t = TIERE[n.nr], k = `tier:${t.name}`; nimmTier(n.nr); netz.sende({ t: 'nestWeg', i: n.id }); if (alt) { nestBauen(alt, n.x, n.y, n.z); const k = nester[nester.length - 1]; netz.sende({ t: 'nest', i: k.id, n: alt, p: [n.x, n.y, n.z] }); }
  const neu = !stand.besitz.includes(k); if (neu) { stand.besitz.push(k); sichere(); } gross(neu ? `Neuer Freund: ${t.name}!` : `${t.name} kommt mit!`); melde(`${ikon('tier', n.nr)} ${t.name}: ${t.kraft} (Taste G)`, true); spritz(n.x, n.y + 1, n.z, [t.farbe, 0xffffff, 0xff8fbf], 22, 3); melodie([880, 1109, 1319, 1760], .08);
}
function tierKraft() {
  const t = TIERE[tier.nr], c = ich; if (!tier.nr) return gross('Du hast kein Kuscheltier. Such ein Körbchen!'); if (tier.pause > 0) return gross(`${t.name} ruht sich noch aus`);
  if (t.name === 'Blubb') { if (c.leben >= 100) return gross('Dein Leben ist schon voll'); c.leben = Math.min(100, c.leben + 40); }
  if (t.name === 'Schildi') { if (c.schild >= 100) return gross('Dein Schild ist schon voll'); c.schild = Math.min(100, c.schild + 40); }
  if (t.name === 'Flausch') { if (!c.amBoden) return; c.vy = 24; c.amBoden = false; c.boden = null; c.flausch = true; }
  if (t.name === 'Grummel') { const w = neueWaffe(.7); legeHin(w, c.x, c.y, c.z, 1.7); muniDazu(w, c.x, c.y, c.z); legeHin({ art: 'holz', anzahl: 60 }, c.x, c.y, c.z, 1.6); }
  if (t.name === 'Funki') {
    const o = V(tier.m.position.x, tier.m.position.y + .5, tier.m.position.z); let best = 70, f = null;
    for (const g of alle) { if (g === c || g.zustand !== 'laufen' || netz.freund(g, c)) continue; const r = V(g.x, g.y + 1, g.z).sub(o), l = r.length(); if (l < best && W.strahl(o, r.divideScalar(l), l).t > l - 1) { best = l; f = g; } }
    for (let i = -1; i < 2; i++) { const r = f ? V(f.x, f.y + 1, f.z).sub(o).normalize() : blick(); r.applyAxisAngle(V(0, 1, 0), i * .05); raketeLos('feuerball', o, r.multiplyScalar(30), { fall: 0, von: c, schaden: 38, feuer: true }); }
  }
  if (t.name === 'Rumsi') c.stark = 10;
  if (t.name === 'Flitzi') c.flink = 8;
  if (t.name === 'Pieksi') c.stachel = 10;
  if (t.name === 'Gucki') c.radar = 12;
  if (t.name === 'Tinti') { let n = 0; for (const f of alle) if (f !== c && !netz.freund(f, c) && f.zustand === 'laufen' && Math.hypot(f.x - c.x, f.y - c.y, f.z - c.z) < 20) { f.tinte = 5; if (f.fern) netz.sende({ t: 'wirk', z: f.nr, f: 'tinte', w: 5 }); f.eis = Math.max(f.eis, 0); n++; } for (let i = 0; i < 7; i++) blase(c.x + zw(-7, 7), c.y + zw(.5, 3), c.z + zw(-7, 7), 0x2b1a55, zw(4, 7), zw(1.4, 2.6)); zisch(700, .8, .5); gross(n ? `${n} Gegner ${n === 1 ? "sieht" : "sehen"} nichts mehr!` : 'Kein Gegner in der Nähe'); }
  if (t.name === 'Glücksi') { legeHin({ art: 'taler', anzahl: 6 }, c.x, c.y, c.z, 1.6); legeHin({ art: 'heil', typ: 'trank', anzahl: 1 }, c.x, c.y, c.z, 1.6); }
  if (t.name === 'Buhu') { c.unsichtbar = 7; durchsichtig(true); }
  tier.pause = t.pause; tier.hops = 1; aufgaben.zaehle('tier'); spritz(c.x, c.y + 1, c.z, [t.farbe, 0xffffff], 20, 3); melodie([659, 988, 1319], .07);
}
// Kräfte, die eine Weile wirken: [Name, Farbe der Funken]
const WIRKT = { unsichtbar: ['Unsichtbar', 0xc9b8ff], stark: ['Stark', 0xe63946], flink: ['Schnell', 0xffd23f], stachel: ['Stachelig', 0xb98a62], radar: ['Adlerblick', 0x2ec4b6] };
const zeiger = []; // rote Strahlen über den Gegnern, wenn Gucki hilft
function radarZeigen() {
  const an = ich.radar > 0 && phase === 'spiel'; if (!an && !zeiger.length) return;
  if (an && !zeiger.length) for (const c of alle) if (c !== ich && !netz.freund(c, ich)) { const m = lichtstrahl(0xff3b3b, .4, 14, .75); m.material.depthTest = false; m.renderOrder = 5; szene.add(m); zeiger.push({ m, c }); }
  for (const z of zeiger) { z.m.visible = an && z.c.zustand !== 'tot' && z.c.zustand !== 'schiff'; z.m.position.set(z.c.x, z.c.y + 1.9, z.c.z); }
}
const geistMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, opacity: .3 });
function durchsichtig(an, c = ich) { const m = c.m; for (const o of [m.ober.children[0], m.kopf, m.al, m.ar, m.bl, m.br]) { o.material = an ? geistMat : farbMat; o.castShadow = !an; } }
function tierLauf(dt) {
  const c = ich; tier.pause = Math.max(0, tier.pause - dt);
  if (c.unsichtbar > 0 && (c.unsichtbar -= dt) <= 0) { c.unsichtbar = 0; durchsichtig(false); gross('Du bist wieder sichtbar'); }
  for (const k in WIRKT) if (k !== 'unsichtbar' && c[k] > 0) { c[k] = Math.max(0, c[k] - dt); if (R() < dt * 9) spritz(c.x + zw(-.4, .4), c.y + zw(.2, 1.6), c.z + zw(-.4, .4), WIRKT[k][1], 1, .8, .1); }
  for (const f of alle) if (f.tinte > 0) { f.tinte -= dt; if (R() < dt * 7) spritz(f.x, f.y + 1.7, f.z, 0x2b1a55, 1, 1, .16); }
  if (c.flausch && c.vy < 1) { c.flausch = false; if (!c.amBoden && c.zustand === 'laufen') { Object.assign(c, { zustand: 'gleiten', vx: 0, vz: 0 }); c.m.gleiter.visible = true; bauArt = null; geist.visible = false; } }
}
function tierZeigen(dt) {
  for (const n of nester) { n.g.visible = Math.hypot(n.x - kam.position.x, n.z - kam.position.z) < 120; n.m.position.y = .32 + Math.abs(Math.sin(zeit * 2.6 + n.x)) * .16; n.m.rotation.y = Math.atan2(n.x - kam.position.x, n.z - kam.position.z); }
  const m = tier.m, c = ich; if (!m) return; m.visible = c.zustand !== 'tot' && c.zustand !== 'schiff' && !(c.zielt && waffe(c)?.zoom); if (!m.visible) return;
  // schwebt links neben dir her und kommt immer ein bisschen später an
  const s = Math.sin(c.yaw), k = Math.cos(c.yaw), zx = c.x - k * .95 + s * .35, zz = c.z + s * .95 + k * .35, zy = c.y + .95 + Math.sin(zeit * 2.8) * .1, q = Math.min(1, dt * 7);
  if (m.position.distanceTo(c) > 12) m.position.set(zx, zy, zz); m.position.x += (zx - m.position.x) * q; m.position.y += (zy - m.position.y) * q; m.position.z += (zz - m.position.z) * q;
  tier.hops = Math.max(0, tier.hops - dt * 1.4); const h = Math.sin(tier.hops * 9) * tier.hops * .25; m.scale.set(.62 * (1 - h), .62 * (1 + h), .62 * (1 - h)); m.rotation.set(c.tempo > 1 ? -.15 : 0, dreh(m.rotation.y, c.yaw + (tier.hops ? tier.hops * 6.28 : 0), dt * 9), Math.sin(zeit * 2) * .07);
}

// ================= Sturm =================
const sturm = { x: 0, z: 0, r: 460, nx: 0, nz: 0, nr: 230, nr0: 460, ax: 0, az: 0, stufe: -1, t: 0, zieht: false, dps: 1 };
const sturmNetz = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 140, 72, 1, true), new THREE.MeshBasicMaterial({ color: 0x8a3ffc, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false, fog: false })); sturmNetz.position.y = 50; szene.add(sturmNetz);
function naechsterKreis() {
  if (sturm.stufe >= STURM.length - 1) return; const s = STURM[++sturm.stufe]; Object.assign(sturm, { t: s[0], zieht: false, dps: s[3], ax: sturm.x, az: sturm.z, nr0: sturm.r, nr: s[2] });
  for (let i = 0; i < 40; i++) { const w = R() * 6.28, d = Math.sqrt(R()) * Math.min(sturm.r - s[2], sturm.stufe ? 999 : 150) * .85; sturm.nx = sturm.x + Math.cos(w) * d; sturm.nz = sturm.z + Math.sin(w) * d; if (W.hoehe(sturm.nx, sturm.nz) > 1.5) break; }
}
const imSturm = c => Math.hypot(c.x - sturm.x, c.z - sturm.z) > sturm.r;
function sturmLauf(dt) {
  if (sturm.stufe < 0) return; sturm.t -= dt; const s = STURM[sturm.stufe];
  if (!sturm.zieht && sturm.t <= 0) { sturm.zieht = true; sturm.t = s[1]; gross('Der Sturm zieht sich zusammen!'); melodie([392, 311, 392, 311], .16); }
  if (sturm.zieht) { const q = klemm(1 - sturm.t / s[1], 0, 1); sturm.x = sturm.ax + (sturm.nx - sturm.ax) * q; sturm.z = sturm.az + (sturm.nz - sturm.az) * q; sturm.r = sturm.nr0 + (sturm.nr - sturm.nr0) * q; if (q >= 1 && netz.chef && sturm.stufe < STURM.length - 1) naechsterKreis(); }
  for (const c of alle) if (c.zustand === 'laufen' && !c.fern && imSturm(c)) { c.sturmT += dt; if (c.sturmT >= 1) { c.sturmT -= 1; schade(c, sturm.dps, null); } }
}

// ================= Autos (Einstellungen stehen in autos.js) =================
const autos = autosStarten({
  W, szene, spritz, piep, zisch, knall, schade, beschaedige, gross, lautBei, kam, R, zw, klemm, wahl, $, alle, audio: () => ton,
  istIch: c => c === ich, zeit: () => zeit, zaehle: (...a) => aufgaben.zaehle(...a), wackle: n => { wackeln = Math.max(wackeln, n); },
  drehBlick: w => { if (!maus.l && !maus.r) ich.yaw += w; }, ich: () => ich, sende: m => netz.sende(m), freund: (a, b) => netz.freund(a, b),
});

// ================= Online mit Freunden (steht in online.js) =================
const netz = onlineStarten({
  W, $, V, R, alle, beute, truhen, nester, bauten, sturm, flug, szene, autos, stand, sichere, NAMEN, SKINS, WAFFEN, HEIL, MUNI, GRUENDE, SELTEN, klemm, dreh, ding, ikon, gross, melodie, tonAn, spritz, knallBild, schussBild, wirkung, raketeLos, schussTon,
  nimmHand, beuteBauen, beuteWeg, truheFunkelt, bauHin, beschaedige, schade, scheideAus, nestBauen, durchsichtig, starte: p => starte(p), ende: s => ende(s), fang: () => fang(), ich: () => ich, phase: () => phase, skinFrei: () => !pass.gesperrt('skin', stand.skin), lebende, zeit: () => zeit, zeitVon: c => zeit - c.feuerT < 1.5, pauseWeg: () => { pause = false; $('pause').classList.add('weg'); },
});

// ================= Bots =================
function botStart(c) {
  const o = wahl(R() < .22 ? W.ORTE.filter(o => o.gold) : W.ORTE), a = R() * 6.28, d = R() * 34; // manche wollen gleich zum Schatz
  c.b = { t: R() * .3, ziel: null, zielT: 0, feind: null, sieht: 0, um: 0, umT: 0, sprung: 0, hak: 0, fund: zw(4, 11), heil: 0, wandT: 0, seite: 1, seiteT: 0, landung: { x: o.x + Math.cos(a) * d, z: o.z + Math.sin(a) * d } };
  if (R() < .45) c.b.landung = { x: zw(-300, 300), z: zw(-300, 300) }; if (W.hoehe(c.b.landung.x, c.b.landung.z) < 1) c.b.landung = { x: zw(-60, 60), z: zw(-60, 60) };
  const dx = flug.b.x - flug.a.x, dz = flug.b.z - flug.a.z; c.b.absprung = klemm(((c.b.landung.x - flug.a.x) * dx + (c.b.landung.z - flug.a.z) * dz) / (dx * dx + dz * dz) - .04 + zw(-.04, .04), .14, .86);
}
function neuesZiel(c) {
  const b = c.b, s = sturm.stufe < 0 ? { x: 0, z: 0, r: 330 } : { x: sturm.nx, z: sturm.nz, r: sturm.nr }; b.zielT = zw(12, 22);
  if (R() < .55 && s.r > 15) { let best = 55, t = null; for (const k of truhen) { if (k.offen || Math.abs(k.y - c.y) > 2.5) continue; const d = Math.hypot(k.x - c.x, k.z - c.z); if (d < best && Math.hypot(k.x - s.x, k.z - s.z) < s.r) { best = d; t = k; } } if (t) { b.ziel = { x: t.x, z: t.z }; return; } }
  for (let i = 0; i < 12; i++) { const w = R() * 6.28, d = Math.sqrt(R()) * s.r * .8, x = s.x + Math.cos(w) * d, z = s.z + Math.sin(w) * d; b.ziel = { x, z }; if (W.hoehe(x, z) > 1 && (Math.hypot(x - c.x, z - c.z) < 90 || i > 6)) return; }
}
// Bots im Auto: hinfahren, jagen, rammen und aus dem Fenster schießen
const BOT_FAHRER = 9, BOT_TEMPO = 21; // so viele Bots fahren höchstens gleichzeitig, und so schnell
function botSuchtAuto(c) {
  const b = c.b; if (sturm.nr < 45 || zeit < (b.autoPause || 0) || alle.filter(f => f.bot && f.wagen).length >= BOT_FAHRER) return; b.autoPause = zeit + zw(5, 10); if (R() < .35) return;
  let best = 55, w = null; for (const a of autos.liste) { const d = Math.hypot(a.x - c.x, a.z - c.z); if (!a.fahrer && !a.kaputt && d < best && Math.abs(a.y - c.y) < 6 && !imSturm(a) && W.hoehe(a.x, a.z) > 0) { best = d; w = a; } }
  if (w) { b.autoZiel = w; b.ziel = { x: w.x, z: w.z }; b.zielT = best / 4 + 4; }
}
function botSteigtEin(c) {
  const b = c.b, a = b.autoZiel; if (!a) return; if (a.fahrer || a.kaputt || b.zielT <= 0) { b.autoZiel = null; return; }
  if (Math.hypot(a.x - c.x, a.z - c.z) < 3.7 && Math.abs(a.y - c.y) < 2) { autos.einsteigen(c, a); Object.assign(b, { autoZiel: null, fahrT: zw(30, 70), fest: 0, rueckT: 0, festZahl: 0, jagd: null, jagdT: 0, spaehT: 0, seitwaerts: 0, ziel: null }); }
}
function botFahrt(c, dt) {
  const b = c.b, a = c.wagen, imRaus = Math.hypot(c.x - sturm.nx, c.z - sturm.nz) > sturm.nr && sturm.stufe >= 0; b.fahrT -= dt; b.zielT -= dt; b.sieht = b.feind ? b.sieht + dt : 0;
  if ((b.t -= dt) <= 0) { b.t = zw(.22, .34); botDenkt(c); }
  if ((b.jagdT -= dt) <= 0) { // Wen jagen? Am liebsten echte Spieler in der Nähe
    b.jagdT = zw(3, 6); let best = 150; b.jagd = null; for (const f of alle) if (!f.bot && f.zustand === 'laufen' && !(f.unsichtbar > 0)) { const d = Math.hypot(f.x - c.x, f.z - c.z); if (d < best) { best = d; b.jagd = f; } } if (!b.jagd && b.feind) b.jagd = b.feind;
  }
  if (b.jagd && (b.jagd.zustand !== 'laufen' || b.jagd.unsichtbar > 0)) b.jagd = null;
  const ziel = b.jagd && !(imRaus && imSturm(b.jagd)) ? b.jagd : null;
  if (!ziel && (!b.ziel || b.zielT <= 0 || Math.hypot(b.ziel.x - a.x, b.ziel.z - a.z) < 9)) { const s = sturm.stufe < 0 ? { x: 0, z: 0, r: 320 } : { x: sturm.nx, z: sturm.nz, r: sturm.nr }; for (let i = 0; i < 9; i++) { const w = R() * 6.28, d = Math.sqrt(R()) * s.r * .8; b.ziel = { x: s.x + Math.cos(w) * d, z: s.z + Math.sin(w) * d }; if (W.hoehe(b.ziel.x, b.ziel.z) > 1) break; } b.zielT = 30; }
  const z = ziel || b.ziel, dx = z.x - a.x, dz = z.z - a.z, weit = Math.hypot(dx, dz); let w = Math.atan2(-dx, -dz) - a.yaw; w = Math.atan2(Math.sin(w), Math.cos(w));
  // Fühler nach vorn: Was steht im Weg?
  if ((b.spaehT -= dt) <= 0) {
    b.spaehT = .12; const o = V(a.x, a.y + .95, a.z), l = 7 + a.tempo * .7, frei = q => { const e = V(-Math.sin(a.yaw + q), 0, -Math.cos(a.yaw + q)), t = W.strahl(o, e, l); return W.hoehe(a.x + e.x * l, a.z + e.z * l) < -.3 ? 2 : t.obj && t.obj.hp <= a.tempo * a.t.wucht * (t.obj.art === 'haus' ? 0 : 1.5) ? l : t.t; };
    const mitte = Math.min(frei(.07), frei(-.07)), li = frei(.55), re = frei(-.55); b.seitwaerts = mitte < l - .5 && mitte < weit - 1 ? (li >= re ? 1 : -1) : 0;
  }
  let gas = a.tempo > BOT_TEMPO || (Math.abs(w) > 1.1 && a.tempo > 9) ? 0 : 1, lenk = b.seitwaerts || klemm(w * 2.4, -1, 1); if (b.seitwaerts && a.tempo > 12) gas = -1;
  if ((b.rueckT -= dt) > 0) { gas = -1; lenk = b.rueckLenk; } else if (a.tempo < 1.6) { if ((b.fest += dt) > .9) { b.fest = 0; b.rueckT = 1.3; b.rueckLenk = wahl([-1, 1]); b.festZahl++; } } else b.fest = Math.max(0, b.fest - dt);
  autos.fahre(a, dt, gas, lenk, false, !!ziel && weit > 28 && Math.abs(w) < .2 && a.tempo < BOT_TEMPO); if (!c.wagen) return;
  const f = b.feind; if (f && f.zustand === 'laufen' && waffe(c) && !waffe(c).rakete) { const ex = f.x - c.x, ez = f.z - c.z; c.yaw = dreh(c.yaw, Math.atan2(-ex, -ez), dt * 7); botSchiesst(c, f, 2.1); } else c.yaw = dreh(c.yaw, a.yaw, dt * 4);
  // Aussteigen: Auto fast kaputt, steckt fest, Kreis zu klein oder lange genug gefahren
  if (b.festZahl > 4 || a.hp < a.t.hp * .22 || sturm.nr < 45 && !imRaus || (b.fahrT <= 0 && !imRaus && a.tempo < 14 && W.hoehe(a.x, a.z) > .5)) { b.autoPause = zeit + zw(12, 25); b.ziel = null; b.zielT = 0; autos.aussteigen(c); }
}
function botSchiesst(c, f, wackelig = 1) {
  const b = c.b, w = waffe(c), d = ding(c), st = STUFEN[stand.stufe], a = auge(c), z = V(f.x, f.y + (f.wagen ? f.wagen.t.sitz[1] + .8 : 1.1), f.z).sub(a), l = z.length(), yaw = Math.atan2(-z.x, -z.z); c.pitch = Math.asin(klemm(z.y / l, -1, 1)); if (b.sieht <= st.reaktion || c.laden > 0) return;
  if (d.mag <= 0) nachladen(c);
  else if (c.takt <= 0 && Math.cos(c.yaw - yaw) > .95 && (!w.auto || Math.sin(zeit * 2.2 + c.x) > -.45)) { const e = st.fehler * wackelig * (f.tempo > 6.5 ? 1.35 : 1) * (w.zoom ? .6 : 1); z.divideScalar(l); z.x += gauss() * e; z.y += gauss() * e * .8; z.z += gauss() * e; schiesse(c, z.normalize()); }
}
function botDenkt(c) {
  const b = c.b; b.feind = null; if (c.tinte > 0) { b.sieht = 0; return; } const viele = lebende().length > 8; let best = 48;
  for (const f of alle) {
    if (f === c || f.zustand !== 'laufen' || f.unsichtbar > 0) continue; const d = Math.hypot(f.x - c.x, f.y - c.y, f.z - c.z) * (f === c.gegner && zeit - c.getroffen < 4 ? .5 : 1); if (d >= best || (viele && f.bot && d > 22)) continue; // am Anfang lassen sich Bots eher in Ruhe
    const o = auge(c), r = V(f.x, f.y + 1.15, f.z).sub(o), l = r.length(); r.divideScalar(l);
    // Von hinten bemerken Bots dich erst, wenn du nah bist
    if (l > 12 && f !== c.gegner && r.x * -Math.sin(c.yaw) + r.z * -Math.cos(c.yaw) < -.1) continue;
    if (W.strahl(o, r, l).t < l - .6) continue; best = d; b.feind = f;
  }
  if (!b.feind) b.sieht = 0;
  const w = c.faecher[0]; if (w && c.hand !== 1) nimmHand(c, 1); if (c.wagen) return;
  for (const t of truhen) if (!t.offen && Math.hypot(t.x - c.x, t.z - c.z) < 2.4 && Math.abs(t.y - c.y) < 2) { truheAuf(t); b.zielT = 0; }
  for (const k of beute.slice()) if (k.sperre <= 0 && Math.hypot(k.x - c.x, k.z - c.z) < 1.6 && Math.abs(k.y - c.y) < 1.5) {
    if (k.d.art === 'waffe') { if (!w || (k.d.selten > w.selten && k.d.typ !== 'pistole')) { c.faecher[0] = k.d; nimmHand(c, 1); beuteWeg(k); if (w) legeHin(w, c.x, c.y, c.z, 1.2); return; } }
    else if (k.d.art === 'heil') { if (HEIL[k.d.typ].schild && c.schild < 100) { c.schild = Math.min(100, c.schild + 50); beuteWeg(k); } else if (HEIL[k.d.typ].leben && c.leben < 80) { c.leben = 100; beuteWeg(k); } }
  }
}
function botLauf(c, dt) {
  const b = c.b; ladeUndHeile(c, dt);
  if (c.zustand === 'fall' || c.zustand === 'gleiten') { const dx = b.landung.x - c.x, dz = b.landung.z - c.z, l = Math.hypot(dx, dz); if (l > 2) c.yaw = Math.atan2(-dx, -dz); bewege(c, dt, l > 2 ? dx / l : 0, l > 2 ? dz / l : 0, 0, false); return; }
  if ((b.t -= dt) <= 0) { b.t = zw(.22, .34); botDenkt(c); }
  if (!c.faecher[0] && (b.fund -= dt) <= 0) { const w = neueWaffe(); if (WAFFEN[w.typ].rakete) Object.assign(w, { typ: 'gewehr', mag: 30 }); c.faecher[0] = w; nimmHand(c, 1); }
  if (c.leben < 100 && zeit - (c.getroffen || 0) > 7 && (b.heil += dt) > 1) { b.heil = 0; c.leben = Math.min(100, c.leben + 7); }
  if (b.feind && !c.wagen && waffe(c)?.dash && c.amBoden && R() < dt * .4) { const q = c.yaw + wahl([-1, 1]) * 1.4; dashe(c, -Math.sin(q), -Math.cos(q)); } // Bots weichen damit aus
  if (c.wagen) return botFahrt(c, dt);
  let wx = 0, wz = 0, tempo = TEMPO, springen = false; const f = b.feind, mussWeg = sturm.stufe >= 0 && Math.hypot(c.x - sturm.nx, c.z - sturm.nz) > sturm.nr && (sturm.zieht || imSturm(c) || sturm.t < 12);
  if (f && f.zustand === 'laufen' && c.faecher[0]) {
    const w = waffe(c), dx = f.x - c.x, dz = f.z - c.z, l = Math.hypot(dx, dz) || 1; b.sieht += dt;
    c.yaw = dreh(c.yaw, Math.atan2(-dx, -dz), dt * 9); c.pitch = Math.atan2(f.y - c.y - .35, l);
    if ((b.seiteT -= dt) <= 0) { b.seiteT = zw(.6, 1.8); b.seite = wahl([-1, 1, 1, -1, 0]); springen = R() < .22; }
    const soll = w?.weite < 30 ? 6 : w?.zoom ? 35 : 16, vor = l > soll + 4 ? 1 : l < soll - 4 ? -.7 : 0;
    wx = dx / l * vor - dz / l * b.seite * .8; wz = dz / l * vor + dx / l * b.seite * .8; tempo = TEMPO * .85;
    b.wandT -= dt; if (zeit - (c.getroffen || -9) < .4 && b.wandT <= 0 && c.holz >= BAU_KOSTEN && l > 9 && c.amBoden && R() < .5) { b.wandT = zw(5, 10); const p = c.pitch; c.pitch = 0; baue(c, 'wand'); c.pitch = p; }
    if (w) botSchiesst(c, f);
    if (mussWeg) { const zx = sturm.nx - c.x, zz = sturm.nz - c.z, zl = Math.hypot(zx, zz); wx = zx / zl; wz = zz / zl; tempo = RENNEN; }
  } else {
    if (ding(c)?.mag < 5) nachladen(c);
    if (c.faecher[0]) { if (!b.autoZiel) botSuchtAuto(c); botSteigtEin(c); if (c.wagen) return; }
    b.zielT -= dt; if (!b.ziel || b.zielT <= 0 || (!b.autoZiel && Math.hypot(b.ziel.x - c.x, b.ziel.z - c.z) < 1.6) || (mussWeg && Math.hypot(b.ziel.x - sturm.nx, b.ziel.z - sturm.nz) > sturm.nr)) neuesZiel(c);
    const dx = b.ziel.x - c.x, dz = b.ziel.z - c.z; let w = Math.atan2(-dx, -dz); if ((b.umT -= dt) > 0) w += b.um; wx = -Math.sin(w); wz = -Math.cos(w); tempo = mussWeg ? RENNEN : TEMPO; c.yaw = dreh(c.yaw, w, dt * 7); c.pitch *= .9;
  }
  const ax = c.x, az = c.z; bewege(c, dt, wx, wz, tempo, springen || (b.sprung -= dt) > 0);
  // Hängt der Bot fest? Dann springen und außen herum laufen
  if (Math.hypot(wx, wz) > .3) { if (Math.hypot(c.x - ax, c.z - az) < tempo * dt * .4) b.hak += dt; else b.hak = Math.max(0, b.hak - dt * .5); if (b.hak > .3) { b.hak = 0; b.sprung = .1; b.um = wahl([-1, 1]) * zw(1, 2.3); b.umT = zw(.6, 1.6); b.zielT -= 2; } }
}

// ================= Eingaben =================
const taste = {}, maus = { l: false, klick: false, r: false }; let bauArt = null, springDruck = false, kamAbstand = 4;
addEventListener('keydown', e => {
  if (phase !== 'spiel') return; if (['Space', 'Tab', 'KeyQ', 'KeyF'].includes(e.code) || (e.ctrlKey && e.code !== 'KeyR')) e.preventDefault(); if (e.repeat) return; taste[e.code] = true;
  if (pause || ich.zustand === 'tot') return;
  if (e.code === 'Space') { springDruck = true; if (ich.zustand === 'schiff' && flug.t / flug.dauer > .1) absprung(ich); }
  if (e.code === 'KeyM' || e.code === 'Tab') { $('karte').classList.toggle('weg'); hudT = 0; }
  if (ich.zustand !== 'laufen') return;
  if (ich.wagen) { if (e.code === 'KeyE') autos.aussteigen(ich); if (e.code === 'KeyG') tierKraft(); if (e.code === 'KeyR') nachladen(ich); const n = /^Digit([1-6])$/.exec(e.code); if (n) nimmHand(ich, n[1] - 1); return; }
  const n = /^Digit([1-6])$/.exec(e.code); if (n) { bauArt = null; nimmHand(ich, n[1] - 1); }
  const a = { KeyQ: 'wand', KeyC: 'rampe', KeyF: 'boden' }[e.code]; if (a) { bauArt = bauArt === a ? null : a; ich.heilt = 0; }
  if (e.code === 'KeyX') { const v = (taste.KeyW ? 1 : 0) - (taste.KeyS ? 1 : 0), s = (taste.KeyD ? 1 : 0) - (taste.KeyA ? 1 : 0), sn = Math.sin(ich.yaw), cs = Math.cos(ich.yaw); dashe(ich, -sn * v + cs * s, -cs * v - sn * s); }
  if (e.code === 'KeyG') tierKraft(); if (e.code === 'KeyR') nachladen(ich); if (e.code === 'KeyE') benutze(); if (e.code === 'KeyB') { ich.tanz = ich.tanz ? 0 : .01; if (ich.tanz && !ich.hatGetanzt) { ich.hatGetanzt = true; aufgaben.zaehle('tanz'); } if (ich.tanz) melodie([523, 0, 659, 523, 784, 0, 659, 784], .13); }
});
addEventListener('keyup', e => { taste[e.code] = false; });
addEventListener('blur', () => { for (const k in taste) taste[k] = false; maus.l = maus.r = false; });
addEventListener('mousedown', e => { if (phase !== 'spiel' || pause) return; if (!document.pointerLockElement) fang(); if (e.button === 0) maus.l = maus.klick = true; if (e.button === 2) maus.r = true; });
addEventListener('mouseup', e => { if (e.button === 0) maus.l = false; if (e.button === 2) maus.r = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => { if (phase !== 'spiel' || pause || !document.pointerLockElement) return; const s = .0023 * kam.fov / 62; ich.yaw -= klemm(e.movementX, -250, 250) * s; ich.pitch = klemm(ich.pitch - klemm(e.movementY, -250, 250) * s, -1.35, 1.35); mausZeit = zeit; });
addEventListener('wheel', e => { if (phase !== 'spiel' || pause || ich.zustand !== 'laufen') return; bauArt = null; nimmHand(ich, (ich.hand + (e.deltaY > 0 ? 1 : 5)) % 6); });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && phase === 'spiel') { pause = true; autos.leise(); maus.l = maus.r = false; $('pauseAufgaben').innerHTML = aufgaben.html(); $('pause').classList.remove('weg'); } });
async function fang() { try { await maler.domElement.requestPointerLock(); } catch { /* Browser will gerade nicht – einfach nochmal klicken */ } }
$('weiter').onclick = async () => { await fang(); if (!document.pointerLockElement) return; pause = false; $('pause').classList.add('weg'); };
$('insMenu').onclick = () => location.reload();

let naheTruhe = null, naheBeute = null, nahesNest = null, naherWagen = null, mausZeit = 0;
function benutze() {
  if (naheTruhe) { aufgaben.zaehle('truhe'); return truheAuf(naheTruhe); }
  if (nahesNest) { const n = nahesNest; nahesNest = null; return nestNehmen(n); }
  if (naheBeute) { const b = naheBeute; if (steckEin(ich, b.d)) { beuteWeg(b); return; } if (!ich.hand) return (naherWagen ? autos.einsteigen(ich, naherWagen) : gross('Wähle erst ein Fach zum Tauschen (2 bis 6)')); const alt = ding(ich); ich.faecher[ich.hand - 1] = b.d; beuteWeg(b); nimmHand(ich, ich.hand); if (alt) legeHin(alt, ich.x, ich.y, ich.z, 1.1); piep(600, .08, .2, 'triangle', 900); return; }
  if (naherWagen) { bauArt = null; geist.visible = false; ich.heilt = 0; ich.tanz = 0; ich.zielt = false; autos.einsteigen(ich, naherWagen); }
}
function absprung(c) { const p = flug.netz.position; c.x = p.x + zw(-2, 2); c.z = p.z + zw(-2, 2); c.y = p.y - 2; c.vx = c.vz = 0; c.vy = -8; c.zustand = 'fall'; if (c === ich) zisch(1200, .6, .4); }

function ichLauf(dt) {
  const c = ich; ladeUndHeile(c, dt); tierLauf(dt);
  if (c.zustand === 'schiff' || c.zustand === 'tot') return;
  if (c.wagen) { naheTruhe = naheBeute = nahesNest = naherWagen = null; springDruck = false; c.zielt = false; bauArt = null; geist.visible = false; autos.fahre(c.wagen, dt, (taste.KeyW ? 1 : 0) - (taste.KeyS ? 1 : 0), (taste.KeyA ? 1 : 0) - (taste.KeyD ? 1 : 0), !!taste.Space, !!taste.ShiftLeft); if (c.wagen) { c.zielt = maus.r && !!waffe(c); handeln(c, dt); } return; }
  const v = (taste.KeyW ? 1 : 0) - (taste.KeyS ? 1 : 0), s = (taste.KeyD ? 1 : 0) - (taste.KeyA ? 1 : 0), sn = Math.sin(c.yaw), cs = Math.cos(c.yaw);
  const w = waffe(c); c.zielt = maus.r && !!w && !bauArt && c.zustand === 'laufen';
  let t = (taste.ShiftLeft && v > 0 && !c.zielt) ? RENNEN : TEMPO; if (c.flink > 0) t *= 1.5; if (c.zielt) t *= .6; if (c.heilt) t *= .55;
  bewege(c, dt, -sn * v + cs * s, -cs * v - sn * s, t, springDruck || taste.Space); springDruck = false;
  if (c.zustand !== 'laufen') return;
  geist.visible = !!bauArt; handeln(c, dt);
  naherWagen = autos.nahe(c);
  // Einsammeln
  nahesNest = nester.find(n => Math.hypot(n.x - c.x, n.z - c.z) < 2 && Math.abs(n.y - c.y) < 1.8) || null; naheTruhe = naheBeute = null; let bt = 2.6, bb = 2.1;
  for (const k of truhen) { const e = Math.hypot(k.x - c.x, k.z - c.z); if (!k.offen && e < bt && Math.abs(k.y - c.y) < 1.8) { bt = e; naheTruhe = k; } }
  for (const k of beute.slice()) { const e = Math.hypot(k.x - c.x, k.z - c.z); if (e > bb || Math.abs(k.y - c.y) > 1.6 || k.sperre > 0) continue; if (e < 1.4 && steckEin(c, k.d)) { melde(`+ ${ikon(bildVon(k.d))} ${beschreib(k.d)}`); piep(740, .07, .2, 'triangle', 1100); beuteWeg(k); c.greif = 1; } else if (k.d.art === 'waffe' || k.d.art === 'heil') { bb = e; naheBeute = k; } }
}
// Bauen, heilen, schießen oder hacken, je nachdem, was man in der Hand hat
function handeln(c, dt) {
  const w = waffe(c), d = ding(c);
  if (bauArt) { const p = bauPlan(c, bauArt); stelleBau(geist, p); geist.material.color.setHex(p.geht ? 0x4cc9f0 : 0xff4d4d); if (maus.l && c.takt <= 0 && p.geht) { baue(c, bauArt); c.takt = .13; } if (maus.klick && c.holz < BAU_KOSTEN) gross('Zu wenig Holz! Hacke Bäume um.'); else if (maus.klick && !p.haelt && !p.geht) gross('Das hält hier nicht, es schwebt in der Luft'); }
  else if (d?.art === 'heil') {
    const h = HEIL[d.typ], voll = h.leben ? c.leben >= h.bis : c.schild >= h.bis;
    if (maus.klick && voll) gross(h.leben ? 'Dein Leben ist dafür schon voll genug' : 'Dein Schild ist dafür schon voll genug'); if (maus.klick && !voll && !c.heilt) c.heilt = .001;
    if (c.heilt && (c.heilt += dt) >= h.dauer) { c.heilt = 0; if (h.leben) c.leben = Math.min(h.bis, c.leben + h.leben); else c.schild = Math.min(h.bis, c.schild + h.schild); melodie([660, 880], .08); aufgaben.zaehle('heilen'); if (--d.anzahl <= 0) { c.faecher[c.hand - 1] = null; nimmHand(c, c.hand); } }
  } else if (w) {
    if ((w.auto ? maus.l : maus.klick) && c.takt <= 0 && c.laden <= 0) {
      if (d.mag > 0) { const b = blick(), o = kam.position.clone().addScaledVector(b, kamAbstand), h = Math.min(W.strahl(o, b, 400).t, trefferFigur(o, b, 400, c).t); schiesse(c, o.addScaledVector(b, Math.max(h, 1.5)).sub(auge(c)).normalize()); c.pitch = klemm(c.pitch + (w.kugeln || w.zoom ? .03 : .005), -1.35, 1.35); }
      else if (!nachladen(c) && maus.klick) { piep(200, .06, .3); gross('Keine Munition mehr! Such eine Munitionskiste'); }
    }
    if (d.mag <= 0 && c.takt <= 0) nachladen(c);
  } else if (!c.hand && maus.l && c.takt <= 0) { if (!c.wagen) hacke(c); else if (maus.klick) gross('Nimm eine Waffe in die Hand (2 bis 6)'); }
}

// ================= Kamera =================
function kamera(dt) {
  if (phase === 'menu') { const h = W.hoehe(-6, 24); kam.position.set(-6.9, h + 1.6, 19.6); kam.lookAt(-7.7, h + 1.15, 24); kam.fov = 62; kam.updateProjectionMatrix(); return; }
  let c = ich, p = V(); if (ich.zustand === 'tot') { if (zuschauer?.zustand === 'tot') zuschauer = null; zuschauer ??= lebende().find(f => netz.freund(f, ich)) || lebende()[0]; c = zuschauer || ich; }
  const b = blick(), rechts = V(Math.cos(ich.yaw), 0, -Math.sin(ich.yaw)); let ab, fov = 62;
  if (c.zustand === 'schiff') { p.copy(flug.netz.position).add(V(0, 5, 0)); ab = 30; }
  else {
    p.set(c.x, c.y + (c.zustand === 'laufen' ? 1.62 : 2.4), c.z); const w = waffe(ich); ab = c !== ich ? 6 : c.zustand !== 'laufen' ? 8 : ich.zielt ? 2.3 : bauArt ? 5.2 : 3.9;
    if (ich.zielt && w && !ich.wagen) { fov = w.zoom || 42; if (w.zoom) ab = .1; }
    if (c.wagen) { ab = c.wagen.t.kamera; fov = 62 + klemm(c.wagen.tempo - 12, 0, 22) * .8; p.y = c.y + c.wagen.t.sitz[1] + 3.1; if (ich.zielt) { ab = 5; fov = Math.min(fov, 46); } else if (zeit - mausZeit > 1.1 && !maus.l && zeit - (ich.feuerT ?? -9) > 1.8 && c.wagen.v > 4 && c === ich) { ich.yaw = dreh(ich.yaw, c.wagen.yaw, dt * 2.6); ich.pitch += (-.2 - ich.pitch) * Math.min(1, dt * 2); } }
    if (hatGewonnen) { ab = 5.5; const a = zeit * .4; b.set(Math.sin(a), -.2, Math.cos(a)).normalize(); rechts.set(0, 0, 0); }
    if (c === ich && ab > 1 && c.zustand === 'laufen' && !c.wagen) { const s = W.strahl(p, rechts, .85); p.addScaledVector(rechts, Math.max(0, Math.min(.65, s.t - .2))); }
    const h = W.strahl(p, b.clone().negate(), ab + .3); ab = Math.max(.1, Math.min(ab, h.t - .3));
  }
  kamAbstand = ab < kamAbstand ? ab : kamAbstand + (ab - kamAbstand) * Math.min(1, dt * 9);
  kam.position.copy(p).addScaledVector(b, -kamAbstand); if (wackeln > 0) { wackeln = Math.max(0, wackeln - dt * .7); kam.position.x += (R() - .5) * wackeln * .35; kam.position.y += (R() - .5) * wackeln * .35; } kam.lookAt(kam.position.clone().add(b)); kam.fov += (fov - kam.fov) * Math.min(1, dt * 14); kam.updateProjectionMatrix();
  if (ich.zustand === 'laufen') ich.m.gruppe.visible = kamAbstand > .8;
}

// ================= Anzeigen =================
let hudT = 0, rotT = 0, grossT = 0, trefferT = 0; const zeilen = [], fliegend = [];
const huepf = (e, s = 1.25) => e.animate?.([{ transform: `scale(${s})` }, { transform: 'scale(.96)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
function gross(t) { $('mitte').textContent = t; $('mitte').style.opacity = 1; huepf($('mitte'), 1.35); grossT = 2.4; }
function melde(t, wichtig) { zeilen.push({ t: wichtig ? `<span style="color:#ffd23f">${t}</span>` : t, z: zeit }); if (zeilen.length > 7) zeilen.shift(); }
function trefferZeig(kopf) { trefferT = 1; $('treffer').style.color = kopf ? '#ffd23f' : '#fff'; }
function flugzahlPos(p, text, farbe) { const e = document.createElement('div'); e.className = 'schaden'; e.style.color = farbe; e.textContent = text; $('zahlenFlug').append(e); fliegend.push({ e, p: p.clone(), t: 0 }); }
const flugzahl = (c, x, f) => flugzahlPos(V(c.x + zw(-.3, .3), c.y + 2.1, c.z), x, f);
const minuten = t => `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;
// Kartenbild einmal malen
const kartenBild = (() => {
  const n = 640, q = W.KARTE / n, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), b = g.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i - n / 2) * q, z = (j - n / 2) * q, y = W.hoehe(x, z), st = W.hoehe(x - 1, z - 1) - y; let f = y < 0 ? [.18, .55 + y * .03, .85 + y * .03] : W.farbeAmBoden(x, z, y, Math.abs(st)); const l = y < 0 ? 1 : 1 - st * .22, k = (i + j * n) * 4;
    for (let e = 0; e < 3; e++) b.data[k + e] = f[e] * 255 * l; b.data[k + 3] = 255;
  }
  g.putImageData(b, 0, 0); g.setTransform(1 / q, 0, 0, 1 / q, n / 2, n / 2); // ab hier malen wir in Metern
  for (const [f, d] of [['#4a4d57', 0], ['#f3efdc', -2.4]]) for (const s of W.strassen) { g.strokeStyle = f; g.lineWidth = d ? .8 : s.breit * 2; g.beginPath(); s.p.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z)); if (s.rund) g.closePath(); g.stroke(); }
  g.lineWidth = 1; for (const [x, z, w, d, f] of W.gebaeude) { g.fillStyle = hex(f); g.fillRect(x, z, w, d); g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(x, z, w, d); }
  return c;
})();
function maleKarte(cv, mx, mz, m, namen) {
  const g = cv.getContext('2d'), n = cv.width; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2f8bd8'; g.fillRect(0, 0, n, n);
  g.setTransform(m, 0, 0, m, n / 2 - mx * m, n / 2 - mz * m); g.drawImage(kartenBild, -W.KARTE / 2, -W.KARTE / 2, W.KARTE, W.KARTE);
  g.fillStyle = 'rgba(120,40,220,.42)'; g.beginPath(); g.rect(-900, -900, 1800, 1800); g.arc(sturm.x, sturm.z, sturm.r, 0, 6.3, true); g.fill();
  if (sturm.stufe >= 0) { g.strokeStyle = '#fff'; g.lineWidth = 2 / m; g.beginPath(); g.arc(sturm.nx, sturm.nz, sturm.nr, 0, 6.3); g.stroke(); }
  if (flug.netz.visible) { g.strokeStyle = '#ffd23f'; g.setLineDash([6 / m, 5 / m]); g.lineWidth = 3 / m; g.beginPath(); g.moveTo(flug.a.x, flug.a.z); g.lineTo(flug.b.x, flug.b.z); g.stroke(); g.setLineDash([]); }
  if (ich.radar > 0) for (const q of alle) if (q !== ich && !netz.freund(q, ich) && q.zustand !== 'tot' && q.zustand !== 'schiff') { g.fillStyle = '#ff3b3b'; g.strokeStyle = '#fff'; g.lineWidth = 1.5 / m; g.beginPath(); g.arc(q.x, q.z, 4 / m, 0, 6.3); g.fill(); g.stroke(); }
  for (const q of autos.liste) if (!q.fahrer) { g.save(); g.translate(q.x, q.z); g.rotate(-q.yaw); g.fillStyle = '#ff924c'; g.strokeStyle = '#14183c'; g.lineWidth = 1.2 / m; const b = Math.max(1, 3 / m); g.fillRect(-b, -b * 1.7, b * 2, b * 3.4); g.strokeRect(-b, -b * 1.7, b * 2, b * 3.4); g.restore(); } // Autos
  for (const q of alle) if (netz.freund(q, ich) && q.zustand !== 'tot') { const f = q.zustand === 'schiff' ? flug.netz.position : q; g.fillStyle = '#38e000'; g.strokeStyle = '#14183c'; g.lineWidth = 2 / m; g.beginPath(); g.arc(f.x, f.z, 6 / m, 0, 6.3); g.fill(); g.stroke(); } // deine Freunde
  for (const q of nester) if (Math.hypot(q.x - ich.x, q.z - ich.z) < 75) { g.fillStyle = '#ff5fa8'; g.strokeStyle = '#fff'; g.lineWidth = 1.5 / m; g.beginPath(); g.arc(q.x, q.z, 4.5 / m, 0, 6.3); g.fill(); g.stroke(); } // Kuscheltiere in der Nähe
  if (namen) { g.font = `bold ${15 / m}px Trebuchet MS, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4 / m; g.strokeStyle = '#14183c'; g.fillStyle = '#fff'; for (const o of W.ORTE) { const t = o.gold ? `★ ${o.name}` : o.name; g.fillStyle = o.gold ? '#ffd23f' : '#fff'; g.strokeText(t, o.x, o.z); g.fillText(t, o.x, o.z); } }
  const c = ich.zustand === 'tot' && zuschauer ? zuschauer : ich, x = c.zustand === 'schiff' ? flug.netz.position.x : c.x, z = c.zustand === 'schiff' ? flug.netz.position.z : c.z;
  g.translate(x, z); g.rotate(-ich.yaw); g.scale(1 / m, 1 / m); g.fillStyle = '#ffd23f'; g.strokeStyle = '#14183c'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke();
}
let handAlt = 0, faecherAlt = '', tierAlt = '';
function anzeigen(dt) {
  rotT = Math.max(0, rotT - dt * 1.6); if (rotT < .6) $('rot').style.opacity = rotT; trefferT = Math.max(0, trefferT - dt * 5); $('treffer').style.opacity = trefferT;
  if (grossT > 0 && (grossT -= dt) <= 0) $('mitte').style.opacity = 0;
  for (let i = fliegend.length - 1; i >= 0; i--) { const f = fliegend[i]; f.t += dt; const p = f.p.clone(); p.y += f.t * 1.4; p.project(kam); if (f.t > .9) { f.e.remove(); fliegend.splice(i, 1); continue; } f.e.style.transform = `translate(${(p.x + 1) / 2 * innerWidth}px,${(1 - p.y) / 2 * innerHeight}px)`; f.e.style.opacity = p.z > 1 ? 0 : 1 - f.t; }
  if ((hudT -= dt) > 0) return; hudT = .08; const c = ich, d = ding(c), w = waffe(c);
  $('lebenB').style.width = c.leben + '%'; $('lebenT').textContent = `❤️ ${Math.ceil(c.leben)}`; $('schildB').style.width = c.schild + '%'; $('schildT').textContent = `🛡️ ${Math.ceil(c.schild)}`;
  if ($('talerT').textContent !== String(stand.taler)) { if ($('talerT').textContent) huepf($('talerT'), 1.5); $('talerT').textContent = stand.taler; } $('uebrig').textContent = `👥 ${lebende().length}`; $('kills').textContent = `🏆 ${c.kills}`; $('uhr').textContent = sturm.stufe < 0 ? '✈️' : `${sturm.zieht ? '🌀' : '⏱️'} ${minuten(sturm.t)}`;
  while (zeilen[0] && zeit - zeilen[0].z > 7) zeilen.shift(); const zt = zeilen.map(z => `<div>${z.t}</div>`).join(''); if ($('meldungen').innerHTML !== zt) $('meldungen').innerHTML = zt;
  const f = JSON.stringify([c.faecher, c.hand, bauArt]); if (f !== faecherAlt) {
    faecherAlt = f; $('faecher').innerHTML = [{ hacke: 1 }, ...c.faecher].map((x, i) => { const b = !x ? '' : meinIkon(x.hacke ? 'hacke' : x.typ), n = x?.art === 'waffe' ? x.mag : x?.anzahl || ''; return `<div class="fach ${i === c.hand && !bauArt ? 'an' : ''}" ${x?.art === 'waffe' ? `style="background:${hex(SELTEN[x.selten].farbe)}cc"` : ''}><em>${i + 1}</em>${b}${x?.ewig ? '<i class="ewig">∞</i>' : ''}<small>${n}</small></div>`; }).join('');
    if (handAlt !== c.hand) { handAlt = c.hand; const e = $('faecher').children[c.hand]; e?.animate?.([{ transform: 'translateY(0) scale(.85)' }, { transform: 'translateY(-14px) scale(1.12)' }, { transform: 'translateY(-7px) scale(1)' }], { duration: 220 }); }
    $('bauTasten').innerHTML = [['wand', 'Q', 'Wand'], ['rampe', 'C', 'Rampe'], ['boden', 'F', 'Boden']].map(([a, t, n]) => `<span class="${bauArt === a ? 'an' : ''}"><b>${t}</b> ${n}</span>`).join('');
  }
  $('muni').innerHTML = `${w?.dash ? `<small class="dash">Dash ${Array.from({ length: w.dash }, (_, i) => (c.dashs ?? w.dash) > i + .99 ? '<i class="voll"></i>' : '<i></i>').join('')}</small> &nbsp; ` : ''}${w ? `${d.mag} <small>/ ${d.ewig ? '<b class="ewig">∞</b>' : c.muni[w.muni]}</small> &nbsp; ` : ''}${ikon('holz')} ${c.holz}`;
  const zoom = c.zielt && w?.zoom && !c.wagen && c.zustand !== 'tot'; $('rohr').classList.toggle('weg', !zoom); $('kreuz').classList.toggle('weg', !!zoom || c.zustand !== 'laufen'); autos.tacho();
  const s = w ? 5 + w.streu * 420 * (c.zielt ? .45 : 1) : 6, k = $('kreuz').children; k[0].style.top = -s - 10 + 'px'; k[1].style.top = s + 'px'; k[2].style.left = -s - 10 + 'px'; k[3].style.left = s + 'px';
  const wk = Object.keys(WIRKT).find(k => c[k] > 0), tk = `${tier.nr}|${Math.ceil(tier.pause)}|${wk}${Math.ceil(c[wk] || 0)}`; if (tk !== tierAlt) { tierAlt = tk; $('tierHud').classList.toggle('weg', !tier.nr); if (tier.nr) $('tierHud').innerHTML = `<span class="${tier.pause ? 'muede' : ''}">${ikon('tier', tier.nr)}</span><div>${TIERE[tier.nr].name}<br>${wk ? `<span style="color:#ffd23f">${WIRKT[wk][0]}: ${Math.ceil(c[wk])} s</span>` : tier.pause ? `Ruht noch ${Math.ceil(tier.pause)} s` : '<b>G</b> Kraft!'}</div>`; }
  $('sturmBild').classList.toggle('weg', !(c.zustand === 'laufen' && imSturm(c)));
  let h = ''; if (c.zustand === 'schiff') h = flug.t / flug.dauer > .1 ? '<b>Leertaste</b> Abspringen!' : 'Gleich geht es los …'; else if (c.zustand === 'fall' || c.zustand === 'gleiten') h = 'Lenke mit <b>W A S D</b>'; else if (c.wagen) h = zeit - c.wagen.seit > 7 ? '' : `<b>Shift</b> Turbo · <b>Leertaste</b> ${c.wagen.t.sprung ? 'Hüpfen' : 'Driften'} · <b>Linksklick</b> Schießen · <b>E</b> Aussteigen`; else if (c.zustand === 'laufen') h = naheTruhe ? '<b>E</b> Truhe öffnen' : nahesNest ? `<b>E</b> ${TIERE[nahesNest.nr].name} mitnehmen` : naheBeute ? `<b>E</b> ${ikon(naheBeute.d.typ)} ${beschreib(naheBeute.d)}` : naherWagen ? `<b>E</b> Einsteigen: ${naherWagen.t.name}` : imSturm(c) ? 'Du bist im Sturm! Lauf in den weißen Kreis' : c.eis > 0 ? '❄️ Brrr! Du bist langsam' : w?.dash && !(c.dashZahl > 2) ? '<b>X</b> Dash! Halte dabei W A S D für die Richtung' : d?.art === 'heil' && !c.heilt ? '<b>Linksklick</b> Benutzen' : '';
  if ($('hinweis').innerHTML !== h) $('hinweis').innerHTML = h;
  const q = c.laden > 0 && w ? 1 - c.laden / w.laden : c.heilt && d ? c.heilt / HEIL[d.typ].dauer : 0; $('fortschritt').classList.toggle('weg', !q); $('fortschritt').firstChild.style.width = q * 100 + '%';
  const mitte = c.zustand === 'schiff' ? flug.netz.position : c.zustand === 'tot' && zuschauer ? zuschauer : c; maleKarte($('mini'), mitte.x, mitte.z, 1.15, false); if (!$('karte').classList.contains('weg')) maleKarte($('karte'), 0, 0, 760 / W.KARTE, true);
}

// ================= Ablauf =================
let skinNr = stand.skin; const level = () => levelVon(stand.xp);
const pass = ladenStarten({
  stand, sichere, level, bild: (art, nr) => art === 'waffe' ? ikonBild('gewehr', nr) : ikonBild(art, nr),
  klang: gut => { tonAn(); melodie(gut ? [659, 880, 1175] : [220, 180], .08); },
  neuMalen: () => { menuZeigen(); werkWaffe(0); },
  anziehen: (art, nr) => { if (art === 'skin') stand.skin = skinNr = nr; else if (art === 'waffe') for (const t of werkListe) stand.waffenSkins[t] = nr; else stand[art] = nr; sichere(); },
});
const aufgaben = aufgabenStarten({ stand, sichere, ikon, geaendert: () => pass.alles(), melden: t => { gross(t); grossT = 4; melde(t, true); melodie([784, 988, 1175, 1568], .09); } });
function menuZeigen() {
  const l = level(), a = xpFuer(l), b = xpFuer(l + 1), s = SKINS[skinNr], zu = pass.gesperrt('skin', skinNr);
  $('levelT').textContent = `Level ${l}`; $('statT').textContent = `👑 ${stand.siege} Siege · 🏆 ${stand.kills} Kills`; $('xpBalken').firstChild.style.width = (stand.xp - a) / (b - a) * 100 + '%';
  $('skinName').textContent = zu ? `🔒 ${s.name} (${zu})` : s.name; $('los').disabled = !!zu; if (!zu) { stand.skin = skinNr; sichere(); }
  $('stufen').innerHTML = Object.entries(STUFEN).map(([k, v]) => `<button class="wahl ${stand.stufe === k ? 'an' : ''}" data-stufe="${k}">${v.name}</button>`).join('');
  for (const c of alle) szene.remove(c.m.gruppe); alle.length = 0; ich = neueFigur('Du', s, false); Object.assign(ich, { x: -7.7, z: 24, y: W.hoehe(-7.7, 24), yaw: 0, zustand: 'laufen', amBoden: true, tanz: zu ? 0 : .01 });
}
// ---------- Waffen-Werkstatt ----------
const werkListe = ['hacke', ...Object.keys(WAFFEN)]; let werkNr = 3, werkSkin = 0, werkModell = null;
function werkstatt() {
  const typ = werkListe[werkNr], s = WAFFEN_SKINS[werkSkin], zu = pass.gesperrt('waffe', werkSkin); if (!zu) { stand.waffenSkins[typ] = werkSkin; sichere(); }
  $('waffeName').innerHTML = `${ikon(typ, werkSkin)}<br>${typ === 'hacke' ? 'Hacke' : WAFFEN[typ].name}`; $('wskinName').textContent = zu ? `🔒 ${s.name} (${zu})` : s.name;
  if (werkModell) szene.remove(werkModell); werkModell = modell(typ, 0xb8bec7, werkSkin); werkModell.scale.setScalar(1.55); werkModell.position.set(-9.05, W.hoehe(-9, 22) + 1.45, 22); szene.add(werkModell);
}
const werkWaffe = d => { werkNr = (werkNr + d + werkListe.length) % werkListe.length; werkSkin = stand.waffenSkins[werkListe[werkNr]] || 0; werkstatt(); }, werkWechsel = d => { werkSkin = (werkSkin + d + WAFFEN_SKINS.length) % WAFFEN_SKINS.length; werkstatt(); };
$('waffeL').onclick = () => werkWaffe(-1); $('waffeR').onclick = () => werkWaffe(1); $('wskinL').onclick = () => werkWechsel(-1); $('wskinR').onclick = () => werkWechsel(1);
$('alleSkin').onclick = () => { if (pass.gesperrt('waffe', werkSkin)) return; for (const t of werkListe) stand.waffenSkins[t] = werkSkin; sichere(); $('alleSkin').textContent = 'Haben jetzt alle!'; setTimeout(() => { $('alleSkin').textContent = 'Für alle Waffen'; }, 1500); };
$('stufen').onclick = e => { const s = e.target.dataset.stufe; if (s) { stand.stufe = s; sichere(); menuZeigen(); } };
$('skinL').onclick = () => { skinNr = (skinNr + SKINS.length - 1) % SKINS.length; menuZeigen(); }; $('skinR').onclick = () => { skinNr = (skinNr + 1) % SKINS.length; menuZeigen(); };
$('los').onclick = () => { tonAn(); fang(); starte(); };
function starte(plan) {
  if (werkModell) { szene.remove(werkModell); werkModell = null; }
  for (const c of alle) szene.remove(c.m.gruppe); alle.length = 0;
  const leute = plan?.spieler || [{ name: 0, skin: stand.skin }], du = plan?.du || 0; // online kommt der Plan vom Gastgeber
  leute.forEach((l, i) => { const c = neueFigur(i === du ? 'Du' : NAMEN[l.name], SKINS[l.skin], false, i === du ? stand.gleiter : l.gleiter); c.tanzNr = l.tanz; if (i === du) { ich = c; nimmHand(c, 0); } else { c.fern = true; netz.schild(c); } });
  if (plan?.flug) { flug.a.set(...plan.flug[0]); flug.b.set(...plan.flug[1]); }
  else { const w = R() * 6.28, s = zw(-130, 130), q = V(-Math.sin(w), 0, Math.cos(w)).multiplyScalar(s); flug.a.set(-Math.cos(w) * 460, 105, -Math.sin(w) * 460).add(q); flug.b.set(Math.cos(w) * 460, 105, Math.sin(w) * 460).add(q); }
  flug.t = 0; flug.netz.visible = true; flug.netz.position.copy(flug.a); flug.netz.lookAt(flug.b); flug.netz.rotateY(Math.PI);
  ich.yaw = Math.atan2(-(flug.b.x - flug.a.x), -(flug.b.z - flug.a.z)); ich.pitch = -.35; kamAbstand = 30;
  const namen = NAMEN.map((_, i) => i).filter(i => !leute.some(l => plan && l.name === i)).sort(() => R() - .5), bots = plan?.bots || Array.from({ length: SPIELER - leute.length }, (_, i) => [namen[i], Math.floor(R() * SKINS.length), R() < .5 ? Math.floor(R() * GLEITER.length) : 0, R() < .5 ? Math.floor(R() * WAFFEN_SKINS.length) : 0]);
  for (const [n, k, gl, ws] of bots) { const c = neueFigur(NAMEN[n], SKINS[k], true, gl, ws); if (netz.chef) botStart(c); else c.fern = true; }
  if (plan?.beute) { plan.truhen.forEach(truheHin); for (const [id, d, x, y, z] of plan.beute) beuteBauen(d, x, y, z, null, id); for (const [id, nr, x, z, w, f] of plan.autos) autos.neu(nr, x, z, w, f, id); for (const [id, nr, x, y, z] of plan.nester) nestBauen(nr, x, y, z, id); }
  else { beuteVerteilen(); autos.verteilen(); nesterVerteilen(); }
  if (stand.tier) nimmTier(stand.tier); $('menu').classList.add('weg'); $('hud').classList.remove('weg'); phase = 'spiel'; aufgaben.neueRunde(); stand.spiele++; sichere(); gross('Such dir einen Landeplatz!'); melodie([392, 523, 659, 784, 659, 784], .12);
  return { flug: [flug.a.toArray(), flug.b.toArray()], bots };
}
function ende(sieg) {
  if (phase === 'ende') return; phase = 'ende'; if (ich.wagen) autos.aussteigen(ich); hatGewonnen = sieg; const platz = sieg ? 1 : ich.platz, xp = ich.kills * 25 + (SPIELER - platz) * 5 + (sieg ? 150 : 0), vor = level(); const passVor = pass.stufe(); aufgaben.zaehle('runde'); if (platz <= 10) aufgaben.zaehle('platz'); const lohn = ich.kills * 5 + SPIELER - platz + (sieg ? 50 : 0); stand.taler += lohn; stand.passXp += xp; stand.xp += xp; stand.kills += ich.kills; if (sieg) stand.siege++; sichere();
  geist.visible = false; bauArt = null; for (const k in taste) taste[k] = false; maus.l = maus.r = false; ich.zielt = false; if (sieg) { ich.tanz = .01; ich.tempo = 0; melodie([523, 523, 523, 659, 784, 0, 659, 784, 1047, 1047], .14); } else melodie([523, 494, 440, 392], .2);
  $('endeT').textContent = sieg ? 'Du holst die Krone! 👑' : `Platz ${platz} von ${SPIELER}`; const neu = [...SKINS, ...WAFFEN_SKINS].filter(s => s.level > vor && s.level <= level()).map(s => s.name);
  $('endeS').innerHTML = `${ich.kills} Kills · +${xp} XP · Level ${level()}<br>${ikon('taler')} +${lohn} Taler${ich.taler ? ` und ${ich.taler} gefunden` : ''} · Battle Pass Stufe ${pass.stufe()}${pass.stufe() > passVor ? ' <b>(neue Belohnung!)</b>' : ''}${aufgaben.geschafft.length ? `<br>✅ ${aufgaben.geschafft.join(' · ')}` : ''}${neu.length ? `<br>Neu freigeschaltet: <b>${neu.join(', ')}</b>` : ''}`; $('zuschau').classList.toggle('weg', sieg); netz.endeZeigen(); setTimeout(() => { $('ende').classList.remove('weg'); document.exitPointerLock?.(); }, sieg ? 1500 : 900);
}
function teamSieg() { // du bist schon raus, aber deine Freunde haben gewonnen
  if (hatGewonnen || netz.teamHat) return; netz.teamHat = true; stand.siege++; stand.taler += 50; stand.xp += 150; stand.passXp += 150; sichere(); melodie([523, 523, 523, 659, 784, 0, 659, 784, 1047, 1047], .14);
  setTimeout(() => { $('endeT').textContent = 'Dein Team holt die Krone! 👑'; $('endeS').innerHTML = `${ikon('taler')} +50 Taler und +150 XP für den Team-Sieg`; $('zuschau').classList.add('weg'); $('ende').classList.remove('weg'); document.exitPointerLock?.(); }, 1200);
}
$('nochmal').onclick = () => { if (netz.an) return netz.nochmal(); try { sessionStorage.setItem('battle-roal-nochmal', '1'); } catch { /* egal */ } location.reload(); };
$('zuschau').onclick = () => { $('ende').classList.add('weg'); gross('Du schaust zu. Drücke Esc für das Menü.'); fang(); phase = 'zuschauen'; };
document.addEventListener('pointerlockchange', () => { if (phase === 'zuschauen' && !document.pointerLockElement) $('ende').classList.remove('weg'); });
addEventListener('mousemove', e => { if (phase === 'zuschauen' && document.pointerLockElement) { ich.yaw -= e.movementX * .0023; ich.pitch = klemm(ich.pitch - e.movementY * .0023, -1.2, .8); } });

function tick(dt) {
  zeit += dt;
  if (phase === 'menu') { if (werkModell) { werkModell.rotation.y = Math.PI / 2 + .2 + Math.sin(zeit * .7) * .45; werkModell.position.y += Math.sin(zeit * 2) * .0008; } figurZeigen(ich, dt); kamera(dt); return; }
  if (flug.netz.visible) {
    flug.t += dt; const q = flug.t / flug.dauer; flug.netz.position.lerpVectors(flug.a, flug.b, q); flug.netz.position.y += Math.sin(zeit * 1.3) * .8; flug.netz.children[0].rotation.z = Math.sin(zeit * .9) * .05; flug.netz.userData.propeller.rotation.z += dt * 15;
    for (const c of alle) if (c.zustand === 'schiff' && !c.fern && (q > .88 || (c.bot && q > c.b.absprung))) absprung(c); if (q >= 1) { flug.netz.visible = false; if (netz.chef) naechsterKreis(); }
  }
  if (phase === 'spiel') ichLauf(dt); else if (hatGewonnen) bewege(ich, dt, 0, 0, 0, false);
  netz.figuren(dt);
  for (const c of alle) if (c.bot && !c.fern && c.zustand !== 'schiff' && c.zustand !== 'tot') botLauf(c, dt);
  raketenLauf(dt); wirkungLauf(dt); dashLauf(dt);
  autos.lauf(dt); sturmLauf(dt); truemmerLauf(dt);
  for (const b of beute) b.sperre -= dt;
  maus.klick = false; netz.lauf(dt);
}
function zeichneWelt(dt) {
  for (const b of beute) { b.g.visible = Math.hypot(b.x - kam.position.x, b.z - kam.position.z) < 75; if (b.flug < 1) { b.flug = Math.min(1, b.flug + dt * 1.9); const q = b.flug; b.g.position.set(b.von.x + (b.x - b.von.x) * q, b.von.y + (b.y - b.von.y) * q + Math.sin(q * Math.PI) * 1.7, b.von.z + (b.z - b.von.z) * q); b.m.rotation.y += dt * 11; } b.m.rotation.y += dt * 1.6; b.m.position.y = .55 + Math.sin(zeit * 2.5 + b.x) * .08; }
  for (const t of truhen) { t.g.visible = Math.hypot(t.x - kam.position.x, t.z - kam.position.z) < 110; if (t.auf && t.auf < 1) { t.auf = Math.min(1, t.auf + dt * 3); t.g.userData.deckel.rotation.x = 1.95 * (1 - (1 - t.auf) ** 3); t.g.userData.licht.visible = true; }
    if (!t.offen) { const h = (zeit * .8 + t.x) % 2, q = h < .45 && Math.hypot(t.x - ich.x, t.z - ich.z) < 7 ? Math.sin(h / .45 * Math.PI) : 0; t.g.position.y = t.y + q * .16; t.g.rotation.z = q * Math.sin(zeit * 38) * .07; t.g.userData.deckel.rotation.x = q * .22; } else { t.g.position.y = t.y; t.g.rotation.z = 0; }
    if (!t.offen && t.g.visible && R() < dt * 2.5 && Math.hypot(t.x - kam.position.x, t.z - kam.position.z) < 28) spritz(t.x + zw(-.5, .5), t.y + zw(.5, 1), t.z + zw(-.3, .3), [0xffe98a, 0xffffff], 1, .7, .06); /* Glitzern */ }
  sturmNetz.visible = sturm.stufe >= 0; sturmNetz.position.x = sturm.x; sturmNetz.position.z = sturm.z; sturmNetz.scale.set(Math.max(.01, sturm.r), 1, Math.max(.01, sturm.r)); wolken.rotation.y += dt * .004; skinsBewegen(zeit); tierZeigen(dt); radarZeigen(); radDrehen(dt); inselLeben(zeit, kam.position, spritz); W.sichtPruefen(kam); autos.zeigen(dt); effekte(dt);
  const p = phase === 'menu' || ich.zustand === 'schiff' ? kam.position : ich.zustand === 'tot' ? zuschauer || ich : ich; sonne.target.position.set(Math.round(p.x / 2) * 2, W.hoehe(p.x, p.z), Math.round(p.z / 2) * 2); sonne.position.copy(sonne.target.position).add(V(60, 100, 45));
}
let vorher = performance.now(), fpsSumme = 0, fpsZahl = 0;
function bild(jetzt) {
  requestAnimationFrame(bild); const roh = (jetzt - vorher) / 1000, dt = klemm(roh, .001, .05); vorher = jetzt; if (pause && !netz.an) return; // online geht das Spiel auch in der Pause weiter
  tick(dt); if (phase !== 'menu') { for (const c of alle) figurZeigen(c, dt); kamera(dt); anzeigen(dt); } zeichneWelt(dt); maler.render(szene, kam);
  // Läuft es ruckelig? Dann automatisch einfacher malen
  if (roh < .5) { fpsSumme += roh; if (++fpsZahl === 120) { const f = 120 / fpsSumme; if (f < 38) { if (schaerfe > 1) maler.setPixelRatio(schaerfe = 1); else if (sonne.castShadow) sonne.castShadow = false; else if (schaerfe > .6) maler.setPixelRatio(schaerfe = .6); } fpsSumme = fpsZahl = 0; } }
}
menuZeigen(); werkWaffe(0); requestAnimationFrame(bild);
// Online darf das Spiel nicht einschlafen, wenn jemand kurz ein anderes Fenster öffnet
try {
  let letzter = performance.now(); const wecker = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 50)'], { type: 'text/javascript' })));
  wecker.onmessage = () => { const j = performance.now(), d = (j - letzter) / 1000; letzter = j; if (document.hidden && netz.an && phase !== 'menu') { vorher = j; for (let r = Math.min(d, .5); r > 0; r -= .05) tick(Math.min(r, .05)); } };
} catch { /* dann eben ohne */ }
try { if (sessionStorage.getItem('battle-roal-nochmal')) { sessionStorage.removeItem('battle-roal-nochmal'); $('los').focus(); } } catch { /* egal */ }
netz.wiederRein();
// Zum Testen in der Browser-Konsole
window.battleRoal = { schiesse, dashe, wirkung, HEIL, netz, autos, effekte, baeume, bauPop, figurZeigen, beschaedige, knall, truemmer, einsturz, nester, tier, nimmTier, stand, aufgaben, pass, WAFFEN, WAFFEN_SKINS, modell, raketen, maler, szene, kamera: kam, alle, taste, maus, sturm, flug, truhen, beute, bauten, W, tick, starte, baue, nimmHand, steckEin, schade, bild, oeffne: truheAuf, legeHin, ikonBild, kamPos: () => kam.position, get ich() { return ich; }, get phase() { return phase; }, set pause(v) { pause = v; }, baumodus(a) { bauArt = a; }, zeichnen(dt = .016) { for (const c of alle) figurZeigen(c, dt); kamera(dt); hudT = 0; anzeigen(dt); zeichneWelt(dt); maler.render(szene, kam); } };
