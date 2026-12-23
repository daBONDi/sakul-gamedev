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
  { name: 'Rumsi', farbe: 0xe63946, pause: 32, kraft: '10 Sekunden lang 50 % mehr Schaden' },
  { name: 'Flitzi', farbe: 0xffd23f, pause: 25, kraft: '8 Sekunden lang superschnell laufen' },
  { name: 'Pieksi', farbe: 0x9c6b4a, pause: 30, kraft: 'Wer dich 10 Sekunden lang trifft, piekst sich selbst' },
  { name: 'Tinti', farbe: 0x7b4fd6, pause: 30, kraft: 'Tintenwolke: Gegner in der Nähe sehen 5 Sekunden nichts' },
  { name: 'Gucki', farbe: 0x2ec4b6, pause: 40, kraft: 'Zeigt dir 12 Sekunden lang alle Gegner' },
  { name: 'Glücksi', farbe: 0xff9fc0, pause: 60, kraft: 'Findet 6 Taler und einen Schildtrank' },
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
  // Rumsi, der Stier
  () => [ei(.36, .31, .32, 0, .31, .05, 0xb3202c), ei(.3, .27, .27, 0, .72, -.04, 0xd62839), ei(.19, .13, .13, 0, .61, -.27, 0xffc9a8), ...paar(s => [ei(.028, .035, .02, s * .07, .62, -.395, 0x5a1a1a), teil('kegel', [.085, .3], [s * .34, .93, -.02], 0xfff3d6, [0, 0, s * -.75]), ei(.1, .05, .05, s * .33, .76, 0, 0xb3202c), ei(.1, .1, .13, s * .2, .08, -.14, 0x4a1218), ei(.09, .15, .09, s * .35, .4, -.1, 0xb3202c), teil('box', [.13, .035, .03], [s * .12, .86, -.27], 0x4a1218, [0, 0, s * .45])]), ...augen(.77, -.285, .12), ei(.13, .1, .1, 0, .97, -.06, 0x4a1218), teil('zyl', [.055, .055, .02], [0, .53, -.4], 0xffc53a, [Math.PI / 2, 0, 0]), ...naht(.38, -.28, 4, 0xffc9a8)],
  // Flitzi, das Küken
  () => [ei(.33, .33, .32, 0, .36, .02, 0xffd23f), ei(.25, .23, .23, 0, .78, -.05, 0xffdf66), ei(.2, .2, .06, 0, .34, -.27, 0xfff0b3), teil('kegel', [.075, .17], [0, .73, -.33], 0xff8a1f, [-Math.PI / 2, 0, 0]), ...augen(.81, -.26, .1), ...backen(.71, -.255, .16), ...paar(s => [ei(.07, .16, .15, s * .33, .4, .03, 0xffc21f), ei(.09, .035, .13, s * .13, .035, -.09, 0xff8a1f)]), ...[-.07, 0, .07].map((x, i) => ei(.03, .1, .03, x, 1.03 - Math.abs(x), -.02 + i * .01, 0xffc21f)), teil('box', [.5, .06, .06], [0, .9, -.16], 0xe63946), ...paar(s => [teil('box', [.05, .055, .42], [s * .235, .9, -.02], 0xe63946)])],
  // Pieksi, der Igel
  () => [ei(.34, .3, .34, 0, .32, .06, 0x7a4f35), ei(.22, .2, .2, 0, .34, -.25, 0xf2d3ab), teil('kegel', [.1, .2], [0, .31, -.46], 0xf2d3ab, [-Math.PI / 2, 0, 0]), ei(.045, .045, .045, 0, .32, -.57, 0x1c1c24), ...augen(.41, -.425, .1), ...backen(.31, -.43, .16), ...paar(s => [ei(.06, .07, .04, s * .19, .53, -.17, 0xd9a877), ei(.08, .06, .11, s * .17, .05, -.17, 0xd9a877)]),
    ...Array.from({ length: 34 }, (_, i) => { const a = .25 + (i % 6) * .27, b = i * 1.17, x = Math.sin(b) * Math.sin(a), y = Math.cos(a), z = Math.cos(b) * Math.sin(a); if (z < -.45) return null; const g = teil('kegel', [.045, .22], [0, .1, 0], i % 2 ? 0x4d2f1e : 0xb98a62); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize())); return g.translate(x * .3, .34 + y * .26, .06 + z * .3); }).filter(Boolean)],
  // Tinti, die Krake
  () => [ei(.35, .36, .33, 0, .62, 0, 0x8d62e6), ...Array.from({ length: 8 }, (_, i) => { const a = i * .785 + .39, x = Math.cos(a), z = Math.sin(a); return [ei(.1, .15, .1, x * .22, .28, z * .21, 0x7b4fd6), ei(.12, .07, .12, x * .36, .12, z * .34, 0x8d62e6), ei(.05, .06, .05, x * .47, .17, z * .45, 0xc9b0ff)]; }).flat(), ...augen(.64, -.32, .14, .07), ...backen(.52, -.31, .23), teil('box', [.13, .02, .02], [0, .5, -.335], 0x2b1a55), ...[[.17, .9, -.1], [-.12, .94, .05], [.05, .88, .2]].map(([x, y, z]) => ei(.06, .03, .06, x, y, z, 0xc9b0ff)), teil('zyl', [.13, .13, .02], [.02, 1, 0], 0x1d2b53), teil('zyl', [.1, .14, .09], [.02, 1.05, 0], 0xffffff)],
  // Gucki, die Eule
  () => [ei(.32, .37, .29, 0, .4, .02, 0x1f9e93), ei(.29, .24, .25, 0, .8, -.02, 0x2ec4b6), ei(.21, .24, .07, 0, .36, -.25, 0xe3fbf5), ...paar(s => [teil('zyl', [.13, .13, .03], [s * .13, .82, -.25], 0xfff6d6, [Math.PI / 2, 0, 0]), teil('zyl', [.15, .15, .02], [s * .13, .82, -.24], 0xffc53a, [Math.PI / 2, 0, 0]), ...knopf(s * .13, .82, -.275, .075), teil('kegel', [.08, .2], [s * .2, 1.04, .01], 0x1f9e93, [0, 0, s * -.35]), ei(.07, .24, .16, s * .33, .42, .03, 0x15766d), ei(.08, .04, .1, s * .12, .04, -.1, 0xffa53a)]), teil('kegel', [.05, .13], [0, .73, -.3], 0xffa53a, [Math.PI + .5, 0, 0]), ...[0, 1, 2].flatMap(i => [-1, 0, 1].map(k => teil('box', [.07, .025, .015], [k * .1, .48 - i * .1, -.315 + Math.abs(k) * .025], 0x7fd9cf)))],
  // Glücksi, das Schweinchen
  () => [ei(.36, .32, .37, 0, .35, .06, 0xffa9c6), ei(.28, .25, .24, 0, .52, -.26, 0xffbdd4), teil('zyl', [.12, .12, .09], [0, .48, -.51], 0xff86ae, [Math.PI / 2, 0, 0]), ...paar(s => [ei(.025, .04, .02, s * .045, .48, -.555, 0x8a2f52), teil('kegel', [.1, .19], [s * .19, .76, -.23], 0xff86ae, [-.3, 0, s * -.35]), ei(.1, .12, .1, s * .2, .1, -.15, 0xff93b8), ei(.1, .12, .1, s * .2, .1, .27, 0xff93b8)]), ...augen(.6, -.47, .13, .05), ...backen(.48, -.48, .21), ...[0, 1, 2, 3, 4].map(i => ei(.03, .03, .03, Math.sin(i * 1.6) * .06, .42 + i * .025, .45 + i * .02, 0xff86ae)), ...[0, 1, 2, 3].map(i => ei(.065, .025, .065, .1 + Math.cos(i * 1.571) * .06, .69, .1 + Math.sin(i * 1.571) * .06, 0x4fc24a)), teil('zyl', [.09, .09, .02], [-.3, .42, -.02], 0xffc53a, [0, 0, 1.2])],
];
function korb() { return [teil('zyl', [.5, .38, .24], [0, .12, 0], 0xb07b43), teil('zyl', [.54, .54, .07], [0, .25, 0], 0xd09c62), teil('zyl', [.45, .45, .06], [0, .27, 0], 0xff8fa8), ...Array.from({ length: 10 }, (_, i) => teil('box', [.06, .22, .05], [Math.cos(i * .628) * .46, .12, Math.sin(i * .628) * .46], 0x8a5a34, [0, -i * .628, 0]))]; }
const lager = [];
export function baueTier(nr) { lager[nr] ??= verschmelze(FORM[nr]()); const m = new THREE.Mesh(lager[nr], farbMat); m.castShadow = true; return m; }
