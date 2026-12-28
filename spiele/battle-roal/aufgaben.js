// aufgaben.js – jeden Tag 3 neue Aufgaben mit Talern und Pass-XP
import { ORTE } from './welt.js';

const BONUS = 30; // Taler, wenn alle drei geschafft sind
// Jede Aufgabe: Text, mögliche Ziele, Bild und Belohnung in Talern
const ARTEN = {
  kill: { text: n => `Schalte ${n} Gegner aus`, ziele: [2, 3, 5], bild: 'gewehr', taler: 25 },
  schaden: { text: n => `Mach ${n} Schaden`, ziele: [200, 300, 400], bild: 'flinte', taler: 20 },
  kopf: { text: n => `Triff ${n}-mal den Kopf`, ziele: [2, 3, 4], bild: 'sniper', taler: 20 },
  truhe: { text: n => `Öffne ${n} Truhen`, ziele: [3, 4, 6], bild: 'taler', taler: 15 },
  holz: { text: n => `Hacke ${n} Holz`, ziele: [150, 200, 300], bild: 'hacke', taler: 15 },
  bauen: { text: n => `Baue ${n} Teile`, ziele: [10, 15, 20], bild: 'holz', taler: 15 },
  heilen: { text: n => `Benutze ${n} Verbände oder Tränke`, ziele: [2, 3], bild: 'trank', taler: 15 },
  runde: { text: n => `Spiele ${n} Runden zu Ende`, ziele: [2, 3], bild: 'medkit', taler: 15 },
  platz: { text: n => n === 1 ? 'Komm unter die besten 10' : `Komm ${n}-mal unter die besten 10`, ziele: [1, 2], bild: 'rakete', taler: 25 },
  tanz: { text: n => n === 1 ? 'Tanze in einer Runde' : `Tanze in ${n} Runden`, ziele: [1, 2], bild: 'konfetti', taler: 10 },
  tier: { text: n => `Benutze ${n}-mal eine Kuscheltier-Kraft`, ziele: [2, 3], bild: 'tier', taler: 20 },
  fahren: { text: n => `Fahre ${n} Meter mit einem Auto`, ziele: [500, 1000, 1500], bild: 'rakete', taler: 15 },
  landen: { text: (n, ort) => `Lande hier: ${ort}`, ziele: [1], bild: 'plopp', taler: 15 },
};
const XP = 40; // Pass-XP je Aufgabe
const text = a => ARTEN[a.art].text(a.ziel, a.ort);

export function aufgabenStarten({ stand, sichere, ikon, melden, geaendert }) {
  const $ = id => document.getElementById(id), wahl = l => l[Math.floor(Math.random() * l.length)];
  let geschafft = []; // in dieser Runde fertig geworden
  const heute = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function pruefeTag() {
    if (stand.aufgaben?.tag === heute()) return;
    const alt = (stand.aufgaben?.liste || []).map(a => a.art), frei = Object.keys(ARTEN).filter(a => !alt.includes(a)), liste = []; // nicht dieselben wie gestern
    while (liste.length < 3) { const art = frei.splice(Math.floor(Math.random() * frei.length), 1)[0]; liste.push({ art, ziel: wahl(ARTEN[art].ziele), ist: 0, ...(art === 'landen' ? { ort: wahl(ORTE).name } : {}) }); }
    stand.aufgaben = { tag: heute(), liste }; sichere();
  }
  const fertig = a => a.ist >= a.ziel;
  // Wird vom Spiel gerufen, wenn etwas passiert ist
  function zaehle(art, n = 1, ort) {
    pruefeTag(); const l = stand.aufgaben.liste, a = l.find(x => x.art === art); if (!a || fertig(a) || (a.ort && a.ort !== ort)) return;
    a.ist = Math.min(a.ziel, a.ist + n);
    if (fertig(a)) {
      let t = ARTEN[art].taler; stand.passXp += XP; geschafft.push(text(a)); let m = `Aufgabe geschafft: ${text(a)}! +${t} Taler`;
      if (l.every(fertig)) { t += BONUS; m = `Alle Aufgaben für heute geschafft! +${t} Taler`; }
      stand.taler += t; melden(m); geaendert();
    }
    sichere();
  }
  function html() {
    pruefeTag(); const l = stand.aufgaben.liste, n = l.filter(fertig).length;
    return l.map(a => `<div class="aufgabe ${fertig(a) ? 'fertig' : ''}">${ikon(ARTEN[a.art].bild)}<div><b>${text(a)}</b><div class="aBalken"><i style="width:${a.ist / a.ziel * 100}%"></i></div><small>${fertig(a) ? 'Geschafft!' : `${Math.floor(a.ist)} von ${a.ziel}`}</small></div><span><b class="taler">${ARTEN[a.art].taler}</b><br><small>+${XP} XP</small></span></div>`).join('')
      + `<div class="aufgabe bonus ${n === 3 ? 'fertig' : ''}">${ikon('fass')}<div><b>Bonus: alle 3 Aufgaben</b><div class="aBalken"><i style="width:${n / 3 * 100}%"></i></div><small>${n === 3 ? 'Super! Morgen gibt es neue Aufgaben.' : `${n} von 3`}</small></div><span><b class="taler">${BONUS}</b></span></div>`;
  }
  function malen() { pruefeTag(); $('aufgabenKnopf').textContent = `Aufgaben ${stand.aufgaben.liste.filter(fertig).length}/3`; $('aufgabenListe').innerHTML = html(); }
  const zu = () => $('aufgaben').classList.add('weg');
  $('aufgabenKnopf').onclick = () => { malen(); $('aufgaben').classList.remove('weg'); };
  $('aufgaben').querySelector('.zurueck').onclick = zu; addEventListener('keydown', e => { if (e.code === 'Escape') zu(); });
  malen();
  return { zaehle, html, malen, neueRunde() { geschafft = []; }, get geschafft() { return geschafft; } };
}
