// leben.js – Tiere und Dinge, die sich auf der Insel bewegen (nur zum Anschauen)
import * as THREE from 'three';
import { teil, verschmelze, farbMat } from './figuren.js';

export function lebenStarten(szene, W) {
  const netz = l => new THREE.Mesh(verschmelze(l), farbMat), zw = (a, b) => a + Math.random() * (b - a), dinge = [];
  // Möwen: kreisen in kleinen Gruppen und schlagen mit den Flügeln
  const rumpf = () => netz([teil('box', [.24, .22, .8], [0, 0, 0], 0xffffff), teil('box', [.2, .2, .24], [0, .1, -.48], 0xffffff), teil('kegel', [.06, .24], [0, .08, -.7], 0xff9f1c, [-Math.PI / 2, 0, 0]), teil('box', [.3, .05, .3], [0, .02, .5], 0xadb5bd), teil('box', [.04, .04, .04], [.1, .14, -.52], 0x111111), teil('box', [.04, .04, .04], [-.1, .14, -.52], 0x111111)]);
  const fluegel = s => netz([teil('box', [.75, .05, .36], [s * .42, 0, 0], 0xf1f3f5), teil('box', [.4, .045, .26], [s * .95, 0, .04], 0x868e96)]);
  for (let i = 0; i < 18; i++) {
    const g = new THREE.Group(), l = fluegel(-1), r = fluegel(1), schwarm = Math.floor(i / 3), w = schwarm * 1.047; g.add(rumpf(), l, r); g.scale.setScalar(1.3); szene.add(g);
    const m = [Math.cos(w) * 250, Math.sin(w) * 250], rad = zw(26, 40), h = zw(34, 48), t0 = i % 3 * .16 + schwarm, v = .28;
    dinge.push({ g, weit: 260, lauf(t) { const a = t * v + t0; g.position.set(m[0] + Math.cos(a) * rad, h + Math.sin(t * .7 + i) * 2, m[1] + Math.sin(a) * rad); g.rotation.set(0, -a + Math.PI, .25, 'YXZ'); const f = Math.sin(t * .5 + i) > .3 ? .12 : Math.sin(t * 9 + i) * .65; l.rotation.z = -f; r.rotation.z = f; } });
  }
  // Delfine: springen vor der Küste aus dem Wasser
  for (let i = 0; i < 6; i++) {
    const g = netz([teil('ball', [.5], [0, 0, 0], 0x4d96d9).scale(1, 1, 2.3), teil('ball', [.34], [0, -.16, -.1], 0xe7f5ff).scale(1, 1, 2.4), teil('kegel', [.16, .6], [0, -.02, -1.3], 0x4d96d9, [-Math.PI / 2, 0, 0]), teil('kegel', [.2, .6], [0, .6, .15], 0x3a7fc0, [.5, 0, 0]), teil('box', [1.1, .08, .36], [0, 0, 1.35], 0x3a7fc0), teil('box', [.6, .07, .28], [.55, -.2, -.35], 0x3a7fc0, [0, .5, -.4]), teil('box', [.6, .07, .28], [-.55, -.2, -.35], 0x3a7fc0, [0, -.5, .4])]); g.scale.setScalar(1.5); szene.add(g);
    const w = i * 1.047 + .4, r = 408 + i % 2 * 10, takt = zw(3.4, 4.6), t0 = zw(0, 4); let nass = true;
    dinge.push({ g, weit: 330, lauf(t, spritz) { const q = ((t + t0) % takt) / 1.5, runde = Math.floor((t + t0) / takt), a = w + runde * .03 + Math.min(q, 1) * .028; g.visible &&= q < 1; g.position.set(Math.cos(a) * r, Math.sin(Math.min(q, 1) * Math.PI) * 4.4 - 1, Math.sin(a) * r); g.rotation.set(Math.cos(Math.min(q, 1) * Math.PI) * 1.05, -a + Math.PI, 0, 'YXZ'); const jetzt = g.position.y < 0; if (jetzt !== nass && g.visible) spritz(g.position.x, .2, g.position.z, [0xffffff, 0xa5d8ff], 14, 4, .3); nass = jetzt; } });
  }
  // Heißluftballons
  [[0xe63946, 0xffd23f], [0x3a86ff, 0xffffff], [0x8ac926, 0xff5d8f], [0xb14bff, 0xffca3a]].forEach(([a, b], i) => {
    const s = 10, g = netz([...Array.from({ length: s }, (_, k) => teil('ball', [2.6], [Math.cos(k * 6.283 / s) * 2.5, 9, Math.sin(k * 6.283 / s) * 2.5], k % 2 ? a : b)), teil('ball', [3.6], [0, 11.2, 0], a), teil('zyl', [2.7, .9, 3.4], [0, 5.6, 0], b), teil('box', [1.8, 1.2, 1.8], [0, 1, 0], 0x9a6a3f), teil('box', [2, .2, 2], [0, 1.65, 0], 0x6b4423), ...[-1, 1].flatMap(x => [-1, 1].map(z => teil('box', [.07, 2.6, .07], [x * .8, 2.9, z * .8], 0x4a2c17))), teil('kegel', [.25, .9], [0, 3, 0], 0xffb12e)]);
    szene.add(g); const w = i * 1.57 + .6; dinge.push({ g, weit: 700, lauf(t) { const q = w + t * .004; g.position.set(Math.cos(q) * (190 + i * 30), 62 + i * 6 + Math.sin(t * .35 + i) * 3, Math.sin(q) * (190 + i * 30)); g.rotation.set(Math.sin(t * .5 + i) * .04, t * .05, Math.cos(t * .43 + i) * .04); } });
  });
  // Schmetterlinge auf den Wiesen
  for (let i = 0; i < 26; i++) {
    let x, z, y, v = 0; do { x = zw(-300, 300); z = zw(-300, 300); y = W.hoehe(x, z); } while ((y < 2.5 || y > 16 || W.biomBei(x, z)) && v++ < 40);
    const f = [0xff8fb3, 0xffe066, 0x9b5de5, 0x4cc9f0, 0xff924c][i % 5], g = new THREE.Group(), l = netz([teil('box', [.16, .015, .22], [-.1, 0, 0], f)]), r = netz([teil('box', [.16, .015, .22], [.1, 0, 0], f)]); g.add(netz([teil('box', [.03, .03, .2], [0, 0, 0], 0x222222)]), l, r); g.scale.setScalar(1.4); szene.add(g);
    dinge.push({ g, weit: 45, lauf(t) { const a = t * .5 + i, dx = Math.cos(a) * 3 + Math.sin(a * 2.3) * 1.5, dz = Math.sin(a * 1.3) * 3; g.rotation.y = Math.atan2(x + dx - g.position.x, z + dz - g.position.z) + Math.PI; g.position.set(x + dx, W.hoehe(x + dx, z + dz) + 1.1 + Math.sin(t * 3 + i) * .35, z + dz); const k = Math.sin(t * 17 + i) * 1.1; l.rotation.z = -k; r.rotation.z = k; } });
  }
  return (t, kam, spritz) => { for (const d of dinge) { const p = d.g.position; d.g.visible = Math.hypot(p.x - kam.x, p.z - kam.z) < d.weit; if (d.g.visible || (p.x === 0 && p.z === 0)) d.lauf(t, spritz); else if (d.weit === 330 || d.weit === 260 || d.weit === 700) { d.g.visible = false; d.lauf(t, () => {}); d.g.visible = false; } } };
}
