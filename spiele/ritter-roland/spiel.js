import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// =====================================================================
//  RITTER ROLAND – eine riesige 3D-Welt mit Aufträgen
// =====================================================================

const WELT = 600; // Die Welt geht von -600 bis +600 (1200 x 1200 Meter!)

// ---------- Grundgerüst: Szene, Kamera, Licht ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);

const szene = new THREE.Scene();
szene.background = new THREE.Color(0x87ceeb);
szene.fog = new THREE.Fog(0x87ceeb, 90, 260);

const kamera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 500);
addEventListener('resize', () => {
  kamera.aspect = innerWidth / innerHeight;
  kamera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

szene.add(new THREE.HemisphereLight(0xffffff, 0x446622, 0.9));
const sonne = new THREE.DirectionalLight(0xffffff, 1.2);
sonne.castShadow = true;
sonne.shadow.mapSize.set(2048, 2048);
Object.assign(sonne.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, far: 200 });
szene.add(sonne, sonne.target);

// ---------- Hilfsfunktionen zum Bauen ----------
const mat = farbe => new THREE.MeshStandardMaterial({ color: farbe });
function klotz(b, h, t, farbe) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), mat(farbe));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function kugel(r, farbe) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(farbe));
  m.castShadow = true;
  return m;
}
function kegel(r, h, farbe, seiten = 8) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seiten), mat(farbe));
  m.castShadow = true;
  return m;
}
function walze(r1, r2, h, farbe, seiten = 12) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seiten), mat(farbe));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
// Flacher farbiger Kreis auf dem Boden (für Gebiete wie Sumpf, See …)
function bodenKreis(x, z, r, farbe, hoehe = 0.03) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), mat(farbe));
  m.rotation.x = -Math.PI / 2; m.position.set(x, hoehe, z); m.receiveShadow = true;
  szene.add(m);
  return m;
}
// Abstand von Punkt (px,pz) zur Strecke von (x1,z1) nach (x2,z2)
function abstandZuStrecke(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - (x1 + t * dx), pz - (z1 + t * dz));
}
// Namensschild, das über einer Figur schwebt
function namensSchild(text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const x = c.getContext('2d');
  x.font = 'bold 42px system-ui, sans-serif';
  const w = x.measureText(text).width + 40;
  x.fillStyle = 'rgba(0,0,0,0.55)';
  x.beginPath();
  if (x.roundRect) x.roundRect((512 - w) / 2, 10, w, 76, 20); else x.rect((512 - w) / 2, 10, w, 76);
  x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 256, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
  s.scale.set(5, 0.94, 1);
  return s;
}

// ---------- Hindernisse (gegen die man nicht laufen kann) ----------
// Die Welt ist so groß, dass wir die Hindernisse in ein Raster aus 20x20-Meter-Feldern
// einsortieren. Dann muss man nur die Felder in der Nähe prüfen – das geht viel schneller!
const ZELLE = 20;
const raster = new Map();     // Feld -> Liste von Rechtecken {minX, maxX, minZ, maxZ}
const kreise = [];            // Kreise {x, z, r} (Berge, Brunnen)
const feldNr = (cx, cz) => cx * 100000 + cz;
function hindernis(x, z, b, t) {
  const h = { minX: x - b / 2, maxX: x + b / 2, minZ: z - t / 2, maxZ: z + t / 2, weg: false };
  for (let cx = Math.floor(h.minX / ZELLE); cx <= Math.floor(h.maxX / ZELLE); cx++) {
    for (let cz = Math.floor(h.minZ / ZELLE); cz <= Math.floor(h.maxZ / ZELLE); cz++) {
      const n = feldNr(cx, cz);
      if (!raster.has(n)) raster.set(n, []);
      raster.get(n).push(h);
    }
  }
  return h;
}

// Der See: Wasser ist überall zwischen Ufer und Insel – außer auf der Brücke
const SEE = { x: 400, z: 60, r: 65, insel: 18 };
function istWasser(x, z) {
  const d = Math.hypot(x - SEE.x, z - SEE.z);
  if (d > SEE.r || d < SEE.insel) return false;
  if (Math.abs(z - SEE.z) < 2.8 && x < SEE.x) return false; // Brücke
  return true;
}

function stoesst(x, z, r) {
  if (istWasser(x, z)) return true;
  for (let cx = Math.floor((x - r) / ZELLE); cx <= Math.floor((x + r) / ZELLE); cx++) {
    for (let cz = Math.floor((z - r) / ZELLE); cz <= Math.floor((z + r) / ZELLE); cz++) {
      const liste = raster.get(feldNr(cx, cz));
      if (!liste) continue;
      for (const h of liste) {
        if (!h.weg && x + r > h.minX && x - r < h.maxX && z + r > h.minZ && z - r < h.maxZ) return true;
      }
    }
  }
  for (const k of kreise) {
    if (Math.hypot(x - k.x, z - k.z) < k.r + r) return true;
  }
  return false;
}
// Bewegen mit Kollision: erst X, dann Z – so rutscht man an Wänden entlang
function bewegen(obj, dx, dz, r) {
  if (!stoesst(obj.position.x + dx, obj.position.z, r)) obj.position.x += dx;
  if (!stoesst(obj.position.x, obj.position.z + dz, r)) obj.position.z += dz;
}

// =====================================================================
//  DIE WELT
// =====================================================================
const boden = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), mat(0x5aa83a));
boden.rotation.x = -Math.PI / 2;
boden.receiveShadow = true;
szene.add(boden);

// Unsichtbarer Zaun am Weltrand
hindernis(0, -WELT, 2 * WELT, 2); hindernis(0, WELT, 2 * WELT, 2);
hindernis(-WELT, 0, 2, 2 * WELT); hindernis(WELT, 0, 2, 2 * WELT);

// Wichtige Orte
const DORF = { x: 0, z: 450 };
const HOF = { x: -300, z: 330 };
const SUMPF = { x: -430, z: 0 };
const TAL = { x: -400, z: -380 };   // Drachental in den Bergen
const BURG = { x: 0, z: -480 };
// Neue Orte mit Schatztruhen
const ORTE = {
  muehle: { x: 255, z: 285 }, ruine: { x: 325, z: -275 }, turm: { x: -185, z: 160 }, steine: { x: 480, z: -105 },
};

const gebiete = [
  { name: '🏘️ Dorf Rolandsheim', x: DORF.x, z: DORF.z, r: 45 },
  { name: '🌾 Hof von Bauer Hans', x: HOF.x, z: HOF.z, r: 40 },
  { name: '🍄 Hexensumpf', x: SUMPF.x, z: SUMPF.z, r: 60 },
  { name: '🌊 Glitzersee', x: SEE.x, z: SEE.z, r: 80 },
  { name: '🐉 Drachental', x: TAL.x, z: TAL.z, r: 45 },
  { name: '⛰️ Drachenberge', x: TAL.x, z: TAL.z, r: 125 },
  { name: '🏰 Koboldburg', x: BURG.x, z: BURG.z, r: 60 },
  { name: '🌬️ Alte Windmühle', x: ORTE.muehle.x, z: ORTE.muehle.z, r: 25 },
  { name: '🏛️ Geheimnisvolle Ruine', x: ORTE.ruine.x, z: ORTE.ruine.z, r: 25 },
  { name: '🗼 Wachturm', x: ORTE.turm.x, z: ORTE.turm.z, r: 22 },
  { name: '🗿 Steinkreis', x: ORTE.steine.x, z: ORTE.steine.z, r: 24 },
];

// ---------- Wege ----------
const wege = [
  [0, 440, 0, 0], [0, 0, 0, -456], [0, 0, -420, 0], [0, 0, 332, 60],
  [-5, 445, -272, 320], [0, -120, -316, -310],
  [0, 280, 245, 285], [0, -200, 315, -270], [0, 160, -175, 160], [332, 60, 320, -40], [320, -40, 470, -95],
];
wege.forEach(([x1, z1, x2, z2], i) => {
  const l = Math.hypot(x2 - x1, z2 - z1);
  const w = new THREE.Mesh(new THREE.BoxGeometry(6, 0.1, l + 6), mat(0xc8a165));
  w.position.set((x1 + x2) / 2, 0.04 + i * 0.003, (z1 + z2) / 2);
  w.rotation.y = Math.atan2(x2 - x1, z2 - z1);
  w.receiveShadow = true;
  szene.add(w);
});
const amWeg = (x, z, abstand) => wege.some(([x1, z1, x2, z2]) => abstandZuStrecke(x, z, x1, z1, x2, z2) < abstand);

// ---------- Dorf Rolandsheim ----------
function haus(x, z, wand = 0xf5e6c8, dach = 0xa0522d, g = 8, blickZu = DORF) {
  const h = new THREE.Group();
  const w = klotz(g, 5, g, wand); w.position.y = 2.5;
  const d = kegel(g * 0.78, 4, dach, 4); d.position.y = 7; d.rotation.y = Math.PI / 4;
  const tuer = klotz(1.6, 2.8, 0.2, 0x5d4037); tuer.position.set(0, 1.4, g / 2 + 0.05);
  h.add(w, d, tuer);
  for (const s of [-1, 1]) {
    const f = klotz(1.2, 1.2, 0.2, 0x90caf9); f.position.set(s * g * 0.28, 3, g / 2 + 0.05); h.add(f);
  }
  h.position.set(x, 0, z);
  h.rotation.y = Math.atan2(blickZu.x - x, blickZu.z - z);
  szene.add(h);
  hindernis(x, z, g * 1.2, g * 1.2);
}
haus(24, 457); haus(8, 475, 0xffe0b2, 0x8d4925); haus(-12, 473, 0xe1f5fe, 0xb03030);
haus(-28, 459, 0xfff9c4); haus(22, 415, 0xf8bbd0, 0x6d4c41);

// Brunnen (heilt!)
const brunnen = new THREE.Group();
const becken = walze(3, 3.2, 1, 0x9e9e9e, 20); becken.position.y = 0.5;
const wasser = walze(2.7, 2.7, 0.1, 0x42a5f5, 20); wasser.position.y = 0.97;
const saeule = walze(0.4, 0.5, 2.5, 0x9e9e9e); saeule.position.y = 1.25;
brunnen.add(becken, wasser, saeule);
brunnen.position.set(DORF.x, 0, DORF.z);
szene.add(brunnen);
kreise.push({ x: DORF.x, z: DORF.z, r: 3.2 });

// Stall
const STALL = { x: 22, z: 435 };
for (const [sx, sz] of [[-5, -4], [5, -4], [-5, 4], [5, 4]]) {
  const p = klotz(0.5, 5.6, 0.5, 0x6d4c41); p.position.set(STALL.x + sx, 2.8, STALL.z + sz); szene.add(p);
  hindernis(STALL.x + sx, STALL.z + sz, 0.6, 0.6);
}
const stallDach = klotz(11.5, 0.4, 9.5, 0x8d4925); stallDach.position.set(STALL.x, 5.7, STALL.z); szene.add(stallDach);
const stallWand = klotz(10, 4.2, 0.4, 0xa1887f); stallWand.position.set(STALL.x + 5, 2.1, STALL.z); stallWand.rotation.y = Math.PI / 2; szene.add(stallWand);
hindernis(STALL.x + 5, STALL.z, 0.6, 9);
const heu = klotz(2, 1, 3, 0xe6c35c); heu.position.set(STALL.x + 3.5, 0.5, STALL.z); szene.add(heu);

// ---------- Hof von Bauer Hans ----------
haus(-310, 302, 0xb71c1c, 0x4e342e, 10, HOF);
const feld = new THREE.Mesh(new THREE.BoxGeometry(44, 0.12, 34), mat(0xe6c35c));
feld.position.set(HOF.x - 5, 0.06, HOF.z + 10); feld.receiveShadow = true; szene.add(feld);
for (let i = 0; i < 8; i++) {
  const reihe = klotz(42, 0.5, 1, 0xd4a83a); reihe.position.set(HOF.x - 5, 0.25, HOF.z - 4 + i * 4); szene.add(reihe);
}
for (const [hx, hz] of [[-275, 345], [-280, 352], [-330, 310]]) {
  const ballen = walze(1.5, 1.5, 2, 0xd4a83a); ballen.rotation.z = Math.PI / 2; ballen.position.set(hx, 1.5, hz); szene.add(ballen);
  hindernis(hx, hz, 2.2, 3);
}

// ---------- Hexensumpf ----------
bodenKreis(SUMPF.x, SUMPF.z, 58, 0x4b5320);
for (let i = 0; i < 8; i++) {
  const w = Math.random() * Math.PI * 2, d = 15 + Math.random() * 35;
  bodenKreis(SUMPF.x + Math.cos(w) * d, SUMPF.z + Math.sin(w) * d, 2 + Math.random() * 4, 0x2f3d1f, 0.04);
}
haus(-442, -4, 0x6d4c41, 0x4a148c, 8, { x: 0, z: 0 });
const kessel = walze(1.2, 0.8, 1.3, 0x222222); kessel.position.set(-431, 0.65, 8); szene.add(kessel);
const suppe = new THREE.Mesh(new THREE.CircleGeometry(1.1, 16), new THREE.MeshBasicMaterial({ color: 0x76ff03 }));
suppe.rotation.x = -Math.PI / 2; suppe.position.set(-431, 1.32, 8); szene.add(suppe);
hindernis(-431, 8, 2.4, 2.4);

const PILZ_ORTE = [[-470, -35], [-400, -42], [-457, 42], [-403, 36], [-483, 8]];
// Tote Bäume im Sumpf
for (let i = 0; i < 26; i++) {
  const w = Math.random() * Math.PI * 2, d = 12 + Math.random() * 44;
  const x = SUMPF.x + Math.cos(w) * d, z = SUMPF.z + Math.sin(w) * d;
  if (amWeg(x, z, 5) || PILZ_ORTE.some(([px, pz]) => Math.hypot(x - px, z - pz) < 6) || Math.hypot(x + 437, z) < 14) continue;
  const b = new THREE.Group();
  const stamm = walze(0.3, 0.5, 6, 0x4e3b2a, 6); stamm.position.y = 3;
  const ast1 = klotz(2, 0.25, 0.25, 0x4e3b2a); ast1.position.set(0.8, 4.5, 0); ast1.rotation.z = 0.6;
  const ast2 = klotz(1.6, 0.25, 0.25, 0x4e3b2a); ast2.position.set(-0.7, 3.6, 0); ast2.rotation.z = -0.5;
  b.add(stamm, ast1, ast2); b.position.set(x, 0, z); b.rotation.y = Math.random() * 6;
  szene.add(b); hindernis(x, z, 1, 1);
}

// ---------- Glitzersee ----------
bodenKreis(SEE.x, SEE.z, SEE.r + 4, 0xe0c98a, 0.03);  // Sandstrand
const seeWasser = bodenKreis(SEE.x, SEE.z, SEE.r, 0x2a7fd4, 0.05);
seeWasser.material.roughness = 0.15; seeWasser.material.metalness = 0.3;
bodenKreis(SEE.x, SEE.z, SEE.insel + 1.5, 0xe0c98a, 0.07);
bodenKreis(SEE.x, SEE.z, SEE.insel, 0x66bb44, 0.08);
const UFER_X = SEE.x - 72;
const bruecke = klotz(SEE.x - SEE.insel - UFER_X, 0.4, 6, 0x8d6e63);
bruecke.position.set((UFER_X + SEE.x - SEE.insel) / 2 + 2, 0.2, SEE.z); szene.add(bruecke);
for (const s of [-1, 1]) {
  const gelaender = klotz(SEE.x - SEE.insel - UFER_X, 0.2, 0.2, 0x5d4037);
  gelaender.position.set(bruecke.position.x, 1.2, SEE.z + s * 2.9); szene.add(gelaender);
}
haus(314, 82, 0x8d6e63, 0x795548, 7, SEE);
const boot = klotz(2.5, 0.8, 6, 0x6d4c41); boot.position.set(350, 0.3, 88); boot.rotation.y = 0.8; szene.add(boot);

// ---------- Drachenberge ----------
const bergMat = mat(0x8a8a8a), schneeMat = mat(0xffffff);
function berg(x, z, r, h, kollision = true) {
  const b = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), bergMat);
  b.position.set(x, h / 2, z); b.castShadow = kollision; b.receiveShadow = true;
  const s = new THREE.Mesh(new THREE.ConeGeometry(r * 0.3, h * 0.3, 9), schneeMat);
  s.position.set(x, h * 0.85 + 0.05, z);
  szene.add(b, s);
  if (kollision) kreise.push({ x, z, r: r * 0.85 });
}
bodenKreis(TAL.x, TAL.z, 46, 0x8d7b68);
const ZWERG = { x: -318, z: -310 };
const passWinkel = Math.atan2(ZWERG.z - TAL.z, ZWERG.x - TAL.x);
for (let i = 0; i < 60; i++) {
  const w = Math.random() * Math.PI * 2;
  let diff = Math.abs(w - passWinkel); diff = Math.min(diff, Math.PI * 2 - diff);
  const d = 58 + Math.random() * 60, r = 12 + Math.random() * 10;
  if (diff * d < r * 0.85 + 9) continue; // Hier ist der Pass ins Tal – frei lassen!
  const x = TAL.x + Math.cos(w) * d, z = TAL.z + Math.sin(w) * d;
  if (Math.hypot(x - ZWERG.x, z - ZWERG.z) < r + 8 || amWeg(x, z, r + 4)) continue;
  berg(x, z, r, 22 + Math.random() * 25);
}
// Knochen im Drachental
for (let i = 0; i < 8; i++) {
  const k = walze(0.25, 0.25, 2 + Math.random() * 2, 0xf5f5dc, 6);
  k.rotation.z = Math.PI / 2; k.rotation.y = Math.random() * 6;
  k.position.set(TAL.x + (Math.random() - 0.5) * 60, 0.25, TAL.z + (Math.random() - 0.5) * 60);
  szene.add(k);
}
const lore = klotz(2, 1.4, 3, 0x616161); lore.position.set(ZWERG.x + 4, 0.9, ZWERG.z - 5); szene.add(lore);
hindernis(lore.position.x, lore.position.z, 2.2, 3.2);

// Berge rund um die ganze Welt (nur zum Anschauen)
for (let i = -WELT; i <= WELT; i += 55) {
  for (const [x, z] of [[i, -WELT - 25], [i, WELT + 25], [-WELT - 25, i], [WELT + 25, i]]) {
    berg(x + (Math.random() - 0.5) * 15, z, 25 + Math.random() * 12, 40 + Math.random() * 35, false);
  }
}

// ---------- Koboldburg ----------
bodenKreis(BURG.x, BURG.z + 10, 58, 0x6b6b4a);
const steinFarbe = 0x7e7e7e;
function mauer(x, z, b, t) {
  const m = klotz(b, 8, t, steinFarbe);
  m.position.set(x, 4, z);
  szene.add(m);
  hindernis(x, z, b, t);
  const lang = Math.max(b, t), anzahl = Math.floor(lang / 2);
  for (let i = 0; i < anzahl; i += 2) {
    const zinne = klotz(b > t ? 1 : t, 1.2, b > t ? t : 1, steinFarbe);
    const off = -lang / 2 + i * 2 + 1;
    zinne.position.set(b > t ? x + off : x, 8.6, b > t ? z : z + off);
    szene.add(zinne);
  }
}
const BZ = BURG.z;
mauer(0, BZ - 20, 42, 2); mauer(-20, BZ, 2, 40); mauer(20, BZ, 2, 40);
mauer(-12, BZ + 20, 18, 2); mauer(12, BZ + 20, 18, 2);
for (const [x, z] of [[-20, BZ - 20], [20, BZ - 20], [-20, BZ + 20], [20, BZ + 20]]) {
  const turm = walze(3, 3, 12, 0x6e6e6e); turm.position.set(x, 6, z);
  const dach = kegel(3.6, 5, 0x4a148c, 12); dach.position.set(x, 14.5, z);
  szene.add(turm, dach);
  hindernis(x, z, 6, 6);
}
const tor = klotz(6, 7, 0.8, 0x4e342e);
tor.position.set(0, 3.5, BZ + 20);
szene.add(tor);
const torHindernis = hindernis(0, BZ + 20, 6, 2);
const mast = klotz(0.2, 6, 0.2, 0x444444); mast.position.set(0, 11, BZ - 20); szene.add(mast);
const fahne = klotz(2.5, 1.5, 0.1, 0x2e7d32); fahne.position.set(1.3, 13.2, BZ - 20); szene.add(fahne);
// Kobold-Zelte vor der Burg
for (const [x, z] of [[-18, BZ + 38], [16, BZ + 42], [-28, BZ + 30], [30, BZ + 30]]) {
  const zelt = kegel(3, 4, 0x558b2f, 6); zelt.position.set(x, 2, z); szene.add(zelt);
  kreise.push({ x, z, r: 2.6 });
}

// ---------- Königin Sisi im Käfig ----------
const sisi = new THREE.Group();
const kleid = kegel(1, 2.4, 0xff69b4, 16); kleid.position.y = 1.2;
const sisiKopf = kugel(0.45, 0xffd7b5); sisiKopf.position.y = 2.7;
const haare = kugel(0.5, 0x5d3a1a); haare.position.set(0, 2.8, -0.12);
const krone = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.35, 8, 1, true),
  new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8, roughness: 0.2, side: THREE.DoubleSide }));
krone.position.y = 3.25;
for (const s of [-1, 1]) { const auge = kugel(0.07, 0x000000); auge.position.set(s * 0.16, 2.75, 0.4); sisi.add(auge); }
sisi.add(kleid, haare, sisiKopf, krone);
sisi.position.set(0, 0, BZ - 5);
const sisiSchild = namensSchild('Königin Sisi 👑'); sisiSchild.position.y = 4; sisi.add(sisiSchild);
szene.add(sisi);

const kaefig = new THREE.Group();
for (let i = 0; i < 12; i++) {
  const w = (i / 12) * Math.PI * 2;
  const stab = klotz(0.15, 4.5, 0.15, 0x333333);
  stab.position.set(Math.cos(w) * 2, 2.25, Math.sin(w) * 2);
  kaefig.add(stab);
}
const kaefigDach = walze(2.2, 2.2, 0.3, 0x333333, 16); kaefigDach.position.y = 4.6; kaefig.add(kaefigDach);
kaefig.position.copy(sisi.position);
szene.add(kaefig);

// ---------- Neue Orte: Windmühle, Ruine, Wachturm, Steinkreis ----------
const muehlenRad = new THREE.Group();
{
  const { x, z } = ORTE.muehle;
  const t = walze(3, 4, 12, 0xf5f5f5); t.position.set(x, 6, z);
  const d = kegel(3.6, 4, 0x8d4925, 12); d.position.set(x, 14, z);
  szene.add(t, d); kreise.push({ x, z, r: 4 });
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    const f = klotz(1.4, 9, 0.2, 0xd7ccc8); f.position.y = 4.5;
    arm.add(f); arm.rotation.z = i * Math.PI / 2; muehlenRad.add(arm);
  }
  muehlenRad.position.set(x, 11, z + 3.9);
  szene.add(muehlenRad);
}
{
  const { x, z } = ORTE.ruine;
  for (let i = 0; i < 12; i++) {
    if (i % 4 === 1) continue; // Eingänge
    const w = i / 12 * Math.PI * 2, h = 2 + Math.random() * 5;
    const st = klotz(4.5, h, 1.5, 0xa1a1a1);
    st.position.set(x + Math.cos(w) * 12, h / 2, z + Math.sin(w) * 12); st.rotation.y = -w + Math.PI / 2;
    szene.add(st); hindernis(st.position.x, st.position.z, 3, 3);
  }
  for (const [sx, sz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
    const h = 4 + Math.random() * 5;
    const saeule = walze(0.8, 0.9, h, 0xbdbdbd); saeule.position.set(x + sx, h / 2, z + sz);
    szene.add(saeule); kreise.push({ x: x + sx, z: z + sz, r: 1 });
  }
}
{
  const { x, z } = ORTE.turm;
  const t = walze(3.5, 4, 22, 0x9e9e9e); t.position.set(x, 11, z);
  const d = kegel(4.5, 6, 0x1565c0, 12); d.position.set(x, 25, z);
  const tuer = klotz(1.8, 3, 0.3, 0x5d4037); tuer.position.set(x, 1.5, z + 3.9);
  szene.add(t, d, tuer); kreise.push({ x, z, r: 4 });
}
{
  const { x, z } = ORTE.steine;
  for (let i = 0; i < 9; i++) {
    const w = i / 9 * Math.PI * 2;
    const st = klotz(2, 7 + Math.random() * 2, 1.2, 0x757575);
    st.position.set(x + Math.cos(w) * 11, 3.5, z + Math.sin(w) * 11); st.rotation.y = -w;
    szene.add(st); kreise.push({ x: st.position.x, z: st.position.z, r: 1.2 });
  }
}

// ---------- Schatztruhen 📦 (jede gibt ein Herz mehr!) ----------
const truhen = [
  [ORTE.muehle.x + 7, ORTE.muehle.z], [ORTE.ruine.x, ORTE.ruine.z],
  [ORTE.turm.x, ORTE.turm.z + 7], [ORTE.steine.x, ORTE.steine.z],
].map(([x, z]) => {
  const g = new THREE.Group();
  const kiste = klotz(1.6, 1, 1.1, 0x6d4c41); kiste.position.y = 0.5;
  const band = klotz(0.3, 1.05, 1.15, 0xffd700); band.position.y = 0.5;
  band.material.emissive = new THREE.Color(0x664400);
  const deckel = new THREE.Group(); deckel.position.set(0, 1, -0.55);
  const d = klotz(1.7, 0.4, 1.15, 0x795548); d.position.set(0, 0.2, 0.55);
  const dBand = klotz(0.3, 0.45, 1.2, 0xffd700); dBand.position.set(0, 0.2, 0.55);
  deckel.add(d, dBand);
  g.add(kiste, band, deckel);
  g.position.set(x, 0, z);
  g.scale.setScalar(1.3);
  szene.add(g);
  return { mesh: g, deckel, offen: false };
});

// ---------- Großer Wald (viele Bäume auf einmal = "InstancedMesh", das ist schnell) ----------
const sperrZonen = [
  { x: DORF.x, z: DORF.z, r: 50 }, { x: HOF.x, z: HOF.z, r: 48 }, { x: SUMPF.x, z: SUMPF.z, r: 62 },
  { x: SEE.x, z: SEE.z, r: 78 }, { x: TAL.x, z: TAL.z, r: 128 }, { x: BURG.x, z: BURG.z, r: 62 },
  { x: 314, z: 82, r: 12 },
  ...Object.values(ORTE).map(o => ({ x: o.x, z: o.z, r: 24 })),
];
const baumOrte = [];
for (let i = 0; i < 12000 && baumOrte.length < 3600; i++) {
  const x = (Math.random() * 2 - 1) * (WELT - 8), z = (Math.random() * 2 - 1) * (WELT - 8);
  if (sperrZonen.some(s => Math.hypot(x - s.x, z - s.z) < s.r)) continue;
  if (amWeg(x, z, 8)) continue;
  baumOrte.push([x, z, 0.8 + Math.random() * 0.6]);
}
const stammMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.4, 0.5, 3, 6), mat(0x7a4b25), baumOrte.length);
const kroneMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(2, 5, 7), mat(0x2e7d32), baumOrte.length);
const hilfsObj = new THREE.Object3D();
baumOrte.forEach(([x, z, g], i) => {
  hilfsObj.scale.setScalar(g);
  hilfsObj.position.set(x, 1.5 * g, z); hilfsObj.updateMatrix(); stammMesh.setMatrixAt(i, hilfsObj.matrix);
  hilfsObj.position.set(x, 5 * g, z); hilfsObj.updateMatrix(); kroneMesh.setMatrixAt(i, hilfsObj.matrix);
  hindernis(x, z, 1.1 * g, 1.1 * g);
});
stammMesh.castShadow = kroneMesh.castShadow = true;
szene.add(stammMesh, kroneMesh);

// Ein paar Bäume auf der Insel
for (const [x, z] of [[SEE.x + 8, SEE.z - 8], [SEE.x - 6, SEE.z + 10], [SEE.x + 10, SEE.z + 6]]) {
  const st = walze(0.4, 0.5, 3, 0x7a4b25, 6); st.position.set(x, 1.5, z);
  const kr = kegel(2, 5, 0x2e7d32, 7); kr.position.set(x, 5, z);
  szene.add(st, kr); hindernis(x, z, 1.1, 1.1);
}

// =====================================================================
//  FIGUREN
// =====================================================================

// ---------- Ritter Roland ----------
const roland = new THREE.Group();
const figur = new THREE.Group(); // Rolands Körper – wird beim Reiten hochgehoben
roland.add(figur);
const silber = 0xc0c8d0;
{
  const koerper = klotz(1.2, 1.4, 0.7, silber); koerper.position.y = 1.9;
  const umhang = klotz(1.2, 1.8, 0.1, 0x1565c0); umhang.position.set(0, 1.7, -0.42);
  const kopf = kugel(0.5, silber); kopf.position.y = 3;
  const visier = klotz(0.6, 0.12, 0.1, 0x222222); visier.position.set(0, 3.05, 0.45);
  const feder = klotz(0.15, 0.6, 0.8, 0xe53935); feder.position.set(0, 3.6, -0.1);
  const schild = klotz(0.15, 1.3, 1, 0x1565c0); schild.position.set(-0.85, 1.9, 0.2);
  const wappen = klotz(0.05, 0.6, 0.3, 0xffd700); wappen.position.set(-0.94, 1.95, 0.2);
  figur.add(koerper, umhang, kopf, visier, feder, schild, wappen);
}
const beine = [];
for (const s of [-1, 1]) {
  const huefte = new THREE.Group(); huefte.position.set(s * 0.32, 1.2, 0);
  const bein = klotz(0.45, 1.2, 0.5, 0x8899aa); bein.position.y = -0.6;
  huefte.add(bein); figur.add(huefte); beine.push(huefte);
}
const schulter = new THREE.Group(); schulter.position.set(0.8, 2.4, 0);
{
  const arm = klotz(0.35, 1, 0.35, silber); arm.position.y = -0.5;
  const klinge = klotz(0.12, 0.12, 2, 0xeeeeee); klinge.position.set(0, -1, 1);
  klinge.material.metalness = 0.9; klinge.material.roughness = 0.2;
  const griff = klotz(0.6, 0.15, 0.15, 0xffd700); griff.position.set(0, -1, 0.05);
  schulter.add(arm, klinge, griff);
}
figur.add(schulter);
const armLinks = new THREE.Group();
figur.add(armLinks);

// 3D-Ritter und 3D-Schwert. Die Arme und Beine werden aus dem Modell geschnitten und an die
// Gelenke gehängt. Klappt das Laden nicht, bleiben die Klötzchen.
Promise.all(['ritter_v1', 'schwert_v2'].map(n => new GLTFLoader().loadAsync(`assets/models/${n}.glb`))).then(([ritterDatei, schwertDatei]) => {
  const licht = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;
  // Modell auf die gewünschte Höhe bringen, Füße auf 0, Mitte in die Mitte
  function vorbereiten(modell, hoehe) {
    modell.traverse(o => { if (o.isMesh) { o.material.envMap = licht; o.material.envMapIntensity = 1.6; o.material.needsUpdate = true; } });
    const kiste = new THREE.Box3().setFromObject(modell);
    modell.scale.setScalar(hoehe / (kiste.max.y - kiste.min.y));
    kiste.setFromObject(modell);
    const mitte = kiste.getCenter(new THREE.Vector3());
    modell.position.set(-mitte.x, -kiste.min.y, -mitte.z);
    modell.updateMatrixWorld(true);
  }
  const ritter = ritterDatei.scene, schwert = schwertDatei.scene;
  vorbereiten(ritter, 3.6);
  vorbereiten(schwert, 2.4);

  // Klötzchen verstecken
  figur.traverse(o => { if (o.isMesh) o.visible = false; });
  const gelenke = { beinL: beine[0], beinR: beine[1], armL: armLinks, armR: schulter };
  beine[0].position.set(-0.3, 1.35, 0); beine[1].position.set(0.3, 1.35, 0);
  armLinks.position.set(-0.5, 2.75, 0); schulter.position.set(0.5, 2.75, 0);

  ritter.traverse(o => {
    if (!o.isMesh) return;
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
    const p = geo.attributes.position, idx = geo.index.array;
    const teile = { rumpf: [], beinL: [], beinR: [], armL: [], armR: [] };
    for (let i = 0; i < idx.length; i += 3) {
      const d = [idx[i], idx[i + 1], idx[i + 2]];
      const x = (p.getX(d[0]) + p.getX(d[1]) + p.getX(d[2])) / 3;
      const y = (p.getY(d[0]) + p.getY(d[1]) + p.getY(d[2])) / 3;
      const arm = y > 1.45 && y < 3 && Math.abs(x) > (y < 1.75 ? 0.54 : y < 2.2 ? 0.48 : 0.42);
      teile[arm ? (x < 0 ? 'armL' : 'armR') : y < 1.25 ? (x < 0 ? 'beinL' : 'beinR') : 'rumpf'].push(...d);
    }
    for (const [name, index] of Object.entries(teile)) {
      const g = geo.clone(); g.setIndex(index);
      const mesh = new THREE.Mesh(g, o.material);
      const gelenk = gelenke[name];
      if (gelenk) g.translate(-gelenk.position.x, -gelenk.position.y, 0);
      (gelenk || figur).add(mesh);
    }
  });

  // Schwert in die Hand: am Griff festhalten, Spitze nach vorne
  schwert.position.y -= 0.36;
  const halter = new THREE.Group();
  halter.add(schwert);
  halter.rotation.x = Math.PI / 2;
  halter.position.set(0.15, -1.1, 0.05);
  schulter.add(halter);
});
const START = new THREE.Vector3(0, 0, 425);
roland.position.copy(START);
szene.add(roland);

// ---------- Das Pferd ----------
const pferd = new THREE.Group();
const braun = 0x8d5524, dunkel = 0x3e2410;
const pRumpf = klotz(1.2, 1.1, 2.8, braun); pRumpf.position.y = 1.9;
const sattel = klotz(1.3, 0.25, 1, 0xc62828); sattel.position.set(0, 2.55, -0.1);
const decke = klotz(1.35, 0.8, 1.2, 0x1565c0); decke.position.set(0, 2.1, -0.1);
const hals = klotz(0.6, 1.4, 0.7, braun); hals.position.set(0, 2.7, 1.3); hals.rotation.x = 0.5;
const pKopf = klotz(0.55, 0.6, 1.2, braun); pKopf.position.set(0, 3.3, 1.9);
const maul = klotz(0.5, 0.45, 0.3, dunkel); maul.position.set(0, 3.2, 2.5);
const maehne = klotz(0.15, 1.4, 0.4, dunkel); maehne.position.set(0, 2.95, 1.05); maehne.rotation.x = 0.5;
for (const sx of [-1, 1]) {
  const ohr = klotz(0.12, 0.35, 0.12, braun); ohr.position.set(sx * 0.18, 3.75, 1.6); pferd.add(ohr);
  const auge = kugel(0.08, 0x000000); auge.position.set(sx * 0.29, 3.4, 2.1); pferd.add(auge);
}
const schweif = klotz(0.2, 1.3, 0.25, dunkel); schweif.position.set(0, 1.6, -1.55); schweif.rotation.x = -0.3;
pferd.add(pRumpf, decke, sattel, hals, pKopf, maul, maehne, schweif);
const pferdeBeine = [];
for (const [bx, bz] of [[-0.4, 1], [0.4, 1], [-0.4, -1], [0.4, -1]]) {
  const gelenk = new THREE.Group(); gelenk.position.set(bx, 1.4, bz);
  const bein = klotz(0.3, 1.2, 0.3, braun); bein.position.y = -0.6;
  const huf = klotz(0.34, 0.25, 0.36, dunkel); huf.position.y = -1.27;
  gelenk.add(bein, huf); pferd.add(gelenk); pferdeBeine.push(gelenk);
}
// 3D-Pferd: die vier Beine werden abgeschnitten und an die Gelenke gehängt
new GLTFLoader().load('assets/models/pferd_v1.glb', (gltf) => {
  const modell = gltf.scene;
  const licht = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;
  modell.traverse(o => { if (o.isMesh) { o.material.envMap = licht; o.material.envMapIntensity = 2.5; o.material.needsUpdate = true; } });
  const kiste = new THREE.Box3().setFromObject(modell);
  modell.scale.setScalar(3.6 / (kiste.max.y - kiste.min.y));
  kiste.setFromObject(modell);
  const mitte = kiste.getCenter(new THREE.Vector3());
  modell.position.set(-mitte.x, -kiste.min.y, -mitte.z);
  modell.updateMatrixWorld(true);

  pferd.traverse(o => { if (o.isMesh) o.visible = false; });   // Klötzchen-Pferd verstecken
  pferdeBeine.forEach((g, i) => g.position.set(i % 2 ? 0.3 : -0.3, 1.45, i < 2 ? 0.5 : -1.1));
  modell.traverse(o => {
    if (!o.isMesh) return;
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
    const p = geo.attributes.position, idx = geo.index.array;
    const teile = [[], [], [], [], []];   // vorne links, vorne rechts, hinten links, hinten rechts, Rumpf
    for (let i = 0; i < idx.length; i += 3) {
      const d = [idx[i], idx[i + 1], idx[i + 2]];
      const x = (p.getX(d[0]) + p.getX(d[1]) + p.getX(d[2])) / 3;
      const y = (p.getY(d[0]) + p.getY(d[1]) + p.getY(d[2])) / 3;
      const z = (p.getZ(d[0]) + p.getZ(d[1]) + p.getZ(d[2])) / 3;
      const schweifTeil = z < -1.4 && Math.abs(x) < 0.22;
      teile[y < 1.45 && !schweifTeil ? (z > -0.5 ? 0 : 2) + (x < 0 ? 0 : 1) : 4].push(...d);
    }
    teile.forEach((index, nr) => {
      const g = geo.clone(); g.setIndex(index);
      const mesh = new THREE.Mesh(g, o.material);
      const gelenk = pferdeBeine[nr];
      if (gelenk) g.translate(-gelenk.position.x, -gelenk.position.y, -gelenk.position.z);
      (gelenk || pferd).add(mesh);
    });
  });
});
function pferdInDenStall() {
  pferd.position.set(STALL.x - 1, 0, STALL.z);
  pferd.rotation.y = -Math.PI / 2;
}
pferdInDenStall();
szene.add(pferd);

// ---------- Leute (NPCs) ----------
function mensch(o) {
  const g = new THREE.Group();
  const leib = walze(0.45, 0.7, 1.8, o.kleid); leib.position.y = 0.9;
  const kopf = kugel(0.45, 0xffd7b5); kopf.position.y = 2.2;
  g.add(leib, kopf);
  for (const s of [-1, 1]) {
    const auge = kugel(0.07, 0x000000); auge.position.set(s * 0.16, 2.28, 0.4); g.add(auge);
    const arm = klotz(0.25, 1, 0.25, o.kleid); arm.position.set(s * 0.62, 1.4, 0); arm.rotation.z = s * 0.2; g.add(arm);
  }
  if (o.haare) { const h = kugel(0.48, o.haare); h.position.set(0, 2.3, -0.1); g.add(h); }
  if (o.bart) { const b = kegel(0.35, 0.9, o.bart); b.rotation.x = Math.PI; b.position.set(0, 1.75, 0.3); g.add(b); }
  if (o.hut === 'spitz') {
    const k = kegel(0.6, 1.5, o.hutFarbe); k.position.y = 3.1; k.rotation.z = 0.15;
    const krempe = walze(1, 1, 0.08, o.hutFarbe, 16); krempe.position.y = 2.5; g.add(k, krempe);
  } else if (o.hut === 'zylinder') {
    const z = walze(0.38, 0.38, 0.8, o.hutFarbe); z.position.y = 2.95;
    const krempe = walze(0.65, 0.65, 0.06, o.hutFarbe, 16); krempe.position.y = 2.58; g.add(z, krempe);
  } else if (o.hut === 'stroh') {
    const krempe = walze(0.95, 0.95, 0.08, o.hutFarbe, 16); krempe.position.y = 2.6;
    const oben = walze(0.42, 0.45, 0.35, o.hutFarbe); oben.position.y = 2.8; g.add(krempe, oben);
  } else if (o.hut === 'zipfel') {
    const k = kegel(0.45, 1.1, o.hutFarbe); k.position.y = 2.95; k.rotation.x = -0.3; g.add(k);
  }
  if (o.kette) { const k = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.06, 6, 16), mat(0xffd700)); k.rotation.x = Math.PI / 2.4; k.position.set(0, 1.65, 0.1); g.add(k); }
  return g;
}
const npcs = {};
function neuerNPC(id, name, x, z, aussehen, sonst, groesse = 1) {
  const m = mensch(aussehen);
  m.scale.setScalar(groesse);
  m.position.set(x, 0, z);
  const schild = namensSchild(name); schild.position.y = 3.9; schild.scale.multiplyScalar(1 / groesse);
  m.add(schild);
  szene.add(m);
  hindernis(x, z, 1.2, 1.2);
  npcs[id] = { name, mesh: m, pos: m.position, sonst, zuletzt: -99 };
}
neuerNPC('bert', 'Bürgermeister Bert', 7, 437, { kleid: 0xc62828, hut: 'zylinder', hutFarbe: 0x222222, kette: true, bart: 0x9e9e9e },
  'Wenn du verletzt bist, trink vom Brunnen! 💧');
neuerNPC('hans', 'Bauer Hans', -272, 322, { kleid: 0x2e7d32, hut: 'stroh', hutFarbe: 0xe6c35c, haare: 0x8d5524 },
  'Mein Korn wächst und gedeiht! 🌾');
neuerNPC('hilda', 'Hexe Hilda', -428, 3, { kleid: 0x4a148c, hut: 'spitz', hutFarbe: 0x311b92, haare: 0x9e9e9e },
  'Hihihi! Blubber, blubber … 🧪');
neuerNPC('fritz', 'Fischer Fritz', 324, 68, { kleid: 0x1565c0, hut: 'stroh', hutFarbe: 0xffeb3b, bart: 0x6d4c41 },
  'Ahoi! Schönes Wetter zum Angeln! 🎣');
neuerNPC('zwerg', 'Zwerg Zacharias', ZWERG.x, ZWERG.z, { kleid: 0x795548, hut: 'zipfel', hutFarbe: 0xc62828, bart: 0xffffff },
  'Graben, graben, graben … ⛏️', 0.7);
neuerNPC('wilma', 'Wächterin Wilma', ORTE.turm.x + 6, ORTE.turm.z + 3, { kleid: 0x37474f, hut: 'spitz', hutFarbe: 0x1565c0, haare: 0xffb300 },
  'Von hier oben sehe ich das ganze Königreich! 🔭');
neuerNPC('max', 'Müller Max', ORTE.muehle.x - 6, ORTE.muehle.z + 7, { kleid: 0xeeeeee, hut: 'zipfel', hutFarbe: 0xffffff, bart: 0x8d6e63 },
  'Die Mühle dreht sich, klipp-klapp! 🌬️');
// Königin Sisi kann nach der Befreiung auch reden
npcs.sisi = { name: 'Königin Sisi', mesh: sisi, pos: sisi.position, sonst: 'Danke, mein Held! 💖', zuletzt: -99 };
let sisiImDorf = false;
function sisiInsDorf() {   // Sisi geht nach der Befreiung ins Dorf
  if (sisiImDorf) return;
  sisiImDorf = true;
  sisi.position.set(-7, 0, 437);
  sisi.rotation.set(0, 0, 0);
  hindernis(-7, 437, 1.6, 1.6);
}

// ---------- Kobolde ----------
const kobolde = [];
let koboldModell = null;
function neuerKobold(x, z, o = {}) {
  const groesse = o.groesse || 1;
  // Einen freien Platz suchen (nicht in einem Baum oder im Wasser)
  for (let i = 0; i < 20 && stoesst(x, z, 0.6 * groesse); i++) {
    x += (Math.random() - 0.5) * 8; z += (Math.random() - 0.5) * 8;
  }
  const g = new THREE.Group();
  const leib = klotz(0.9, 1, 0.6, 0x4caf50); leib.position.y = 1;
  const k = kugel(0.45, 0x66bb6a); k.position.y = 1.9;
  for (const s of [-1, 1]) {
    const ohr = kegel(0.15, 0.6, 0x66bb6a, 6); ohr.rotation.z = -s * Math.PI / 2; ohr.position.set(s * 0.6, 2, 0); g.add(ohr);
    const auge = kugel(0.09, 0xff0000); auge.position.set(s * 0.17, 2, 0.4); auge.material.emissive = new THREE.Color(0xaa0000); g.add(auge);
    const fuss = klotz(0.3, 0.5, 0.4, 0x2e7d32); fuss.position.set(s * 0.25, 0.25, 0); g.add(fuss);
  }
  const keule = klotz(0.25, 1.3, 0.25, 0x6d4c2f); keule.position.set(0.6, 1.2, 0.3); keule.rotation.x = 0.6;
  g.add(leib, k, keule);
  const koerperTeile = [...g.children];   // das ersetzt später das 3D-Modell
  if (o.dieb) {   // Fips hat einen Sack auf dem Rücken
    const sack = kugel(0.45, 0x8d6e63); sack.position.set(0, 1.4, -0.5); g.add(sack);
  }
  if (o.koenig) {   // Krone und roter Umhang
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8, roughness: 0.25, emissive: 0x553300 });
    const kr = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.4, 8, 1, true), goldMat);
    kr.material.side = THREE.DoubleSide; kr.position.y = 2.45;
    for (let i = 0; i < 5; i++) { const z = kegel(0.08, 0.25, 0xffd700, 4); const w = i / 5 * Math.PI * 2; z.position.set(Math.cos(w) * 0.35, 2.75, Math.sin(w) * 0.35); g.add(z); }
    const umhang = klotz(1.1, 1.4, 0.1, 0xb71c1c); umhang.position.set(0, 1.1, -0.38);
    g.add(kr, umhang);
    kr.name = 'krone';
  }
  if (o.hauptmann) {
    const helm = kegel(0.4, 0.6, 0x757575); helm.position.y = 2.75;
    const anhaenger = klotz(0.25, 0.35, 0.1, 0xffd700); anhaenger.position.set(0, 1.2, 0.36);
    anhaenger.material.emissive = new THREE.Color(0x664400);
    g.add(helm, anhaenger);
  }
  g.scale.setScalar(groesse);
  g.position.set(x, 0, z);
  szene.add(g);
  const kobold = {
    mesh: g, koerperTeile, start: new THREE.Vector3(x, 0, z), lebt: true, umfallen: 0, zufallsWinkel: Math.random() * 6,
    schlagPause: 0, trampelPause: 0, blink: 0, hp: o.hp || 1, maxHp: o.hp || 1, groesse,
    jagdRadius: o.jagd || 16, tempo: o.tempo || 5, beiTod: o.beiTod,
    flieht: !!o.dieb, istKoenig: !!o.koenig, rufPause: 3, gesprochen: false,
  };
  kobolde.push(kobold);
  koboldAnziehen(kobold);   // für Kobolde, die erst später dazukommen
  return kobold;
}
// Feld-Kobolde (für Bauer Hans)
const feldKobolde = [];
for (let i = 0; i < 5; i++) feldKobolde.push(neuerKobold(HOF.x - 20 + i * 8, HOF.z + 5 + (i % 2) * 10, { jagd: 14 }));
// Sumpf
for (let i = 0; i < 4; i++) neuerKobold(SUMPF.x + (Math.random() - 0.5) * 70, SUMPF.z + (Math.random() - 0.5) * 70);
// Insel: Hauptmann und seine Wachen
let hauptmannSchluessel = null;
const hauptmann = neuerKobold(SEE.x + 2, SEE.z, {
  hauptmann: true, groesse: 1.8, hp: 6, jagd: 18, tempo: 4,
  beiTod: k => { hauptmannSchluessel = neuerSchluessel(k.mesh.position.x, k.mesh.position.z, 'hauptmann'); nachricht('Der Hauptmann hat seinen Schlüssel verloren! 🔑'); },
});
for (let i = 0; i < 3; i++) neuerKobold(SEE.x + (Math.random() - 0.5) * 20, SEE.z + (Math.random() - 0.5) * 20);
// Am Weg zu den Bergen
for (let i = 0; i < 4; i++) neuerKobold(-60 - i * 60, -155 - i * 38);
// Lager vor der Burg und in der Burg
for (let i = 0; i < 7; i++) neuerKobold(BURG.x - 25 + i * 8, BZ + 32 + (i % 3) * 5);
for (const [x, z] of [[-8, BZ + 5], [8, BZ + 5], [0, BZ + 10], [-10, BZ - 10], [10, BZ - 10]]) neuerKobold(x, z);
// ===== Teil 2: Die Jagd auf den Koboldkönig =====
// Wächter der Ruine (bewachen einen Mondstein)
const ruinenKobolde = [];
for (let i = 0; i < 6; i++) {
  const w = i / 6 * Math.PI * 2;
  ruinenKobolde.push(neuerKobold(ORTE.ruine.x + Math.cos(w) * 7, ORTE.ruine.z + Math.sin(w) * 7, { jagd: 18, hp: 2 }));
}
// Der Flinke Fips: ein Kobold-Dieb, der wegläuft (zu Fuß kriegt man ihn kaum – nimm das Pferd!)
let fipsGefangen = false, koenigBesiegt = false;
const fips = neuerKobold(ORTE.muehle.x + 12, ORTE.muehle.z - 10, {
  dieb: true, groesse: 0.8, tempo: 13, jagd: 28,
  beiTod: k => {
    fipsGefangen = true;
    neuerFund(k.mesh.position.x, k.mesh.position.z, 'mond');
    nachricht('Fips: „Menno! Da hast du deinen blöden Stein!“ 🌙', 4000);
  },
});
// Der Koboldkönig persönlich – wartet im Steinkreis
const koenig = neuerKobold(ORTE.steine.x, ORTE.steine.z - 4, {
  koenig: true, groesse: 2.6, hp: 15, tempo: 4.5, jagd: 30,
  beiTod: k => {
    koenigBesiegt = true;
    neuerFund(k.mesh.position.x, k.mesh.position.z, 'zepter');
    sounds.brüllen();
    nachricht('Der Koboldkönig ist besiegt! 👑💫 Er hat das Sternen-Zepter fallen lassen!', 5000);
    for (const h of helfer) if (h.lebt) h.lebt = false;   // seine Helfer kippen auch um
  },
});
const helfer = [];   // Kobolde, die der König zu Hilfe ruft
// Fips und der König sind erst da, wenn die Geschichte so weit ist
function koboldWeg(k) { k.lebt = false; k.umfallen = 99; szene.remove(k.mesh); }
function koboldAuftauchen(k) {
  k.lebt = true; k.hp = k.maxHp; k.umfallen = 0; k.mesh.rotation.x = 0;
  k.mesh.position.copy(k.start);
  if (!k.mesh.parent) szene.add(k.mesh);
}
koboldWeg(fips); koboldWeg(koenig);
const FESTE_KOBOLDE = kobolde.length; // nur diese werden gespeichert
// Wanderer im Großen Wald (kommen bei jedem Laden neu)
for (let n = 0; n < 110; n++) {
  const x = (Math.random() * 2 - 1) * (WELT - 30), z = (Math.random() * 2 - 1) * (WELT - 30);
  if (Math.hypot(x - DORF.x, z - DORF.z) < 70 || sperrZonen.some(s => Math.hypot(x - s.x, z - s.z) < s.r)) continue;
  neuerKobold(x, z);
}

// 3D-Modell für alle Kobolde. Klappt das Laden nicht, bleiben die Klötzchen.
function koboldAnziehen(k) {
  if (!koboldModell) return;
  for (const teil of k.koerperTeile) teil.visible = false;
  k.figur = koboldModell.clone();
  Object.assign(k, { schritt: 0, schwung: 0, hau: 0, altX: k.mesh.position.x, altZ: k.mesh.position.z });
  k.mesh.add(k.figur);
  const krone = k.mesh.getObjectByName('krone');
  if (krone) {   // Krone und Zacken ein Stück höher, auf den neuen Kopf
    for (const teil of k.mesh.children) if (teil === krone || (teil.geometry?.type === 'ConeGeometry' && teil.position.y === 2.75)) teil.position.y += 0.15;
  }
}
// Das Modell ist aus einem Stück. Damit er laufen kann, schneiden wir die zwei Beine ab
// und hängen jedes an ein eigenes Hüftgelenk.
const SCHULTER = 1.5;
const HUEFTE = 0.8;   // Höhe der Hüfte (der Kobold ist 2.5 groß)
function koboldZerlegen(modell) {
  const figur = new THREE.Group();
  const beine = { l: new THREE.Group(), r: new THREE.Group() };
  beine.l.name = 'bein_l'; beine.r.name = 'bein_r';
  beine.l.position.y = beine.r.position.y = HUEFTE;
  const arme = { al: new THREE.Group(), ar: new THREE.Group() };
  arme.al.name = 'arm_l'; arme.ar.name = 'arm_r';
  arme.al.position.set(-0.38, SCHULTER, 0); arme.ar.position.set(0.38, SCHULTER, 0);
  figur.add(beine.l, beine.r, arme.al, arme.ar);
  modell.updateMatrixWorld(true);
  modell.traverse(o => {
    if (!o.isMesh) return;
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
    const p = geo.attributes.position, idx = geo.index.array;
    const teile = { rumpf: [], l: [], r: [], al: [], ar: [] };
    for (let i = 0; i < idx.length; i += 3) {
      const d = [idx[i], idx[i + 1], idx[i + 2]];
      const x = (p.getX(d[0]) + p.getX(d[1]) + p.getX(d[2])) / 3;
      const y = (p.getY(d[0]) + p.getY(d[1]) + p.getY(d[2])) / 3;
      // Unten alles, weiter oben nur die Mitte (sonst gehen die Messer mit)
      const bein = y < 0.58 || (y < HUEFTE && Math.abs(x) < 0.33);
      // Arme mit Messern: je nach Höhe beginnt der Arm weiter innen oder außen
      const rand = y < 0.75 ? 0.36 : y < 1.0 ? 0.42 : y < 1.4 ? 0.45 : 0.42;
      const arm = Math.abs(x) > rand && y > 0.57 && y < 1.85;
      teile[arm ? (x < 0 ? 'al' : 'ar') : bein ? (x < 0 ? 'l' : 'r') : 'rumpf'].push(...d);
    }
    for (const [name, index] of Object.entries(teile)) {
      const g = geo.clone(); g.setIndex(index);
      const mesh = new THREE.Mesh(g, o.material);
      if (name === 'rumpf') figur.add(mesh);
      else {
        const gelenk = beine[name] || arme[name];
        g.translate(-gelenk.position.x, -gelenk.position.y, 0);
        gelenk.add(mesh);
      }
    }
  });
  return figur;
}
const HAU_DAUER = 0.5;
// Beine schwingen, wenn der Kobold sich bewegt
function koboldLaufen(k, dt) {
  const figur = k.figur;
  if (!figur) return;
  const weg = Math.hypot(k.mesh.position.x - k.altX, k.mesh.position.z - k.altZ);
  k.altX = k.mesh.position.x; k.altZ = k.mesh.position.z;
  const laeuftGerade = k.lebt && weg > dt * 0.5 && weg < 3;
  k.schwung += ((laeuftGerade ? 1 : 0) - k.schwung) * Math.min(1, dt * 10);
  if (laeuftGerade) k.schritt += weg * 2.6 / k.groesse;
  const winkel = Math.sin(k.schritt) * 0.5 * k.schwung;
  figur.getObjectByName('bein_l').rotation.x = winkel;
  figur.getObjectByName('bein_r').rotation.x = -winkel;
  figur.position.y = Math.abs(Math.cos(k.schritt)) * 0.1 * k.schwung;   // leichtes Hüpfen
  figur.rotation.z = Math.sin(k.schritt) * 0.06 * k.schwung;            // wackeln
  // Zuhauen: erst ausholen, dann nach unten hauen, dann zurück
  let arm = -winkel * 0.4, beugen = 0;
  if (k.hau > 0) {
    k.hau -= dt;
    const p = 1 - Math.max(k.hau, 0) / HAU_DAUER;
    if (p < 0.4) arm = -1.6 * (p / 0.4);
    else if (p < 0.6) { const q = (p - 0.4) / 0.2; arm = -1.6 + 2.3 * q; beugen = 0.3 * q; }
    else { const q = (p - 0.6) / 0.4; arm = 0.7 * (1 - q); beugen = 0.3 * (1 - q); }
  }
  figur.getObjectByName('arm_l').rotation.x = arm;
  figur.getObjectByName('arm_r').rotation.x = k.hau > 0 ? arm : -arm;
  figur.rotation.x = beugen;
}
new GLTFLoader().load('assets/models/kobold_v1.glb', (gltf) => {
  const modell = gltf.scene;
  const licht = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;
  modell.traverse(o => { if (o.isMesh) { o.material.envMap = licht; o.material.needsUpdate = true; } });
  const kiste = new THREE.Box3().setFromObject(modell);
  modell.scale.setScalar(2.5 / (kiste.max.y - kiste.min.y));
  kiste.setFromObject(modell);
  const mitte = kiste.getCenter(new THREE.Vector3());
  modell.position.set(-mitte.x, -kiste.min.y, -mitte.z);
  koboldModell = koboldZerlegen(modell);
  kobolde.forEach(koboldAnziehen);
});

// ---------- Der Drache ----------
const drache = { lebt: true, hp: 12, maxHp: 12, schussPause: 3, beissPause: 0, blink: 0, umfallen: 0, aktiv: false };
{
  const g = new THREE.Group();
  const rot = 0xb71c1c, bauchFarbe = 0xffb74d;
  const koerper = klotz(3, 2.5, 6, rot); koerper.position.y = 3;
  const bauch = klotz(2.4, 1, 5, bauchFarbe); bauch.position.y = 1.9;
  const nacken = klotz(1.2, 1.2, 3.2, rot); nacken.position.set(0, 5, 3.6); nacken.rotation.x = -0.7;
  const kopf = new THREE.Group(); kopf.position.set(0, 6.3, 5.4);
  const schaedel = klotz(1.8, 1.3, 2.6, rot);
  const kiefer = klotz(1.5, 0.4, 2.2, bauchFarbe); kiefer.position.set(0, -0.8, 0.2);
  kopf.add(schaedel, kiefer);
  for (const s of [-1, 1]) {
    const horn = kegel(0.25, 1.2, 0xfff3e0, 6); horn.position.set(s * 0.6, 1, -0.8); horn.rotation.x = -0.6; kopf.add(horn);
    const auge = kugel(0.2, 0xffeb3b); auge.material.emissive = new THREE.Color(0xffaa00); auge.position.set(s * 0.6, 0.3, 1); kopf.add(auge);
    const bein = klotz(0.9, 2, 0.9, rot); bein.position.set(s * 1.2, 1, 1.8); g.add(bein);
    const bein2 = klotz(0.9, 2, 0.9, rot); bein2.position.set(s * 1.2, 1, -1.8); g.add(bein2);
  }
  const fluegel = [];
  for (const s of [-1, 1]) {
    const gelenk = new THREE.Group(); gelenk.position.set(s * 1.4, 4.2, 0.5);
    const f = klotz(6, 0.15, 3.5, 0x7f0000); f.position.x = s * 3;
    gelenk.add(f); g.add(gelenk); fluegel.push(gelenk);
  }
  const schwanz = klotz(1, 1, 6, rot); schwanz.position.set(0, 2.4, -5.5); schwanz.rotation.x = 0.15;
  const spitze = kegel(0.7, 1.5, rot, 4); spitze.position.set(0, 1.8, -8.8); spitze.rotation.x = -Math.PI / 2;
  g.add(koerper, bauch, nacken, kopf, schwanz, spitze);
  g.scale.setScalar(1.2);
  g.position.set(TAL.x, 0, TAL.z);
  szene.add(g);
  Object.assign(drache, { mesh: g, kopf, kiefer, fluegel, start: g.position.clone() });
}
// 3D-Modell laden. Klappt das nicht, bleibt der Klötzchen-Drache.
const DRACHE_MODELL = 'assets/models/drache_v1.glb';   // oder drache_v2.glb / drache_v3.glb
const DRACHE_DREHUNG = 0;                              // damit er mit dem Kopf nach vorne schaut
new GLTFLoader().load(DRACHE_MODELL, (gltf) => {
  const modell = gltf.scene;
  const licht = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;
  modell.traverse(o => { if (o.isMesh) { o.material.envMap = licht; o.material.needsUpdate = true; } });
  modell.rotation.y = DRACHE_DREHUNG;
  const kiste = new THREE.Box3().setFromObject(modell);
  modell.scale.setScalar(8 / (kiste.max.y - kiste.min.y));   // 8 hoch
  kiste.setFromObject(modell);
  const mitte = kiste.getCenter(new THREE.Vector3());
  modell.position.set(-mitte.x, -kiste.min.y, -mitte.z);     // Füße auf den Boden
  for (const teil of drache.mesh.children) teil.visible = false;
  drache.mesh.add(modell);
  drache.modell = modell;
  drache.kopf.position.set(0, 4.5, (kiste.max.z - kiste.min.z) / 2);   // hier kommt das Feuer raus
});
const feuerbaelle = [];
const feuerGeo = new THREE.SphereGeometry(0.8, 12, 10);
const feuerMat = new THREE.MeshBasicMaterial({ color: 0xff6d00 });

// ---------- Schlüssel ----------
const schluessel = [];
function neuerSchluessel(x, z, typ) {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8, roughness: 0.25, emissive: 0x664400 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.15, 8, 16), gold); ring.position.y = 0.9;
  const schaft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 0.2), gold); schaft.position.y = -0.2;
  const bart = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.2), gold); bart.position.set(0.25, -0.7, 0);
  g.add(ring, schaft, bart);
  g.position.set(x, 1.8, z);
  g.add(new THREE.PointLight(0xffd700, 2, 8));
  szene.add(g);
  const s = { mesh: g, gefunden: false, typ };
  schluessel.push(s);
  return s;
}

// ---------- Fundstücke: Mondsteine 🌙 und das Sternen-Zepter ✨ ----------
const fundstuecke = [];
let mondsteine = 0, zepter = false;
function neuerFund(x, z, typ) {
  const g = new THREE.Group();
  if (typ === 'mond') {
    const stein = new THREE.Mesh(new THREE.OctahedronGeometry(0.7),
      new THREE.MeshStandardMaterial({ color: 0x9ad7ff, emissive: 0x2a6fd4, roughness: 0.2 }));
    stein.scale.y = 1.4; g.add(stein);
    g.add(new THREE.PointLight(0x80c8ff, 2.5, 9));
  } else {
    const stab = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2, 8), new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8, roughness: 0.2 }));
    const stern = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), new THREE.MeshStandardMaterial({ color: 0xfff59d, emissive: 0xffd600 }));
    stern.position.y = 1.2; g.add(stab, stern);
    g.add(new THREE.PointLight(0xffee58, 3, 10));
  }
  g.position.set(x, 1.8, z);
  szene.add(g);
  const f = { mesh: g, typ, gefunden: false };
  fundstuecke.push(f);
  return f;
}
const liegenderFund = typ => fundstuecke.find(f => !f.gefunden && f.typ === typ);

// ---------- Zauberpilze ----------
const pilze = PILZ_ORTE.map(([x, z]) => {
  const g = new THREE.Group();
  const stiel = walze(0.25, 0.3, 0.8, 0xfff8e1); stiel.position.y = 0.4;
  const hut = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xe53935, emissive: 0x550000 }));
  hut.position.y = 0.75; hut.castShadow = true;
  g.add(stiel, hut);
  for (let i = 0; i < 5; i++) {
    const p = kugel(0.1, 0xffffff); const w = i * 1.25;
    p.position.set(Math.cos(w) * 0.45, 1.15, Math.sin(w) * 0.45); g.add(p);
  }
  g.add(new THREE.PointLight(0xff5252, 1.5, 6));
  g.position.set(x, 0, z);
  g.scale.setScalar(1.3);
  szene.add(g);
  return { mesh: g, gefunden: false };
});

// ---------- Wegweiser: Lichtstrahl und Pfeil ----------
const strahl = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 140, 16, 1, true),
  new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.35, depthWrite: false, fog: false, side: THREE.DoubleSide }));
szene.add(strahl);
const pfeil = new THREE.Group();
const pfeilSpitze = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.4, 8),
  new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0x886600 }));
pfeilSpitze.rotation.x = Math.PI / 2; // Spitze zeigt nach vorne (+z)
pfeil.add(pfeilSpitze);
szene.add(pfeil);

// =====================================================================
//  TÖNE
// =====================================================================
let audio;
function ton(freq, dauer, typ = 'square', lautstaerke = 0.1, freqEnde) {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = typ; o.frequency.setValueAtTime(freq, audio.currentTime);
  if (freqEnde) o.frequency.exponentialRampToValueAtTime(freqEnde, audio.currentTime + dauer);
  g.gain.setValueAtTime(lautstaerke, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dauer);
  o.connect(g).connect(audio.destination);
  o.start(); o.stop(audio.currentTime + dauer);
}
const melodie = (noten, abstand = 140, typ = 'sine') => noten.forEach((f, i) => setTimeout(() => ton(f, 0.3, typ, 0.15), i * abstand));
// Drachen-Sounds aus Dateien
const dracheToene = {};
for (const [name, datei] of Object.entries({ bruellen: 'bruellen_v1', feuer: 'feuer_v1', aua: 'aua_v1', besiegt: 'besiegt_v3' }))
  dracheToene[name] = new Audio(`assets/sounds/drache_${datei}.ogg`);
function dracheTon(name) { dracheToene[name].cloneNode().play().catch(() => {}); }
const trinkTon = new Audio('assets/sounds/brunnen_trinken_v4.ogg');
const sounds = {
  schwung: () => ton(600, 0.15, 'sawtooth', 0.05, 150),
  treffer: () => ton(200, 0.25, 'square', 0.1, 60),
  autsch: () => ton(150, 0.4, 'triangle', 0.2, 80),
  schluessel: () => melodie([880, 1320]),
  pilz: () => melodie([660, 990], 90),
  heilen: () => melodie([523, 659, 784], 100),
  auftrag: () => melodie([523, 784, 1047], 150, 'triangle'),
  reden: () => ton(400 + Math.random() * 200, 0.08, 'triangle', 0.08),
  wiehern: () => ton(700, 0.6, 'sawtooth', 0.08, 300),
  trampel: () => ton(120, 0.3, 'square', 0.15, 50),
  feuer: () => ton(300, 0.6, 'sawtooth', 0.12, 60),
  brüllen: () => ton(90, 1, 'sawtooth', 0.2, 40),
  tor: () => ton(80, 1.5, 'sawtooth', 0.1, 40),
  sieg: () => melodie([523, 659, 784, 1047, 784, 1047], 180),
};

// =====================================================================
//  STEUERUNG
// =====================================================================
const tasten = {};
const tastenNamen = { KeyW: 'vor', ArrowUp: 'vor', KeyS: 'zurueck', ArrowDown: 'zurueck',
  KeyA: 'links', ArrowLeft: 'links', KeyD: 'rechts', ArrowRight: 'rechts', Space: 'schlag', KeyE: 'pferd' };
addEventListener('keydown', e => {
  if (dialog.offen) {
    if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) dialogWeiter();
    e.preventDefault();
    return;
  }
  if (tastenNamen[e.code]) { tasten[tastenNamen[e.code]] = true; e.preventDefault(); }
});
addEventListener('keyup', e => { if (tastenNamen[e.code]) tasten[tastenNamen[e.code]] = false; });
document.querySelectorAll('#touch button').forEach(b => {
  b.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (dialog.offen) { dialogWeiter(); return; }
    tasten[b.dataset.taste] = true;
  });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => tasten[b.dataset.taste] = false);
});

// =====================================================================
//  SPIELZUSTAND
// =====================================================================
let leben = 5;
let MAX_LEBEN = 5;
let gefunden = 0;       // goldene Schlüssel
let pilzAnzahl = 0;
let unverwundbar = 0;
let schlagZeit = 0;
let schlagGetroffen = false;
let laeuft = false;
let gewonnen = false;
let siegZeit = 0;
let besiegt = 0;
let reitet = false;
let pferdTasteVorher = false;
let pferdHinweis = false;
let torOffen = false;
let torHoch = 0;
let startZeit = 0;
let aktuellesGebiet = '';
let heilPause = 0;
let fest = false;

// ---------- Anzeigen ----------
const hud = document.getElementById('hud');
const auftragEl = document.getElementById('auftrag');
let hudAlt = '';
function hudZeigen() {
  let text = '❤️'.repeat(Math.max(0, leben)) + '🖤'.repeat(MAX_LEBEN - Math.max(0, leben)) +
    '\n🔑 ' + gefunden + '/3   📦 ' + truhen.filter(t => t.offen).length + '/4   👺 ' + besiegt + (pilzAnzahl > 0 && pilzAnzahl < 5 ? '   🍄 ' + pilzAnzahl + '/5' : '');
  if (schritt > TEIL2 + 1) text += '   🌙 ' + mondsteine + '/2' + (zepter ? '   ✨' : '');
  if (koenig.lebt && roland.position.distanceTo(koenig.mesh.position) < 35)
    text += '\n👑 ' + '🟥'.repeat(koenig.hp) + '⬛'.repeat(koenig.maxHp - koenig.hp);
  else if (drache.lebt && drache.aktiv) text += '\n🐉 ' + '🟥'.repeat(drache.hp) + '⬛'.repeat(drache.maxHp - drache.hp);
  else if (hauptmann.lebt && roland.position.distanceTo(hauptmann.mesh.position) < 28)
    text += '\n👹 ' + '🟥'.repeat(hauptmann.hp) + '⬛'.repeat(hauptmann.maxHp - hauptmann.hp);
  if (text !== hudAlt) { hud.textContent = text; hudAlt = text; }
  auftragEl.style.top = (text.split('\n').length * 30 + 22) + 'px';
}

const nachrichtEl = document.getElementById('nachricht');
let nachrichtTimer;
function nachricht(text, dauer = 3000) {
  nachrichtEl.textContent = text;
  nachrichtEl.style.opacity = 1;
  clearTimeout(nachrichtTimer);
  nachrichtTimer = setTimeout(() => nachrichtEl.style.opacity = 0, dauer);
}

// ---------- Dialoge (Gespräche mit den Leuten) ----------
const dialog = { offen: false, zeilen: [], nr: 0, danach: null };
const dialogEl = document.getElementById('dialog');
function dialogOeffnen(name, zeilen, danach) {
  Object.assign(dialog, { offen: true, zeilen, nr: 0, danach });
  for (const k in tasten) tasten[k] = false;
  document.getElementById('dialogName').textContent = name;
  document.getElementById('dialogText').textContent = zeilen[0];
  dialogEl.classList.remove('versteckt');
  sounds.reden();
}
function dialogWeiter() {
  dialog.nr++;
  if (dialog.nr < dialog.zeilen.length) {
    document.getElementById('dialogText').textContent = dialog.zeilen[dialog.nr];
    sounds.reden();
  } else {
    dialog.offen = false;
    dialogEl.classList.add('versteckt');
    if (dialog.danach) dialog.danach();
  }
}
dialogEl.addEventListener('click', dialogWeiter);

// =====================================================================
//  DIE AUFTRÄGE 📜
// =====================================================================
const anzahlTot = liste => liste.filter(k => !k.lebt).length;
const auftraege = [
  {
    titel: 'Sprich mit <b>Bürgermeister Bert</b> am Dorfbrunnen.', npc: 'bert',
    text: [
      'Ritter Roland! Gut, dass du da bist!',
      'Der böse Koboldkönig hat Königin Sisi entführt und in seine Burg im hohen Norden gesperrt! 😱',
      'Das Burgtor hat drei Schlösser. Du brauchst drei goldene Schlüssel 🔑🔑🔑.',
      'Das Königreich ist riesig – hol dir zuerst dein Pferd aus dem Stall! 🐴',
    ],
  },
  {
    titel: 'Hol dein <b>Pferd</b> aus dem Stall und steig auf (Taste E).',
    ort: () => reitet ? null : pferd.position,
    fertig: () => reitet,
  },
  {
    titel: 'Reite zum Hof von <b>Bauer Hans</b> im Westen.', npc: 'hans',
    text: [
      'Hilfe, Herr Ritter! Kobolde trampeln mein ganzes Korn platt! 🌾',
      'Bitte verjag die 5 Kobolde von meinem Feld!',
      'Tipp: Mit dem Pferd kannst du sie einfach umreiten! 🐴💨',
    ],
  },
  {
    titel: () => 'Verjage die Kobolde vom Feld: <b>' + anzahlTot(feldKobolde) + '/5</b> 👺',
    ort: () => feldKobolde.find(k => k.lebt)?.mesh.position,
    fertig: () => anzahlTot(feldKobolde) >= 5,
  },
  {
    titel: 'Erzähl <b>Bauer Hans</b>, dass sein Feld sicher ist.', npc: 'hans',
    text: [
      'Juhu, mein Feld ist gerettet! Danke, Ritter Roland! 🥳',
      'Hier, iss einen Apfel – der macht dich wieder gesund! 🍎',
      'Die Hexe Hilda im Sumpf hat einen der goldenen Schlüssel. Frag sie doch mal!',
    ],
    belohnung: () => { leben = MAX_LEBEN; sounds.heilen(); },
  },
  {
    titel: 'Besuche <b>Hexe Hilda</b> im Hexensumpf.', npc: 'hilda',
    text: [
      'Hihihi! Ein Ritter in meinem Sumpf! 🧙‍♀️',
      'Einen goldenen Schlüssel willst du? Den bekommst du nicht umsonst!',
      'Bring mir 5 leuchtende Zauberpilze 🍄 aus dem Sumpf, dann gehört er dir.',
    ],
  },
  {
    titel: () => 'Sammle Zauberpilze im Sumpf: <b>' + pilzAnzahl + '/5</b> 🍄',
    ort: () => naechsterPilz()?.mesh.position,
    fertig: () => pilzAnzahl >= 5,
  },
  {
    titel: 'Bring die Pilze zu <b>Hexe Hilda</b>.', npc: 'hilda',
    text: [
      'Oh, wie schön sie leuchten! Daraus koche ich eine Zaubersuppe! 🍲',
      'Hier ist dein erster goldener Schlüssel 🔑. Hihihi!',
      'Den zweiten Schlüssel hat der Kobold-Hauptmann. Fischer Fritz am See im Osten weiß mehr.',
    ],
    belohnung: () => { gefunden++; sounds.schluessel(); },
  },
  {
    titel: 'Besuche <b>Fischer Fritz</b> am Glitzersee im Osten.', npc: 'fritz',
    text: [
      'Ahoi, Ritter! 🎣',
      'Ein riesiger Kobold-Hauptmann wohnt jetzt auf der Insel im See. Seitdem beißt kein Fisch mehr an!',
      'Er trägt einen goldenen Schlüssel um den Hals. Geh über die Brücke und besiege ihn!',
      'Aber Vorsicht: Er ist stark. Du musst ihn oft treffen!',
    ],
  },
  {
    titel: 'Besiege den <b>Kobold-Hauptmann</b> auf der Insel und hol dir seinen Schlüssel! 🔑',
    ort: () => hauptmann.lebt ? hauptmann.mesh.position : hauptmannSchluessel?.mesh.position,
    fertig: () => gefunden >= 2,
  },
  {
    titel: 'Reite zu <b>Zwerg Zacharias</b> in den Drachenbergen im Nordwesten.', npc: 'zwerg',
    text: [
      'Wer stört mich beim Graben? ⛏️ Ach, ein Ritter!',
      'Im Tal hinter mir wohnt ein feuerspeiender Drache! 🐉 Er bewacht den letzten goldenen Schlüssel.',
      'Pass auf seine Feuerbälle auf! Lauf zur Seite, damit sie dich nicht treffen.',
      'Und wenn du nah dran bist: Hau ihm mit dem Schwert auf die Nase! Viel Glück!',
    ],
  },
  {
    titel: 'Besiege den <b>Drachen</b> im Drachental und hol den Schlüssel! 🐉',
    ort: () => drache.lebt ? drache.mesh.position : schluessel.find(s => !s.gefunden)?.mesh.position,
    fertig: () => gefunden >= 3,
  },
  {
    titel: 'Reite zur <b>Koboldburg</b> im Norden und öffne das Tor! 🏰',
    ort: () => tor.position,
    fertig: () => torOffen,
  },
  {
    titel: 'Befreie <b>Königin Sisi</b>! 👑',
    ort: () => sisi.position,
    fertig: () => gewonnen,
  },
  // ===================== TEIL 2 =====================
  {
    titel: 'Sprich mit <b>Königin Sisi</b>.', npc: 'sisi',
    text: [
      'Roland! Mein Held! Du hast mich befreit! 💖',
      'Aber hör zu: Wo ist eigentlich der Koboldkönig? 🤔',
      'Er ist durch einen Geheimgang geflohen – und er hat das Sternen-Zepter ✨ des Königreichs mitgenommen!',
      'Mit dem Zepter will er alle Tiere im Königreich in Kobolde verwandeln! Die Kühe, die Pferde … sogar dein Pferd! 😱',
      'Wächterin Wilma auf dem Wachturm sieht das ganze Land. Frag sie, wohin er geflohen ist!',
      'Ich gehe zurück ins Dorf und warte dort auf dich. Viel Glück!',
    ],
    belohnung: () => { sisiInsDorf(); leben = MAX_LEBEN; nachricht('👑 Königin Sisi macht sich auf den Weg ins Dorf.', 4000); },
  },
  {
    titel: 'Reite zum <b>Wachturm</b> und frag <b>Wächterin Wilma</b>. 🗼', npc: 'wilma',
    text: [
      'Halt! Wer da? … Ach, Ritter Roland! 🔭',
      'Ja, ich habe den Koboldkönig gesehen! Er ist zum Steinkreis 🗿 ganz im Osten gerannt.',
      'Dort will er heute Nacht den großen Verwandlungs-Zauber machen.',
      'Aber für den Zauber braucht er 2 Mondsteine 🌙🌙. Ohne die ist das Zepter nur ein Stock!',
      'Einen Mondstein bewachen seine Kobolde in der alten Ruine im Nordosten.',
      'Den anderen hat ein Kobold-Dieb Müller Max geklaut. Hol dir zuerst die Mondsteine!',
    ],
  },
  {
    titel: () => 'Besiege die Wächter der <b>Ruine</b>: <b>' + anzahlTot(ruinenKobolde) + '/6</b> 🏛️',
    ort: () => ruinenKobolde.find(k => k.lebt)?.mesh.position,
    fertig: () => anzahlTot(ruinenKobolde) >= 6,
    belohnung: () => { neuerFund(ORTE.ruine.x + 2, ORTE.ruine.z + 3, 'mond'); nachricht('Da glitzert etwas in der Ruine! 🌙', 4000); },
  },
  {
    titel: 'Nimm den <b>Mondstein</b> aus der Ruine! 🌙',
    ort: () => liegenderFund('mond')?.mesh.position,
    fertig: () => mondsteine >= 1,
  },
  {
    titel: 'Reite zur <b>Windmühle</b> und sprich mit <b>Müller Max</b>. 🌬️', npc: 'max',
    text: [
      'Oh je, oh je, Herr Ritter! 😩',
      'Der Flinke Fips, ein frecher Kobold-Dieb, hat mir meinen Glücksstein geklaut – einen echten Mondstein!',
      'Er treibt sich noch hier bei der Mühle herum. Aber er ist sooo schnell!',
      'Zu Fuß kriegst du den nie. Nimm lieber dein Pferd! 🐴💨',
    ],
  },
  {
    titel: 'Fang den <b>Flinken Fips</b>! 🏃💨 (Tipp: mit dem Pferd)',
    start: () => { if (!fipsGefangen) koboldAuftauchen(fips); },
    ort: () => fips.lebt ? fips.mesh.position : liegenderFund('mond')?.mesh.position,
    fertig: () => mondsteine >= 2,
  },
  {
    titel: 'Stell den <b>Koboldkönig</b> im <b>Steinkreis</b> ganz im Osten! 👑🗿',
    start: () => { if (!koenigBesiegt) koboldAuftauchen(koenig); },
    ort: () => koenig.lebt ? koenig.mesh.position : liegenderFund('zepter')?.mesh.position,
    fertig: () => koenigBesiegt,
  },
  {
    titel: 'Heb das <b>Sternen-Zepter</b> auf! ✨',
    ort: () => liegenderFund('zepter')?.mesh.position,
    fertig: () => zepter,
  },
  {
    titel: 'Bring das Zepter zu <b>Königin Sisi</b> ins Dorf! 🏘️', npc: 'sisi',
    text: [
      'Roland! Du hast das Sternen-Zepter! ✨',
      'Jetzt kann der Koboldkönig niemanden mehr verwandeln. Das ganze Königreich ist gerettet! 🎉',
      'Alle sollen es hören: Ab heute ist Roland der Ritter des Sternen-Zepters! 🛡️⭐',
      'Und heute Abend feiern wir ein riesiges Fest im Dorf! 🎊🍰',
    ],
    belohnung: () => { fest = true; sounds.sieg(); ende(); },
  },
];
let schritt = 0;
const TEIL2 = auftraege.findIndex(a => a.npc === 'sisi');   // ab hier beginnt Teil 2

let auftragAlt = '';
function auftragZeigen() {
  const a = auftraege[schritt];
  const html = a ? '📜 ' + (typeof a.titel === 'function' ? a.titel() : a.titel) : '🎉 Alle Aufträge geschafft!';
  if (html !== auftragAlt) { auftragEl.innerHTML = html; auftragAlt = html; }
}
function naechsterAuftrag() {
  const a = auftraege[schritt];
  if (a.belohnung) a.belohnung();
  schritt++;
  if (schritt < auftraege.length) {
    if (auftraege[schritt].start) auftraege[schritt].start();
    sounds.auftrag();
    if (schritt === TEIL2) nachricht('📖 Teil 2: Die Jagd auf den Koboldkönig!', 4000);
    else if (!nachrichtEl.style.opacity || nachrichtEl.style.opacity === '0') nachricht('📜 Neuer Auftrag!');
  }
  auftragZeigen();
  speichern();
}
function auftragsZiel() {
  const a = auftraege[schritt];
  if (!a) return null;
  if (a.npc) return npcs[a.npc].pos;
  return a.ort ? a.ort() : null;
}
function naechsterPilz() {
  let best = null, bestD = Infinity;
  for (const p of pilze) {
    if (p.gefunden) continue;
    const d = p.mesh.position.distanceTo(roland.position);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

// =====================================================================
//  AKTIONEN
// =====================================================================
function aufAbsteigen() {
  if (!reitet) {
    if (roland.position.distanceTo(pferd.position) > 4) return;
    reitet = true;
    roland.position.x = pferd.position.x; roland.position.z = pferd.position.z;
    roland.rotation.y = pferd.rotation.y;
    pferd.position.set(0, 0, 0); pferd.rotation.y = 0;
    roland.add(pferd);
    figur.position.y = 1.55;
    beine[0].rotation.set(-0.3, 0, -0.5); beine[1].rotation.set(-0.3, 0, 0.5);
    sounds.wiehern();
    nachricht('Hü-hott! 🐴 (E zum Absteigen)');
  } else {
    reitet = false;
    roland.remove(pferd);
    pferd.position.set(roland.position.x, 0, roland.position.z);
    pferd.rotation.y = roland.rotation.y;
    szene.add(pferd);
    figur.position.y = 0;
    roland.position.y = 0;
    beine[0].rotation.set(0, 0, 0); beine[1].rotation.set(0, 0, 0);
    const seite = roland.rotation.y + Math.PI / 2;
    bewegen(roland, Math.sin(seite) * 2.2, Math.cos(seite) * 2.2, 0.7);
  }
}

function schaden() {
  if (unverwundbar > 0 || !laeuft) return;
  leben--;
  unverwundbar = 1.2;
  sounds.autsch();
  if (leben <= 0) ohnmacht();
}

// Wenn alle Herzen weg sind, wacht Roland im Dorf wieder auf
function ohnmacht() {
  if (reitet) aufAbsteigen();
  pferdInDenStall();
  roland.position.copy(START);
  roland.rotation.y = 0;
  kamera.position.set(START.x, 6, START.z - 10);
  leben = MAX_LEBEN;
  unverwundbar = 2;
  if (drache.lebt) { drache.hp = drache.maxHp; drache.mesh.position.copy(drache.start); }
  if (koenig.lebt) { koenig.hp = koenig.maxHp; koenig.mesh.position.copy(koenig.start); koenig.gesprochen = false; }
  for (const h of helfer) if (h.lebt) koboldWeg(h);
  for (const f of feuerbaelle) szene.remove(f.mesh);
  feuerbaelle.length = 0;
  nachricht('💫 Roland ist umgekippt … und wacht im Dorf wieder auf!', 4000);
}

function koboldTreffen(k, richtung) {
  k.hp--;
  sounds.treffer();
  if (k.hp <= 0) {
    k.lebt = false;
    besiegt++;
    if (k.beiTod) k.beiTod(k);
  } else {
    k.blink = 0.3;
    bewegen(k.mesh, richtung.x * 3, richtung.z * 3, 0.5 * k.groesse);
  }
}

function ende() {
  laeuft = false;
  spielstandLoeschen();
  const minuten = Math.round((performance.now() - startZeit) / 60000);
  setTimeout(() => {
    document.getElementById('endeTitel').textContent = '🎉 Gewonnen! 🎉';
    document.getElementById('endeText').innerHTML =
      'Königin Sisi ist frei und das Sternen-Zepter ist zurück! 👑✨<br>„Danke, tapferer Ritter Roland! Du bist der Held des Königreichs!“<br><br>' +
      '👺 Besiegte Kobolde: ' + besiegt + '<br>⏱️ Spielzeit: ' + minuten + ' Minuten';
    document.getElementById('ende').classList.remove('versteckt');
  }, 3500);
}

// =====================================================================
//  SPEICHERN 💾  (im Browser mit localStorage)
// =====================================================================
const SPEICHER_NAME = 'ritterRoland.spielstand2';
const speicherEl = document.getElementById('speicher');
let speicherTimer = 0;

function speichern() {
  if (!laeuft || dialog.offen) return;
  const stand = {
    schritt, leben, gefunden, pilzAnzahl, besiegt, torOffen, reitet,
    spielzeit: performance.now() - startZeit,
    roland: [roland.position.x, roland.position.z, roland.rotation.y],
    pferd: [pferd.position.x, pferd.position.z, pferd.rotation.y],
    pilze: pilze.map(p => p.gefunden),
    truhen: truhen.map(t => t.offen), maxLeben: MAX_LEBEN,
    toteKobolde: kobolde.slice(0, FESTE_KOBOLDE).map((k, i) => k.lebt ? -1 : i).filter(i => i >= 0),
    drache: drache.lebt,
    schluessel: schluessel.filter(s => !s.gefunden && s.typ).map(s => [s.mesh.position.x, s.mesh.position.z, s.typ]),
    mondsteine, zepter, fipsGefangen, koenigBesiegt,
    fundstuecke: fundstuecke.filter(f => !f.gefunden).map(f => [f.mesh.position.x, f.mesh.position.z, f.typ]),
  };
  try {
    localStorage.setItem(SPEICHER_NAME, JSON.stringify(stand));
    speicherEl.style.opacity = 1;
    setTimeout(() => speicherEl.style.opacity = 0, 1200);
  } catch (e) { /* Speichern geht nicht (z. B. privates Fenster) – dann eben nicht */ }
}

function spielstandLesen() {
  try { return JSON.parse(localStorage.getItem(SPEICHER_NAME)); } catch (e) { return null; }
}
function spielstandLoeschen() {
  try { localStorage.removeItem(SPEICHER_NAME); } catch (e) { }
}

function laden(stand) {
  ({ schritt, leben, gefunden, pilzAnzahl, besiegt } = stand);
  startZeit = performance.now() - (stand.spielzeit || 0);
  MAX_LEBEN = stand.maxLeben || 5;
  (stand.truhen || []).forEach((offen, i) => { if (offen) { truhen[i].offen = true; truhen[i].deckel.rotation.x = -1.9; } });
  // Gefundene Pilze wegräumen
  stand.pilze.forEach((weg, i) => { if (weg) { pilze[i].gefunden = true; szene.remove(pilze[i].mesh); } });
  // Besiegte Kobolde wegräumen (ohne dass sie nochmal Schlüssel fallen lassen)
  for (const i of stand.toteKobolde) {
    const k = kobolde[i];
    if (!k) continue;
    k.lebt = false; k.umfallen = 99;
    szene.remove(k.mesh);
  }
  // Drache schon besiegt?
  if (!stand.drache) {
    drache.lebt = false;
    drache.umfallen = Math.PI / 2;
    drache.mesh.rotation.z = Math.PI / 2;
  }
  // Schlüssel, die noch auf dem Boden liegen
  for (const [x, z, typ] of stand.schluessel) {
    const s = neuerSchluessel(x, z, typ);
    if (typ === 'hauptmann') hauptmannSchluessel = s;
  }
  // Burgtor schon offen?
  if (stand.torOffen) {
    torOffen = true;
    torHoch = 6.8; tor.position.y = 3.5 + torHoch;
    torHindernis.weg = true;
  }
  // Roland und das Pferd an ihren Platz stellen
  roland.position.set(stand.roland[0], 0, stand.roland[1]);
  roland.rotation.y = stand.roland[2];
  if (stand.reitet) {
    pferd.position.set(roland.position.x, 0, roland.position.z);
    pferd.rotation.y = roland.rotation.y;
    aufAbsteigen();
  } else {
    pferd.position.set(stand.pferd[0], 0, stand.pferd[1]);
    pferd.rotation.y = stand.pferd[2];
  }
  pferdHinweis = schritt > 1;
  // Teil 2
  mondsteine = stand.mondsteine || 0; zepter = !!stand.zepter;
  fipsGefangen = !!stand.fipsGefangen; koenigBesiegt = !!stand.koenigBesiegt;
  for (const [x, z, typ] of stand.fundstuecke || []) neuerFund(x, z, typ);
  if (schritt >= TEIL2) { gewonnen = true; siegZeit = -99; kaefig.position.y = 8; }
  if (schritt > TEIL2) sisiInsDorf();
  if (auftraege[schritt]?.start) auftraege[schritt].start();
  kamera.position.set(roland.position.x - Math.sin(roland.rotation.y) * 10, 6, roland.position.z - Math.cos(roland.rotation.y) * 10);
  auftragZeigen();
}

function spielStarten(stand) {
  audio = new (window.AudioContext || window.webkitAudioContext)();
  document.getElementById('start').classList.add('versteckt');
  startZeit = performance.now();
  if (stand) laden(stand);
  laeuft = true;
  nachricht(stand ? '💾 Willkommen zurück, Ritter Roland!' : '🏘️ Dorf Rolandsheim');
}

const gespeichert = spielstandLesen();
const weiterKnopf = document.getElementById('weiterKnopf');
const startKnopf = document.getElementById('startKnopf');
if (gespeichert) {
  weiterKnopf.classList.remove('versteckt');
  weiterKnopf.textContent = '💾 Weiterspielen (Auftrag ' + (gespeichert.schritt + 1) + ' von ' + auftraege.length + ')';
  startKnopf.textContent = 'Neues Spiel';
}
weiterKnopf.onclick = () => spielStarten(gespeichert);
startKnopf.onclick = () => {
  if (gespeichert && !confirm('Wirklich ganz von vorne anfangen? Dein gespeichertes Spiel wird gelöscht!')) return;
  spielstandLoeschen();
  spielStarten(null);
};

// Alle 5 Sekunden automatisch speichern – und wenn man die Seite schließt
setInterval(speichern, 5000);
addEventListener('pagehide', speichern);

// =====================================================================
//  MINI-KARTE 🗺️
// =====================================================================
const karte = document.getElementById('karte');
const kctx = karte.getContext('2d');
const KG = karte.width;
const aufKarte = (x, z) => [(x + WELT) / (2 * WELT) * KG, (z + WELT) / (2 * WELT) * KG];
const kartenBild = document.createElement('canvas');
kartenBild.width = kartenBild.height = KG;
{
  const c = kartenBild.getContext('2d');
  const s = KG / (2 * WELT);
  const kreis = (x, z, r, farbe) => { const [px, pz] = aufKarte(x, z); c.fillStyle = farbe; c.beginPath(); c.arc(px, pz, r * s, 0, Math.PI * 2); c.fill(); };
  c.fillStyle = '#3f7f2a'; c.fillRect(0, 0, KG, KG);
  c.strokeStyle = '#c8a165'; c.lineWidth = 2.5;
  for (const [x1, z1, x2, z2] of wege) { c.beginPath(); c.moveTo(...aufKarte(x1, z1)); c.lineTo(...aufKarte(x2, z2)); c.stroke(); }
  kreis(DORF.x, DORF.z, 30, '#a5d66f');
  kreis(SUMPF.x, SUMPF.z, 58, '#4b5320');
  kreis(SEE.x, SEE.z, SEE.r, '#2a7fd4'); kreis(SEE.x, SEE.z, SEE.insel, '#66bb44');
  c.fillStyle = '#e6c35c'; { const [fx, fz] = aufKarte(HOF.x - 27, HOF.z - 7); c.fillRect(fx, fz, 44 * s, 34 * s); }
  for (const k of kreise) if (k.r > 5) kreis(k.x, k.z, k.r, '#8a8a8a');
  kreis(TAL.x, TAL.z, 46, '#8d7b68');
  c.fillStyle = '#555'; { const [bx, bz] = aufKarte(BURG.x - 20, BURG.z - 20); c.fillRect(bx, bz, 40 * s, 40 * s); }
  c.font = '15px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [e, x, z] of [['🏘️', DORF.x, DORF.z], ['🌾', HOF.x, HOF.z], ['🧙‍♀️', SUMPF.x, SUMPF.z], ['🎣', 320, 75],
    ['🐉', TAL.x, TAL.z], ['⛏️', ZWERG.x, ZWERG.z], ['🏰', BURG.x, BURG.z],
    ['🌬️', ORTE.muehle.x, ORTE.muehle.z], ['🏛️', ORTE.ruine.x, ORTE.ruine.z], ['🗼', ORTE.turm.x, ORTE.turm.z], ['🗿', ORTE.steine.x, ORTE.steine.z]]) c.fillText(e, ...aufKarte(x, z));
}
function karteZeichnen(zeit) {
  kctx.drawImage(kartenBild, 0, 0);
  // Pilze zeigen, wenn wir sie suchen
  if (schritt === 6) {
    kctx.fillStyle = '#ff5252';
    for (const p of pilze) if (!p.gefunden) { const [x, z] = aufKarte(p.mesh.position.x, p.mesh.position.z); kctx.beginPath(); kctx.arc(x, z, 3, 0, 7); kctx.fill(); }
  }
  // Pferd (wenn es irgendwo wartet)
  kctx.textAlign = 'center'; kctx.textBaseline = 'middle';
  if (!reitet) { const [x, z] = aufKarte(pferd.position.x, pferd.position.z); kctx.font = '12px system-ui'; kctx.fillText('🐴', x, z); }
  // Ziel des Auftrags (blinkender Stern)
  const ziel = auftragsZiel();
  if (ziel) {
    const [x, z] = aufKarte(ziel.x, ziel.z);
    kctx.font = (16 + Math.sin(zeit * 6) * 3) + 'px system-ui'; kctx.textAlign = 'center'; kctx.textBaseline = 'middle';
    kctx.fillText('⭐', x, z);
  }
  // Roland als Pfeil
  const [rx, rz] = aufKarte(roland.position.x, roland.position.z);
  const w = roland.rotation.y;
  kctx.save();
  kctx.translate(rx, rz);
  kctx.rotate(-w);
  kctx.fillStyle = '#fff'; kctx.strokeStyle = '#000'; kctx.lineWidth = 1.5;
  kctx.beginPath(); kctx.moveTo(0, 7); kctx.lineTo(-5, -5); kctx.lineTo(5, -5); kctx.closePath();
  kctx.fill(); kctx.stroke();
  kctx.restore();
}

// =====================================================================
//  SPIELSCHLEIFE
// =====================================================================
const uhr = new THREE.Clock();
let laufPhase = 0;
const kameraZiel = new THREE.Vector3();
const tmp = new THREE.Vector3();

function spielLogik(dt, zeit) {
  // --- Pferd: auf- und absteigen ---
  if (tasten.pferd && !pferdTasteVorher) aufAbsteigen();
  pferdTasteVorher = !!tasten.pferd;
  if (!reitet && !pferdHinweis && roland.position.distanceTo(pferd.position) < 4) {
    pferdHinweis = true;
    nachricht('Drücke E (oder 🐴), um aufs Pferd zu steigen!');
  }

  // --- Roland bewegen ---
  const drehTempo = reitet ? 2.4 : 2.8, laufTempo = reitet ? 28 : 10;
  if (tasten.links) roland.rotation.y += drehTempo * dt;
  if (tasten.rechts) roland.rotation.y -= drehTempo * dt;
  let vor = 0;
  if (tasten.vor) vor = 1;
  if (tasten.zurueck) vor = -0.6;
  const dx = Math.sin(roland.rotation.y) * vor * laufTempo * dt;
  const dz = Math.cos(roland.rotation.y) * vor * laufTempo * dt;
  bewegen(roland, dx, dz, reitet ? 1.3 : 0.7);

  // Nicht durch den Drachen hindurchlaufen
  if (drache.lebt) {
    tmp.subVectors(roland.position, drache.mesh.position); tmp.y = 0;
    if (tmp.length() < 5) { tmp.setLength(5 - tmp.length()); bewegen(roland, tmp.x, tmp.z, 0.7); }
  }

  if (vor !== 0) laufPhase += dt * (reitet ? 14 : 10); else laufPhase *= 0.8;
  if (reitet) {
    pferdeBeine[0].rotation.x = Math.sin(laufPhase) * 0.5;
    pferdeBeine[1].rotation.x = Math.sin(laufPhase + 0.5) * 0.5;
    pferdeBeine[2].rotation.x = -Math.sin(laufPhase) * 0.5;
    pferdeBeine[3].rotation.x = -Math.sin(laufPhase + 0.5) * 0.5;
    roland.position.y = Math.abs(Math.sin(laufPhase)) * 0.3;
    schweif.rotation.x = -0.3 - Math.abs(Math.sin(laufPhase)) * 0.5;
  } else {
    roland.position.y = 0;
    beine[0].rotation.x = Math.sin(laufPhase) * 0.6;
    beine[1].rotation.x = -Math.sin(laufPhase) * 0.6;
  }
  armLinks.rotation.x = reitet ? -0.5 : -beine[0].rotation.x * 0.7;   // linker Arm schwingt mit

  // --- Schwert schwingen ---
  if (tasten.schlag && schlagZeit <= 0) {
    schlagZeit = 0.35; schlagGetroffen = false;
    sounds.schwung();
  }
  if (schlagZeit > 0) {
    schlagZeit -= dt;
    const p = 1 - schlagZeit / 0.35;
    schulter.rotation.x = -2.8 + p * 2.5;
    schulter.rotation.y = Math.sin(p * Math.PI) * -0.8;
    if (!schlagGetroffen && p > 0.4) {
      schlagGetroffen = true;
      const vorne = new THREE.Vector3(Math.sin(roland.rotation.y), 0, Math.cos(roland.rotation.y));
      for (const k of kobolde) {
        if (!k.lebt) continue;
        const zuKobold = k.mesh.position.clone().sub(roland.position); zuKobold.y = 0;
        const reichweite = 3.3 + (k.groesse - 1) * 1.2 + (reitet ? 0.8 : 0);
        if (zuKobold.length() < reichweite && zuKobold.normalize().dot(vorne) > 0.3) koboldTreffen(k, zuKobold);
      }
      // Den Drachen treffen
      if (drache.lebt) {
        const zuDrache = drache.mesh.position.clone().sub(roland.position); zuDrache.y = 0;
        if (zuDrache.length() < 8.5 && zuDrache.normalize().dot(vorne) > 0.2) {
          drache.hp--;
          drache.blink = 0.3;
          sounds.treffer();
          if (drache.hp > 0) dracheTon('aua');
          if (drache.hp <= 0) {
            drache.lebt = false;
            dracheTon('besiegt');
            nachricht('Der Drache ist besiegt! 🐉💫 Hol dir den Schlüssel!');
            neuerSchluessel(drache.mesh.position.x + 6, drache.mesh.position.z, 'drache');
            for (const f of feuerbaelle) szene.remove(f.mesh);
            feuerbaelle.length = 0;
          }
        }
      }
    }
  } else {
    schulter.rotation.x += (-0.5 - schulter.rotation.x) * 0.2;
    schulter.rotation.y *= 0.8;
  }

  // --- Zauberpilze sammeln ---
  for (const p of pilze) {
    if (p.gefunden) continue;
    if (Math.hypot(p.mesh.position.x - roland.position.x, p.mesh.position.z - roland.position.z) < 2.6) {
      p.gefunden = true;
      szene.remove(p.mesh);
      pilzAnzahl++;
      sounds.pilz();
      nachricht('Zauberpilz! 🍄 ' + pilzAnzahl + '/5');
    }
  }

  // --- Schlüssel einsammeln ---
  for (const s of schluessel) {
    if (s.gefunden) continue;
    if (Math.hypot(s.mesh.position.x - roland.position.x, s.mesh.position.z - roland.position.z) < 3) {
      s.gefunden = true;
      szene.remove(s.mesh);
      gefunden++;
      sounds.schluessel();
      nachricht('Goldener Schlüssel! 🔑 ' + gefunden + '/3');
    }
  }

  // --- Mondsteine und Zepter einsammeln ---
  for (const f of fundstuecke) {
    if (f.gefunden) continue;
    if (Math.hypot(f.mesh.position.x - roland.position.x, f.mesh.position.z - roland.position.z) < 3) {
      f.gefunden = true;
      szene.remove(f.mesh);
      if (f.typ === 'mond') { mondsteine++; sounds.schluessel(); nachricht('Mondstein! 🌙 ' + mondsteine + '/2'); }
      else { zepter = true; sounds.sieg(); nachricht('Das Sternen-Zepter! ✨ Bring es zu Königin Sisi!', 4000); }
    }
  }

  // --- Schatztruhen öffnen ---
  for (const t of truhen) {
    if (t.offen) continue;
    if (Math.hypot(t.mesh.position.x - roland.position.x, t.mesh.position.z - roland.position.z) < 3.2) {
      t.offen = true;
      MAX_LEBEN++;
      leben = MAX_LEBEN;
      sounds.sieg();
      nachricht('📦 Schatztruhe! Du hast jetzt ' + MAX_LEBEN + ' Herzen! ❤️', 4000);
      speichern();
    }
  }

  // --- Brunnen heilt ---
  heilPause -= dt;
  if (leben < MAX_LEBEN && heilPause <= 0 && Math.hypot(roland.position.x - DORF.x, roland.position.z - DORF.z) < 6.5) {
    leben = MAX_LEBEN;
    heilPause = 2;
    trinkTon.currentTime = 0; trinkTon.play().catch(() => {});
    nachricht('Das Brunnenwasser heilt dich! 💧❤️');
  }

  // --- Burgtor ---
  if (!torOffen && roland.position.distanceTo(tor.position) < 9) {
    if (gefunden >= 3) {
      torOffen = true;
      sounds.tor();
      nachricht('Klick, klick, klick! Das Tor geht auf! 🏰');
      torHindernis.weg = true;
    } else if (Math.random() < 0.01) {
      nachricht('Das Tor ist verschlossen. Du brauchst 3 Schlüssel! 🔒');
    }
  }

  // --- Kobolde ---
  for (const k of kobolde) {
    if (!k.lebt) continue;
    const m = k.mesh;
    const zuRoland = roland.position.clone().sub(m.position); zuRoland.y = 0;
    const abstand = zuRoland.length();
    if (abstand > 90) continue; // weit weg: schlafen 💤
    let ziel;
    if (k.flieht && abstand < k.jagdRadius) {   // Fips rennt weg!
      if (!k.gesprochen) { k.gesprochen = true; nachricht('Fips: „Hihi! Fang mich doch, du lahme Blechbüchse!“ 🏃💨', 4000); }
      ziel = zuRoland.clone().negate().normalize();
      const heim = k.start.clone().sub(m.position); heim.y = 0;
      if (heim.length() > 16) ziel.add(heim.normalize().multiplyScalar(1.3)).normalize();   // auf der Wiese bei der Mühle bleiben
      // Ist da ein Baum im Weg? Dann schlau seitlich ausweichen
      for (const w of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]) {
        const c = Math.cos(w), sn = Math.sin(w), rx = ziel.x * c - ziel.z * sn, rz = ziel.x * sn + ziel.z * c;
        if (!stoesst(m.position.x + rx * 1.5, m.position.z + rz * 1.5, 0.5 * k.groesse)) { ziel.set(rx, 0, rz); break; }
      }
    } else if (abstand < k.jagdRadius) {
      ziel = zuRoland.clone();
    } else {
      k.zufallsWinkel += (Math.random() - 0.5) * dt * 3;
      ziel = new THREE.Vector3(Math.sin(k.zufallsWinkel), 0, Math.cos(k.zufallsWinkel));
      if (m.position.distanceTo(k.start) > 10) ziel = k.start.clone().sub(m.position);
    }
    ziel.y = 0;
    if (ziel.length() > 0.01) {
      ziel.normalize();
      const tempo = abstand < k.jagdRadius ? k.tempo : 2;
      if (abstand > 1.5 * k.groesse || k.flieht) bewegen(m, ziel.x * tempo * dt, ziel.z * tempo * dt, 0.5 * k.groesse);
      m.rotation.y = Math.atan2(ziel.x, ziel.z);
    }
    m.position.y = Math.abs(Math.sin(zeit * 10 + k.zufallsWinkel)) * 0.2;

    k.schlagPause -= dt;
    k.trampelPause -= dt;
    // Im Galopp werden Kobolde umgeritten!
    if (reitet && vor > 0 && abstand < 2.2 * k.groesse && k.trampelPause <= 0) {
      k.trampelPause = 0.6;
      sounds.trampel();
      koboldTreffen(k, zuRoland.clone().normalize().negate());
      continue;
    }
    // Der Koboldkönig ruft Helfer
    if (k.istKoenig && abstand < 35) {
      if (!k.gesprochen) { k.gesprochen = true; sounds.brüllen(); nachricht('Koboldkönig: „DU schon wieder?! Wachen, packt ihn!“ 👑😠', 4000); }
      k.rufPause -= dt;
      if (k.rufPause <= 0 && helfer.filter(h => h.lebt).length < 4) {
        k.rufPause = 7;
        for (let i = 0; i < 2; i++) helfer.push(neuerKobold(m.position.x + (Math.random() - 0.5) * 10, m.position.z + (Math.random() - 0.5) * 10, { jagd: 40 }));
        nachricht('Der König ruft Hilfe! 📯', 2000);
      }
    }
    if (!k.flieht && abstand < 1.8 * k.groesse && k.schlagPause <= 0 && unverwundbar <= 0) {
      k.schlagPause = 1;
      k.hau = HAU_DAUER;
      schaden();
      const stoss = zuRoland.clone().normalize().multiplyScalar(2.5);
      bewegen(roland, stoss.x, stoss.z, 0.7);
    }
  }

  // --- Der Drache ---
  if (drache.lebt) {
    const d = drache.mesh;
    const zuRoland = roland.position.clone().sub(d.position); zuRoland.y = 0;
    const abstand = zuRoland.length();
    const warAktiv = drache.aktiv;
    drache.aktiv = abstand < 60;
    if (drache.aktiv && !warAktiv) { dracheTon('bruellen'); nachricht('ROAAAR! 🐉🔥'); }
    if (drache.aktiv) {
      // Zum Ritter drehen
      const zielWinkel = Math.atan2(zuRoland.x, zuRoland.z);
      let diff = zielWinkel - d.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      d.rotation.y += diff * Math.min(1, dt * 2);
      // Langsam näher kommen, aber im Tal bleiben
      if (abstand > 9) {
        const r = zuRoland.clone().normalize().multiplyScalar(4 * dt);
        if (d.position.clone().add(r).distanceTo(drache.start) < 38) d.position.add(r);
      }
      // Feuer spucken!
      drache.schussPause -= dt;
      if (drache.schussPause <= 0 && abstand < 50) {
        drache.schussPause = drache.hp > 6 ? 2.4 : 1.5;
        const start = drache.kopf.getWorldPosition(new THREE.Vector3());
        const ziel = new THREE.Vector3(roland.position.x, 1.8 + figur.position.y, roland.position.z);
        const mesh = new THREE.Mesh(feuerGeo, feuerMat);
        mesh.position.copy(start);
        szene.add(mesh);
        feuerbaelle.push({ mesh, tempo: ziel.sub(start).normalize().multiplyScalar(22), zeit: 4 });
        dracheTon('feuer');
        drache.kiefer.rotation.x = 0.6;
      }
      // Beißen, wenn man zu nah ist
      drache.beissPause -= dt;
      if (abstand < 7 && drache.beissPause <= 0) { drache.beissPause = 1.3; schaden(); drache.kiefer.rotation.x = 0.6; }
    }
  }

  // --- Feuerbälle fliegen ---
  for (let i = feuerbaelle.length - 1; i >= 0; i--) {
    const f = feuerbaelle[i];
    f.mesh.position.addScaledVector(f.tempo, dt);
    f.zeit -= dt;
    f.mesh.scale.setScalar(1 + Math.sin(zeit * 30) * 0.15);
    tmp.set(roland.position.x, 1.8 + figur.position.y, roland.position.z);
    const treffer = f.mesh.position.distanceTo(tmp) < (reitet ? 2.3 : 1.8);
    if (treffer) schaden();
    if (treffer || f.zeit <= 0 || f.mesh.position.y < 0.2) {
      szene.remove(f.mesh);
      feuerbaelle.splice(i, 1);
    }
  }

  // --- Sisi befreien ---
  if (torOffen && !gewonnen && roland.position.distanceTo(sisi.position) < 4.5) {
    gewonnen = true;
    siegZeit = zeit;
    sounds.sieg();
    nachricht('Königin Sisi ist frei! 🎉👑', 5000);
  }

  // --- Leute: Gespräche & Auftrag prüfen ---
  const a = auftraege[schritt];
  for (const id in npcs) {
    const n = npcs[id];
    const ab = n.pos.distanceTo(roland.position);
    if (ab < 15) n.mesh.rotation.y = Math.atan2(roland.position.x - n.pos.x, roland.position.z - n.pos.z);
    if (ab < 5) {
      if (a && a.npc === id) {
        dialogOeffnen(n.name, a.text, naechsterAuftrag);
        return;
      } else if (zeit - n.zuletzt > 12) {
        n.zuletzt = zeit;
        nachricht(n.name + ': „' + n.sonst + '“');
      }
    }
  }
  if (a && !a.npc && a.fertig()) naechsterAuftrag();
  else if (a && typeof a.titel === 'function') auftragZeigen();

  // --- Neues Gebiet? ---
  const g = gebiete.find(g => Math.hypot(roland.position.x - g.x, roland.position.z - g.z) < g.r);
  const name = g ? g.name : '🌲 Großer Wald';
  if (name !== aktuellesGebiet) {
    if (aktuellesGebiet) nachricht(name);
    aktuellesGebiet = name;
  }
}

function schleife() {
  requestAnimationFrame(schleife);
  const dt = Math.min(uhr.getDelta(), 0.05);
  const zeit = uhr.elapsedTime;

  if (laeuft && !dialog.offen) spielLogik(dt, zeit);

  // Umgefallene Kobolde verschwinden, getroffene blinken
  for (const k of kobolde) {
    koboldLaufen(k, dt);
    if (!k.lebt && k.mesh.parent) {
      k.umfallen += dt * 4;
      k.mesh.rotation.x = Math.min(k.umfallen, Math.PI / 2);
      k.mesh.position.y = 0;
      k.mesh.visible = true;
      if (k.umfallen > 4) szene.remove(k.mesh);
    } else if (k.blink > 0) {
      k.blink -= dt;
      k.mesh.visible = Math.floor(k.blink * 20) % 2 === 0;
    } else k.mesh.visible = k.mesh.position.distanceTo(roland.position) < 150;   // weit weg nicht zeichnen (ruckelt sonst)
  }

  // Drache: Flügel schlagen, blinken, umfallen
  if (drache.lebt) {
    const f = Math.sin(zeit * (drache.aktiv ? 6 : 2)) * 0.5;
    drache.fluegel[0].rotation.z = -f; drache.fluegel[1].rotation.z = f;
    drache.kiefer.rotation.x *= 0.92;
    if (drache.modell) drache.modell.scale.y = drache.modell.scale.x * (1 + Math.sin(zeit * (drache.aktiv ? 6 : 2)) * 0.03);   // atmen
    if (drache.blink > 0) { drache.blink -= dt; drache.mesh.visible = Math.floor(drache.blink * 20) % 2 === 0; }
    else drache.mesh.visible = true;
  } else if (drache.umfallen < Math.PI / 2) {
    drache.mesh.visible = true;
    drache.umfallen += dt * 1.5;
    drache.mesh.rotation.z = Math.min(drache.umfallen, Math.PI / 2);
  }

  // Roland blinkt, wenn er getroffen wurde
  if (unverwundbar > 0) {
    unverwundbar -= dt;
    roland.visible = Math.floor(unverwundbar * 10) % 2 === 0;
  } else roland.visible = true;

  // Schlüssel und Pilze drehen sich und schweben
  for (const s of schluessel) if (!s.gefunden) { s.mesh.rotation.y += dt * 2; s.mesh.position.y = 1.8 + Math.sin(zeit * 3) * 0.3; }
  for (const p of pilze) if (!p.gefunden) p.mesh.position.y = Math.abs(Math.sin(zeit * 2)) * 0.3;

  // Tor fährt hoch
  if (torOffen && torHoch < 6.8) { torHoch += dt * 2; tor.position.y = 3.5 + torHoch; }

  // Sieg: Käfig hebt sich, Sisi hüpft vor Freude
  if (gewonnen) {
    kaefig.position.y = Math.min(kaefig.position.y + dt * 3, 8);
    sisi.position.y = zeit - siegZeit < 4 || fest ? Math.abs(Math.sin((zeit - siegZeit) * 6)) * 0.8 : 0;   // Freudensprünge
    sisi.lookAt(roland.position.x, 0, roland.position.z);
  } else {
    sisi.rotation.y = Math.sin(zeit) * 0.5;
  }

  fahne.rotation.y = Math.sin(zeit * 2) * 0.2;
  // Großes Fest: alle Leute hüpfen vor Freude
  if (fest) for (const id in npcs) if (id !== 'sisi') npcs[id].mesh.position.y = Math.abs(Math.sin(zeit * 5 + id.length)) * 0.7;
  for (const f of fundstuecke) if (!f.gefunden) { f.mesh.rotation.y += dt * 2; f.mesh.position.y = 1.8 + Math.sin(zeit * 3) * 0.3; }
  muehlenRad.rotation.z += dt * 0.8;
  for (const t of truhen) if (t.offen && t.deckel.rotation.x > -1.9) t.deckel.rotation.x -= dt * 4;
  suppe.material.color.setHSL(0.28, 1, 0.45 + Math.sin(zeit * 4) * 0.1);
  if (!reitet) { schweif.rotation.z = Math.sin(zeit * 2) * 0.4; pKopf.position.y = 3.3 + Math.sin(zeit) * 0.05; }

  // --- Wegweiser: Lichtstrahl & Pfeil zum Ziel ---
  const ziel = laeuft ? auftragsZiel() : null;
  if (ziel) {
    strahl.visible = true;
    strahl.position.set(ziel.x, 70, ziel.z);
    strahl.material.opacity = 0.25 + Math.sin(zeit * 3) * 0.1;
    const entfernung = Math.hypot(ziel.x - roland.position.x, ziel.z - roland.position.z);
    pfeil.visible = entfernung > 15;
    pfeil.position.set(roland.position.x, roland.position.y + figur.position.y + 4.6 + Math.sin(zeit * 4) * 0.15, roland.position.z);
    pfeil.lookAt(ziel.x, pfeil.position.y, ziel.z);
  } else {
    strahl.visible = pfeil.visible = false;
  }

  // --- Kamera folgt Roland von hinten ---
  const kAbstand = reitet ? 13 : 10, kHoehe = reitet ? 8 : 6;
  kameraZiel.set(
    roland.position.x - Math.sin(roland.rotation.y) * kAbstand,
    kHoehe,
    roland.position.z - Math.cos(roland.rotation.y) * kAbstand);
  kamera.position.lerp(kameraZiel, laeuft || gewonnen ? 0.08 : 1);
  kamera.lookAt(roland.position.x, roland.position.y + (reitet ? 3 : 2), roland.position.z);

  // Schatten-Licht wandert mit
  sonne.position.set(roland.position.x + 30, 60, roland.position.z + 20);
  sonne.target.position.copy(roland.position);

  hudZeigen();
  karteZeichnen(zeit);
  renderer.render(szene, kamera);
}

auftragZeigen();
schleife();
