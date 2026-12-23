// figuren.js – Aussehen: Skins, Waffen, Truhen. Alles aus einfachen Formen gebaut.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Baut ein farbiges Teil. art: box [b,h,t] | ball [r] | zyl [rOben,rUnten,h] | kegel [r,h]
export function teil(art, m, p, farbe, dreh) {
  let g = art === 'bogen' ? new THREE.CylinderGeometry(m[0], m[0], m[1], 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2) // halbe Rolle
    : art === 'box' ? new THREE.BoxGeometry(...m) : art === 'ball' ? new THREE.IcosahedronGeometry(m[0], m[0] < .13 ? 0 : 1)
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
];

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
    default: return [k(), ...augen(0x5a189a), teil('zyl', [.24, .22, .1], [0, .46, 0], 0xff9e00), ...[0, 1, 2, 3, 4].map(i => teil('kegel', [.06, .16], [Math.cos(i * 1.257) * .19, .58, Math.sin(i * 1.257) * .19], 0xff9e00))];
  }
}

export function baueFigur(skin) {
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
  const gleiter = netz([teil('box', [.05, 1.4, .05], [-.35, 2.2, 0], 0x333333, [0, 0, .25]), teil('box', [.05, 1.4, .05], [.35, 2.2, 0], 0x333333, [0, 0, -.25]),
    ...[-2, -1, 0, 1, 2].map(i => teil('box', [.62, .1, 1.5], [i * .58, 3 - i * i * .1, 0], i % 2 ? 0xffffff : skin.hemd, [0, 0, -i * .2]))]);
  gleiter.visible = false; f.add(gleiter);
  return { gruppe: f, ober, kopf, al, ar, bl, br, hand, gleiter, inHand: null };
}

// ---------- Waffen-Modelle (zeigen nach -z) ----------
const metall = 0x3a4250;
const dreh90 = [Math.PI / 2, 0, 0];
const MODELLE = {
  hacke: () => [teil('zyl', [.035, .045, .95], [0, .1, 0], 0x8a5a34), teil('zyl', [.05, .05, .2], [0, -.26, 0], 0x33415c), teil('box', [.13, .16, .18], [0, .55, 0], 0x4a5568), teil('box', [.08, .1, .34], [0, .56, -.2], 0xb0bec5, [.12, 0, 0]), teil('box', [.08, .1, .3], [0, .56, .2], 0xb0bec5, [-.12, 0, 0]), teil('kegel', [.075, .26], [0, .53, -.48], 0xeceff1, [-Math.PI / 2 - .2, 0, 0]), teil('box', [.16, .05, .1], [0, .51, .37], 0xeceff1), teil('box', [.14, .03, .2], [0, .6, 0], 0xffd23f)],
  pistole: f => [teil('box', [.09, .12, .44], [0, .05, -.12], metall), teil('box', [.1, .05, .4], [0, .12, -.13], f), teil('zyl', [.03, .03, .07], [0, .07, -.36], 0x111111, dreh90), teil('box', [.085, .23, .11], [0, -.09, .05], 0x222222, [.18, 0, 0]), teil('box', [.095, .03, .1], [0, -.05, .04], f), teil('box', [.02, .02, .13], [0, -.075, -.08], metall), teil('box', [.02, .07, .02], [0, -.045, -.14], metall), teil('box', [.02, .035, .03], [0, .16, -.3], 0xff595e), teil('box', [.05, .035, .03], [0, .16, .04], 0x111111), ...[0, 1, 2].map(i => teil('box', [.106, .04, .012], [0, .12, .03 - i * .025], 0x222222))],
  mp: f => [teil('box', [.1, .14, .5], [0, .04, -.12], f), teil('box', [.105, .04, .42], [0, .02, -.12], metall), teil('box', [.07, .32, .09], [0, -.17, -.18], metall, [-.12, 0, 0]), teil('box', [.075, .03, .1], [0, -.32, -.2], 0xffd23f), teil('zyl', [.03, .03, .22], [0, .05, -.45], metall, dreh90), teil('zyl', [.045, .045, .1], [0, .05, -.55], 0x111111, dreh90), teil('box', [.08, .2, .09], [0, -.11, .07], 0x222222, [.18, 0, 0]), teil('box', [.03, .03, .3], [0, .06, .26], metall), teil('box', [.05, .16, .03], [0, .01, .41], metall), teil('box', [.04, .05, .24], [0, .135, -.12], 0x222222), teil('box', [.02, .05, .02], [0, .17, -.33], 0xff595e)],
  gewehr: f => [teil('box', [.1, .13, .55], [0, .04, -.06], f), teil('box', [.085, .1, .36], [0, .04, -.48], metall), ...[0, 1, 2, 3].map(i => teil('box', [.092, .03, .04], [0, .05, -.36 - i * .075], 0x111111)), teil('zyl', [.024, .024, .3], [0, .05, -.78], metall, dreh90), teil('zyl', [.04, .035, .09], [0, .05, -.93], 0x111111, dreh90), teil('box', [.07, .16, .12], [0, -.1, -.2], metall), teil('box', [.07, .16, .12], [0, -.22, -.235], metall, [-.35, 0, 0]), teil('box', [.08, .19, .09], [0, -.1, .1], 0x222222, [.25, 0, 0]), teil('box', [.07, .1, .22], [0, .02, .3], metall), teil('box', [.085, .19, .06], [0, -.01, .43], 0x222222), teil('box', [.045, .03, .4], [0, .12, -.1], 0x222222), teil('box', [.07, .08, .12], [0, .17, -.06], 0x222222), teil('box', [.05, .055, .01], [0, .175, -.125], 0x4cc9f0), teil('box', [.105, .025, .2], [0, .03, -.02], 0xffffff)],
  flinte: f => [teil('box', [.1, .13, .26], [0, .03, -.03], metall), teil('box', [.09, .12, .36], [0, -.03, .26], 0x8a5a34, [.2, 0, 0]), teil('box', [.1, .16, .05], [0, -.07, .45], 0x4a2c17, [.2, 0, 0]), teil('zyl', [.042, .042, .75], [-.045, .07, -.5], metall, dreh90), teil('zyl', [.042, .042, .75], [.045, .07, -.5], metall, dreh90), teil('zyl', [.05, .05, .04], [-.045, .07, -.86], 0x111111, dreh90), teil('zyl', [.05, .05, .04], [.045, .07, -.86], 0x111111, dreh90), teil('box', [.15, .1, .28], [0, 0, -.42], f), ...[0, 1, 2, 3].map(i => teil('box', [.16, .07, .02], [0, 0, -.33 - i * .06], 0x4a2c17)), ...[0, 1, 2].map(i => teil('zyl', [.02, .02, .08], [.065, .04, -.1 + i * .06], 0xe63946)), teil('ball', [.018], [0, .13, -.84], 0xffd23f)],
  sniper: f => [teil('box', [.09, .13, .7], [0, .02, -.02], f), teil('zyl', [.024, .03, .95], [0, .05, -.8], metall, dreh90), teil('box', [.08, .07, .14], [0, .05, -1.3], 0x111111), teil('zyl', [.04, .04, .32], [0, .2, -.08], 0x222222, dreh90), teil('zyl', [.05, .065, .1], [0, .2, -.28], 0x111111, dreh90), teil('zyl', [.055, .055, .015], [0, .2, -.335], 0x4cc9f0, dreh90), teil('zyl', [.055, .045, .07], [0, .2, .11], 0x111111, dreh90), teil('box', [.03, .06, .04], [0, .13, -.18], metall), teil('box', [.03, .06, .04], [0, .13, .02], metall), teil('box', [.08, .19, .09], [0, -.1, .12], 0x222222, [.25, 0, 0]), teil('box', [.075, .14, .3], [0, -.02, .42], 0x333333), teil('box', [.07, .05, .18], [0, .08, .4], f), teil('box', [.06, .12, .12], [0, -.09, -.14], metall), teil('zyl', [.012, .012, .1], [.08, .07, .06], 0xb0bec5, [0, 0, Math.PI / 2]), teil('ball', [.025], [.13, .07, .06], 0xb0bec5), teil('box', [.02, .26, .02], [-.07, -.1, -.6], metall, [0, 0, -.35]), teil('box', [.02, .26, .02], [.07, -.1, -.6], metall, [0, 0, .35])],
  rakete: f => [teil('zyl', [.12, .12, 1.1], [0, .08, -.15], f, dreh90), teil('zyl', [.13, .19, .2], [0, .08, -.76], metall, dreh90), teil('zyl', [.19, .13, .16], [0, .08, .46], metall, dreh90), ...[-.45, -.1, .25].map(z => teil('zyl', [.135, .135, .05], [0, .08, z], 0x222222, dreh90)), teil('kegel', [.09, .2], [0, .08, -.88], 0xe63946, [-Math.PI / 2, 0, 0]), teil('box', [.07, .22, .09], [0, -.13, -.02], 0x222222, [.2, 0, 0]), teil('box', [.07, .18, .08], [0, -.12, -.34], 0x222222), teil('box', [.05, .14, .06], [-.13, .22, -.25], 0x222222), teil('box', [.045, .06, .01], [-.13, .25, -.285], 0x4cc9f0), teil('box', [.02, .06, .3], [.12, .08, .06], 0xffffff)],
  revolver: f => [teil('box', [.07, .1, .16], [0, .05, .02], metall), teil('zyl', [.065, .065, .14], [0, .06, -.11], f, dreh90), ...[0, 1, 2, 3, 4, 5].map(i => teil('zyl', [.014, .014, .15], [Math.cos(i * 1.047) * .042, .06 + Math.sin(i * 1.047) * .042, -.11], 0x111111, dreh90)), teil('box', [.06, .08, .34], [0, .09, -.34], f), teil('zyl', [.024, .024, .06], [0, .09, -.52], 0x111111, dreh90), teil('box', [.02, .04, .04], [0, .15, -.47], 0xff595e), teil('box', [.03, .07, .04], [0, .13, .09], 0xb0bec5, [.5, 0, 0]), teil('box', [.08, .24, .1], [0, -.1, .09], 0x8a5a34, [.35, 0, 0]), teil('box', [.085, .04, .11], [0, -.2, .13], 0xffd23f, [.35, 0, 0]), teil('box', [.02, .02, .13], [0, -.06, -.06], metall)],
  minigun: f => [teil('box', [.2, .2, .34], [0, .02, .08], f), teil('zyl', [.13, .13, .08], [0, .02, -.14], metall, dreh90), ...[0, 1, 2, 3, 4, 5].map(i => teil('zyl', [.026, .026, .72], [Math.cos(i * 1.047) * .075, .02 + Math.sin(i * 1.047) * .075, -.5], 0x8b95a3, dreh90)), teil('zyl', [.115, .115, .05], [0, .02, -.42], f, dreh90), teil('zyl', [.115, .115, .05], [0, .02, -.8], metall, dreh90), teil('zyl', [.13, .13, .22], [0, -.18, .06], metall), teil('box', [.05, .14, .05], [0, .19, .1], 0x222222), teil('box', [.05, .05, .26], [0, .26, .02], 0x222222), teil('box', [.07, .22, .08], [0, -.12, .28], 0x222222, [.3, 0, 0]), ...[0, 1, 2, 3].map(i => teil('box', [.05, .025, .07], [.13, -.02 - i * .04, .06], 0xffd23f))],
  armbrust: f => [teil('box', [.08, .1, .85], [0, 0, -.12], f), teil('box', [.05, .03, .7], [0, .06, -.2], 0x4a2c17), ...[-1, 1].flatMap(x => [teil('box', [.34, .06, .07], [x * .17, .03, -.5], metall, [0, x * -.25, 0]), teil('box', [.24, .05, .06], [x * .42, .03, -.38], metall, [0, x * -.65, 0]), teil('box', [.52, .012, .012], [x * .25, .05, -.17], 0xffffff, [0, x * -.24, 0])]), teil('zyl', [.014, .014, .7], [0, .085, -.36], 0xc08a50, dreh90), teil('kegel', [.035, .1], [0, .085, -.74], 0xeceff1, [-Math.PI / 2, 0, 0]), teil('box', [.09, .01, .12], [0, .085, -.04], 0xe63946), teil('box', [.08, .2, .09], [0, -.12, .06], 0x222222, [.25, 0, 0]), teil('box', [.075, .15, .16], [0, -.03, .36], metall)],
  plopp: f => [teil('zyl', [.09, .09, .5], [0, .06, -.42], f, dreh90), teil('zyl', [.11, .1, .07], [0, .06, -.68], metall, dreh90), teil('zyl', [.075, .075, .02], [0, .06, -.72], 0x111111, dreh90), teil('zyl', [.16, .16, .2], [0, .02, -.1], metall, dreh90), ...[0, 1, 2, 3, 4, 5].map(i => teil('ball', [.045], [Math.cos(i * 1.047) * .11, .02 + Math.sin(i * 1.047) * .11, -.21], 0x7dff6b)), teil('box', [.09, .13, .24], [0, .03, .1], f), teil('box', [.08, .13, .24], [0, -.01, .33], 0x8a5a34, [.15, 0, 0]), teil('box', [.08, .2, .09], [0, -.12, .1], 0x222222, [.25, 0, 0]), teil('box', [.07, .15, .07], [0, -.07, -.42], 0x222222), teil('box', [.02, .07, .02], [0, .17, -.62], 0xff595e)],
  laser: f => [teil('box', [.11, .13, .5], [0, .03, 0], f), teil('box', [.07, .06, .5], [0, .1, -.42], metall), teil('box', [.07, .05, .5], [0, -.03, -.42], metall), teil('zyl', [.03, .03, .52], [0, .035, -.42], 0xff3b6b, dreh90), ...[-.24, -.4, -.56].map(z => teil('zyl', [.062, .062, .025], [0, .035, z], 0xff9bb3, dreh90)), teil('ball', [.05], [0, .035, -.7], 0xff3b6b), teil('box', [.02, .06, .3], [.06, .04, 0], 0xff3b6b), teil('box', [.02, .06, .3], [-.06, .04, 0], 0xff3b6b), teil('box', [.05, .05, .18], [0, .13, .05], 0x222222), teil('box', [.08, .2, .09], [0, -.11, .08], 0x222222, [.25, 0, 0]), teil('box', [.08, .15, .18], [0, 0, .33], metall)],
  eis: f => [teil('box', [.12, .15, .4], [0, .03, .02], f), teil('zyl', [.09, .09, .3], [0, .18, .02], 0x8be9ff, dreh90), teil('zyl', [.1, .1, .04], [0, .18, -.12], metall, dreh90), teil('zyl', [.1, .1, .04], [0, .18, .16], metall, dreh90), teil('zyl', [.05, .07, .34], [0, .04, -.34], metall, dreh90), teil('zyl', [.12, .05, .12], [0, .04, -.55], f, [-Math.PI / 2, 0, 0]), ...[0, 1, 2, 3].map(i => teil('kegel', [.03, .16], [Math.cos(i * 1.57) * .08, .04 + Math.sin(i * 1.57) * .08, -.65], 0xdff8ff, [-Math.PI / 2, 0, 0])), teil('box', [.08, .2, .09], [0, -.12, .1], 0x222222, [.25, 0, 0]), teil('box', [.13, .08, .02], [0, .04, .23], 0xffffff)],
  konfetti: f => [teil('zyl', [.09, .16, .5], [0, .05, -.4], f, dreh90), teil('zyl', [.17, .17, .05], [0, .05, -.66], 0xffd23f, dreh90), teil('zyl', [.14, .14, .02], [0, .05, -.69], 0x222222, dreh90), ...[-.5, -.35, -.22].map((z, i) => teil('zyl', [.165 - i * .022, .165 - i * .022, .04], [0, .05, z], [0xff5d8f, 0x4cc9f0, 0x8ac926][i], dreh90)), ...[0, 1, 2, 3, 4].map(i => teil('box', [.05, .05, .02], [Math.cos(i * 1.257) * .08, .05 + Math.sin(i * 1.257) * .08, -.71], [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0xb14bff][i], [0, 0, i])), teil('box', [.13, .15, .26], [0, .03, 0], metall), teil('box', [.08, .2, .09], [0, -.12, .06], 0x222222, [.25, 0, 0]), teil('box', [.09, .12, .2], [0, 0, .22], 0x8a5a34)],
  granate: () => [teil('ball', [.16], [0, 0, 0], 0x7dff6b), teil('zyl', [.165, .165, .05], [0, 0, 0], 0x222222), teil('zyl', [.05, .05, .08], [0, .17, 0], 0xb0bec5)],
  verband: () => [teil('zyl', [.14, .14, .2], [0, 0, 0], 0xffffff), teil('box', [.16, .06, .3], [0, 0, 0], 0xe63946)],
  medkit: () => [teil('box', [.46, .32, .2], [0, 0, 0], 0xffffff), teil('box', [.24, .08, .22], [0, 0, 0], 0xe63946), teil('box', [.08, .24, .22], [0, 0, 0], 0xe63946)],
  trank: () => [teil('zyl', [.07, .13, .1], [0, .1, 0], 0x9be7ff), teil('zyl', [.13, .14, .2], [0, -.04, 0], 0x3ab8f0), teil('zyl', [.146, .146, .06], [0, -.05, 0], 0xffffff), teil('zyl', [.05, .05, .08], [0, .18, 0], 0x9be7ff), teil('zyl', [.045, .055, .07], [0, .25, 0], 0x8a5a34), teil('ball', [.03], [.05, .02, -.11], 0xffffff)],
  fass: () => [teil('zyl', [.2, .17, .18], [0, -.09, 0], 0x4361ee), teil('zyl', [.17, .2, .18], [0, .09, 0], 0x4361ee), teil('zyl', [.21, .21, .04], [0, 0, 0], 0xffd23f), teil('zyl', [.185, .185, .03], [0, -.17, 0], 0xb0bec5), teil('zyl', [.185, .185, .03], [0, .17, 0], 0xb0bec5), teil('zyl', [.07, .07, .1], [0, .23, 0], 0x8a5a34), teil('box', [.13, .13, .03], [0, .01, -.2], 0xffffff, [0, 0, .785]), teil('box', [.07, .07, .03], [0, .01, -.21], 0x4cc9f0, [0, 0, .785])],
  muni: () => [teil('box', [.36, .22, .24], [0, 0, 0], 0x5c6b45), teil('box', [.38, .05, .26], [0, .11, 0], 0x47543a), teil('box', [.12, .025, .04], [0, .17, 0], 0x222222), teil('box', [.02, .05, .04], [-.06, .15, 0], 0x222222), teil('box', [.02, .05, .04], [.06, .15, 0], 0x222222), teil('box', [.2, .1, .01], [0, 0, -.125], 0xffd23f), ...[-.06, 0, .06].map(x => teil('box', [.025, .07, .015], [x, 0, -.13], 0x9c5a2e)), teil('box', [.05, .08, .02], [0, .08, .13], 0xb0bec5)],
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
export function modell(name, farbe = 0xffffff, skin = 0) {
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
export function baueTruhe() {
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
