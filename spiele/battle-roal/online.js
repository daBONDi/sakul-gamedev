// online.js – mit Freunden spielen: Raum mit Code, direkte Verbindung über PeerJS
// So funktioniert es: Der Gastgeber ("Chef") steuert Bots und Sturm. Jeder Spieler steuert seine eigene Figur
// und rechnet selbst aus, wie viel Schaden sie bekommt. Alles andere wird als kleine Nachricht verschickt.
import * as THREE from 'three';

const PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
const ZEICHEN = 'ABCDEFGHKLMNPRSTUVWXYZ', MAX_LEUTE = 7, VERSION = 7; // 7 = du + 6 Freunde
const TAKT = 1 / 15, STUECK = 12000, STILLE = 15000;                  // Nachrichten pro Sekunde, größtes Paket, so lange darf jemand still sein (ms)
const ZUSTAND = ['schiff', 'fall', 'gleiten', 'laufen'];
const raumName = code => 'battle-roal-raum-' + code.toLowerCase();

export function onlineStarten(S) {
  const { $, alle, W, klemm } = S, figur = nr => alle[nr], rund = x => Math.round(x * 100) / 100, zahl = x => (Number.isFinite(+x) ? +x : 0);
  const netz = { an: false, chef: true, team: true, nr: 0, vorbei: false, teamHat: false };
  let peer = null, gastgeber = null, code = '', drin = false, gaeste = [], leute = [], post = [], uhr = 0, runde = 0, nummer = 0, letzteNachricht = 0, versuche = 0, neuT = null, ichNr = 0;
  let meinName = Number.isInteger(S.stand.raumName) && S.NAMEN[S.stand.raumName] ? S.stand.raumName : Math.floor(Math.random() * S.NAMEN.length);

  // ================= Verschicken =================
  netz.neueNummer = () => netz.nr + ':' + nummer++;
  netz.freund = (a, b) => !!(netz.an && netz.team && a && b && a !== b && !a.bot && !b.bot);
  netz.sende = (m, ausser = -1) => { if (netz.an) post.push({ m, ausser }); };
  const raus = x => (typeof x === 'number' ? rund(x) : x);
  function schicke(v, l) {
    if (!v?.open || !l.length) return; const text = JSON.stringify(l, (_, x) => raus(x));
    if (text.length < STUECK) v.send(text); else { const n = Math.ceil(text.length / STUECK); for (let i = 0; i < n; i++) v.send(`#${i + 1 === n ? 1 : 0}${text.slice(i * STUECK, (i + 1) * STUECK)}`); }
  }
  function lies(v, d) { // setzt große Pakete wieder zusammen
    if (typeof d !== 'string') return []; if (d[0] === '#') { v.halb = (v.halb || '') + d.slice(2); if (v.halb.length > 4e6) v.halb = ''; if (d[1] !== '1') return []; d = v.halb; v.halb = ''; }
    try { const l = JSON.parse(d); return Array.isArray(l) ? l : []; } catch { return []; }
  }
  netz.schuss = (c, w, m, e) => { // Schüsse nur schicken, wenn ein Freund sie sehen kann
    if (netz.an && alle.some(f => f.fern && !f.bot && Math.hypot(f.x - c.x, f.z - c.z) < 170) || (netz.an && !netz.chef)) netz.sende({ t: 'schuss', z: c.nr, w, m, e: e.slice(0, 16) });
  };

  // Eine Figur als kurze Zahlenliste
  function packe(c) {
    const d = S.ding(c), a = c.wagen, ws = c === S.ich() ? S.stand.waffenSkins[d ? d.typ : 'hacke'] || 0 : c.waffenSkin;
    const bits = (c.amBoden ? 1 : 0) | (c.tanz ? 2 : 0) | (c.laden > 0 ? 4 : 0) | (c.heilt ? 8 : 0) | (c.unsichtbar > 0 ? 16 : 0) | (c.zielt ? 32 : 0) | (c.schwung > .5 ? 64 : 0) | (c.feuerT !== undefined && a && S.zeitVon(c) ? 128 : 0) | (c.brand > 0 ? 256 : 0) | (c.schwebt > 0 ? 512 : 0) | (c.eis > 0 ? 1024 : 0) | (c.dash > 0 ? 2048 : 0);
    return [c.nr, c.x, c.y, c.z, c.yaw, c.pitch, ZUSTAND.indexOf(c.zustand), bits, c.tempo, Math.ceil(c.leben), Math.ceil(c.schild), d ? d.typ : c.hand ? '' : 0, d?.selten || 0, ws, ...(a ? [a.id, a.yaw, a.v, a.lenk] : [])];
  }
  function auspacken(l) {
    const c = figur(l[0]); if (!c || !c.fern || c.zustand === 'tot' || !ZUSTAND[l[6]]) return; const jetzt = performance.now(), n = c.netz ??= { x: l[1], y: l[2], z: l[3], vx: 0, vy: 0, vz: 0, t: jetzt - 66, neu: true }, dt = klemm((jetzt - n.t) / 1000, .03, .4);
    const p = [zahl(l[1]), zahl(l[2]), zahl(l[3])], weit = Math.hypot(p[0] - n.x, p[1] - n.y, p[2] - n.z); if (weit > 30 || n.neu) { Object.assign(n, { vx: 0, vy: 0, vz: 0, neu: false }); [c.x, c.y, c.z] = p; c.px = undefined; } else { const q = .6; n.vx += ((p[0] - n.x) / dt - n.vx) * q; n.vy += ((p[1] - n.y) / dt - n.vy) * q; n.vz += ((p[2] - n.z) / dt - n.vz) * q; }
    [n.x, n.y, n.z] = p; n.t = jetzt; n.yaw = zahl(l[4]); n.pitch = zahl(l[5]); const b = l[7];
    c.zustand = ZUSTAND[l[6]]; c.m.gleiter.visible = c.zustand === 'gleiten'; c.amBoden = !!(b & 1); c.tanz = b & 2 ? c.tanz || .01 : 0; c.heilt = b & 8 ? 1 : 0; c.zielt = !!(b & 32); if (b & 64 && !(c.schwung > .1)) c.schwung = 1; if (b & 128) c.feuerT = S.zeit(); c.brand = b & 256 ? .3 : 0; c.schwebt = b & 512 ? .3 : 0; c.eis = b & 1024 ? .3 : 0; c.dash = b & 2048 ? .2 : 0; c.tempo = zahl(l[8]); c.leben = zahl(l[9]); c.schild = zahl(l[10]);
    if (!!(b & 16) !== !!c.unsichtbar) { c.unsichtbar = b & 16 ? 1 : 0; S.durchsichtig(!!c.unsichtbar, c); }
    const typ = l[11], sel = l[12] | 0, ws = l[13] | 0, k = typ + '/' + sel + '/' + ws; // Was hält die Figur in der Hand?
    if (k !== n.hand && (typ === 0 || typ === '' || S.WAFFEN[typ] || S.HEIL[typ])) { n.hand = k; c.waffenSkin = ws; c.faecher[0] = typ ? { art: S.WAFFEN[typ] ? 'waffe' : 'heil', typ, selten: klemm(sel, 0, 4), mag: 1, anzahl: 1 } : null; const t = c.tanz; S.nimmHand(c, typ === 0 ? 0 : 1); c.tanz = t; }
    const w = S.WAFFEN[typ]; if (b & 4 && w) { if (!(c.laden > 0)) c.laden = w.laden; } else c.laden = 0;
    if (l.length > 14) { const a = S.autos.liste.find(a => a.id === l[14]); if (a) { if (c.wagen !== a) S.autos.ausDemNetz({ t: 'ein', a: a.id }, c); if (c.wagen === a) Object.assign(n, { ayaw: zahl(l[15]), av: zahl(l[16]), lenk: zahl(l[17]) }); } }
    else if (c.wagen) S.autos.aussteigen(c);
  }
  // Zwischen zwei Nachrichten gleiten die anderen Figuren weich weiter
  netz.figuren = dt => {
    if (!netz.an) return; const jetzt = performance.now(), q = 1 - Math.exp(-dt * 13);
    for (const c of alle) {
      const n = c.netz; if (!c.fern || !n || c.zustand === 'tot') continue; const vor = Math.min((jetzt - n.t) / 1000, .22) + .04;
      c.x += (n.x + n.vx * vor - c.x) * q; c.z += (n.z + n.vz * vor - c.z) * q; c.y += (n.y + n.vy * vor - c.y) * q; c.vy = n.vy; c.yaw = S.dreh(c.yaw, n.yaw, dt * 13); c.pitch += (n.pitch - c.pitch) * q; c.geh += c.tempo * dt; if (c.laden > 0) c.laden = Math.max(.01, c.laden - dt);
      const a = c.wagen; if (a) { a.x = c.x; a.z = c.z; a.y = c.y; a.yaw = S.dreh(a.yaw, n.ayaw ?? a.yaw, dt * 13); a.v = n.av || 0; a.tempo = Math.abs(a.v); a.lenk = n.lenk || 0; a.vy = n.vy; a.amBoden = c.y < W.bodenBei(c.x, c.z, c.y + .5).y + .4; c.tempo = a.tempo; }
      if (c.schild3d) c.schild3d.position.set(c.x, c.y + 2.5 + (a ? 1.2 : 0), c.z), c.schild3d.visible = c.zustand !== 'schiff' && !c.unsichtbar;
    }
  };

  // ================= Nachrichten verstehen =================
  const P = p => new THREE.Vector3(zahl(p?.[0]), zahl(p?.[1]), zahl(p?.[2])), meldeT = {};
  function guteBeute(d) { // nur Dinge annehmen, die es im Spiel wirklich gibt
    if (!d) return null; const anzahl = klemm(Math.round(zahl(d.anzahl)), 0, 99);
    if (d.art === 'waffe' && S.WAFFEN[d.typ]) return { art: 'waffe', typ: d.typ, selten: klemm(d.selten | 0, 0, 4), mag: klemm(d.mag | 0, 0, S.WAFFEN[d.typ].magazin), ewig: !!d.ewig };
    if (d.art === 'heil' && S.HEIL[d.typ]) return { art: 'heil', typ: d.typ, anzahl }; if (d.art === 'muni' && S.MUNI[d.typ]) return { art: 'muni', typ: d.typ, anzahl };
    if (d.art === 'holz') return { art: 'holz', anzahl }; if (d.art === 'taler') return { art: 'taler', anzahl: Math.min(8, anzahl) }; return null;
  }
  const AKTION = {
    hin(m) { const d = guteBeute(m.d); if (d) S.beuteBauen(d, ...P(m.p).toArray(), m.v ? P(m.v) : null, String(m.i)); },
    nimm(m) { const b = S.beute.find(b => b.id === m.i); if (b) S.beuteWeg(b, true); },
    truhe(m) { const t = S.truhen.find(t => t.nr === m.n); if (t && !t.offen) { t.offen = true; t.auf = .001; S.truheFunkelt(t); } },
    bau(m) { const p = m.p; if (p && ['wand', 'boden', 'rampe'].includes(p.art) && !S.bauten.has(p.schluessel)) S.bauHin(p); },
    hau(m) { S.beschaedige(typeof m.o === 'string' ? S.bauten.get(m.o) : W.objekte[m.o], zahl(m.x), figur(m.v), m.p ? P(m.p) : null, true); },
    schuss(m) { const c = figur(m.z), w = S.WAFFEN[m.w]; if (!c || !w || !m.e) return; const a = P(m.m); c.feuerT = S.zeit(); c.rueck = 1; if (Math.hypot(c.x - S.ich().x, c.z - S.ich().z) < 170 || S.phase() !== 'spiel') { S.schussBild(c, w, a, m.e.map(P)); S.schussTon(c, w); } },
    rakete(m) { if (['granate', 'trank', 'feuerball', 'bumerang', 'schneeball', 'huehnchen'].includes(m.a)) S.raketeLos(m.a, P(m.p), P(m.v), { von: figur(m.z), fall: zahl(m.f), feuer: !!m.w, nurBild: true }); },
    knall(m) { S.knallBild(P(m.p)); },
    schade(m) { const c = figur(m.z), v = figur(m.v); if (c && v && !c.fern) S.schade(c, klemm(zahl(m.x), 0, 400), v, !!m.k, true); },
    tot(m) { const c = figur(m.z); if (c?.fern) S.scheideAus(c, figur(m.v) || null, S.GRUENDE[m.g] || S.GRUENDE[0]); },
    wirk(m) { const c = figur(m.z); if (!c || c.fern) return; if (m.f === 'tinte') c.tinte = klemm(zahl(m.w), 0, 6); else S.wirkung(c, String(m.f), m.f === 'stoss' ? P(m.w).clampLength(0, 25).toArray() : klemm(zahl(m.w), 0, 6), figur(m.v)); },
    nestWeg(m) { const n = S.nester.find(n => n.id === m.i); if (n) { S.szene.remove(n.g); S.nester.splice(S.nester.indexOf(n), 1); } },
    nest(m) { if (Number.isInteger(m.n) && m.n > 0 && m.n < 13) S.nestBauen(m.n, ...P(m.p).toArray(), String(m.i)); },
    ein: autoNachricht, aus: autoNachricht, wagenHau: autoNachricht, wagenKaputt: autoNachricht,
    z(m) { // Stand der Figuren, vom Gastgeber auch Sturm und Luftschiff
      for (const l of m.l) auspacken(l); if (!m.s || netz.chef) return; const s = S.sturm, zog = s.zieht;
      [s.x, s.z, s.r, s.nx, s.nz, s.nr, s.nr0, s.ax, s.az, s.stufe, s.t, s.dps] = m.s.map(zahl); s.zieht = !!m.s[12]; if (s.zieht && !zog) { S.gross('Der Sturm zieht sich zusammen!'); S.melodie([392, 311, 392, 311], .16); }
      if (m.f >= 0) { if (Math.abs(S.flug.t - m.f) > .4) S.flug.t = m.f; } else S.flug.netz.visible = false;
    },
  };
  function autoNachricht(m) { S.autos.ausDemNetz(m, figur(m.z)); }
  function verarbeite(m, von) {
    if (!netz.an || !m || !Object.hasOwn(AKTION, m.t)) return;
    if (netz.chef) { // Der Gastgeber passt auf und gibt alles an die anderen weiter
      if (m.t === 'z') { m.l = (m.l || []).filter(l => l[0] === von.nr); m.s = null; } else netz.sende(m, von.nr);
      if (m.t === 'tot' && m.z !== von.nr) return;
    }
    try { AKTION[m.t](m); } catch (e) { if (!meldeT[m.t]) { meldeT[m.t] = 1; console.warn('Nachricht', m.t, e); } }
  }

  // Wird in jedem Bild aufgerufen
  netz.lauf = dt => {
    if (!netz.an) return; if ((uhr += dt) < TAKT) return; uhr = 0; runde++;
    const s = S.sturm, raus = post; post = []; const jetzt = performance.now();
    if (netz.chef) {
      const l = alle.filter(c => c.zustand !== 'tot' && (!c.bot || (c.nr + runde) % 2 === 0)).map(packe), z = { t: 'z', l: null, s: runde % 5 === 0 ? [s.x, s.z, s.r, s.nx, s.nz, s.nr, s.nr0, s.ax, s.az, s.stufe, s.t, s.dps, s.zieht ? 1 : 0] : null, f: S.flug.netz.visible ? S.flug.t : -1 };
      for (const g of gaeste.slice()) { if (g.nr < 0) continue; schicke(g.v, [...raus.filter(p => p.ausser !== g.nr).map(p => p.m), { ...z, l: l.filter(q => q[0] !== g.nr) }]); if (jetzt - g.gehoert > STILLE) weg(g); }
    } else { const c = S.ich(); schicke(gastgeber, [...raus.map(p => p.m), { t: 'z', l: c.zustand === 'tot' ? [] : [packe(c)] }]); if (jetzt - letzteNachricht > STILLE) gastgeberWeg(); }
  };
  // Namensschild über dem Kopf
  netz.schild = c => {
    if (!netz.team) return; const l = document.createElement('canvas'); l.width = 512; l.height = 96; const g = l.getContext('2d'); g.font = '900 52px Trebuchet MS, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = '#14183c'; g.fillStyle = '#7dff5a'; g.strokeText(c.name, 256, 48); g.fillText(c.name, 256, 48);
    const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, sizeAttenuation: false, fog: false })); m.scale.set(.27, .05, 1); m.renderOrder = 9; m.visible = false; S.szene.add(m); c.schild3d = m;
  };

  // ================= Raum =================
  const info = t => { $('raumInfo').textContent = t; };
  const ichBin = () => ({ name: meinName, skin: S.stand.skin, gleiter: S.stand.gleiter, tanz: S.stand.tanz });
  function pruefeIch(m) { const n = (x, bis) => (Number.isInteger(x) && x >= 0 && x < bis ? x : 0); return { name: n(m.name, S.NAMEN.length), skin: n(m.skin, S.SKINS.length), gleiter: n(m.gleiter, 20), tanz: n(m.tanz, 20) }; }
  function liste() { // Gastgeber: Wer ist da? Jeder Name darf nur einmal vorkommen
    leute = [ichBin(), ...gaeste.map(g => g.wer)].map(l => ({ ...l })); const da = new Set(); for (const l of leute) { while (da.has(l.name)) l.name = (l.name + 1) % S.NAMEN.length; da.add(l.name); }
    gaeste.forEach((g, i) => schicke(g.v, [{ t: 'raum', l: leute, team: netz.team, du: i + 1 }])); malen();
  }
  function malen() {
    $('raumName').textContent = S.NAMEN[drin && leute[ichNr] ? leute[ichNr].name : meinName]; $('raumWahl').classList.toggle('weg', drin); $('raumDrin').classList.toggle('weg', !drin); $('raumWuerfeln').disabled = drin; if (!drin) return;
    $('raumZeigt').textContent = code; $('raumLeute').innerHTML = leute.map((l, i) => `<div class="gast">${S.ikon('skin', l.skin)}${S.NAMEN[l.name]}${i === ichNr ? ' (du)' : i === 0 ? ' (Gastgeber)' : ''}</div>`).join('');
    for (const b of $('raumModus').children) { b.classList.toggle('an', (b.dataset.team === '1') === netz.team); b.disabled = !netz.chef; } $('raumLos').classList.toggle('weg', !netz.chef); $('raumLos').textContent = leute.length > 1 ? 'Runde starten' : 'Warte auf Freunde …'; $('raumLos').disabled = leute.length < 2;
  }
  function peerLaden() {
    if (window.Peer) return Promise.resolve(); return new Promise((gut, schlecht) => { const s = document.createElement('script'); s.src = PEERJS; s.onload = gut; s.onerror = () => { s.remove(); schlecht(); }; document.head.append(s); });
  }
  const zumachen = () => { clearTimeout(neuT); const p = peer; peer = null; gastgeber = null; gaeste = []; drin = false; p?.destroy(); };

  async function aufmachen(alterCode = '') {
    if (!S.skinFrei()) return info('Diese Figur hast du noch nicht. Such dir im Menü zuerst eine andere aus.');
    zumachen(); netz.chef = true; ichNr = 0; code = alterCode || Array.from({ length: 5 }, () => ZEICHEN[Math.floor(Math.random() * ZEICHEN.length)]).join(''); info('Raum wird aufgemacht …');
    try { await peerLaden(); } catch { return info('Online geht gerade nicht. Bist du mit dem Internet verbunden?'); }
    const p = peer = new window.Peer(raumName(code));
    p.on('open', () => { if (peer !== p) return; drin = true; info('Der Raum ist offen! Gib deinen Freunden den Code.'); liste(); });
    p.on('connection', v => {
      v.on('open', () => {
        if (netz.an) { schicke(v, [{ t: 'voll', x: 'laeuft' }]); return setTimeout(() => v.close(), 500); } if (gaeste.length >= MAX_LEUTE - 1) { schicke(v, [{ t: 'voll', x: 'voll' }]); return setTimeout(() => v.close(), 500); }
      });
      let g = null;
      v.on('data', d => {
        for (const m of lies(v, d)) {
          if (m?.t === 'hallo' && !g) {
            if (netz.an || gaeste.length >= MAX_LEUTE - 1) return; if (m.v !== VERSION || m.o !== W.objekte.length) { schicke(v, [{ t: 'voll', x: 'alt' }]); return; }
            g = { v, nr: -1, wer: pruefeIch(m), gehoert: performance.now() }; gaeste.push(g); info(`${S.NAMEN[g.wer.name]} ist da!`); liste();
          } else if (g) { g.gehoert = performance.now(); if (m?.t === 'tschuess') weg(g); else verarbeite(m, g); }
        }
      });
      v.on('close', () => g && weg(g));
    });
    p.on('disconnected', () => { if (peer === p && !p.destroyed) setTimeout(() => { if (!p.destroyed && p.disconnected) p.reconnect(); }, 1500); });
    p.on('error', e => {
      if (peer !== p) return; if (e.type === 'unavailable-id') { if (alterCode && versuche++ < 20) { info('Raum wird wieder aufgemacht …'); neuT = setTimeout(() => aufmachen(alterCode), 2000); } else aufmachen(); return; }
      if (!drin) info('Das hat nicht geklappt. Prüf dein Internet und versuch es nochmal.');
    });
  }
  function weg(g) { // ein Freund ist gegangen
    const i = gaeste.indexOf(g); if (i < 0) return; gaeste.splice(i, 1); if (!netz.an) { info(`${S.NAMEN[g.wer.name]} ist gegangen.`); return liste(); }
    const c = figur(g.nr); if (c && c.zustand !== 'tot') { if (c.wagen) { const a = c.wagen; c.fern = false; S.autos.aussteigen(c); a.v = 0; } c.fern = false; if (c.schild3d) c.schild3d.visible = false; S.scheideAus(c, null, S.GRUENDE[2]); }
  }

  async function beitreten(c, nochmal = false) {
    if (!S.skinFrei()) return info('Diese Figur hast du noch nicht. Such dir im Menü zuerst eine andere aus.');
    c = c.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 5) return info('Der Code hat 5 Buchstaben.'); zumachen(); netz.chef = false; code = c; info(nochmal ? 'Warte auf die nächste Runde …' : 'Verbinde …');
    try { await peerLaden(); } catch { return info('Online geht gerade nicht. Bist du mit dem Internet verbunden?'); }
    const p = peer = new window.Peer(), wieder = () => { if (peer === p) { clearTimeout(neuT); neuT = setTimeout(() => beitreten(c, true), 1800); } };
    p.on('open', () => {
      if (peer !== p) return; const v = gastgeber = p.connect(raumName(c), { reliable: true, serialization: 'json' }); let willkommen = false;
      clearTimeout(neuT); neuT = setTimeout(() => { if (peer !== p || willkommen) return; if (nochmal && versuche++ < 25) beitreten(c, true); else info('Die Verbindung klappt nicht. Versuch es nochmal oder geht beide ins gleiche WLAN.'); }, nochmal ? 6000 : 15000);
      v.on('open', () => schicke(v, [{ t: 'hallo', v: VERSION, o: W.objekte.length, ...ichBin() }]));
      v.on('data', d => {
        letzteNachricht = performance.now();
        for (const m of lies(v, d)) {
          if (m?.t === 'raum') { willkommen = true; clearTimeout(neuT); versuche = 0; drin = true; leute = m.l.map(pruefeIch); netz.team = !!m.team; ichNr = klemm(m.du | 0, 0, leute.length - 1); info('Du bist drin! Der Gastgeber startet die Runde.'); malen(); }
          else if (m?.t === 'voll') { willkommen = true; clearTimeout(neuT); if (nochmal && m.x === 'laeuft') return wieder(); info({ voll: 'Der Raum ist leider voll.', laeuft: 'Die Runde läuft schon. Versuch es gleich nochmal.', alt: 'Ihr habt verschiedene Versionen vom Spiel. Ladet beide die Seite neu!' }[m.x] || 'Das hat nicht geklappt.'); }
          else if (m?.t === 'start') los(m); else if (m?.t === 'nochmal') neuLaden(false); else if (m?.t === 'tschuess') gastgeberWeg(); else verarbeite(m);
        }
      });
      v.on('close', () => { if (peer !== p) return; if (netz.an) gastgeberWeg(); else if (drin) { drin = false; malen(); info('Der Raum ist zu. Der Gastgeber ist gegangen.'); } });
    });
    p.on('error', e => { if (peer !== p) return; if (e.type === 'peer-unavailable') { if (nochmal && versuche++ < 25) wieder(); else { clearTimeout(neuT); info(`Den Raum ${c} gibt es nicht. Stimmt der Code?`); } } else if (!drin) info('Das hat nicht geklappt. Prüf dein Internet und versuch es nochmal.'); });
  }

  // ================= Runde starten und beenden =================
  function starten() { // nur der Gastgeber
    if (!netz.chef || !gaeste.length) return; S.tonAn(); S.fang(); leute.length = gaeste.length + 1; gaeste.forEach((g, i) => { g.nr = i + 1; g.gehoert = performance.now(); }); netz.nr = 0; netz.an = true; $('raum').classList.add('weg');
    const plan = S.starte({ spieler: leute, du: 0 }), start = { t: 'start', spieler: leute, team: netz.team, stufe: S.stand.stufe, ...plan,
      truhen: S.truhen.map(t => t.nr), beute: S.beute.map(b => [b.id, b.d, b.x, b.y, b.z]), nester: S.nester.map(n => [n.id, n.nr, n.x, n.y, n.z]), autos: S.autos.liste.map(a => [a.id, a.nr, a.x, a.z, a.yaw, a.farbe]) };
    post = []; gaeste.forEach(g => schicke(g.v, [{ ...start, du: g.nr }]));
  }
  function los(m) { // Gast: Der Gastgeber hat gestartet
    if (netz.an) return; netz.an = true; netz.chef = false; netz.team = !!m.team; netz.nr = m.du; post = []; letzteNachricht = performance.now(); $('raum').classList.add('weg'); S.fang();
    m.spieler = m.spieler.map(pruefeIch); m.beute = m.beute.map(b => [b[0], guteBeute(b[1]), ...b.slice(2)]).filter(b => b[1]); S.starte(m); post = [];
    if (!document.pointerLockElement) S.gross('Klick ins Bild und los!');
  }
  function gastgeberWeg() {
    if (!netz.an) return; netz.an = false; const p = peer; peer = null; p?.destroy(); if (S.phase() === 'spiel') { S.ich().platz = S.lebende().length; S.ende(false); } S.pauseWeg(); setTimeout(() => { $('endeT').textContent = 'Der Gastgeber ist weg'; $('zuschau').classList.add('weg'); $('nochmal').classList.add('weg'); $('ende').classList.remove('weg'); document.exitPointerLock?.(); }, 1000);
  }
  function neuLaden(chef) { try { sessionStorage.setItem('battle-roal-raum', JSON.stringify({ code, chef, team: netz.team })); } catch { /* egal */ } netz.an = false; const p = peer; peer = null; setTimeout(() => { p?.destroy(); location.reload(); }, 350); }
  netz.nochmal = () => { if (!netz.chef) return; for (const g of gaeste) schicke(g.v, [{ t: 'nochmal' }]); neuLaden(true); };
  // Nochmal gibt es erst, wenn die Runde für alle Freunde vorbei ist
  netz.endeZeigen = () => {
    if (!netz.an) return; const fertig = netz.vorbei || !S.lebende().some(c => !c.bot); $('nochmal').classList.toggle('weg', !(netz.chef && fertig));
    $('endeNetz').textContent = !fertig ? 'Deine Freunde spielen noch. Schau ihnen zu!' : netz.chef ? 'Mit Nochmal kommen alle zurück in den Raum.' : 'Der Gastgeber startet gleich die nächste Runde.'; if (fertig) $('zuschau').classList.add('weg');
  };
  setInterval(() => { if (netz.an && S.phase() !== 'spiel') netz.endeZeigen(); }, 700);
  addEventListener('pagehide', () => { if (!peer) return; for (const g of gaeste) schicke(g.v, [{ t: 'tschuess' }]); schicke(gastgeber, [{ t: 'tschuess' }]); peer.destroy(); });

  // ================= Knöpfe =================
  $('freunde').onclick = () => { S.tonAn(); $('raum').classList.remove('weg'); info(''); malen(); };
  $('raum').querySelector('.zurueck').onclick = () => { zumachen(); netz.chef = true; $('raum').classList.add('weg'); info(''); };
  $('raumWuerfeln').onclick = () => { meinName = Math.floor(Math.random() * S.NAMEN.length); S.stand.raumName = meinName; S.sichere(); malen(); };
  $('raumAuf').onclick = () => { versuche = 0; aufmachen(); }; $('raumRein').onclick = () => { versuche = 0; beitreten($('raumCode').value); };
  $('raumCode').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') $('raumRein').click(); };
  $('raumModus').onclick = e => { const t = e.target.dataset.team; if (t !== undefined && netz.chef) { netz.team = t === '1'; liste(); } };
  $('raumLos').onclick = starten;
  $('raumLink').onclick = async () => { const l = `${location.origin}${location.pathname}?raum=${code}`; try { await navigator.clipboard.writeText(l); info('Link kopiert! Schick ihn deinen Freunden.'); } catch { info(l); } };
  // Nach "Nochmal" oder mit einem Link geht es direkt in den Raum
  netz.wiederRein = () => {
    let alt = null; try { alt = JSON.parse(sessionStorage.getItem('battle-roal-raum')); sessionStorage.removeItem('battle-roal-raum'); } catch { /* egal */ }
    if (alt?.code) { $('raum').classList.remove('weg'); netz.team = alt.team; malen(); return alt.chef ? aufmachen(alt.code) : beitreten(alt.code, true); }
    const l = new URLSearchParams(location.search).get('raum'); if (l) { $('raum').classList.remove('weg'); $('raumCode').value = l.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5); malen(); info('Drück auf Beitreten!'); }
  };
  netz.test = { aufmachen, beitreten, starten, get code() { return code; }, get leute() { return leute; }, get gaeste() { return gaeste; }, info: () => $('raumInfo').textContent };
  return netz;
}
