// tiere.js – die Kuscheltiere: Aussehen und Namen. Was ihre Kraft macht, steht in spiel.js (tierKraft)
import * as THREE from 'three';
import { teil, verschmelze, farbMat } from './figuren.js';

const ei = (rx, ry, rz, x, y, z, f) => { const g = teil('plusch', [1], [0, 0, 0], f).scale(rx, ry, rz); g.computeVertexNormals(); return g.translate(x, y, z); };
const knopf = (x, y, z, r = .055, f = 0x1c1c24) => [teil('zyl', [r, r, .03], [x, y, z], f, [Math.PI / 2, 0, 0]), teil('box', [r * .9, .012, .012], [x, y, z - .018], 0xffffff, [0, 0, .78]), teil('box', [r * .9, .012, .012], [x, y, z - .018], 0xffffff, [0, 0, -.78])]; // Knopfauge mit Faden
const augen = (y, z, d = .12, r) => [...knopf(-d, y, z, r), ...knopf(d, y, z, r)];
const naht = (y0, z, n, f) => Array.from({ length: n }, (_, i) => teil('box', [.05, .012, .012], [0, y0 - i * .045, z + i * i * .004], f)); // Nähte am Bauch
const backen = (y, z, d = .2) => [-1, 1].map(s => teil('zyl', [.04, .04, .015], [s * d, y, z], 0xff9fb8, [Math.PI / 2, 0, 0]));
const paar = f => [-1, 1].flatMap(f);

export const TIERE = [
  { name: 'Keins', level: 1, kraft: 'Du startest ohne Kuscheltier' },
  { name: 'Blubb', farbe: 0x4cc9f0, pause: 25, kraft: 'Heilt dir 40 Leben' },
  { name: 'Schildi', farbe: 0x58c472, pause: 25, kraft: 'Gibt dir 40 Schild' },
  { name: 'Flausch', farbe: 0xffa8d0, pause: 18, kraft: 'Schleudert dich hoch in die Luft' },
  { name: 'Grummel', farbe: 0xb58a62, pause: 50, kraft: 'Buddelt eine Waffe und Holz aus' },
  { name: 'Funki', farbe: 0xff7b2e, pause: 20, kraft: 'Spuckt 3 Feuerbälle auf Gegner' },
  { name: 'Buhu', farbe: 0xc9b8ff, pause: 35, kraft: 'Macht dich 7 Sekunden unsichtbar' },
];
const FORM = [
  // Leeres Körbchen
  () => korb(),
  // Blubb, der Wal
  () => [ei(.36, .31, .42, 0, .34, 0, 0x4cc9f0), ei(.3, .2, .34, 0, .22, -.06, 0xe8faff), ...augen(.38, -.385, .17), ...backen(.28, -.4, .25), teil('box', [.12, .015, .02], [0, .27, -.41], 0x1c1c24), ...paar(s => [ei(.17, .05, .11, s * .42, .24, .02, 0x35aeda), ei(.17, .05, .12, s * .15, .48, .5, 0x35aeda)]), ei(.09, .13, .12, 0, .43, .41, 0x4cc9f0), teil('zyl', [.03, .03, .12], [0, .7, 0], 0xbdf3ff), ...paar(s => [ei(.09, .05, .05, s * .08, .79, 0, 0xbdf3ff)]), ...naht(.2, -.4, 3, 0x9ad6ea)],
  // Schildi, die Schildkröte
  () => [ei(.4, .27, .4, 0, .36, .06, 0x3b9c57), ei(.43, .1, .43, 0, .24, .06, 0xf3e3a4), ei(.21, .2, .2, 0, .4, -.4, 0x8be08f), ...augen(.45, -.59, .09, .045), ...backen(.37, -.585, .15), teil('box', [.09, .014, .02], [0, .345, -.6], 0x1c1c24), ...paar(s => [ei(.12, .09, .14, s * .3, .14, -.2, 0x8be08f), ei(.11, .09, .12, s * .28, .14, .32, 0x8be08f)]), ei(.05, .05, .1, 0, .22, .5, 0x8be08f), ...[[0, .62, .06], [.22, .55, -.06], [-.22, .55, -.06], [.2, .54, .24], [-.2, .54, .24]].map(([x, y, z]) => ei(.095, .04, .095, x, y, z, 0xffd23f))],
  // Flausch, der Hase
  () => [ei(.3, .29, .27, 0, .29, .03, 0xffc4de), ei(.27, .25, .25, 0, .66, -.03, 0xffd6e8), ei(.17, .19, .06, 0, .28, -.21, 0xffffff), ...paar(s => [ei(.075, .27, .055, s * .13, 1.02, .02, 0xffd6e8), ei(.045, .2, .03, s * .13, 1.02, -.03, 0xff8fbf), ei(.09, .07, .13, s * .15, .06, -.12, 0xffd6e8), ei(.075, .12, .075, s * .28, .38, -.1, 0xffd6e8)]), ...augen(.7, -.275, .1), ...backen(.6, -.265, .16), ei(.035, .028, .03, 0, .63, -.285, 0xff5d8f), ei(.11, .11, .11, 0, .22, .31, 0xffffff), ...naht(.36, -.275, 4, 0xff8fbf)],
  // Grummel, der Bär
  () => [ei(.34, .33, .29, 0, .32, .03, 0xa87a50), ei(.3, .27, .27, 0, .76, -.02, 0xb58a62), ei(.21, .21, .07, 0, .31, -.24, 0xe9cfa6), ei(.14, .1, .1, 0, .69, -.26, 0xe9cfa6), ei(.045, .035, .03, 0, .74, -.35, 0x2b1a10), ...paar(s => [ei(.1, .1, .06, s * .23, .98, 0, 0xa87a50), ei(.06, .06, .04, s * .23, .98, -.05, 0xe9cfa6), ei(.11, .09, .16, s * .19, .07, -.16, 0xa87a50), ei(.09, .15, .09, s * .34, .42, -.09, 0xa87a50), teil('box', [.12, .03, .03], [s * .12, .9, -.25], 0x4a2c17, [0, 0, s * .3])]), ...augen(.81, -.265, .11), teil('box', [.11, .11, .02], [.14, .22, -.285], 0x5fa8d3, [0, .2, .2]), ...naht(.42, -.3, 4, 0x8a5a34)],
  // Funki, der Fuchs
  () => [ei(.28, .28, .26, 0, .28, .03, 0xff7b2e), ei(.29, .24, .25, 0, .66, -.02, 0xff8a3d), ei(.15, .19, .06, 0, .29, -.21, 0xfff3e0), ei(.12, .08, .13, 0, .59, -.24, 0xfff3e0), ei(.035, .03, .03, 0, .62, -.37, 0x1c1c24), ...paar(s => [teil('kegel', [.1, .24], [s * .17, .93, .01], 0xff7b2e, [0, 0, s * -.2]), teil('kegel', [.055, .15], [s * .165, .91, -.05], 0x3a1d12, [0, 0, s * -.2]), ei(.085, .07, .13, s * .14, .06, -.12, 0x3a1d12), ei(.07, .12, .07, s * .26, .37, -.1, 0xff7b2e)]), ...augen(.71, -.255, .115), ei(.13, .13, .24, .1, .32, .38, 0xff7b2e), ei(.12, .17, .13, .14, .5, .56, 0xffb12e), teil('kegel', [.09, .22], [.15, .72, .58], 0xffe14d), ...naht(.38, -.275, 3, 0xffb98a)],
  // Buhu, der Geist
  () => [ei(.31, .37, .28, 0, .52, 0, 0xe6defa), ...Array.from({ length: 7 }, (_, i) => ei(.1, .15, .1, Math.cos(i * .898) * .2, .2 + (i % 2) * .05, Math.sin(i * .898) * .17, 0xd8ccf5)), ...paar(s => [ei(.13, .07, .07, s * .34, .5, -.08, 0xe6defa)]), ...augen(.62, -.265, .11, .06), ...backen(.52, -.27, .19), ei(.05, .06, .02, 0, .48, -.285, 0x4a3a78), teil('box', [.13, .12, .02], [.12, .34, -.25], 0xff9fce, [.2, -.3, .15]), teil('zyl', [.12, .15, .1], [.08, .9, 0], 0x4a3a78, [0, 0, -.2]), teil('zyl', [.2, .2, .025], [.07, .86, 0], 0x4a3a78, [0, 0, -.2])],
];
function korb() { return [teil('zyl', [.5, .38, .24], [0, .12, 0], 0xb07b43), teil('zyl', [.54, .54, .07], [0, .25, 0], 0xd09c62), teil('zyl', [.45, .45, .06], [0, .27, 0], 0xff8fa8), ...Array.from({ length: 10 }, (_, i) => teil('box', [.06, .22, .05], [Math.cos(i * .628) * .46, .12, Math.sin(i * .628) * .46], 0x8a5a34, [0, -i * .628, 0]))]; }
const lager = [];
export function baueTier(nr) { lager[nr] ??= verschmelze(FORM[nr]()); const m = new THREE.Mesh(lager[nr], farbMat); m.castShadow = true; return m; }
