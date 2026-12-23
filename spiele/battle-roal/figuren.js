// figuren.js – Aussehen: Skins, Waffen, Truhen. Alles aus einfachen Formen gebaut.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Baut ein farbiges Teil. art: box [b,h,t] | ball [r] | zyl [rOben,rUnten,h] | kegel [r,h]
export function teil(art, m, p, farbe, dreh) {
  let g = art === 'box' ? new THREE.BoxGeometry(...m) : art === 'ball' ? new THREE.IcosahedronGeometry(m[0], 1)
    : art === 'zyl' ? new THREE.CylinderGeometry(m[0], m[1], m[2], 10) : new THREE.ConeGeometry(m[0], m[1], 9);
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
];

function kopfTeile(s) {
  const augen = (f = 0x111111, z = -.215) => [teil('box', [.06, .09, .03], [-.09, .24, z], f), teil('box', [.06, .09, .03], [.09, .24, z], f)];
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
    default: return [k(), ...augen(0x5a189a), teil('zyl', [.24, .22, .1], [0, .46, 0], 0xff9e00), ...[0, 1, 2, 3, 4].map(i => teil('kegel', [.06, .16], [Math.cos(i * 1.257) * .19, .58, Math.sin(i * 1.257) * .19], 0xff9e00))];
  }
}

export function baueFigur(skin) {
  const f = new THREE.Group(), ober = new THREE.Group(); ober.position.y = .75; f.add(ober);
  const rumpf = netz([teil('box', [.5, .62, .3], [0, .31, 0], skin.hemd), teil('box', [.52, .1, .32], [0, .03, 0], 0x4a3728), teil('box', [.36, .42, .16], [0, .34, .22], skin.hose), teil('box', [.22, .16, .06], [0, .28, .32], 0xffffff)]);
  const kopf = netz(kopfTeile(skin)); kopf.position.y = .62;
  const arm = () => { const a = netz([teil('box', [.16, .36, .17], [0, -.15, 0], skin.hemd), teil('box', [.14, .28, .15], [0, -.45, 0], skin.haut)]); return a; };
  const bein = () => netz([teil('box', [.2, .6, .22], [0, -.3, 0], skin.hose), teil('box', [.22, .15, .32], [0, -.67, -.04], 0x222222)]);
  const al = arm(), ar = arm(), bl = bein(), br = bein();
  al.position.set(-.33, .55, 0); ar.position.set(.33, .55, 0); bl.position.set(-.13, .75, 0); br.position.set(.13, .75, 0);
  const hand = new THREE.Group(); hand.position.set(.2, .48, -.42);
  ober.add(rumpf, kopf, al, ar, hand); f.add(bl, br);
  // Gleiter (Regenschirm aus bunten Streifen)
  const gleiter = netz([teil('box', [.05, 1.4, .05], [-.35, 2.2, 0], 0x333333, [0, 0, .25]), teil('box', [.05, 1.4, .05], [.35, 2.2, 0], 0x333333, [0, 0, -.25]),
    ...[-2, -1, 0, 1, 2].map(i => teil('box', [.62, .1, 1.5], [i * .58, 3 - i * i * .1, 0], i % 2 ? 0xffffff : skin.hemd, [0, 0, -i * .2]))]);
  gleiter.visible = false; f.add(gleiter);
  return { gruppe: f, ober, kopf, al, ar, bl, br, hand, gleiter, inHand: null };
}

// ---------- Waffen-Modelle (zeigen nach -z) ----------
const metall = 0x3a4250;
const MODELLE = {
  hacke: () => [teil('box', [.07, .95, .07], [0, .1, 0], 0x8a5a34), teil('box', [.09, .12, .8], [0, .55, 0], 0xb0bec5), teil('kegel', [.09, .28], [0, .55, -.5], 0xeceff1, [-Math.PI / 2, 0, 0])],
  pistole: f => [teil('box', [.09, .13, .42], [0, .04, -.12], metall), teil('box', [.1, .05, .3], [0, .12, -.12], f), teil('box', [.08, .22, .1], [0, -.1, .04], 0x222222)],
  mp: f => [teil('box', [.1, .15, .5], [0, .03, -.12], f), teil('box', [.07, .3, .1], [0, -.17, -.16], metall), teil('zyl', [.035, .035, .25], [0, .04, -.46], metall, [Math.PI / 2, 0, 0]), teil('box', [.08, .2, .09], [0, -.12, .08], 0x222222)],
  gewehr: f => [teil('box', [.1, .15, .75], [0, .03, -.15], f), teil('zyl', [.03, .03, .45], [0, .05, -.7], metall, [Math.PI / 2, 0, 0]), teil('box', [.07, .28, .12], [0, -.17, -.24], metall, [.25, 0, 0]), teil('box', [.08, .15, .3], [0, -.02, .32], metall), teil('box', [.05, .08, .2], [0, .15, -.1], 0x222222)],
  flinte: f => [teil('box', [.11, .14, .5], [0, .02, .05], 0x8a5a34), teil('zyl', [.05, .05, .75], [-.045, .06, -.5], metall, [Math.PI / 2, 0, 0]), teil('zyl', [.05, .05, .75], [.045, .06, -.5], metall, [Math.PI / 2, 0, 0]), teil('box', [.15, .11, .26], [0, 0, -.42], f)],
  sniper: f => [teil('box', [.1, .14, .75], [0, .02, 0], f), teil('zyl', [.028, .028, .95], [0, .05, -.8], metall, [Math.PI / 2, 0, 0]), teil('zyl', [.055, .055, .38], [0, .19, -.08], 0x111111, [Math.PI / 2, 0, 0]), teil('box', [.08, .18, .28], [0, -.03, .42], 0x333333)],
  rakete: f => [teil('zyl', [.13, .13, 1.2], [0, .08, -.15], f, [Math.PI / 2, 0, 0]), teil('zyl', [.18, .13, .2], [0, .08, -.8], metall, [-Math.PI / 2, 0, 0]), teil('box', [.07, .24, .09], [0, -.14, -.05], 0x222222)],
  verband: () => [teil('zyl', [.14, .14, .2], [0, 0, 0], 0xffffff), teil('box', [.16, .06, .3], [0, 0, 0], 0xe63946)],
  medkit: () => [teil('box', [.46, .32, .2], [0, 0, 0], 0xffffff), teil('box', [.24, .08, .22], [0, 0, 0], 0xe63946), teil('box', [.08, .24, .22], [0, 0, 0], 0xe63946)],
  trank: () => [teil('zyl', [.1, .13, .22], [0, 0, 0], 0x4cc9f0), teil('zyl', [.05, .05, .1], [0, .15, 0], 0x8a5a34)],
  fass: () => [teil('zyl', [.15, .19, .36], [0, 0, 0], 0x4361ee), teil('zyl', [.2, .2, .05], [0, 0, 0], 0xffffff), teil('zyl', [.07, .07, .12], [0, .23, 0], 0x8a5a34)],
  muni: () => [teil('box', [.34, .22, .24], [0, 0, 0], 0x6b705c), teil('box', [.36, .06, .26], [0, .08, 0], 0xffb703)],
  holz: () => [teil('box', [.6, .1, .16], [0, -.05, -.1], 0xb07b43), teil('box', [.6, .1, .16], [0, -.05, .1], 0xa06a35), teil('box', [.6, .1, .16], [0, .06, 0], 0xc08a50)],
};
const lager = {};
export function modell(name, farbe = 0xffffff) {
  const k = name + farbe;
  lager[k] ??= verschmelze(MODELLE[name](farbe));
  const m = new THREE.Mesh(lager[k], farbMat); m.castShadow = true; return m;
}
const truheUnten = verschmelze([teil('box', [1.1, .5, .7], [0, .25, 0], 0xd9962b), teil('box', [1.14, .08, .74], [0, .46, 0], 0x6b3f16), teil('box', [.12, .52, .74], [-.36, .26, 0], 0x6b3f16), teil('box', [.12, .52, .74], [.36, .26, 0], 0x6b3f16)]);
const truheOben = verschmelze([teil('box', [1.1, .26, .7], [0, .13, -.35], 0xffc23d), teil('box', [.16, .2, .06], [0, .03, -.72], 0xfff3b0), teil('box', [.12, .28, .72], [-.36, .13, -.35], 0x6b3f16), teil('box', [.12, .28, .72], [.36, .13, -.35], 0x6b3f16)]);
export function baueTruhe() {
  const g = new THREE.Group(), u = new THREE.Mesh(truheUnten, farbMat), o = new THREE.Mesh(truheOben, farbMat);
  o.position.set(0, .5, .35); u.castShadow = true; g.add(u, o); g.userData.deckel = o; return g;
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
