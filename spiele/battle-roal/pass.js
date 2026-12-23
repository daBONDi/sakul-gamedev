// pass.js – Goldtaler, Battle Pass und Laden. Taler gibt es nur durchs Spielen, nie für echtes Geld!
import { SKINS, WAFFEN_SKINS, GLEITER, TAENZE } from './figuren.js';
import { TIERE } from './tiere.js';

export const STUFEN_XP = 100;      // so viele XP braucht eine Pass-Stufe
export const GOLD_PREIS = 250;     // so viele Taler kostet der Gold-Pass
export const LISTEN = { skin: SKINS, waffe: WAFFEN_SKINS, gleiter: GLEITER, tanz: TAENZE, tier: TIERE };
const DOPPELT = 15;                // Taler, wenn du eine Belohnung nach einem Reset schon hast
const CHEAT = 'fortnite';          // im Menü tippen: Gold-Pass gratis!
const TITEL = { skin: 'Figuren', waffe: 'Waffen-Skins', gleiter: 'Gleiter', tanz: 'Tänze', tier: 'Kuscheltiere' }, EINS = { skin: 'Figur', waffe: 'Waffen-Skin', gleiter: 'Gleiter', tanz: 'Tanz' };
// Belohnungen: eine Zahl bedeutet Taler, sonst [Art, Name]
const FREI = { 1: 20, 3: ['waffe', 'Blitze'], 5: 30, 7: ['tanz', 'Roboter'], 9: 30, 10: ['skin', 'Frosch-Fritz'], 12: 40, 14: ['gleiter', 'Biene'], 16: 40, 18: ['waffe', 'Herzen'], 20: ['skin', 'Kürbis-Karl'], 22: 50, 24: ['tanz', 'Kreisel'], 26: 60, 28: 60, 30: ['gleiter', 'Regenbogen'] };
const GOLD = { 1: ['skin', 'Pinguin-Paul'], 4: ['waffe', 'Melone'], 6: ['gleiter', 'Eisflügel'], 8: ['tanz', 'Hampelmann'], 11: ['skin', 'Alien-Ali'], 13: ['waffe', 'Drachenhaut'], 15: ['gleiter', 'Goldschirm'], 17: ['tanz', 'Welle'], 20: ['skin', 'Zauberer Zack'], 23: ['waffe', 'Gewitter'], 25: ['gleiter', 'Drachenflügel'], 27: ['tanz', 'Kosmonaut'], 30: ['skin', 'Drachen-Dora'] };
export const PASS = Array.from({ length: 30 }, (_, i) => ({ frei: FREI[i + 1], gold: GOLD[i + 1] || 20 + Math.floor(i / 10) * 5 }));
const ausPass = {}; PASS.forEach((s, i) => { for (const b of ['frei', 'gold']) if (Array.isArray(s[b])) ausPass[s[b].join(':')] = `${b === 'gold' ? 'Gold-Pass' : 'Pass'} Stufe ${i + 1}`; });

export function ladenStarten({ stand, sichere, level, bild, klang, neuMalen, anziehen }) {
  const $ = id => document.getElementById(id);
  const stufe = () => Math.min(30, Math.floor(stand.passXp / STUFEN_XP));
  // '' = gehört dir, sonst der Grund, warum noch nicht
  const gesperrt = (art, nr) => { const x = LISTEN[art][nr]; if (x.level) return x.level > level() ? `Level ${x.level}` : ''; if (stand.besitz.includes(`${art}:${x.name}`)) return ''; return x.preis ? `${x.preis} Taler` : ausPass[`${art}:${x.name}`] || (art === 'tier' ? 'Finde es auf der Insel' : 'Geheim'); };
  const taler = n => `<span class="taler">${n}</span>`;
  const abholbar = (n, b) => n < stufe() && PASS[n][b] && (b === 'frei' || stand.goldPass) && !stand.geholt.includes(b + n);
  const wieViele = () => PASS.reduce((s, _, i) => s + (abholbar(i, 'frei') ? 1 : 0) + (abholbar(i, 'gold') ? 1 : 0), 0);
  function hole(n, b) {
    if (!abholbar(n, b)) return false; const x = PASS[n][b]; stand.geholt.push(b + n);
    if (!Array.isArray(x)) stand.taler += x; else if (stand.besitz.includes(x.join(':'))) stand.taler += DOPPELT; else stand.besitz.push(x.join(':')); return true;
  }
  // Zum Kaufen zweimal klicken, damit nichts aus Versehen passiert
  let frage = null;
  function kaufen(knopf, preis, dann) {
    if (stand.taler < preis) { knopf.textContent = `Dir fehlen ${preis - stand.taler} Taler`; klang(false); return; }
    if (frage !== knopf) { frage = knopf; knopf.textContent = 'Wirklich kaufen?'; return; }
    frage = null; stand.taler -= preis; dann(); sichere(); klang(true); alles();
  }

  function passMalen() {
    const s = stufe(), n = wieViele(); $('passReset').textContent = 'Pass zurücksetzen'; $('passReset').disabled = !stand.passXp;
    $('passInfo').innerHTML = s >= 30 ? 'Alle 30 Stufen geschafft!' : `Stufe ${s} von 30 · noch ${STUFEN_XP - stand.passXp % STUFEN_XP} XP bis Stufe ${s + 1}`; $('passBalken').firstChild.style.width = (s >= 30 ? 100 : stand.passXp % STUFEN_XP / STUFEN_XP * 100) + '%';
    $('goldKauf').classList.toggle('weg', !!stand.goldPass); $('goldKauf').innerHTML = `Gold-Pass freischalten ${taler(GOLD_PREIS)}`;
    $('alleHolen').disabled = !n; $('alleHolen').textContent = n ? `Alles abholen (${n})` : 'Nichts abzuholen';
    const karte = (i, b) => {
      const x = PASS[i][b]; if (!x) return '<div class="preis leer"></div>'; const da = stand.geholt.includes(b + i), geht = abholbar(i, b), ding = Array.isArray(x) && (da || !stand.besitz.includes(x.join(':'))), wert = Array.isArray(x) ? DOPPELT : x;
      return `<button class="preis ${b} ${da ? 'da' : geht ? 'geht' : ''}" data-hole="${i}:${b}" ${geht ? '' : 'disabled'}>${ding ? `<img alt="" src="${bild(x[0], LISTEN[x[0]].findIndex(y => y.name === x[1]))}"><b>${x[1]}</b><small>${EINS[x[0]]}</small>` : `<i class="muenze"></i><b>${wert}</b><small>Taler</small>`}<em>${da ? '✓' : geht ? 'Abholen' : b === 'gold' && !stand.goldPass ? 'Gold-Pass' : `ab Stufe ${i + 1}`}</em></button>`;
    };
    $('passReihe').innerHTML = `<div class="stufe titel"><span>Gold</span><b>Stufe</b><span>Für alle</span></div>` + PASS.map((_, i) => `<div class="stufe ${i < s ? 'ok' : ''}">${karte(i, 'gold')}<b>${i + 1}</b>${karte(i, 'frei')}</div>`).join('');
  }
  $('passReihe').onclick = e => { const k = e.target.closest('[data-hole]'); if (!k) return; const [n, b] = k.dataset.hole.split(':'); if (hole(+n, b)) { sichere(); klang(true); alles(); } };
  $('passReihe').onwheel = e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('passReihe').scrollLeft += e.deltaY; e.preventDefault(); } };
  $('alleHolen').onclick = () => { for (let i = 0; i < 30; i++) { hole(i, 'frei'); hole(i, 'gold'); } sichere(); klang(true); alles(); };
  $('goldKauf').onclick = () => kaufen($('goldKauf'), GOLD_PREIS, () => { stand.goldPass = true; });

  // Pass von vorne anfangen: Figuren, Taler und Gold-Pass bleiben, nur die Stufen starten neu
  $('passReset').onclick = () => {
    if (frage !== $('passReset')) { frage = $('passReset'); $('passReset').textContent = 'Wirklich? Du startest wieder bei Stufe 0'; return; }
    for (let i = 0; i < 30; i++) { hole(i, 'frei'); hole(i, 'gold'); } // nichts Verdientes geht verloren
    stand.passXp = 0; stand.geholt = []; sichere(); klang(true); alles(); $('passReihe').scrollLeft = 0;
  };

  let fach = 'skin';
  function ladenMalen() {
    $('ladenTabs').innerHTML = Object.keys(TITEL).map(a => `<button class="wahl ${a === fach ? 'an' : ''}" data-fach="${a}">${TITEL[a]}</button>`).join('');
    const an = { skin: stand.skin, gleiter: stand.gleiter, tanz: stand.tanz, tier: stand.tier, waffe: -1 }[fach];
    $('ladenWaren').innerHTML = LISTEN[fach].map((x, i) => { const zu = gesperrt(fach, i); return `<div class="ware ${zu ? '' : 'meins'}"><img alt="" src="${bild(fach, i)}"><b>${x.name}</b>${x.kraft ? `<small>${x.kraft}</small>` : ''}${!zu ? (i === an ? '<span class="traegt">Ausgewählt</span>' : `<button class="wahl" data-nimm="${i}">${fach === 'waffe' ? 'Für alle Waffen' : 'Auswählen'}</button>`) : x.preis ? `<button class="wahl kauf" data-kauf="${i}">${taler(x.preis)}</button>` : `<span class="zu">🔒 ${zu}</span>`}</div>`; }).join('');
  }
  $('ladenTabs').onclick = e => { const a = e.target.dataset.fach; if (a) { fach = a; ladenMalen(); $('ladenWaren').scrollTop = 0; } };
  $('ladenWaren').onclick = e => {
    const k = e.target.closest('button'); if (!k) return;
    if (k.dataset.kauf) { const x = LISTEN[fach][k.dataset.kauf]; kaufen(k, x.preis, () => { stand.besitz.push(`${fach}:${x.name}`); }); }
    if (k.dataset.nimm) { anziehen(fach, +k.dataset.nimm); klang(true); const da = k.dataset.nimm; ladenMalen(); if (fach === 'waffe') { const n = $('ladenWaren').querySelector(`[data-nimm="${da}"]`); if (n) n.textContent = 'Haben jetzt alle!'; } }
  };
  function alles() {
    frage = null; for (const e of document.querySelectorAll('.konto')) e.innerHTML = taler(stand.taler);
    const n = wieViele(); $('passKnopf').innerHTML = `Battle Pass${n ? ` <span class="punkt">${n}</span>` : ''}`;
    if (!$('pass').classList.contains('weg')) passMalen(); if (!$('laden').classList.contains('weg')) ladenMalen();
  }
  $('passKnopf').onclick = () => { frage = null; $('pass').classList.remove('weg'); alles(); const s = $('passReihe').children[Math.max(1, stufe())]; $('passReihe').scrollLeft = s.offsetLeft - 140; };
  $('ladenKnopf').onclick = () => { $('laden').classList.remove('weg'); alles(); };
  for (const id of ['pass', 'laden']) $(id).querySelector('.zurueck').onclick = () => { $(id).classList.add('weg'); neuMalen(); };
  addEventListener('keydown', e => { if (e.code === 'Escape') for (const id of ['pass', 'laden']) if (!$(id).classList.contains('weg')) $(id).querySelector('.zurueck').click(); });
  // Cheatcode: einfach im Menü die Buchstaben nacheinander tippen
  let getippt = '';
  addEventListener('keydown', e => {
    if ($('menu').classList.contains('weg') || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    getippt = (getippt + e.key.toLowerCase()).slice(-CHEAT.length); if (getippt !== CHEAT) return; getippt = '';
    const neu = !stand.goldPass; stand.goldPass = true; sichere(); klang(true);
    $('laden').classList.add('weg'); $('aufgaben').classList.add('weg'); $('passKnopf').click();
    $('cheat').textContent = neu ? 'Cheat aktiviert! Gold-Pass gratis!' : 'Du hast den Gold-Pass schon!'; $('cheat').classList.remove('weg'); setTimeout(() => $('cheat').classList.add('weg'), 3000);
  });
  alles();
  return { gesperrt, alles, stufe, hole };
}
