// figuren.js – Aussehen: Skins, Waffen, Truhen. Alles aus einfachen Formen gebaut.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Baut ein farbiges Teil. art: box [b,h,t] | ball [r] | zyl [rOben,rUnten,h] | kegel [r,h]
export function teil(art, m, p, farbe, dreh) {
  let g = art === 'bogen' ? new THREE.CylinderGeometry(m[0], m[0], m[1], 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2) // halbe Rolle
    : art === 'box' ? new THREE.BoxGeometry(...m) : art === 'plusch' ? new THREE.IcosahedronGeometry(m[0], 2) : art === 'ball' ? new THREE.IcosahedronGeometry(m[0], m[0] < .13 ? 0 : 1)
    : art === 'zyl' ? new THREE.CylinderGeometry(m[0], m[1], m[2], 10) : art === 'halm' ? new THREE.ConeGeometry(m[0], m[1], 3, 1, true) : new THREE.ConeGeometry(m[0], m[1], 9);
  if (g.index) g = g.toNonIndexed();
  g.deleteAttribute('uv');
  if (dreh) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...dreh)));
  g.translate(...p);
  const c = new THREE.Color(farbe), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
export const verschmelze = l => mergeGeometries(l);
export const farbMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const netz = l => { const m = new THREE.Mesh(verschmelze(l), farbMat); m.castShadow = true; return m; };

// ---------- Skins (level = ab welchem Level man ihn hat) ----------
export const SKINS = [
  { name: 'Käpt\'n Kapuze', level: 1, haut: 0xf2c199, hemd: 0x3a86ff, hose: 0x2b2d42, kopf: 'kapuze' },
  { name: 'Pixel-Pia', level: 1, haut: 0xc68642, hemd: 0xff006e, hose: 0x3c1874, kopf: 'zopf' },
  { name: 'Captain Gurke', level: 1, haut: 0x6ab04c, hemd: 0xf6e58d, hose: 0x3b7a2a, kopf: 'gurke' },
  { name: 'Toast-Toni', level: 2, haut: 0xe0a458, hemd: 0xffffff, hose: 0xc1121f, kopf: 'toast' },
  { name: 'Robo-Rudi', level: 3, haut: 0xaab7c4, hemd: 0x5c677d, hose: 0x33415c, kopf: 'robo' },
  { name: 'Ninja Nudel', level: 4, haut: 0xf2c199, hemd: 0x22223b, hose: 0x11111d, kopf: 'ninja' },
  { name: 'Hai-Kai', level: 5, haut: 0x5fa8d3, hemd: 0x5fa8d3, hose: 0x3d7ea6, kopf: 'hai' },
  { name: 'Astro-Alma', level: 6, haut: 0x8d5524, hemd: 0xf1f1f1, hose: 0xdadada, kopf: 'astro' },
  { name: 'Ritter Blech', level: 8, haut: 0xc0c7cf, hemd: 0x9aa5b1, hose: 0x7b8794, kopf: 'ritter' },
  { name: 'Goldkrone', level: 10, haut: 0xffd23f, hemd: 0xffb703, hose: 0x9d4edd, kopf: 'krone' },
  // Aus dem Battle Pass (siehe pass.js)
  { name: 'Frosch-Fritz', haut: 0x5fbf3f, hemd: 0xffd166, hose: 0x2a7f62, kopf: 'frosch' },
  { name: 'Kürbis-Karl', haut: 0xf77f00, hemd: 0x2d2a32, hose: 0x5a3d1e, kopf: 'kuerbis' },
  { name: 'Pinguin-Paul', haut: 0x22283a, hemd: 0x22283a, hose: 0xf4a300, kopf: 'pinguin' },
  { name: 'Alien-Ali', haut: 0x9bf06b, hemd: 0x6c4cd6, hose: 0x2f2a55, kopf: 'alien' },
  { name: 'Zauberer Zack', haut: 0xf2c199, hemd: 0x4527a0, hose: 0x311b72, kopf: 'zauberer' },
  { name: 'Drachen-Dora', haut: 0xd62839, hemd: 0xa4161a, hose: 0x5c0f14, kopf: 'drache' },
  // Aus dem Laden (preis in Talern)
  { name: 'Koch Kalle', preis: 120, haut: 0xc68642, hemd: 0xffffff, hose: 0x444b5a, kopf: 'koch' },
  { name: 'Panda-Pam', preis: 180, haut: 0xffffff, hemd: 0x2b2b33, hose: 0x2b2b33, kopf: 'panda' },
  { name: 'Pizza-Pete', preis: 240, haut: 0xffcf5c, hemd: 0xc1272d, hose: 0x3f8f35, kopf: 'pizza' },
  { name: 'Einhorn-Ella', preis: 350, haut: 0xffffff, hemd: 0xff8fc7, hose: 0xb388eb, kopf: 'einhorn' },
];

const dreh90 = [Math.PI / 2, 0, 0];
function kopfTeile(s) {
  const augen = (f = 0x111111, z = -.215) => [-1, 1].flatMap(q => [teil('box', [.11, .12, .02], [q * .1, .25, z + .008], 0xffffff), teil('box', [.06, .09, .02], [q * .09, .24, z - .006], f), teil('box', [.022, .025, .02], [q * .09 + .015, .27, z - .012], 0xffffff), teil('box', [.13, .025, .025], [q * .1, .335, z], 0x3b2a20, [0, 0, q * -.15])]).concat(teil('box', [.13, .025, .02], [.01, .11, z + .008], 0x7a3b2e));
  const k = (f = s.haut) => teil('box', [.42, .42, .4], [0, .22, 0], f);
  switch (s.kopf) {
    case 'kapuze': return [k(), ...augen(), teil('box', [.5, .16, .48], [0, .42, .02], s.hemd), teil('box', [.5, .44, .14], [0, .24, .2], s.hemd), teil('box', [.06, .4, .4], [-.23, .24, .04], s.hemd), teil('box', [.06, .4, .4], [.23, .24, .04], s.hemd)];
    case 'zopf': return [k(), ...augen(), teil('box', [.48, .14, .46], [0, .44, .02], 0xffbe0b), teil('ball', [.16], [-.32, .36, .06], 0xffbe0b), teil('ball', [.16], [.32, .36, .06], 0xffbe0b)];
    case 'gurke': return [teil('zyl', [.22, .25, .72], [0, .34, 0], s.haut), teil('ball', [.22], [0, .7, 0], s.haut), ...augen(0x111111, -.25), teil('box', [.4, .07, .06], [0, .37, -.23], 0x223311), teil('zyl', [.27, .27, .06], [0, .6, 0], 0xffffff), teil('zyl', [.24, .22, .16], [0, .72, 0], 0x1d3557)];
    case 'toast': return [teil('box', [.62, .56, .2], [0, .28, 0], 0xa5672c), teil('box', [.54, .48, .22], [0, .28, 0], 0xf0c987), ...augen(0x111111, -.12), teil('box', [.2, .16, .06], [.1, .46, -.1], 0xffe45e)];
    case 'robo': return [k(), teil('box', [.36, .12, .04], [0, .26, -.2], 0x00f5d4), teil('zyl', [.02, .02, .2], [0, .52, 0], 0x555555), teil('ball', [.06], [0, .64, 0], 0xff0054), teil('box', [.08, .16, .16], [-.25, .22, 0], 0x555555), teil('box', [.08, .16, .16], [.25, .22, 0], 0x555555)];
    case 'ninja': return [k(0x22223b), teil('box', [.38, .13, .04], [0, .25, -.195], s.haut), ...augen(0x111111, -.222), teil('box', [.45, .08, .43], [0, .37, 0], 0xe63946), teil('box', [.07, .06, .34], [.12, .33, .32], 0xe63946)];
    case 'hai': return [teil('box', [.5, .5, .5], [0, .26, .03], s.haut), teil('box', [.36, .3, .04], [0, .2, -.23], 0xf2c199), ...augen(0x111111, -.255), teil('kegel', [.16, .34], [0, .62, .1], s.haut, [.4, 0, 0]), ...[-.15, -.05, .05, .15].map(x => teil('kegel', [.045, .1], [x, .37, -.24], 0xffffff, [Math.PI, 0, 0]))];
    case 'astro': return [teil('ball', [.33], [0, .26, 0], 0xffffff), teil('box', [.4, .26, .12], [0, .27, -.25], 0xffb703), teil('box', [.42, .06, .1], [0, .43, -.24], 0xcfd8dc)];
    case 'ritter': return [k(), teil('box', [.46, .2, .44], [0, .38, 0], s.hemd), teil('box', [.32, .05, .04], [0, .25, -.2], 0x111111), teil('box', [.05, .22, .42], [0, .56, .02], 0xe63946)];
    case 'frosch': return [k(), teil('box', [.36, .035, .02], [0, .1, -.205], 0x2a5c1d), ...[-1, 1].flatMap(x => [teil('ball', [.13], [x * .14, .47, -.08], s.haut), teil('ball', [.09], [x * .14, .48, -.15], 0xffffff), teil('ball', [.045], [x * .14, .48, -.225], 0x111111), teil('box', [.07, .04, .02], [x * .15, .16, -.205], 0xff9fae)])];
    case 'kuerbis': return [teil('ball', [.32], [0, .27, 0], s.haut), ...[-1, 0, 1].map(x => teil('box', [.13, .5, .56], [x * .17, .27, 0], x ? 0xe56f00 : 0xff9225)), teil('zyl', [.04, .06, .16], [0, .58, 0], 0x4f7a28, [.2, 0, .2]), teil('kegel', [.08, .12], [-.12, .34, -.28], 0xffe14d), teil('kegel', [.08, .12], [.12, .34, -.28], 0xffe14d), teil('box', [.32, .07, .04], [0, .15, -.28], 0xffe14d), teil('box', [.05, .045, .05], [-.06, .17, -.285], 0xe56f00), teil('box', [.05, .045, .05], [.08, .13, -.285], 0xe56f00)];
    case 'pinguin': return [k(), teil('box', [.36, .28, .02], [0, .17, -.2], 0xffffff), ...augen(0x111111, -.225), teil('kegel', [.08, .2], [0, .15, -.3], 0xf4a300, [-Math.PI / 2, 0, 0]), teil('box', [.5, .1, .48], [0, .02, 0], 0xe63946), teil('box', [.1, .26, .05], [.15, -.12, -.24], 0xe63946)];
    case 'alien': return [teil('ball', [.31], [0, .36, .02], s.haut), teil('box', [.24, .2, .24], [0, .1, 0], s.haut), ...[-1, 1].flatMap(x => [teil('box', [.13, .19, .05], [x * .13, .33, -.26], 0x14141f, [0, 0, x * -.35]), teil('box', [.035, .05, .02], [x * .11, .38, -.29], 0xffffff), teil('zyl', [.015, .015, .24], [x * .13, .72, 0], s.haut, [0, 0, x * -.35]), teil('ball', [.055], [x * .17, .85, 0], 0xff5d8f)]), teil('box', [.1, .025, .02], [0, .1, -.13], 0x3b7a2a)];
    case 'zauberer': return [k(), ...augen(), teil('zyl', [.42, .42, .04], [0, .43, 0], 0x311b72), teil('kegel', [.27, .7], [0, .78, .03], s.hemd, [.12, 0, 0]), teil('zyl', [.265, .28, .07], [0, .48, 0], 0xffd23f), ...[[.1, .66], [-.09, .75], [.02, .92]].map(([x, y]) => teil('ball', [.035], [x, y, -.16 + (y - .66) * .28], 0xffe98a)), teil('box', [.36, .3, .08], [0, -.02, -.2], 0xffffff), teil('kegel', [.14, .26], [0, -.25, -.2], 0xffffff, [Math.PI, 0, 0])];
    case 'drache': return [k(), ...augen(0xffd23f), teil('box', [.3, .16, .2], [0, .1, -.27], 0xe5484d), ...[-1, 1].flatMap(x => [teil('ball', [.025], [x * .08, .16, -.38], 0x3a0509), teil('kegel', [.07, .34], [x * .17, .56, .08], 0xffd23f, [.5, 0, x * -.25]), teil('kegel', [.03, .08], [x * .1, .01, -.35], 0xffffff, [Math.PI, 0, 0]), teil('kegel', [.1, .24], [x * .28, .3, .06], 0xa4161a, [0, 0, x * -1.3])]), ...[0, 1, 2].map(i => teil('kegel', [.06, .16], [0, .47 - i * .13, .1 + i * .07], 0xffd23f, [.6 + i * .4, 0, 0]))];
    case 'koch': return [k(), ...augen(), teil('box', [.2, .05, .04], [0, .15, -.215], 0x2b1a10), teil('zyl', [.23, .22, .2], [0, .5, 0], 0xffffff), teil('ball', [.2], [-.12, .68, 0], 0xffffff), teil('ball', [.2], [.12, .68, .04], 0xf4f4f4), teil('ball', [.19], [0, .74, -.06], 0xffffff)];
    case 'panda': return [teil('box', [.48, .44, .42], [0, .22, 0], s.haut), ...[-1, 1].flatMap(x => [teil('ball', [.1], [x * .2, .47, .02], 0x22222a), teil('box', [.14, .15, .02], [x * .12, .26, -.215], 0x22222a, [0, 0, x * .3]), teil('box', [.05, .06, .02], [x * .11, .27, -.23], 0xffffff)]), teil('box', [.18, .11, .05], [0, .11, -.22], 0xf1f1f1), teil('box', [.07, .045, .03], [0, .15, -.25], 0x22222a)];
    case 'pizza': return [teil('kegel', [.42, .62], [0, .3, 0], 0xffcf5c, [Math.PI, Math.PI / 2, 0]).scale(1, 1, .4), teil('box', [.82, .13, .2], [0, .62, 0], 0xb8752f), ...[[-.17, .5], [.16, .46], [0, .18]].map(([x, y]) => teil('zyl', [.065, .065, .04], [x, y, -.15 + (.5 - y) * .12], 0xc1272d, dreh90)), ...[-1, 1].flatMap(x => [teil('ball', [.06], [x * .07, .36, -.14], 0xffffff), teil('ball', [.03], [x * .07, .36, -.195], 0x111111)])];
    case 'einhorn': return [k(), ...augen(0x7b2cbf), teil('box', [.26, .15, .14], [0, .1, -.25], 0xffd6ea), teil('kegel', [.06, .36], [0, .62, -.1], 0xffd23f, [-.3, 0, 0]), ...[-1, 1].map(x => teil('kegel', [.07, .17], [x * .16, .5, .02], 0xffffff)), ...[0xff5d8f, 0xffca3a, 0x8ac926, 0x4cc9f0, 0xb14bff].map((f, i) => teil('box', [.13, .15, .12], [(i % 2 - .5) * .05, .46 - i * .11, .2 + (i % 2) * .03], f))];
    default: return [k(), ...augen(0x5a189a), teil('zyl', [.24, .22, .1], [0, .46, 0], 0xff9e00), ...[0, 1, 2, 3, 4].map(i => teil('kegel', [.06, .16], [Math.cos(i * 1.257) * .19, .58, Math.sin(i * 1.257) * .19], 0xff9e00))];
  }
}

// ---------- Gleiter und Tänze ----------
export const GLEITER = [
  { name: 'Normal', level: 1 }, { name: 'Biene', farben: [0xffd23f, 0x22222a, 0xffd23f, 0x22222a, 0xffd23f], dazu: 'fuehler' }, { name: 'Regenbogen', farben: [0xff4d4d, 0xff9f1c, 0xffe14d, 0x4fd65a, 0x3a9bff] },
  { name: 'Eisflügel', farben: [0xdff8ff, 0x8be9ff, 0x4fb8e8], fluegel: true }, { name: 'Goldschirm', farben: [0xffc53a, 0xffe58a, 0xffc53a, 0xffe58a, 0xffc53a] }, { name: 'Drachenflügel', farben: [0xa4161a, 0xd62839, 0xff6b35], fluegel: true },
  { name: 'Melone', preis: 80, farben: [0x2f9e44, 0xff5d73, 0xff5d73, 0xff5d73, 0x2f9e44] }, { name: 'Fledermaus', preis: 160, farben: [0x2b2440, 0x4a3a78, 0x7a5cc0], fluegel: true },
];
export const TAENZE = [{ name: 'Winker', level: 1 }, { name: 'Roboter' }, { name: 'Kreisel' }, { name: 'Hampelmann' }, { name: 'Welle' }, { name: 'Kosmonaut' }, { name: 'Hühnchen', preis: 100 }, { name: 'Luftgitarre', preis: 150 },
  { name: 'Disco', level: 2 }, { name: 'Zappelphilipp', level: 4 }, { name: 'Liegestütze', level: 6 }, { name: 'Rückwärtsgleiter', preis: 80 }, { name: 'Propeller', preis: 120 }, { name: 'Nickerchen', preis: 60 }];
// Körperhaltung für Tanz nr zum Zeitpunkt t: Arme (a), seitlich (z), Beine (b), Oberkörper (o), Höhe (h), Drehung (d)
export function tanzPose(nr, t) {
  const s = Math.sin(t), k = Math.cos(t), ruck = Math.round(s * 1.4) / 1.4, p = Math.max;
  switch (nr) {
    case 1: return { al: 1.57 * p(0, ruck), ar: 1.57 * p(0, -ruck), zl: -.1, zr: .1, bl: 0, br: 0, ox: 0, oy: ruck * .6, oz: 0, h: Math.abs(ruck) * .05, d: 0 };
    case 2: return { al: 0, ar: 0, zl: -1.5, zr: 1.5, bl: 0, br: .5, ox: 0, oy: 0, oz: s * .1, h: Math.abs(s) * .1, d: t * 1.3 };
    case 3: { const q = (s + 1) / 2; return { al: 0, ar: 0, zl: -.2 - q * 2.6, zr: .2 + q * 2.6, bl: q * .5, br: -q * .5, ox: 0, oy: 0, oz: 0, h: q * .3, d: 0 }; }
    case 4: return { al: .2, ar: .2, zl: -1.5 + s * .7, zr: 1.5 + s * .7, bl: s * .2, br: -s * .2, ox: 0, oy: 0, oz: s * .22, h: Math.abs(k) * .06, d: k * .2 };
    case 5: return { al: 1 + Math.sin(t * .4) * .8, ar: 1 - Math.sin(t * .4) * .8, zl: -.8, zr: .8, bl: Math.sin(t * .4) * .5, br: -Math.sin(t * .4) * .5, ox: Math.sin(t * .3) * .3, oy: 0, oz: 0, h: .45 + Math.sin(t * .35) * .25, d: t * .22 };
    case 6: return { al: -.5, ar: -.5, zl: -.9 - Math.abs(s) * .7, zr: .9 + Math.abs(s) * .7, bl: p(0, s) * .8, br: p(0, -s) * .8, ox: -.35 + k * .2, oy: 0, oz: 0, h: Math.abs(s) * .08, d: Math.sin(t * .25) };
    case 7: return { al: 1.5, ar: .8 + Math.sin(t * 2) * .35, zl: -.35, zr: -.35, bl: .5 + s * .15, br: -.3, ox: .25 + s * .15, oy: .3, oz: s * .1, h: Math.abs(s) * .05, d: s * .25 };
    case 8: { const q = Math.floor(t / Math.PI) % 2; return { al: q ? 2.7 : .4, ar: q ? .3 : 2.7, zl: q ? -.6 : -.2, zr: q ? .2 : .6, bl: q * .35, br: (1 - q) * .35, ox: 0, oy: s * .25, oz: q ? .14 : -.14, h: Math.abs(k) * .07, d: 0 }; }
    case 9: { const z = Math.sin(t * 2.6); return { al: z * .5, ar: -z * .5, zl: -.3 + z * .75, zr: .3 + z * .75, bl: z * .16, br: -z * .16, ox: 0, oy: -z * .35, oz: -z * .16, h: Math.abs(z) * .04, d: 0 }; }
    case 10: { const q = (s + 1) / 2; return { al: 1.55 + q * .25, ar: 1.55 + q * .25, zl: -.25 - q * .5, zr: .25 + q * .5, bl: 0, br: 0, ox: 0, oy: 0, oz: 0, h: .16 - q * .02, gx: -1.18 - q * .22, d: 0 }; }
    case 11: return { al: .5 * s, ar: -.5 * s, zl: -.15, zr: .15, bl: s * .75, br: -s * .75, ox: -.14 + k * .05, oy: s * .12, oz: 0, h: p(0, k) * .05, d: Math.floor(t / 12) % 2 * Math.PI };
    case 12: return { al: 2.9, ar: 2.9, zl: -.3, zr: .3, bl: .9 * s, br: -.9 * s, ox: 0, oy: 0, oz: 0, h: 1.75, gx: Math.PI, d: t * 1.5 }; // Kopfstand und drehen
    case 13: return { al: 2.7, ar: 2.7, zl: .5, zr: -.5, bl: .12, br: -.05, ox: Math.sin(t * .25) * .05, oy: 0, oz: 0, h: .2, gx: 1.5, d: 0 };
    default: return { al: 1.6 + s * 1.4, ar: 1.6 - s * 1.4, zl: -.5, zr: .5, bl: p(0, s) * .9, br: p(0, -s) * .9, ox: 0, oy: Math.sin(t / 2) * .6, oz: s * .15, h: Math.abs(s) * .18, d: 0 };
  }
}
export function baueGleiter(nr, hemd) {
  const g = GLEITER[nr] || GLEITER[0], f = g.farben || [hemd, 0xffffff, hemd, 0xffffff, hemd], stab = [teil('box', [.05, 1.4, .05], [-.35, 2.2, 0], 0x333333, [0, 0, .25]), teil('box', [.05, 1.4, .05], [.35, 2.2, 0], 0x333333, [0, 0, -.25])];
  if (g.fluegel) return netz([...stab, teil('box', [.3, .16, 1.5], [0, 2.85, 0], f[0]), teil('kegel', [.16, .5], [0, 2.87, -.95], f[0], [-Math.PI / 2, 0, 0]), ...[-1, 1].flatMap(x => [0, 1, 2, 3].flatMap(i => [teil('box', [.6, .07, 1.45 - i * .28], [x * (.4 + i * .52), 2.92 + Math.sin(i * 1.1) * .22, i * .1], f[i % 3], [0, x * -.18, x * (.3 - i * .22)]), teil('kegel', [.12, .4], [x * (.4 + i * .52), 2.88 + Math.sin(i * 1.1) * .22, .85 - i * .04], f[(i + 1) % 3], dreh90)]))]);
  return netz([...stab, ...[-2, -1, 0, 1, 2].map(i => teil('box', [.62, .1, 1.5], [i * .58, 3 - i * i * .1, 0], f[i + 2], [0, 0, -i * .2])), ...(g.dazu ? [-1, 1].flatMap(x => [teil('box', [.04, .5, .04], [x * .2, 3.25, -.75], 0x22222a, [-.5, 0, x * -.3]), teil('ball', [.09], [x * .28, 3.48, -.88], 0x22222a)]) : [])]);
}

export function baueFigur(skin, gleiterNr = 0) {
  const f = new THREE.Group(), ober = new THREE.Group(); ober.position.y = .75; f.add(ober);
  const dunkel = new THREE.Color(skin.hemd).multiplyScalar(.72).getHex(), hell = new THREE.Color(skin.hemd).lerp(new THREE.Color(0xffffff), .35).getHex(), hoseD = new THREE.Color(skin.hose).multiplyScalar(.7).getHex();
  const rumpf = netz([teil('box', [.5, .62, .3], [0, .31, 0], skin.hemd), teil('box', [.44, .2, .02], [0, .5, -.155], hell), teil('box', [.025, .5, .02], [0, .33, -.16], dunkel),
    teil('box', [.3, .07, .34], [0, .62, 0], dunkel), teil('box', [.16, .12, .03], [-.13, .22, -.16], dunkel), teil('box', [.16, .12, .03], [.13, .22, -.16], dunkel),
    teil('box', [.53, .1, .33], [0, .03, 0], 0x4a3728), teil('box', [.11, .09, .03], [0, .03, -.175], 0xffd23f), teil('box', [.1, .13, .08], [-.24, .02, -.13], 0x6b4a2f), teil('box', [.1, .13, .08], [.24, .02, -.13], 0x6b4a2f),
    teil('box', [.06, .6, .02], [-.17, .33, -.165], 0x4a3728), teil('box', [.06, .6, .02], [.17, .33, -.165], 0x4a3728),
    // Rucksack mit Taschen und Schlafrolle
    teil('box', [.38, .42, .17], [0, .33, .23], 0x8a5a34), teil('box', [.4, .14, .2], [0, .5, .23], 0x6b4423), teil('box', [.24, .17, .07], [0, .24, .34], 0xa8713f), teil('box', [.06, .05, .03], [0, .29, .385], 0xffd23f),
    teil('box', [.07, .22, .13], [-.22, .27, .24], 0xa8713f), teil('box', [.07, .22, .13], [.22, .27, .24], 0xa8713f), teil('zyl', [.085, .085, .46], [0, .63, .24], hell, [0, 0, Math.PI / 2]), teil('zyl', [.09, .09, .04], [-.12, .63, .24], 0x4a3728, [0, 0, Math.PI / 2]), teil('zyl', [.09, .09, .04], [.12, .63, .24], 0x4a3728, [0, 0, Math.PI / 2])]);
  const kopf = netz(kopfTeile(skin)); kopf.position.y = .62;
  const arm = () => netz([teil('box', [.16, .36, .17], [0, -.15, 0], skin.hemd), teil('box', [.19, .1, .2], [0, -.01, 0], dunkel), teil('box', [.18, .05, .19], [0, -.33, 0], hell), teil('box', [.13, .16, .14], [0, -.42, 0], skin.haut), teil('box', [.155, .13, .165], [0, -.55, 0], 0x3a3a46), teil('box', [.16, .03, .17], [0, -.49, 0], 0xffd23f)]);
  const bein = () => netz([teil('box', [.2, .6, .22], [0, -.3, 0], skin.hose), teil('box', [.18, .13, .04], [0, -.33, -.12], hoseD), teil('box', [.04, .16, .14], [0, -.17, 0], hoseD), teil('box', [.215, .05, .235], [0, -.56, 0], hoseD), teil('box', [.22, .12, .32], [0, -.65, -.04], 0x2b2b33), teil('box', [.24, .045, .35], [0, -.725, -.04], 0xf1f1f1), teil('box', [.12, .02, .1], [0, -.585, -.12], 0xf1f1f1)]);
  const al = arm(), ar = arm(), bl = bein(), br = bein();
  al.position.set(-.33, .55, 0); ar.position.set(.33, .55, 0); bl.position.set(-.13, .75, 0); br.position.set(.13, .75, 0);
  const hand = new THREE.Group(); hand.position.set(.2, .48, -.42);
  ober.add(rumpf, kopf, al, ar, hand); f.add(bl, br);
  // Gleiter (Regenschirm aus bunten Streifen)
  const gleiter = baueGleiter(gleiterNr, skin.hemd);
  gleiter.visible = false; f.add(gleiter);
  return { gruppe: f, ober, kopf, al, ar, bl, br, hand, gleiter, inHand: null };
}

// ---------- Waffen-Modelle (zeigen nach -z) ----------
const metall = 0x3a4250;
const MODELLE = {
  hacke: () => [teil('zyl', [.035, .045, .95], [0, .1, 0], 0x8a5a34), teil('zyl', [.05, .05, .2], [0, -.26, 0], 0x33415c), teil('box', [.13, .16, .18], [0, .55, 0], 0x4a5568), teil('box', [.08, .1, .34], [0, .56, -.2], 0xb0bec5, [.12, 0, 0]), teil('box', [.08, .1, .3], [0, .56, .2], 0xb0bec5, [-.12, 0, 0]), teil('kegel', [.075, .26], [0, .53, -.48], 0xeceff1, [-Math.PI / 2 - .2, 0, 0]), teil('box', [.16, .05, .1], [0, .51, .37], 0xeceff1), teil('box', [.14, .03, .2], [0, .6, 0], 0xffd23f)],
  pistole: f => [teil('box', [.09, .12, .44], [0, .05, -.12], metall), teil('box', [.1, .05, .4], [0, .12, -.13], f), teil('zyl', [.03, .03, .07], [0, .07, -.36], 0x111111, dreh90), teil('box', [.085, .23, .11], [0, -.09, .05], 0x222222, [.18, 0, 0]), teil('box', [.095, .03, .1], [0, -.05, .04], f), teil('box', [.02, .02, .13], [0, -.075, -.08], metall), teil('box', [.02, .07, .02], [0, -.045, -.14], metall), teil('box', [.02, .035, .03], [0, .16, -.3], 0xff595e), teil('box', [.05, .035, .03], [0, .16, .04], 0x111111), ...[0, 1, 2].map(i => teil('box', [.106, .04, .012], [0, .12, .03 - i * .025], 0x222222))],
  mp: f => [teil('box', [.1, .14, .5], [0, .04, -.12], f), teil('box', [.105, .04, .42], [0, .02, -.12], metall), teil('box', [.07, .32, .09], [0, -.17, -.18], metall, [-.12, 0, 0]), teil('box', [.075, .03, .1], [0, -.32, -.2], 0xffd23f), teil('zyl', [.03, .03, .22], [0, .05, -.45], metall, dreh90), teil('zyl', [.045, .045, .1], [0, .05, -.55], 0x111111, dreh90), teil('box', [.08, .2, .09], [0, -.11, .07], 0x222222, [.18, 0, 0]), teil('box', [.03, .03, .3], [0, .06, .26], metall), teil('box', [.05, .16, .03], [0, .01, .41], metall), teil('box', [.04, .05, .24], [0, .135, -.12], 0x222222), teil('box', [.02, .05, .02], [0, .17, -.33], 0xff595e)],
  gewehr: f => [teil('box', [.1, .13, .55], [0, .04, -.06], f), teil('box', [.085, .1, .36], [0, .04, -.48], metall), ...[0, 1, 2, 3].map(i => teil('box', [.092, .03, .04], [0, .05, -.36 - i * .075], 0x111111)), teil('zyl', [.024, .024, .3], [0, .05, -.78], metall, dreh90), teil('zyl', [.04, .035, .09], [0, .05, -.93], 0x111111, dreh90), teil('box', [.07, .16, .12], [0, -.1, -.2], metall), teil('box', [.07, .16, .12], [0, -.22, -.235], metall, [-.35, 0, 0]), teil('box', [.08, .19, .09], [0, -.1, .1], 0x222222, [.25, 0, 0]), teil('box', [.07, .1, .22], [0, .02, .3], metall), teil('box', [.085, .19, .06], [0, -.01, .43], 0x222222), teil('box', [.045, .03, .4], [0, .12, -.1], 0x222222), teil('box', [.07, .08, .12], [0, .17, -.06], 0x222222), teil('box', [.05, .055, .01], [0, .175, -.125], 0x4cc9f0), teil('box', [.105, .025, .2], [0, .03, -.02], 0xffffff)],
  flinte: f => [teil('box', [.1, .13, .26], [0, .03, -.03], metall), teil('box', [.09, .12, .36], [0, -.03, .26], 0x8a5a34, [.2, 0, 0]), teil('box', [.1, .16, .05], [0, -.07, .45], 0x4a2c17, [.2, 0, 0]), teil('zyl', [.042, .042, .75], [-.045, .07, -.5], metall, dreh90), teil('zyl', [.042, .042, .75], [.045, .07, -.5], metall, dreh90), teil('zyl', [.05, .05, .04], [-.045, .07, -.86], 0x111111, dreh90), teil('zyl', [.05, .05, .04], [.045, .07, -.86], 0x111111, dreh90), teil('box', [.15, .1, .28], [0, 0, -.42], f), ...[0, 1, 2, 3].map(i => teil('box', [.16, .07, .02], [0, 0, -.33 - i * .06], 0x4a2c17)), ...[0, 1, 2].map(i => teil('zyl', [.02, .02, .08], [.065, .04, -.1 + i * .06], 0xe63946)), teil('ball', [.018], [0, .13, -.84], 0xffd23f)],
  sniper: f => [teil('box', [.09, .13, .7], [0, .02, -.02], f), teil('zyl', [.024, .03, .95], [0, .05, -.8], metall, dreh90), teil('box', [.08, .07, .14], [0, .05, -1.3], 0x111111), teil('zyl', [.04, .04, .32], [0, .2, -.08], 0x222222, dreh90), teil('zyl', [.05, .065, .1], [0, .2, -.28], 0x111111, dreh90), teil('zyl', [.055, .055, .015], [0, .2, -.335], 0x4cc9f0, dreh90), teil('zyl', [.055, .045, .07], [0, .2, .11], 0x111111, dreh90), teil('box', [.03, .06, .04], [0, .13, -.18], metall), teil('box', [.03, .06, .04], [0, .13, .02], metall), teil('box', [.08, .19, .09], [0, -.1, .12], 0x222222, [.25, 0, 0]), teil('box', [.075, .14, .3], [0, -.02, .42], 0x333333), teil('box', [.07, .05, .18], [0, .08, .4], f), teil('box', [.06, .12, .12], [0, -.09, -.14], metall), teil('zyl', [.012, .012, .1], [.08, .07, .06], 0xb0bec5, [0, 0, Math.PI / 2]), teil('ball', [.025], [.13, .07, .06], 0xb0bec5), teil('box', [.02, .26, .02], [-.07, -.1, -.6], metall, [0, 0, -.35]), teil('box', [.02, .26, .02], [.07, -.1, -.6], metall, [0, 0, .35])],
  rakete: f => [teil('zyl', [.12, .12, 1.1], [0, .08, -.15], f, dreh90), teil('zyl', [.13, .19, .2], [0, .08, -.76], metall, dreh90), teil('zyl', [.19, .13, .16], [0, .08, .46], metall, dreh90), ...[-.45, -.1, .25].map(z => teil('zyl', [.135, .135, .05], [0, .08, z], 0x222222, dreh90)), teil('kegel', [.09, .2], [0, .08, -.88], 0xe63946, [-Math.PI / 2, 0, 0]), teil('box', [.07, .22, .09], [0, -.13, -.02], 0x222222, [.2, 0, 0]), teil('box', [.07, .18, .08], [0, -.12, -.34], 0x222222), teil('box', [.05, .14, .06], [-.13, .22, -.25], 0x222222), teil('box', [.045, .06, .01], [-.13, .25, -.285], 0x4cc9f0), teil('box', [.02, .06, .3], [.12, .08, .06], 0xffffff)],
  revolver: f => [teil('box', [.07, .1, .16], [0, .05, .02], metall), teil('zyl', [.065, .065, .14], [0, .06, -.11], f, dreh90), ...[0, 1, 2, 3, 4, 5].map(i => teil('zyl', [.014, .014, .15], [Math.cos(i * 1.047) * .042, .06 + Math.sin(i * 1.047) * .042, -.11], 0x111111, dreh90)), teil('box', [.06, .08, .34], [0, .09, -.34], f), teil('zyl', [.024, .024, .06], [0, .09, -.52], 0x111111, dreh90), teil('box', [.02, .04, .04], [0, .15, -.47], 0xff595e), teil('box', [.03, .07, .04], [0, .13, .09], 0xb0bec5, [.5, 0, 0]), teil('box', [.08, .24, .1], [0, -.1, .09], 0x8a5a34, [.35, 0, 0]), teil('box', [.085, .04, .11], [0, -.2, .13], 0xffd23f, [.35, 0, 0]), teil('box', [.02, .02, .13], [0, -.06, -.06], metall)],
  minigun: f => [teil('box', [.2, .2, .34], [0, .02, .08], f), teil('zyl', [.13, .13, .08], [0, .02, -.14], metall, dreh90), teil('zyl', [.115, .115, .05], [0, .02, -.42], f, dreh90), teil('zyl', [.115, .115, .05], [0, .02, -.8], metall, dreh90), teil('zyl', [.13, .13, .22], [0, -.18, .06], metall), teil('box', [.05, .14, .05], [0, .19, .1], 0x222222), teil('box', [.05, .05, .26], [0, .26, .02], 0x222222), teil('box', [.07, .22, .08], [0, -.12, .28], 0x222222, [.3, 0, 0]), ...[0, 1, 2, 3].map(i => teil('box', [.05, .025, .07], [.13, -.02 - i * .04, .06], 0xffd23f))],
  armbrust: f => [teil('box', [.08, .1, .85], [0, 0, -.12], f), teil('box', [.05, .03, .7], [0, .06, -.2], 0x4a2c17), ...[-1, 1].flatMap(x => [teil('box', [.34, .06, .07], [x * .17, .03, -.5], metall, [0, x * -.25, 0]), teil('box', [.24, .05, .06], [x * .42, .03, -.38], metall, [0, x * -.65, 0]), teil('box', [.52, .012, .012], [x * .25, .05, -.17], 0xffffff, [0, x * -.24, 0])]), teil('zyl', [.014, .014, .7], [0, .085, -.36], 0xc08a50, dreh90), teil('kegel', [.035, .1], [0, .085, -.74], 0xeceff1, [-Math.PI / 2, 0, 0]), teil('box', [.09, .01, .12], [0, .085, -.04], 0xe63946), teil('box', [.08, .2, .09], [0, -.12, .06], 0x222222, [.25, 0, 0]), teil('box', [.075, .15, .16], [0, -.03, .36], metall)],
  plopp: f => [teil('zyl', [.09, .09, .5], [0, .06, -.42], f, dreh90), teil('zyl', [.11, .1, .07], [0, .06, -.68], metall, dreh90), teil('zyl', [.075, .075, .02], [0, .06, -.72], 0x111111, dreh90), teil('zyl', [.16, .16, .2], [0, .02, -.1], metall, dreh90), ...[0, 1, 2, 3, 4, 5].map(i => teil('ball', [.045], [Math.cos(i * 1.047) * .11, .02 + Math.sin(i * 1.047) * .11, -.21], 0x7dff6b)), teil('box', [.09, .13, .24], [0, .03, .1], f), teil('box', [.08, .13, .24], [0, -.01, .33], 0x8a5a34, [.15, 0, 0]), teil('box', [.08, .2, .09], [0, -.12, .1], 0x222222, [.25, 0, 0]), teil('box', [.07, .15, .07], [0, -.07, -.42], 0x222222), teil('box', [.02, .07, .02], [0, .17, -.62], 0xff595e)],
  laser: f => [teil('box', [.11, .13, .5], [0, .03, 0], f), teil('box', [.07, .06, .5], [0, .1, -.42], metall), teil('box', [.07, .05, .5], [0, -.03, -.42], metall), teil('zyl', [.03, .03, .52], [0, .035, -.42], 0xff3b6b, dreh90), ...[-.24, -.4, -.56].map(z => teil('zyl', [.062, .062, .025], [0, .035, z], 0xff9bb3, dreh90)), teil('ball', [.05], [0, .035, -.7], 0xff3b6b), teil('box', [.02, .06, .3], [.06, .04, 0], 0xff3b6b), teil('box', [.02, .06, .3], [-.06, .04, 0], 0xff3b6b), teil('box', [.05, .05, .18], [0, .13, .05], 0x222222), teil('box', [.08, .2, .09], [0, -.11, .08], 0x222222, [.25, 0, 0]), teil('box', [.08, .15, .18], [0, 0, .33], metall)],
  eis: f => [teil('box', [.12, .15, .4], [0, .03, .02], f), teil('zyl', [.09, .09, .3], [0, .18, .02], 0x8be9ff, dreh90), teil('zyl', [.1, .1, .04], [0, .18, -.12], metall, dreh90), teil('zyl', [.1, .1, .04], [0, .18, .16], metall, dreh90), teil('zyl', [.05, .07, .34], [0, .04, -.34], metall, dreh90), teil('zyl', [.12, .05, .12], [0, .04, -.55], f, [-Math.PI / 2, 0, 0]), ...[0, 1, 2, 3].map(i => teil('kegel', [.03, .16], [Math.cos(i * 1.57) * .08, .04 + Math.sin(i * 1.57) * .08, -.65], 0xdff8ff, [-Math.PI / 2, 0, 0])), teil('box', [.08, .2, .09], [0, -.12, .1], 0x222222, [.25, 0, 0]), teil('box', [.13, .08, .02], [0, .04, .23], 0xffffff)],
  konfetti: f => [teil('zyl', [.09, .16, .5], [0, .05, -.4], f, dreh90), teil('zyl', [.17, .17, .05], [0, .05, -.66], 0xffd23f, dreh90), teil('zyl', [.14, .14, .02], [0, .05, -.69], 0x222222, dreh90), ...[-.5, -.35, -.22].map((z, i) => teil('zyl', [.165 - i * .022, .165 - i * .022, .04], [0, .05, z], [0xff5d8f, 0x4cc9f0, 0x8ac926][i], dreh90)), ...[0, 1, 2, 3, 4].map(i => teil('box', [.05, .05, .02], [Math.cos(i * 1.257) * .08, .05 + Math.sin(i * 1.257) * .08, -.71], [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0xb14bff][i], [0, 0, i])), teil('box', [.13, .15, .26], [0, .03, 0], metall), teil('box', [.08, .2, .09], [0, -.12, .06], 0x222222, [.25, 0, 0]), teil('box', [.09, .12, .2], [0, 0, .22], 0x8a5a34)],
  dreifach: f => [teil('box', [.11, .15, .5], [0, .04, -.02], f), teil('box', [.13, .06, .34], [0, .13, -.1], metall), ...[-.045, 0, .045].map((x, i) => teil('zyl', [.02, .02, .5], [x, i === 1 ? .1 : .03, -.5], metall, dreh90)), teil('box', [.15, .13, .07], [0, .055, -.66], 0x222222), ...[0, 1, 2].map(i => teil('box', [.12, .03, .03], [0, -.02, -.1 - i * .06], 0xffd23f)), teil('box', [.07, .26, .11], [0, -.16, -.16], metall, [-.2, 0, 0]), teil('box', [.08, .19, .09], [0, -.1, .1], 0x222222, [.25, 0, 0]), teil('box', [.08, .13, .26], [0, .02, .34], f), teil('box', [.09, .17, .04], [0, 0, .48], 0x222222), teil('box', [.05, .06, .05], [0, .19, 0], 0x7dff6b)],
  doppel: f => [0, -.4].flatMap(x => [teil('box', [.09, .12, .4], [x, .05, -.12], metall), teil('box', [.1, .05, .38], [x, .12, -.12], f), teil('zyl', [.035, .035, .08], [x, .07, -.35], 0x111111, dreh90), teil('box', [.085, .22, .11], [x, -.09, .05], 0xf1faee, [.18, 0, 0]), teil('box', [.09, .04, .12], [x, -.18, .07], 0xffd23f, [.18, 0, 0]), teil('box', [.02, .035, .03], [x, .16, -.28], 0xff595e), teil('box', [.105, .03, .1], [x, .06, -.2], 0xffd23f)]),
  bumerang: f => [teil('box', [.13, .06, .5], [.13, .1, -.24], 0xffd23f, [0, .75, 0]), teil('box', [.13, .06, .5], [-.17, .1, -.24], 0xffd23f, [0, -.75, 0]), teil('box', [.16, .07, .16], [-.02, .1, -.43], f), teil('box', [.1, .07, .08], [.32, .1, -.05], 0x6b4423, [0, .75, 0]), teil('box', [.1, .07, .08], [-.36, .1, -.05], 0x6b4423, [0, -.75, 0])],
  blasen: f => [teil('box', [.13, .16, .36], [0, .03, 0], f), teil('ball', [.14], [0, .24, .02], 0x9be7ff), teil('zyl', [.06, .06, .06], [0, .12, .02], metall), teil('zyl', [.04, .06, .3], [0, .05, -.32], 0xff8fab, dreh90), ...Array.from({ length: 8 }, (_, i) => teil('box', [.07, .035, .04], [Math.cos(i * .785) * .12, .05 + Math.sin(i * .785) * .12, -.52], i % 2 ? 0xff5d8f : 0xffffff, [0, 0, i * .785 + 1.57])), teil('box', [.08, .2, .09], [0, -.12, .08], 0x222222, [.25, 0, 0]), teil('ball', [.045], [.08, .3, -.04], 0xffffff)],
  feuer: f => [teil('box', [.13, .15, .42], [0, .03, 0], f), teil('zyl', [.075, .075, .42], [-.13, -.02, .06], 0xe63946, dreh90), teil('zyl', [.075, .075, .42], [.13, -.02, .06], 0xe63946, dreh90), teil('zyl', [.045, .06, .5], [0, .05, -.44], metall, dreh90), teil('zyl', [.1, .055, .16], [0, .05, -.74], 0x222222, dreh90), teil('kegel', [.04, .13], [0, -.03, -.8], 0x4cc9f0, [-Math.PI / 2, 0, 0]), ...[-.32, -.42, -.52].map(z => teil('zyl', [.075, .075, .025], [0, .05, z], 0xffd23f, dreh90)), teil('box', [.08, .2, .09], [0, -.14, .12], 0x222222, [.25, 0, 0])],
  blitz: f => [teil('zyl', [.035, .045, .85], [0, .04, -.1], 0x5a3e85, dreh90), teil('zyl', [.06, .06, .08], [0, .04, .34], 0xffd23f, dreh90), teil('box', [.1, .12, .3], [0, .04, .08], f), teil('zyl', [.07, .07, .05], [0, .04, -.5], 0xffd23f, dreh90), ...[0, 1, 2].map(i => teil('box', [.03, .03, .3], [Math.cos(i * 2.094 + .5) * .11, .04 + Math.sin(i * 2.094 + .5) * .11, -.66], 0xffd23f)), teil('ball', [.085], [0, .04, -.7], 0x9ff6ff), teil('box', [.08, .2, .09], [0, -.11, .1], 0x222222, [.25, 0, 0])],
  schnee: f => [teil('box', [.11, .14, .5], [0, .03, 0], f), teil('zyl', [.11, .11, .44], [0, .07, -.42], 0xdff3ff, dreh90), teil('zyl', [.125, .125, .05], [0, .07, -.62], 0x3a86ff, dreh90), teil('zyl', [.125, .125, .05], [0, .07, -.24], 0x3a86ff, dreh90), teil('kegel', [.17, .24], [0, .28, 0], 0x3a86ff, [Math.PI, 0, 0]), ...[[0, .4, 0], [.09, .37, .05], [-.08, .37, -.05]].map(p => teil('ball', [.085], p, 0xffffff)), teil('box', [.08, .2, .09], [0, -.12, .1], 0x222222, [.25, 0, 0]), teil('box', [.09, .13, .2], [0, 0, .33], metall)],
  huhn: f => [teil('zyl', [.15, .15, .7], [0, .08, -.25], f, dreh90), teil('zyl', [.17, .17, .06], [0, .08, -.6], 0xffd23f, dreh90), teil('zyl', [.17, .17, .06], [0, .08, .1], 0xffd23f, dreh90), teil('ball', [.12], [0, .08, -.62], 0xffffff), teil('kegel', [.035, .1], [0, .07, -.77], 0xff9f1c, [-Math.PI / 2, 0, 0]), teil('box', [.03, .07, .1], [0, .2, -.64], 0xe63946), ...[-.07, .07].map(x => teil('box', [.025, .025, .02], [x, .12, -.72], 0x111111)), teil('box', [.08, .22, .09], [0, -.13, .02], 0x222222, [.2, 0, 0]), teil('box', [.1, .14, .26], [0, .02, .26], 0x8a5a34)],
  wusch: f => [teil('box', [.14, .16, .36], [0, .03, .06], f), teil('zyl', [.06, .1, .26], [0, .05, -.22], metall, dreh90), teil('zyl', [.24, .08, .26], [0, .05, -.48], 0xffffff, dreh90), teil('zyl', [.25, .25, .04], [0, .05, -.61], f, dreh90), teil('zyl', [.17, .17, .02], [0, .05, -.63], 0x4cc9f0, dreh90), ...[-1, 1].map(x => teil('box', [.05, .2, .22], [x * .11, .1, .08], 0x4cc9f0)), teil('box', [.08, .2, .09], [0, -.12, .1], 0x222222, [.25, 0, 0])],
  schneeball: () => [teil('ball', [.17], [0, 0, 0], 0xffffff), teil('ball', [.08], [.1, .08, 0], 0xdff3ff)],
  huehnchen: () => [teil('ball', [.22], [0, 0, 0], 0xffffff), teil('ball', [.14], [0, .22, -.14], 0xffffff), teil('kegel', [.05, .13], [0, .2, -.32], 0xff9f1c, [-Math.PI / 2, 0, 0]), teil('box', [.04, .1, .14], [0, .37, -.13], 0xe63946), teil('box', [.07, .16, .22], [.22, .02, .02], 0xe9ecef, [0, 0, .5]), teil('box', [.07, .16, .22], [-.22, .02, .02], 0xe9ecef, [0, 0, -.5]), teil('box', [.03, .15, .03], [.08, -.25, 0], 0xff9f1c), teil('box', [.03, .15, .03], [-.08, -.25, 0], 0xff9f1c), teil('box', [.14, .14, .1], [0, .08, .22], 0xe9ecef, [.6, 0, 0])],
  feuerball: () => [teil('ball', [.2], [0, 0, 0], 0xff7b2e), teil('ball', [.14], [.05, .1, .05], 0xffe14d), teil('ball', [.11], [-.09, -.05, .1], 0xff3b1f)],
  granate: () => [teil('ball', [.16], [0, 0, 0], 0x7dff6b), teil('zyl', [.165, .165, .05], [0, 0, 0], 0x222222), teil('zyl', [.05, .05, .08], [0, .17, 0], 0xb0bec5)],
  verband: () => [teil('zyl', [.14, .14, .2], [0, 0, 0], 0xffffff), teil('box', [.16, .06, .3], [0, 0, 0], 0xe63946)],
  medkit: () => [teil('box', [.46, .32, .2], [0, 0, 0], 0xffffff), teil('box', [.24, .08, .22], [0, 0, 0], 0xe63946), teil('box', [.08, .24, .22], [0, 0, 0], 0xe63946)],
  trank: () => [teil('zyl', [.07, .13, .1], [0, .1, 0], 0x9be7ff), teil('zyl', [.13, .14, .2], [0, -.04, 0], 0x3ab8f0), teil('zyl', [.146, .146, .06], [0, -.05, 0], 0xffffff), teil('zyl', [.05, .05, .08], [0, .18, 0], 0x9be7ff), teil('zyl', [.045, .055, .07], [0, .25, 0], 0x8a5a34), teil('ball', [.03], [.05, .02, -.11], 0xffffff)],
  fass: () => [teil('zyl', [.2, .17, .18], [0, -.09, 0], 0x4361ee), teil('zyl', [.17, .2, .18], [0, .09, 0], 0x4361ee), teil('zyl', [.21, .21, .04], [0, 0, 0], 0xffd23f), teil('zyl', [.185, .185, .03], [0, -.17, 0], 0xb0bec5), teil('zyl', [.185, .185, .03], [0, .17, 0], 0xb0bec5), teil('zyl', [.07, .07, .1], [0, .23, 0], 0x8a5a34), teil('box', [.13, .13, .03], [0, .01, -.2], 0xffffff, [0, 0, .785]), teil('box', [.07, .07, .03], [0, .01, -.21], 0x4cc9f0, [0, 0, .785])],
  muni: () => [teil('box', [.36, .22, .24], [0, 0, 0], 0x5c6b45), teil('box', [.38, .05, .26], [0, .11, 0], 0x47543a), teil('box', [.12, .025, .04], [0, .17, 0], 0x222222), teil('box', [.02, .05, .04], [-.06, .15, 0], 0x222222), teil('box', [.02, .05, .04], [.06, .15, 0], 0x222222), teil('box', [.2, .1, .01], [0, 0, -.125], 0xffd23f), ...[-.06, 0, .06].map(x => teil('box', [.025, .07, .015], [x, 0, -.13], 0x9c5a2e)), teil('box', [.05, .08, .02], [0, .08, .13], 0xb0bec5)],
  taler: () => [teil('zyl', [.2, .2, .06], [0, 0, 0], 0xffc53a, dreh90), teil('zyl', [.16, .16, .075], [0, 0, 0], 0xd9962b, dreh90), teil('box', [.18, .05, .09], [0, -.06, 0], 0xffe58a), ...[-1, 0, 1].map(x => teil('kegel', [.035, .13], [x * .065, .02, -.02], 0xffe58a)), ...[-1, 0, 1].map(x => teil('kegel', [.035, .13], [x * .065, .02, .02], 0xffe58a))],
  holz: () => [teil('box', [.6, .1, .16], [0, -.05, -.1], 0xb07b43), teil('box', [.6, .1, .16], [0, -.05, .1], 0xa06a35), teil('box', [.6, .1, .16], [0, .06, 0], 0xc08a50)],
};
const lager = {};

// ---------- Waffen-Skins: gemalte Muster, die auf die Waffe geklebt werden ----------
const male = f => { const c = document.createElement('canvas'); c.width = c.height = 128; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const fuell = (g, f) => { g.fillStyle = f; g.fillRect(0, 0, 128, 128); };
const punkt = (g, x, y, r, f) => { g.fillStyle = f; for (const a of [-128, 0, 128]) for (const b of [-128, 0, 128]) { g.beginPath(); g.arc(x + a, y + b, r, 0, 7); g.fill(); } }; // geht am Rand nahtlos weiter
const streu = i => [(i * 53 + (i * i * 17) % 41) % 128, (i * 89 + (i * i * 29) % 67) % 128];
const schraeg = (g, farben) => { const b = 128 / farben.length; farben.forEach((f, i) => { g.fillStyle = f; for (const o of [-128, 0, 128]) { g.beginPath(); g.moveTo(i * b + o, 0); g.lineTo(i * b + b + o + .5, 0); g.lineTo(i * b + b + 128 + o + .5, 128); g.lineTo(i * b + 128 + o, 128); g.fill(); } }); };
// level = ab wann man ihn hat, leuchtet = 0 bis 1, fliesst = Muster bewegt sich
export const WAFFEN_SKINS = [
  { name: 'Normal', level: 1 },
  { name: 'Karo', level: 1, male: g => { fuell(g, '#ffffff'); g.fillStyle = '#e63946'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); } },
  { name: 'Bonbon', level: 1, male: g => schraeg(g, ['#ff7ab8', '#ffffff', '#7ae0ff', '#ffffff']) },
  { name: 'Tarnung', level: 2, male: g => { fuell(g, '#6b7d45'); for (let i = 0; i < 26; i++) punkt(g, ...streu(i), 9 + i % 4 * 4, ['#3f4d2a', '#a39a63', '#2c331f'][i % 3]); } },
  { name: 'Pünktchen', level: 2, male: g => { fuell(g, '#5b2be0'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) punkt(g, i * 32 + (j % 2) * 16 + 8, j * 32 + 16, 9, '#ffe14d'); } },
  { name: 'Zebra', level: 3, male: g => { fuell(g, '#ffffff'); g.strokeStyle = '#14141c'; g.lineWidth = 11; for (let i = -1; i < 6; i++) { g.beginPath(); for (let y = 0; y <= 128; y += 4) g.lineTo(i * 25.6 + Math.sin(y / 128 * 6.283) * 10 + 6, y); g.stroke(); } } },
  { name: 'Käse', level: 3, male: g => { fuell(g, '#ffd23f'); for (let i = 0; i < 13; i++) { const [x, y] = streu(i); punkt(g, x, y, 6 + i % 4 * 3, '#d99a1c'); punkt(g, x + 1, y + 2, 4 + i % 4 * 3, '#f0b52a'); } } },
  { name: 'Lava', level: 4, leuchtet: .75, fliesst: .05, male: g => { fuell(g, '#ff7b00'); for (let i = 0; i < 24; i++) punkt(g, ...streu(i), 9 + i % 3 * 3, '#2b1210'); for (let i = 0; i < 9; i++) punkt(g, ...streu(i + 40), 4, '#ffe14d'); } },
  { name: 'Eiskristall', level: 5, leuchtet: .25, male: g => { fuell(g, '#a8ecff'); g.strokeStyle = '#ffffff'; g.lineWidth = 4; for (const [x, y] of [[32, 32], [96, 96]]) for (let i = 0; i < 6; i++) { const w = i * 1.047; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(w) * 27, y + Math.sin(w) * 27); g.stroke(); for (const s of [-.6, .6]) { g.beginPath(); g.moveTo(x + Math.cos(w) * 15, y + Math.sin(w) * 15); g.lineTo(x + Math.cos(w) * 15 + Math.cos(w + s) * 9, y + Math.sin(w) * 15 + Math.sin(w + s) * 9); g.stroke(); } } for (let i = 0; i < 8; i++) punkt(g, ...streu(i + 3), 3, '#4fb8e8'); } },
  { name: 'Pizza', level: 6, male: g => { fuell(g, '#ffcf5c'); for (let i = 0; i < 8; i++) { const [x, y] = streu(i * 3 + 1); punkt(g, x, y, 14, '#c1272d'); punkt(g, x - 3, y - 3, 4, '#e8615a'); } for (let i = 0; i < 9; i++) punkt(g, ...streu(i + 30), 4, '#3f8f35'); } },
  { name: 'Galaxie', level: 7, leuchtet: .6, fliesst: .025, male: g => { fuell(g, '#1a1046'); for (let i = 0; i < 9; i++) punkt(g, ...streu(i), 20, ['rgba(150,60,255,.35)', 'rgba(255,70,180,.3)', 'rgba(40,140,255,.35)'][i % 3]); for (let i = 0; i < 50; i++) punkt(g, ...streu(i + 7), i % 7 ? 1.3 : 3, '#ffffff'); } },
  { name: 'Regenbogen', level: 8, leuchtet: .3, fliesst: .12, male: g => schraeg(g, ['#ff4d4d', '#ff9f1c', '#ffe14d', '#4fd65a', '#3a9bff', '#a24dff']) },
  { name: 'Pures Gold', level: 10, leuchtet: .3, male: g => { fuell(g, '#ffc53a'); g.fillStyle = '#ffe58a'; for (let i = 0; i < 4; i++) { g.fillRect(0, i * 32, 128, 7); } g.fillStyle = '#d9962b'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 32 + 22, 128, 4); for (let i = 0; i < 6; i++) punkt(g, ...streu(i + 5), 3, '#ffffff'); } },
  { name: 'Neon-Netz', level: 12, leuchtet: .9, fliesst: .06, male: g => { fuell(g, '#0c0c1e'); g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.strokeStyle = '#00f5d4'; g.strokeRect(-9, i * 32 + 10, 150, 32); g.strokeStyle = '#ff2fd0'; g.strokeRect(i * 32 + 10, -9, 32, 150); } } },
  // Aus dem Battle Pass
  { name: 'Blitze', male: g => { fuell(g, '#2457d6'); g.fillStyle = '#ffe14d'; for (const [x, y] of [[14, 8], [78, 8], [46, 70], [110, 70], [-18, 70]]) { g.beginPath(); for (const [a, b] of [[18, 0], [2, 28], [14, 28], [6, 52], [30, 20], [17, 20], [27, 0]]) g.lineTo(x + a, y + b); g.fill(); } } },
  { name: 'Herzen', male: g => { fuell(g, '#ffd6e6'); for (const [x, y] of [[32, 30], [96, 30], [0, 94], [64, 94], [128, 94]]) { g.fillStyle = '#ff2f6d'; g.beginPath(); g.arc(x - 9, y - 6, 11, 0, 7); g.arc(x + 9, y - 6, 11, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 19, y - 1); g.lineTo(x + 19, y - 1); g.lineTo(x, y + 22); g.fill(); } } },
  { name: 'Melone', male: g => { fuell(g, '#ff5d73'); g.fillStyle = '#2f9e44'; g.fillRect(0, 0, 128, 24); g.fillStyle = '#e9ffd9'; g.fillRect(0, 24, 128, 9); for (let i = 0; i < 9; i++) { g.fillStyle = '#26141a'; g.beginPath(); g.ellipse(10 + (i * 43) % 118, 52 + i % 3 * 26, 4, 7, 0, 0, 7); g.fill(); } } },
  { name: 'Drachenhaut', leuchtet: .2, male: g => { fuell(g, '#5c0f14'); for (let j = 4; j >= -1; j--) for (let i = -1; i < 5; i++) { const x = i * 32 + (j % 2 ? 16 : 0), y = j * 32; punkt(g, x + 16, y + 10, 18, '#7d161c'); punkt(g, x + 16, y + 7, 15, '#d62839'); punkt(g, x + 16, y + 1, 6, '#ff8a5c'); } } },
  { name: 'Gewitter', leuchtet: .8, fliesst: .09, male: g => { fuell(g, '#141a3a'); for (const [w, f] of [[7, '#3b6bff'], [2.5, '#e8f4ff']]) { g.strokeStyle = f; g.lineWidth = w; for (let i = 0; i < 4; i++) { g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(i * 32 + 16 + (k % 8 ? Math.sin(k * 7.3 + i * 3) * 13 : 0), k * 16); g.stroke(); } } } },
  // Aus dem Laden
  { name: 'Kuh', preis: 60, male: g => { fuell(g, '#ffffff'); for (let i = 0; i < 9; i++) { const [x, y] = streu(i * 2 + 1); punkt(g, x, y, 13, '#23232b'); punkt(g, x + 11, y + 6, 9, '#23232b'); } } },
  { name: 'Sternchen', preis: 90, leuchtet: .3, male: g => { fuell(g, '#0d6e6e'); g.fillStyle = '#ffe14d'; for (const [x, y] of [[32, 32], [96, 32], [0, 96], [64, 96], [128, 96]]) { g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 18, w = k * .628 - 1.57; g.lineTo(x + Math.cos(w) * r, y + Math.sin(w) * r); } g.fill(); } } },
  { name: 'Keks', preis: 130, male: g => { fuell(g, '#d9a05b'); for (let i = 0; i < 40; i++) punkt(g, ...streu(i + 9), 2, '#c08843'); for (let i = 0; i < 12; i++) { const [x, y] = streu(i * 2); punkt(g, x, y, 8, '#4a2a16'); punkt(g, x - 2, y - 2, 3, '#7a4a2c'); } } },
];
const skinMat = nr => {
  const s = WAFFEN_SKINS[nr]; if (s.mat) return s.mat; const t = male(s.male);
  return s.mat = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, flatShading: true, ...(s.leuchtet ? { emissive: new THREE.Color(1, 1, 1).multiplyScalar(s.leuchtet), emissiveMap: t } : {}) });
};
export function skinsBewegen(zeit) { for (const s of WAFFEN_SKINS) if (s.fliesst && s.mat) s.mat.map.offset.set(zeit * s.fliesst % 1, zeit * s.fliesst * .5 % 1); }
// Teilt eine Waffe: bemalbare Flächen bekommen das Muster, der Rest bleibt wie er ist
function bemalbar(name, farbe) {
  const k = 'skin' + name; if (lager[k]) return lager[k];
  const g = verschmelze(MODELLE[name](farbe)), p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color.array, a = { p: [], n: [], c: [], u: [] }, b = { p: [], n: [], c: [] };
  const hell = name === 'hacke' ? [0xb0bec5, 0xeceff1, 0xffd23f] : [farbe], dunkel = name === 'hacke' ? [0x4a5568] : [metall], farb = l => l.map(f => new THREE.Color(f)), H = farb(hell), D = farb(dunkel);
  const gleich = (l, i) => l.some(f => Math.abs(f.r - c[i]) + Math.abs(f.g - c[i + 1]) + Math.abs(f.b - c[i + 2]) < .002);
  for (let i = 0; i < p.length; i += 9) {
    const h = gleich(H, i), z = h || gleich(D, i) ? a : b;
    for (let v = i; v < i + 9; v += 3) {
      z.p.push(p[v], p[v + 1], p[v + 2]); z.n.push(n[v], n[v + 1], n[v + 2]);
      if (z === b) { z.c.push(c[v], c[v + 1], c[v + 2]); continue; }
      const q = h ? 1 : .42; z.c.push(q, q, q);
      const x = Math.abs(n[i]), y = Math.abs(n[i + 1]), w = Math.abs(n[i + 2]), M = 2.6; // Muster von der passenden Seite aufkleben
      z.u.push(...(x >= y && x >= w ? [p[v + 2] * M, p[v + 1] * M] : y >= w ? [p[v + 2] * M, p[v] * M] : [p[v] * M, p[v + 1] * M]));
    }
  }
  const bau = z => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(z.p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(z.n, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(z.c, 3)); if (z.u) o.setAttribute('uv', new THREE.Float32BufferAttribute(z.u, 2)); return o; };
  return lager[k] = [bau(a), bau(b)];
}
// Teile, die sich an der Waffe drehen: [Teile, Höhe der Achse]
const DREHT = {
  minigun: [() => [0, 1, 2, 3, 4, 5].map(i => teil('zyl', [.026, .026, .72], [Math.cos(i * 1.047) * .075, Math.sin(i * 1.047) * .075, -.5], i % 2 ? 0x8b95a3 : 0xb9c2cf, dreh90)), .02],
  blitz: [() => [0, 1, 2, 3].map(i => teil('ball', [.03], [Math.cos(i * 1.571) * .16, Math.sin(i * 1.571) * .16, -.7], 0xfff27a)), .04],
  blasen: [() => [0, 1, 2].map(i => teil('box', [.03, .17, .02], [Math.cos(i * 2.094 + 1.57) * .05, Math.sin(i * 2.094 + 1.57) * .05, -.5], 0xffffff, [0, 0, i * 2.094])), .05],
  wusch: [() => [0, 1, 2, 3].map(i => teil('box', [.05, .3, .02], [0, 0, -.6], 0xffffff, [0, 0, i * .785])), .05],
};
export function modell(name, farbe = 0xffffff, skin = 0) {
  const m = modellFest(name, farbe, skin), d = DREHT[name];
  if (d) { const n = new THREE.Mesh(lager['dreht' + name] ??= verschmelze(d[0]()), farbMat); n.position.y = d[1]; n.castShadow = true; m.add(n); m.userData.dreht = n; }
  return m;
}
function modellFest(name, farbe, skin) {
  if (skin && WAFFEN_SKINS[skin]?.male) {
    const [a, b] = bemalbar(name, 0x123456), m = new THREE.Mesh(a, skinMat(skin)); m.castShadow = true; m.add(new THREE.Mesh(b, farbMat)); return m;
  }
  const k = name + farbe;
  lager[k] ??= verschmelze(MODELLE[name](farbe));
  const m = new THREE.Mesh(lager[k], farbMat); m.castShadow = true; return m;
}
const holz1 = 0x9a5a2b, holz2 = 0x84491f, holz3 = 0xb06c37, gold = 0xffc53a, goldD = 0xd9962b;
const niete = (x, y, z) => teil('ball', [.028], [x, y, z], 0xfff0b0);
const truheUnten = verschmelze([
  // Bretter vorne, hinten und an den Seiten (innen ist die Truhe wirklich hohl)
  ...[0, 1, 2].flatMap(i => { const y = .15 + i * .145, f = [holz2, holz1, holz3][i]; return [teil('box', [1.06, .135, .06], [0, y, -.33], f), teil('box', [1.06, .135, .06], [0, y, .33], f), teil('box', [.06, .135, .62], [-.5, y, 0], f), teil('box', [.06, .135, .62], [.5, y, 0], f)]; }),
  teil('box', [1.04, .4, .64], [0, .27, 0], 0x4a2812).scale(.96, .6, .96), teil('box', [1.04, .06, .68], [0, .08, 0], 0x5b3216),
  // Goldene Kanten, Bänder und Füße
  teil('box', [1.14, .06, .06], [0, .5, -.35], gold), teil('box', [1.14, .06, .06], [0, .5, .35], gold), teil('box', [.06, .06, .7], [-.54, .5, 0], gold), teil('box', [.06, .06, .7], [.54, .5, 0], gold), teil('box', [1.12, .05, .74], [0, .075, 0], goldD),
  ...[-1, 1].flatMap(x => [...[-1, 1].flatMap(z => [teil('box', [.13, .46, .1], [x * .5, .29, z * .335], gold), teil('ball', [.085], [x * .47, .045, z * .29], goldD), niete(x * .5, .2, z * .39), niete(x * .5, .4, z * .39)]),
    teil('box', [.1, .44, .03], [x * .25, .28, -.365], goldD), niete(x * .25, .17, -.385), niete(x * .25, .4, -.385),
    // Griffe an den Seiten
    teil('box', [.05, .05, .26], [x * .6, .3, 0], 0x4a5568), teil('box', [.08, .05, .04], [x * .57, .33, -.12], 0x4a5568), teil('box', [.08, .05, .04], [x * .57, .33, .12], 0x4a5568)]),
  // Schatz: Münzen und Edelsteine
  ...Array.from({ length: 26 }, (_, i) => teil('zyl', [.07, .07, .025], [Math.sin(i * 2.4) * .4, .41 + (i % 5) * .018, Math.cos(i * 1.9) * .22], i % 3 ? 0xffd23f : 0xffe98a, [i % 4 * .25, 0, i % 3 * .25])),
  ...[[-.2, 0xff3b6b], [.12, 0x3ae0ff], [.33, 0x7dff6b]].map(([x, f]) => teil('ball', [.07], [x, .5, x * .3], f))]);
const truheOben = verschmelze([
  teil('bogen', [.35, 1.06], [0, .05, -.35], holz1), teil('box', [1.06, .06, .7], [0, .04, -.35], 0x4a2812),
  ...[-.5, -.25, .25, .5].map((x, i) => teil('bogen', [.385, i % 3 ? .1 : .13], [x, .04, -.35], i % 3 ? goldD : gold)),
  ...[.5, 1.05, 1.57, 2.1, 2.64].map(w => teil('box', [1.07, .02, .025], [0, .05 + Math.sin(w) * .352, -.35 + Math.cos(w) * .352], holz2)),
  teil('box', [1.14, .06, .07], [0, .035, -.7], gold), teil('box', [.06, .06, .7], [-.54, .035, -.35], gold), teil('box', [.06, .06, .7], [.54, .035, -.35], gold),
  ...[-.5, .5].flatMap(x => [.6, 1.2, 1.94, 2.55].map(w => niete(x, .04 + Math.sin(w) * .39, -.35 + Math.cos(w) * .39))),
  // Schloss mit Edelstein
  teil('box', [.26, .28, .07], [0, -.02, -.745], gold), teil('box', [.2, .22, .03], [0, -.02, -.785], goldD), teil('ball', [.065], [0, .03, -.8], 0x3ae0ff), teil('box', [.03, .08, .02], [0, -.075, -.805], 0x222222)]);
const lichtBild = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), v = g.createLinearGradient(0, 64, 0, 0); v.addColorStop(0, 'rgba(255,255,255,.9)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); })();
const strahlForm = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true).translate(0, .5, 0), strahlMat = {};
// Leuchtender Lichtstrahl nach oben (für Truhen und besondere Waffen)
export function lichtstrahl(farbe, radius, hoch, staerke = .45) {
  const m = new THREE.Mesh(strahlForm, strahlMat[farbe + '/' + staerke] ??= new THREE.MeshBasicMaterial({ color: farbe, map: lichtBild, transparent: true, opacity: staerke, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.scale.set(radius, hoch, radius); return m;
}
const goldMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: 0xffe9a0, emissive: 0xb87a00, emissiveIntensity: .75 });
export function baueTruhe(gold) {
  if (gold) { const g = baueTruhe(), [u, o] = g.children, s = lichtstrahl(0xffc53a, .75, 2.6, .5); u.material = o.material = goldMat; s.position.y = .1; g.add(s); g.userData.schein = s; g.scale.setScalar(1.25); return g; }
  const g = new THREE.Group(), u = new THREE.Mesh(truheUnten, farbMat), o = new THREE.Mesh(truheOben, farbMat), l = lichtstrahl(0xffd76a, .5, 1.5, .5);
  o.position.set(0, .53, .35); u.castShadow = o.castShadow = true; l.scale.z = .3; l.position.y = .42; l.visible = false; g.add(u, o, l); g.userData = { deckel: o, licht: l }; return g;
}
export function baueLuftschiff() {
  const st = [];
  for (let i = 0; i < 5; i++) st.push(teil('zyl', [[0.5, 3.2, 4.4, 4.4, 3.2][i], [3.2, 4.4, 4.4, 3.2, .6][i], 3.6], [0, 7, (i - 2) * 3.6], i % 2 ? 0xffffff : 0xe63946, [-Math.PI / 2, 0, 0]));
  st.push(teil('box', [3, 2, 7], [0, .6, 0], 0x8a5a34), teil('box', [3.1, .7, 7.1], [0, 1, 0], 0xbfe8ff), teil('box', [3.4, .25, 7.6], [0, 1.75, 0], 0x5b3a1e),
    teil('box', [.2, 4, 3], [0, 9.5, 8.5], 0xffd23f), teil('box', [5, .2, 3], [0, 7, 8.5], 0xffd23f), teil('box', [.12, 2.2, .12], [1.2, 2.8, 2], 0x333333), teil('box', [.12, 2.2, .12], [-1.2, 2.8, -2], 0x333333));
  const g = new THREE.Group(), m = new THREE.Mesh(verschmelze(st), farbMat); g.add(m);
  const p = new THREE.Mesh(verschmelze([teil('box', [4, .3, .12], [0, 0, 0], 0x333333), teil('box', [.3, 4, .12], [0, 0, 0], 0x333333)]), farbMat); p.position.set(0, 1, 4.2); g.add(p); g.userData.propeller = p;
  return g;
}
