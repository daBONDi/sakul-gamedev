'use strict';
// =====================================================================
//  DIE RIESIGE KARTE – Funzel läuft herum und besucht die Bosse
// =====================================================================
const WW = 3200, WH = 2200;                 // so groß ist die Welt
const TOWN = { x: 820, y: 1150 };           // Glimmerhausen (Startpunkt)
const LOCS = [
  { id: 0, x: 1100, y: 640, name: 'Uhrmacher-Gasse' },
  { id: 1, x: 380, y: 560, name: 'Großes Theater' },
  { id: 2, x: 1560, y: 1720, name: 'Staubige Wüste' },
  { id: 3, x: 2060, y: 420, name: 'Donnerhügel' },
  { id: 4, x: 560, y: 1760, name: 'Hafen Möwenbucht' },
  { id: 5, x: 2760, y: 820, name: 'Frostgipfel' },
  { id: 6, x: 2760, y: 1760, name: 'Schloss Finsterling' }
];
const NPCS = [
  { x: TOWN.x + 150, y: TOWN.y + 110, txt: 'Hallo Funzel! Pinke Sachen kannst du parieren: hochspringen und in der Luft nochmal springen!' },
  { x: 1290, y: 960, txt: 'Mit der rechten Maustaste machst du einen Blitz-Schuss – aber nur, wenn eine Energie-Karte voll ist.' },
  { x: 380, y: 860, txt: 'Im Theater wartet Tante Tuba. Wenn der rote Streifen blinkt: springen oder unten bleiben!' },
  { x: 760, y: 1530, txt: 'Ahoi! Kapitän Krake wohnt im Hafen. Er wirft mit Tinte und Kanonenkugeln!' },
  { x: 2330, y: 760, txt: 'Brrr! Auf dem Frostgipfel fallen Eiszapfen herunter. Schau immer nach oben!' },
  { x: 1700, y: 600, txt: 'Wolke Wilma schickt Blitze. Wo es gelb blinkt, schlägt es gleich ein!' },
  { x: 2320, y: 1560, txt: 'Vorsicht! Graf Finsterling macht am Ende alles dunkel. Zum Glück leuchtest du!' }
];
const SEA = { x: 500, y: 2260, rx: 820, ry: 330 };
const LAKE = { x: 1900, y: 1150, rx: 230, ry: 150 };
const DESERT = { x: 1560, y: 1720, rx: 560, ry: 360 };
const SNOW = { x: 2760, y: 760, rx: 560, ry: 520 };
const DARK = { x: 2760, y: 1800, rx: 520, ry: 400 };
const HILL = { x: 2060, y: 430, rx: 380, ry: 260 };
const inEll = (x, y, e, m = 0) => ((x - e.x) / (e.rx + m)) ** 2 + ((y - e.y) / (e.ry + m)) ** 2 < 1;
function blocked(x, y) {
  return x < 40 || y < 40 || x > WW - 40 || y > WH - 40 || inEll(x, y, SEA, -15) || inEll(x, y, LAKE, -15);
}
function region(x, y) {
  if (inEll(x, y, DARK)) return 'dark';
  if (inEll(x, y, SNOW)) return 'snow';
  if (inEll(x, y, DESERT)) return 'desert';
  return 'grass';
}

// ---- Wege zwischen den Orten (gebogene Linien)
const PATHS = [
  [TOWN, LOCS[0], 80], [TOWN, LOCS[1], -120], [TOWN, LOCS[4], 100], [TOWN, LOCS[2], -150],
  [LOCS[0], LOCS[3], -100], [LOCS[3], LOCS[5], 120], [LOCS[2], LOCS[6], 80], [LOCS[5], LOCS[6], -120],
  [TOWN, LOCS[5], -230]
];
function ctrlPt(a, b, off) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy);
  return { x: mx - dy / l * off, y: my + dx / l * off };
}
function qpt(a, c, b, t) { const u = 1 - t; return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }; }
// In welche Richtungen die Wege aus der Stadt herausgehen (dort keine Häuser hinbauen)
const TOWN_DIRS = PATHS.filter(p => p[0] === TOWN).map(([a, b, off]) => { const c = ctrlPt(a, b, off); return Math.atan2(c.y - a.y, c.x - a.x); });
const HOUSES_N = Array.from({ length: 12 }, (_, i) => i / 12 * TAU).filter(a => !TOWN_DIRS.some(d => Math.abs(Math.atan2(Math.sin(a - d), Math.cos(a - d))) < 0.33)).length;
const PATH_PTS = [];
for (const [a, b, off] of PATHS) { const c = ctrlPt(a, b, off); for (let i = 0; i <= 50; i++) PATH_PTS.push(qpt(a, c, b, i / 50)); }

// Zufall, der jedes Mal gleich ist (damit die Bäume immer am selben Platz stehen)
function seeded(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Text in mehrere Zeilen umbrechen
function wrapText(str, maxW) {
  const words = str.split(' '), lines = []; let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// ---------------------------------------------------------------- Karte einmal vorzeichnen
let mapCanvas = null, miniCanvas = null;
function buildMap() {
  const c = document.createElement('canvas'); c.width = WW; c.height = WH;
  const g = c.getContext('2d'), R = seeded(7);
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = '#a3ad6c'; g.fillRect(0, 0, WW, WH);
  for (let i = 0; i < 7000; i++) { g.fillStyle = R() < 0.5 ? 'rgba(70,90,30,0.25)' : 'rgba(230,230,160,0.2)'; g.fillRect(R() * WW, R() * WH, 3, 7); }
  const blob = (e, col, edge, wobAmt = 1) => {
    g.beginPath();
    for (let i = 0; i <= 80; i++) {
      const a = i / 80 * TAU, wob = 1 + (Math.sin(a * 7 + e.x) * 0.04 + Math.sin(a * 3) * 0.03) * wobAmt;
      const x = e.x + Math.cos(a) * e.rx * wob, y = e.y + Math.sin(a) * e.ry * wob;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.closePath(); g.fillStyle = col; g.fill();
    if (edge) { g.lineWidth = 5; g.strokeStyle = edge; g.stroke(); }
  };
  // Hügel mit Höhenlinien
  blob(HILL, '#95a160', '#6f7a44');
  for (let k = 0.75; k > 0.2; k -= 0.18) blob({ x: HILL.x, y: HILL.y - 20, rx: HILL.rx * k, ry: HILL.ry * k }, 'rgba(0,0,0,0)', 'rgba(80,90,40,0.5)');
  blob(DESERT, '#e3c07e', '#c49a58');
  for (let i = 0; i < 400; i++) { const x = DESERT.x + (R() - 0.5) * DESERT.rx * 1.6, y = DESERT.y + (R() - 0.5) * DESERT.ry * 1.6; if (inEll(x, y, DESERT, -30)) { g.fillStyle = 'rgba(150,100,40,0.3)'; g.fillRect(x, y, 4, 3); } }
  blob(SNOW, '#eef0ec', '#b8c4c8');
  blob(DARK, '#6a5868', '#3a2a3a');
  // Wasser: Strand + Meer + See
  blob({ x: SEA.x, y: SEA.y, rx: SEA.rx + 45, ry: SEA.ry + 45 }, '#e8d3a0', null, 0);
  blob(SEA, '#6f8f95', '#3c5a60', 0);
  blob({ x: LAKE.x, y: LAKE.y, rx: LAKE.rx + 28, ry: LAKE.ry + 28 }, '#e8d3a0', null, 0);
  blob(LAKE, '#7898a0', '#3c5a60', 0);
  g.strokeStyle = 'rgba(230,240,235,0.5)'; g.lineWidth = 3;
  for (let i = 0; i < 260; i++) {
    const x = R() * WW, y = R() * WH;
    if (inEll(x, y, SEA, -30) || inEll(x, y, LAKE, -25)) { g.beginPath(); g.arc(x, y, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  }
  // Wege
  for (const [col, lw] of [['#a88a52', 54], ['#dcc493', 42]]) {
    g.strokeStyle = col; g.lineWidth = lw;
    for (const [a, b, off] of PATHS) { const cp = ctrlPt(a, b, off); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(cp.x, cp.y, b.x, b.y); g.stroke(); }
  }
  // Marktplatz von Glimmerhausen
  g.fillStyle = '#c8b48a'; g.beginPath(); g.arc(TOWN.x, TOWN.y, 210, 0, TAU); g.fill();
  g.lineWidth = 5; g.strokeStyle = '#8a7450'; g.stroke();
  g.strokeStyle = 'rgba(100,80,50,0.35)'; g.lineWidth = 2;
  for (let r = 40; r < 210; r += 34) { g.beginPath(); g.arc(TOWN.x, TOWN.y, r, 0, TAU); g.stroke(); }
  // Plätze für die Bosse
  for (const l of LOCS) { g.fillStyle = 'rgba(80,60,30,0.25)'; g.beginPath(); g.ellipse(l.x, l.y + 8, 150, 60, 0, 0, TAU); g.fill(); }
  // Große Berge im Schnee
  for (const [x, y, s] of [[2520, 470, 1.2], [2880, 430, 1.5], [3080, 640, 1], [2440, 760, 0.8]]) {
    g.fillStyle = '#a8b0b4'; g.strokeStyle = INK; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x - 150 * s, y); g.lineTo(x, y - 210 * s); g.lineTo(x + 150 * s, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - 55 * s, y - 133 * s); g.lineTo(x, y - 210 * s); g.lineTo(x + 55 * s, y - 133 * s); g.lineTo(x + 15 * s, y - 145 * s); g.lineTo(x - 12 * s, y - 128 * s); g.closePath(); g.fill(); g.stroke();
  }
  // Bäume, Kakteen, Tannen, tote Bäume
  const items = [];
  for (let i = 0; i < 1600; i++) {
    const x = R() * WW, y = R() * WH;
    if (blocked(x, y) || inEll(x, y, SEA, 60) || inEll(x, y, LAKE, 45)) continue;
    if (Math.hypot(x - TOWN.x, y - TOWN.y) < 330) continue;
    if (LOCS.some(l => Math.hypot(x - l.x, y - l.y) < 220)) continue;
    if (NPCS.some(n => Math.hypot(x - n.x, y - n.y) < 80)) continue;
    if (PATH_PTS.some(p => Math.abs(p.x - x) < 55 && Math.abs(p.y - y) < 55)) continue;
    items.push({ x, y, k: region(x, y), s: 0.8 + R() * 0.5, v: R() });
  }
  items.sort((a, b) => a.y - b.y);
  g.strokeStyle = INK;
  for (const it of items) {
    const { x, y, s, v } = it;
    g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 3;
    if (it.k === 'grass') {
      if (v < 0.25) { // Busch
        g.fillStyle = '#6f8a44'; g.beginPath(); g.arc(-10, -10, 14, 0, TAU); g.arc(10, -10, 14, 0, TAU); g.arc(0, -20, 15, 0, TAU); g.fill(); g.stroke();
        if (v < 0.1) { g.fillStyle = '#d65a6a'; for (const [fx, fy] of [[-8, -16], [8, -20], [2, -8]]) { g.beginPath(); g.arc(fx, fy, 3, 0, TAU); g.fill(); } }
      } else { // Baum
        g.fillStyle = '#7a5530'; g.fillRect(-6, -30, 12, 30); g.strokeRect(-6, -30, 12, 30);
        g.fillStyle = v < 0.6 ? '#5f7a3a' : '#6d8a40';
        g.beginPath(); g.arc(-16, -40, 20, 0, TAU); g.arc(16, -40, 20, 0, TAU); g.arc(0, -60, 24, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = '#5f7a3a'; g.beginPath(); g.arc(-16, -40, 18, 0, TAU); g.arc(16, -40, 18, 0, TAU); g.arc(0, -60, 22, 0, TAU); g.fill();
      }
    } else if (it.k === 'desert') {
      if (v < 0.5) { g.fillStyle = '#6f9a46'; g.fillRect(-7, -50, 14, 50); g.strokeRect(-7, -50, 14, 50); g.fillRect(-20, -34, 13, 8); g.fillRect(-20, -46, 8, 14); g.fillRect(7, -26, 12, 8); g.fillRect(12, -40, 8, 16); }
      else { g.fillStyle = '#b49470'; g.beginPath(); g.ellipse(0, -8, 18, 11, 0, 0, TAU); g.fill(); g.stroke(); }
    } else if (it.k === 'snow') {
      g.fillStyle = '#7a5530'; g.fillRect(-4, -12, 8, 12);
      g.fillStyle = '#3e5a44'; g.beginPath(); g.moveTo(-24, -12); g.lineTo(0, -70); g.lineTo(24, -12); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-9, -48); g.lineTo(0, -70); g.lineTo(9, -48); g.closePath(); g.fill();
    } else {
      if (v < 0.6) {
        g.strokeStyle = '#2a1e2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -50); g.moveTo(0, -30); g.lineTo(-18, -48); g.moveTo(0, -38); g.lineTo(16, -58); g.stroke();
        g.strokeStyle = INK;
      } else { g.fillStyle = '#8a8090'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(-12, -26); g.arc(0, -26, 12, Math.PI, 0); g.lineTo(12, 0); g.closePath(); g.fill(); g.stroke(); }
    }
    g.restore();
  }
  g.lineWidth = 24; g.strokeStyle = '#3a2a18'; g.strokeRect(0, 0, WW, WH);
  mapCanvas = c;
  miniCanvas = document.createElement('canvas'); miniCanvas.width = 220; miniCanvas.height = 151;
  miniCanvas.getContext('2d').drawImage(c, 0, 0, 220, 151);
}

// ---------------------------------------------------------------- Zustand auf der Karte
const mapP = { x: TOWN.x, y: TOWN.y + 70, face: 1, on: true, vx: 0, vy: 0, dashT: 0, parryT: 0, shootAnim: 0, inv: 0, duck: false, target: null };
let mapMsg = null, nearLoc = null, nearNpc = null, previews = null, camX = 0, camY = 0;

function makePreview(i) {
  const b = { id: i, hp: 1, max: 1, phase: 1, t: Math.random() * 5, flash: 0, x: 0, y: 0, a: {}, hit: [], dead: false };
  BOSSES[i].init(b); return b;
}
function drawBossAt(i, pv, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  pv.x = 0; pv.y = 0; BOSSES[i].draw(pv);
  ctx.restore();
}

function goMap() {
  if (!mapCanvas) buildMap();
  if (!previews) previews = BOSSES.map((B, i) => makePreview(i));
  if (save.mx != null && !blocked(save.mx, save.my)) { mapP.x = save.mx; mapP.y = save.my; }
  mapP.target = null;
  state = 'map'; stateT = 0; paused = false; fx = []; eShots = []; pShots = [];
  musicPlaying = true; musicRoot = 196; musicStep = 0;
}

function enterLoc(l) {
  if (l.id === 6 && beatenCount() < 6) {
    mapMsg = { txt: `Das Tor ist verschlossen! Du brauchst alle 6 Lichtfunken (${beatenCount()} / 6).`, t: 3 };
    tone(150, 0.3, 'square', 0.08); return;
  }
  save.mx = mapP.x; save.my = mapP.y; persist();
  startFight(l.id);
}

function mapUpdate(dt) {
  stateT += dt;
  for (const pv of previews) pv.t += dt;
  if (mapMsg) { mapMsg.t -= dt; if (mapMsg.t <= 0) mapMsg = null; }
  let mx = (down('right') ? 1 : 0) - (down('left') ? 1 : 0);
  let my = (down('down') ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);
  if (mx || my) mapP.target = null;
  else if (mapP.target) {
    const dx = mapP.target.x - mapP.x, dy = mapP.target.y - mapP.y, l = Math.hypot(dx, dy);
    if (l < 8) mapP.target = null; else { mx = dx / l; my = dy / l; }
  }
  const len = Math.hypot(mx, my);
  const speed = (keys['ShiftLeft'] || keys['ShiftRight']) ? 430 : 270;
  if (len > 0) {
    const vx = mx / len * speed * dt, vy = my / len * speed * dt;
    if (!blocked(mapP.x + vx, mapP.y)) mapP.x += vx; else mapP.target = null;
    if (!blocked(mapP.x, mapP.y + vy)) mapP.y += vy; else mapP.target = null;
    if (Math.abs(mx) > 0.2) mapP.face = mx > 0 ? 1 : -1;
    mapP.vx = 100;
  } else mapP.vx = 0;
  nearLoc = LOCS.find(l => Math.hypot(mapP.x - l.x, mapP.y - l.y) < 140) || null;
  nearNpc = NPCS.find(n => Math.hypot(mapP.x - n.x, mapP.y - n.y) < 110) || null;
  if (nearLoc && (pressed['Enter'] || pressed['NumpadEnter'] || pressed['Space'] || padPressed.ok)) enterLoc(nearLoc);
  if (pressed['Escape']) { save.mx = mapP.x; save.my = mapP.y; persist(); state = 'menu'; stateT = 0; }
  if (pressed['KeyM']) musicOn = !musicOn;
  camX = clamp(mapP.x - W / 2, 0, WW - W); camY = clamp(mapP.y - H / 2 - 30, 0, WH - H);
}

function mapClick(mx, my) {
  // Klick auf die Kampf-Schaltfläche?
  if (nearLoc && my > H - 120 && Math.abs(mx - W / 2) < 260) { enterLoc(nearLoc); return; }
  // Klick auf die Mini-Karte = dorthin laufen
  if (mx > W - 236 && my > H - 167) {
    const wx = (mx - (W - 230)) / 220 * WW, wy = (my - (H - 161)) / 151 * WH;
    if (!blocked(wx, wy)) mapP.target = { x: wx, y: wy };
    return;
  }
  const wx = mx + camX, wy = my + camY;
  const l = LOCS.find(l => Math.hypot(wx - l.x, wy - (l.y - 50)) < 110);
  if (l && l === nearLoc) { enterLoc(l); return; }
  if (!blocked(wx, wy)) mapP.target = { x: wx, y: wy };
}

// ---------------------------------------------------------------- Karte zeichnen
function drawHouse(x, y, i, lit) {
  const cols = ['#c98a5a', '#b8a07a', '#a86a5a', '#c0a070', '#9a8a6a'];
  ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x - 45, y - 70, 90, 70);
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(x - 45, y - 70, 90, 70);
  ctx.beginPath(); ctx.moveTo(x - 55, y - 68); ctx.lineTo(x, y - 115); ctx.lineTo(x + 55, y - 68); ctx.closePath();
  ctx.fillStyle = i % 2 ? '#8a3a2a' : '#6a4a3a'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a3a20'; ctx.fillRect(x - 10, y - 32, 20, 32); ctx.strokeRect(x - 10, y - 32, 20, 32);
  for (const wx of [x - 32, x + 16]) {
    if (lit) {
      ctx.fillStyle = 'rgba(255,220,120,0.35)'; ctx.beginPath(); ctx.arc(wx + 8, y - 48, 22, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = lit ? '#ffe28a' : '#2a2a3a'; ctx.fillRect(wx, y - 56, 16, 16); ctx.lineWidth = 3; ctx.strokeRect(wx, y - 56, 16, 16);
  }
}

function drawLamp(x, y, k) {
  ctx.fillStyle = '#3a3a3a'; ctx.fillRect(x - 5, y - 110, 10, 110); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(x - 5, y - 110, 10, 110);
  if (k > 0) {
    const g = ctx.createRadialGradient(x, y - 125, 5, x, y - 125, 60 + k * 120);
    g.addColorStop(0, `rgba(255,235,150,${0.3 + k * 0.4})`); g.addColorStop(1, 'rgba(255,235,150,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 200, y - 330, 400, 400);
  }
  ell(x, y - 125, 18, 22, k > 0 ? '#fff1a8' : '#4a4a5a', 4);
  ctx.fillStyle = '#3a3a3a'; ctx.fillRect(x - 14, y - 108, 28, 8);
}

function drawNpc(n) {
  // eine kleine Kerze mit Gesicht
  const bob = Math.sin(T * 3 + n.x) * 2;
  ell(n.x, n.y, 20, 6, 'rgba(0,0,0,0.25)', 0);
  ctx.beginPath(); ctx.roundRect(n.x - 13, n.y - 46 + bob, 26, 46 - bob, 6);
  ctx.fillStyle = '#efe4c8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  const lit = beatenCount() > 0;
  ell(n.x, n.y - 56 + bob, 6, 10 + Math.sin(T * 10 + n.y) * 1.5, lit ? '#ffcf4a' : '#8a8a9a', 2);
  pieEye(n.x - 5, n.y - 30 + bob, 3.5, 5.5, 1, 1); pieEye(n.x + 5, n.y - 30 + bob, 3.5, 5.5, 1, 1);
  ctx.beginPath(); ctx.arc(n.x, n.y - 21 + bob, 4, 0.2, Math.PI - 0.2); ctx.lineWidth = 2; ctx.stroke();
}

function drawSign(x, y, txt) {
  ctx.fillStyle = '#7a5530'; ctx.fillRect(x - 4, y - 50, 8, 50); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(x - 4, y - 50, 8, 50);
  ctx.font = 'bold 15px Georgia'; const w = ctx.measureText(txt).width + 20;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 76, w, 28, 6); ctx.fillStyle = '#e8d7b0'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y - 61);
}

function drawLoc(l) {
  const beaten = save.beaten[l.id], near = nearLoc === l, pv = previews[l.id];
  if (l.id === 6) { drawCastle(l); return; }
  // Bühne
  ell(l.x, l.y + 6, 120, 38, '#8a6a42', 4);
  ell(l.x, l.y, 112, 32, near ? '#f3e6c4' : '#d8c49a', 3);
  // kleine Deko je nach Ort
  ctx.save(); ctx.translate(l.x, l.y);
  if (l.id === 0) { cog(-95, -40, 26, 8, T, '#8f8a80', 3); cog(-60, -70, 16, 6, -T * 1.6, '#8f8a80', 3); }
  if (l.id === 1) { ctx.fillStyle = '#8b2020'; ctx.fillRect(-115, -120, 26, 110); ctx.fillRect(89, -120, 26, 110); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(-115, -120, 26, 110); ctx.strokeRect(89, -120, 26, 110); }
  if (l.id === 3) { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(95, 0); ctx.lineTo(95, -120); ctx.stroke(); ell(95, -124, 6, 6, '#d9a441', 3); }
  if (l.id === 4) { ctx.fillStyle = '#6b4a28'; for (const x of [-100, -70]) { ctx.fillRect(x, -60, 14, 60); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, -60, 14, 60); } }
  if (l.id === 5) { ell(95, -20, 40, 30, '#f4f6f6', 4); ctx.fillStyle = '#3a4a5a'; ctx.beginPath(); ctx.arc(95, -8, 13, Math.PI, 0); ctx.fill(); }
  ctx.restore();
  // der Boss selbst (hüpft ein bisschen)
  const bob = Math.abs(Math.sin(T * 2 + l.id)) * (near ? 10 : 4);
  const sc = l.id === 5 ? 0.3 : 0.34;
  drawBossAt(l.id, pv, l.x, l.y - 58 - bob, sc);
  drawSign(l.x - 120, l.y + 40, l.name);
  if (beaten) {
    // Fahne + Lichtfunke = geschafft!
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(l.x + 110, l.y + 10); ctx.lineTo(l.x + 110, l.y - 90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(l.x + 110, l.y - 90); ctx.lineTo(l.x + 150 + Math.sin(T * 5) * 4, l.y - 78); ctx.lineTo(l.x + 110, l.y - 64); ctx.closePath();
    ctx.fillStyle = '#ffe28a'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    const bk = best[l.id + (easy ? '_l' : '_n')];
    if (bk !== undefined) { ell(l.x + 110, l.y + 32, 20, 20, '#ffe28a', 3); text(grade(bk), l.x + 110, l.y + 33, 17, '#c0282d', 'center', 3); }
  }
}

function drawCastle(l) {
  const open = beatenCount() >= 6, near = nearLoc === l;
  const x = l.x, y = l.y;
  ctx.lineWidth = 4; ctx.strokeStyle = INK;
  ctx.fillStyle = '#4a3a50';
  ctx.fillRect(x - 170, y - 190, 340, 190); ctx.strokeRect(x - 170, y - 190, 340, 190);
  for (const tx of [-190, 130]) {
    ctx.fillStyle = '#3e3044'; ctx.fillRect(x + tx, y - 270, 60, 270); ctx.strokeRect(x + tx, y - 270, 60, 270);
    ctx.beginPath(); ctx.moveTo(x + tx - 10, y - 268); ctx.lineTo(x + tx + 30, y - 340); ctx.lineTo(x + tx + 70, y - 268); ctx.closePath();
    ctx.fillStyle = '#2a1a30'; ctx.fill(); ctx.stroke();
    ell(x + tx + 30, y - 210, 9, 13, open ? '#ffe28a' : '#1a1020', 3);
  }
  for (let i = 0; i < 7; i++) { ctx.fillStyle = '#4a3a50'; ctx.fillRect(x - 170 + i * 50, y - 210, 30, 22); ctx.strokeRect(x - 170 + i * 50, y - 210, 30, 22); }
  // Tor
  ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.lineTo(x - 50, y - 80); ctx.quadraticCurveTo(x, y - 140, x + 50, y - 80); ctx.lineTo(x + 50, y); ctx.closePath();
  ctx.fillStyle = open ? '#1a1020' : '#5a3a20'; ctx.fill(); ctx.stroke();
  if (!open) {
    ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 3;
    for (let i = -30; i <= 30; i += 20) { ctx.beginPath(); ctx.moveTo(x + i, y); ctx.lineTo(x + i, y - 110); ctx.stroke(); }
    // Schloss (Vorhängeschloss)
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y - 62, 12, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#d9a441'; ctx.fillRect(x - 17, y - 62, 34, 26); ctx.lineWidth = 3; ctx.strokeRect(x - 17, y - 62, 34, 26);
    text(beatenCount() + '/6', x, y - 49, 13, INK, 'center', 1);
  } else {
    drawBossAt(6, previews[6], x, y - 60 - (near ? Math.abs(Math.sin(T * 3)) * 8 : 0), 0.3);
  }
  drawSign(x - 230, y + 40, l.name);
  if (save.beaten[6]) {
    const bk = best['6' + (easy ? '_l' : '_n')];
    if (bk !== undefined) { ell(x + 200, y + 20, 22, 22, '#ffe28a', 3); text(grade(bk), x + 200, y + 21, 18, '#c0282d', 'center', 3); }
  }
}

function drawMap() {
  ctx.drawImage(mapCanvas, camX, camY, W, H, 0, 0, W, H);
  ctx.save(); ctx.translate(-camX, -camY);
  // Glitzern auf dem Wasser
  ctx.strokeStyle = 'rgba(255,255,240,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 30; i++) {
    const x = camX + ((i * 197 + T * 20) % W), y = camY + ((i * 131) % H);
    if (inEll(x, y, SEA, -40) || inEll(x, y, LAKE, -30)) { ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8 + Math.sin(T * 3 + i) * 3, y); ctx.stroke(); }
  }
  const lit = beatenCount();
  const things = [];
  // Häuser um den Marktplatz – je mehr Lichtfunken, desto mehr Fenster leuchten
  let hn = 0;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU, hx = TOWN.x + Math.cos(a) * 290, hy = TOWN.y + Math.sin(a) * 255;
    if (TOWN_DIRS.some(d => Math.abs(Math.atan2(Math.sin(a - d), Math.cos(a - d))) < 0.33)) continue; // Platz für die Wege lassen
    const k = hn++;
    things.push({ y: hy, d: () => drawHouse(hx, hy, k, k < Math.round(lit / 6 * HOUSES_N)) });
  }
  things.push({ y: TOWN.y, d: () => { drawLamp(TOWN.x, TOWN.y, lit / 6); text('Glimmerhausen', TOWN.x, TOWN.y + 40, 22, '#fff3d0'); } });
  for (const l of LOCS) things.push({ y: l.y, d: () => drawLoc(l) });
  for (const n of NPCS) things.push({ y: n.y, d: () => drawNpc(n) });
  things.push({ y: mapP.y, d: () => { ell(mapP.x, mapP.y, 18, 6, 'rgba(0,0,0,0.3)', 0); drawPlayer(mapP, true); } });
  things.sort((a, b) => a.y - b.y);
  for (const t of things) t.d();
  if (mapP.target) { ctx.strokeStyle = 'rgba(255,240,180,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mapP.target.x, mapP.target.y, 10 + Math.sin(T * 8) * 3, 0, TAU); ctx.stroke(); }
  // Sprechblase von Kerzen-Leuten
  if (nearNpc) {
    ctx.font = '17px Georgia';
    const lines = wrapText(nearNpc.txt, 300), bw = 330, bh = lines.length * 22 + 24;
    const bx = nearNpc.x - bw / 2, by = nearNpc.y - 80 - bh;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fillStyle = '#fff8e6'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(nearNpc.x - 10, by + bh); ctx.lineTo(nearNpc.x, by + bh + 16); ctx.lineTo(nearNpc.x + 10, by + bh); ctx.fillStyle = '#fff8e6'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((ln, i) => ctx.fillText(ln, nearNpc.x, by + 22 + i * 22));
  }
  ctx.restore();

  // ---- Anzeige oben links: Lichtfunken
  panel(14, 12, 270, 62);
  ctx.font = 'bold 17px Georgia'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('Lichtfunken:', 32, 43);
  for (let i = 0; i < 6; i++) {
    const x = 152 + i * 20, on = save.beaten[i];
    if (on) { ctx.fillStyle = 'rgba(255,230,120,0.5)'; ctx.beginPath(); ctx.arc(x, 43, 11, 0, TAU); ctx.fill(); }
    ctx.beginPath();
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, r = k % 2 ? 3.5 : 8; ctx.lineTo(x + Math.cos(a) * r, 43 + Math.sin(a) * r); }
    ctx.closePath(); ctx.fillStyle = on ? '#ffe066' : 'rgba(60,40,20,0.3)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  }
  // ---- Mini-Karte unten rechts
  const mx0 = W - 230, my0 = H - 161;
  ctx.fillStyle = INK; ctx.fillRect(mx0 - 5, my0 - 5, 230, 161);
  ctx.drawImage(miniCanvas, mx0, my0);
  for (const l of LOCS) {
    const x = mx0 + l.x / WW * 220, y = my0 + l.y / WH * 151;
    ell(x, y, 5, 5, save.beaten[l.id] ? '#ffe066' : (l.id === 6 ? '#5a2a7a' : '#c0392b'), 1.5);
  }
  ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 1.5; ctx.strokeRect(mx0 + camX / WW * 220, my0 + camY / WH * 151, W / WW * 220, H / WH * 151);
  if (Math.floor(T * 4) % 2) ell(mx0 + mapP.x / WW * 220, my0 + mapP.y / WH * 151, 4, 4, '#ffffff', 1.5);
  // ---- Hilfe unten links
  ctx.font = '14px Georgia'; ctx.fillStyle = '#fff3d0'; ctx.textAlign = 'left';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  const help = 'WASD laufen · Shift rennen · Klick = hinlaufen · Esc = Titel';
  ctx.strokeText(help, 16, H - 16); ctx.fillText(help, 16, H - 16);
  // ---- Kampf-Knopf, wenn man nah an einem Boss ist
  if (nearLoc) {
    const locked = nearLoc.id === 6 && beatenCount() < 6;
    panel(W / 2 - 250, H - 112, 500, 88);
    text(locked ? '🔒 ' + BOSSES[6].name : BOSSES[nearLoc.id].name, W / 2, H - 82, 26, locked ? '#b8a8c0' : '#ffe28a');
    ctx.font = 'bold 17px Georgia'; ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.fillText(locked ? `Tor verschlossen – sammle erst alle 6 Lichtfunken (${beatenCount()}/6)` : 'Enter oder hier klicken = KÄMPFEN!', W / 2, H - 46);
  }
  if (mapMsg) {
    ctx.globalAlpha = Math.min(1, mapMsg.t * 2);
    ctx.font = 'bold 20px Georgia'; const lines = wrapText(mapMsg.txt, 560);
    panel(W / 2 - 310, 110, 620, 30 + lines.length * 28);
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((ln, i) => ctx.fillText(ln, W / 2, 140 + i * 28));
    ctx.globalAlpha = 1;
  }
}
