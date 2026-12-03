'use strict';
// =====================================================================
//  OPA DOCHTS LADEN – hier kauft Funzel neue Schüsse und Extras
// =====================================================================
const SHOP_ITEMS = [
  { id: 'normal', slot: 'weapon', name: 'Funken-Schuss', price: 0, desc: 'Der gute alte Funke. Trifft geradeaus und macht ordentlich Schaden.' },
  { id: 'spread', slot: 'weapon', name: 'Streu-Funken', price: 80, desc: 'Drei Funken auf einmal im Fächer. Super, wenn der Boss groß ist oder du nicht so gut zielst.' },
  { id: 'homing', slot: 'weapon', name: 'Such-Funken', price: 100, desc: 'Diese Funken fliegen von alleine zum Boss! Etwas langsamer, aber treffen fast immer.' },
  { id: 'rapid', slot: 'weapon', name: 'Turbo-Funken', price: 90, desc: 'Ratatata! Sehr schnelle kleine Funken. Ideal für flinke Finger.' },
  { id: 'heart', slot: 'charm', name: 'Extra-Herz', price: 60, desc: 'Du hast in jedem Kampf ein Leben mehr.' },
  { id: 'shield', slot: 'charm', name: 'Schutz-Blase', price: 80, desc: 'Eine Blase um dich herum fängt in jedem Kampf den ersten Treffer ab.' },
  { id: 'ghostdash', slot: 'charm', name: 'Geister-Sprint', price: 70, desc: 'Beim Sprinten (Shift) bist du unverwundbar – du flitzt einfach durch alles durch!' },
  { id: 'energy', slot: 'charm', name: 'Energie-Kristall', price: 70, desc: 'Du startest mit einer vollen Energie-Karte und sammelst schneller Energie für Blitz-Schüsse.' },
  { id: 'bigparry', slot: 'charm', name: 'Parier-Magnet', price: 50, desc: 'Pinke Sachen kannst du schon aus größerer Entfernung parieren.' }
];
let shopSel = 1, shopMsg = '', shopMsgT = 0, shopAnim = 0;
const SHOP_GREET = ['Hallöchen, Funzel! Schau dich ruhig um.', 'Willkommen, junge Glühbirne!', 'Na, wieder Münzen gesammelt?'];

function openShop() {
  state = 'shop'; stateT = 0; shopMsg = SHOP_GREET[Math.floor(Math.random() * SHOP_GREET.length)]; shopMsgT = 99;
  musicRoot = 261.63; SFX.select();
}
const owned = id => save.owned.includes(id);
const equipped = it => (it.slot === 'weapon' ? save.weapon : save.charm) === it.id;
function shopAct(i) {
  const it = SHOP_ITEMS[i];
  if (!owned(it.id)) {
    if (save.coins < it.price) { shopMsg = `Oh je, dafür brauchst du ${it.price} Münzen. Dir fehlen noch ${it.price - save.coins}!`; tone(150, 0.3, 'square', 0.08); shopAnim = 0; return; }
    save.coins -= it.price; save.owned.push(it.id);
    shopMsg = `Danke schön! Viel Spaß mit "${it.name}". Ich hab es dir gleich angelegt.`;
    [523, 659, 784].forEach((f, k) => tone(f, 0.15, 'triangle', 0.15, k * 0.08));
  } else if (equipped(it)) {
    if (it.slot === 'charm') { save.charm = null; shopMsg = `"${it.name}" abgelegt.`; SFX.select(); }
    else { shopMsg = 'Den Schuss hast du schon in der Hand!'; }
    persist(); return;
  } else shopMsg = `"${it.name}" ist jetzt angelegt!`;
  if (it.slot === 'weapon') save.weapon = it.id; else save.charm = it.id;
  persist(); player = makePlayer(); SFX.select(); shopAnim = 0;
}
function shopUpdate(dt) {
  stateT += dt; shopAnim += dt;
  const cols = 3, n = SHOP_ITEMS.length;
  if (pressed['KeyA'] || pressed['ArrowLeft']) { shopSel = (shopSel + n - 1) % n; SFX.select(); }
  if (pressed['KeyD'] || pressed['ArrowRight']) { shopSel = (shopSel + 1) % n; SFX.select(); }
  if (pressed['KeyW'] || pressed['ArrowUp']) { shopSel = (shopSel + n - cols) % n; SFX.select(); }
  if (pressed['KeyS'] || pressed['ArrowDown']) { shopSel = (shopSel + cols) % n; SFX.select(); }
  if (stateT > 0.2 && (pressed['Enter'] || pressed['NumpadEnter'] || pressed['Space'] || padPressed.ok)) shopAct(shopSel);
  if (pressed['Escape']) { state = 'map'; SFX.select(); musicRoot = [196, 220, 246.94, 174.61][curW]; }
}
const cardPos = i => ({ x: 400 + (i % 3) * 180, y: 110 + Math.floor(i / 3) * 118 });
function shopClick(mx, my) {
  for (let i = 0; i < SHOP_ITEMS.length; i++) {
    const p = cardPos(i);
    if (mx > p.x && mx < p.x + 166 && my > p.y && my < p.y + 106) { shopSel = i; shopAct(i); return; }
  }
  if (mx > 30 && mx < 200 && my > 480 && my < 525) { state = 'map'; musicRoot = [196, 220, 246.94, 174.61][curW]; }
}

// kleine Bildchen für jedes Ding im Laden
function shopIcon(id, x, y) {
  ctx.save(); ctx.translate(x, y);
  const spk = (sx, sy, s = 1, col = '#fff6b8') => { ell(sx, sy, 8 * s, 6.5 * s, col, 2.5); };
  switch (id) {
    case 'normal': ctx.strokeStyle = 'rgba(255,200,100,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(4, 0); ctx.stroke(); spk(8, 0, 1.3); break;
    case 'spread': for (const a of [-0.4, 0, 0.4]) { const ex = Math.cos(a) * 24, ey = Math.sin(a) * 24; ctx.strokeStyle = 'rgba(255,170,120,0.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(ex - 6, ey); ctx.stroke(); spk(ex, ey, 1, '#ffd0a8'); } break;
    case 'homing': ctx.strokeStyle = 'rgba(160,220,255,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-28, 12); ctx.quadraticCurveTo(-5, 20, 0, -2); ctx.stroke(); spk(4, -8, 1.2, '#c8ecff'); ell(24, -14, 7, 7, '#c0392b', 2.5); break;
    case 'rapid': for (let i = 0; i < 4; i++) spk(-24 + i * 16, (i % 2) * 6 - 3, 0.7); break;
    case 'heart': heart(0, 0, 18, true); ctx.font = 'bold 16px Georgia'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('+1', 0, 2); break;
    case 'shield': ctx.globalAlpha = 0.7; ell(0, 0, 26, 26, '#a0e0ff', 3); ctx.globalAlpha = 1; ell(-8, -8, 6, 4, '#ffffff', 0); break;
    case 'ghostdash': for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.3 + i * 0.35; ell(-18 + i * 14, 0, 10, 14, '#fff1a8', 2.5); } ctx.globalAlpha = 1; break;
    case 'energy': ctx.fillStyle = '#ffe680'; ctx.fillRect(-12, -18, 24, 34); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(-12, -18, 24, 34); ctx.beginPath(); ctx.moveTo(3, -13); ctx.lineTo(-4, 0); ctx.lineTo(5, -1); ctx.lineTo(-2, 12); ctx.stroke(); break;
    case 'bigparry': ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 2, 16, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#ddd'; ctx.fillRect(-21, 0, 10, 10); ctx.fillRect(11, 0, 10, 10); ell(0, -20, 6, 6, PINK, 2); break;
  }
  ctx.restore();
}

function drawShop() {
  // Holz-Wand
  ctx.fillStyle = '#7a5030'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(40,20,5,0.4)'; ctx.lineWidth = 3;
  for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  // Regal-Bretter hinter den Karten
  ctx.fillStyle = '#5a3820';
  for (let r = 0; r < 3; r++) ctx.fillRect(380, 214 + r * 118, 560, 10);
  // Theke + Opa Docht
  const bob = Math.sin(T * 2) * 3;
  glowAt(170, 160 + bob, 120, 0.4);
  ctx.save(); ctx.translate(170, 330);
  ctx.beginPath(); ctx.roundRect(-45, -150 + bob, 90, 150 - bob, 14); ctx.fillStyle = '#efe4c8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,235,0.9)'; ctx.beginPath(); ctx.moveTo(30, -150 + bob); ctx.quadraticCurveTo(38, -120 + bob, 32, -100 + bob); ctx.quadraticCurveTo(26, -120 + bob, 20, -148 + bob); ctx.fill();
  ell(0, -178 + bob, 13, 24 + Math.sin(T * 9) * 3, '#ffcf4a', 3); ell(0, -172 + bob, 6, 12, '#fff3a0', 0);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -150 + bob); ctx.lineTo(0, -160 + bob); ctx.stroke();
  // Brille + Bart
  pieEye(-15, -110 + bob, 8, 12, 2, 1); pieEye(15, -110 + bob, 8, 12, 2, 1);
  ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(-15, -110 + bob, 13, 0, TAU); ctx.moveTo(28, -110 + bob); ctx.arc(15, -110 + bob, 13, 0, TAU); ctx.moveTo(-2, -110 + bob); ctx.lineTo(2, -110 + bob); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-30, -88 + bob); ctx.quadraticCurveTo(0, -40 + bob, 30, -88 + bob); ctx.quadraticCurveTo(0, -78 + bob, -30, -88 + bob); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
  hose([-45, -60 + bob, -75, -30, -60, -5], 5, INK); glove(-60, -5, 9);
  hose([45, -60 + bob, 75, -80 + Math.sin(T * 4) * 10, 70, -110 + Math.sin(T * 4) * 10], 5, INK); glove(70, -112 + Math.sin(T * 4) * 10, 9);
  ctx.restore();
  ctx.fillStyle = '#5a3820'; ctx.fillRect(0, 330, 360, 210); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-5, 330, 365, 215);
  ctx.fillStyle = '#7a5030'; ctx.fillRect(0, 330, 360, 18); ctx.strokeRect(-5, 330, 365, 18);
  // Sprechblase
  ctx.font = '17px Georgia'; const lines = wrapText(shopMsg, 290);
  const bh = lines.length * 22 + 22;
  ctx.beginPath(); ctx.roundRect(20, 20, 330, bh, 12); ctx.fillStyle = '#fff8e6'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 20 + bh); ctx.lineTo(160, 20 + bh + 18); ctx.lineTo(172, 20 + bh); ctx.fillStyle = '#fff8e6'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  lines.forEach((ln, i) => ctx.fillText(ln, 36, 42 + i * 22));
  // Überschrift + Münzen
  text('OPA DOCHTS LADEN', 670, 40, 32, '#ffe28a', 'center', 7);
  ell(820, 78, 13, 13, '#ffd34a', 3); text(String(save.coins), 845, 79, 22, '#ffd34a', 'left', 4);
  // Karten
  SHOP_ITEMS.forEach((it, i) => {
    const p = cardPos(i), s = shopSel === i, has = owned(it.id), eq = equipped(it);
    ctx.save(); ctx.translate(p.x + 83, p.y + 53);
    if (s) { ctx.rotate(Math.sin(T * 4) * 0.02); ctx.scale(1.05, 1.05); }
    ctx.beginPath(); ctx.roundRect(-83, -53, 166, 106, 10);
    ctx.fillStyle = eq ? '#fff3c0' : s ? '#f3e6c4' : '#cdb48a'; ctx.fill(); ctx.lineWidth = s ? 5 : 3; ctx.strokeStyle = INK; ctx.stroke();
    if (eq) { ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3; ctx.strokeRect(-76, -46, 152, 92); }
    shopIcon(it.id, 0, -18);
    ctx.font = 'bold 15px Georgia'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(it.name, 0, 18);
    ctx.font = 'bold 13px Georgia';
    if (eq) { ctx.fillStyle = '#2a7a2a'; ctx.fillText('✔ ANGELEGT', 0, 38); }
    else if (has) { ctx.fillStyle = '#5a4a3a'; ctx.fillText('gekauft – anlegen?', 0, 38); }
    else { ell(-20, 38, 7, 7, '#ffd34a', 2); ctx.fillStyle = save.coins >= it.price ? INK : '#a03030'; ctx.textAlign = 'left'; ctx.fillText(String(it.price), -8, 39); }
    ctx.font = 'italic 11px Georgia'; ctx.fillStyle = 'rgba(26,16,8,0.6)'; ctx.textAlign = 'right';
    ctx.fillText(it.slot === 'weapon' ? 'Schuss' : 'Extra', 76, -40);
    ctx.restore();
  });
  // Beschreibung unten
  const it = SHOP_ITEMS[shopSel];
  panel(380, 462, 560, 68);
  ctx.font = '15px Georgia'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  wrapText(it.desc, 520).slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 400, 484 + i * 22));
  // Zurück-Knopf
  ctx.beginPath(); ctx.roundRect(30, 480, 170, 45, 10); ctx.fillStyle = '#cdb48a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.font = 'bold 16px Georgia'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('◄ Esc = zurück', 115, 503);
  ctx.font = '13px Georgia'; ctx.fillStyle = '#f3e6c4'; ctx.fillText('WASD wählen · Enter/Klick = kaufen/anlegen', 190, 455);
  // ausgerüstet
  ctx.font = 'bold 14px Georgia'; ctx.fillStyle = '#f3e6c4'; ctx.textAlign = 'left';
  ctx.fillText('Schuss: ' + SHOP_ITEMS.find(q => q.id === save.weapon).name, 30, 372);
  ctx.fillText('Extra: ' + (save.charm ? SHOP_ITEMS.find(q => q.id === save.charm).name : '–'), 30, 396);
}
