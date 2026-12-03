'use strict';
// =====================================================================
//  DIE WELTEN – 4 große Karten, auf denen Funzel herumläuft
// =====================================================================
const WW = 2400, WH = 1600;                 // so groß ist jede Welt
const WORLDS = [
  {
    name: 'Glimmerland', sub: 'Welt 1', ground: '#a3ad6c', tree: 'grass', water: '#6f8f95',
    hub: { x: 700, y: 800 }, town: true, shop: { x: 1010, y: 1060 }, portal: { x: 2150, y: 1050 },
    lakes: [{ x: 300, y: 1800, rx: 820, ry: 380 }, { x: 1500, y: 1180, rx: 200, ry: 120 }],
    regions: [],
    marks: [],
    locs: [
      { boss: 0, x: 1150, y: 380, name: 'Uhrmacher-Gasse', deco: 'cogs' },
      { boss: 1, x: 330, y: 350, name: 'Großes Theater', deco: 'curtain' },
      { boss: 4, x: 650, y: 1300, name: 'Hafen Möwenbucht', deco: 'dock' },
      { boss: 7, x: 1800, y: 520, name: 'Backstube', deco: 'oven' }
    ],
    npcs: [
      { x: 850, y: 900, txt: 'Hallo Funzel! Pinke Sachen kannst du parieren: hochspringen und in der Luft nochmal springen!' },
      { x: 1150, y: 1000, txt: 'Im Laden von Opa Docht gibt es neue Schüsse und Extras. Münzen bekommst du für Siege – und hier liegen auch welche herum!' },
      { x: 1900, y: 900, txt: 'Das leuchtende Tor da drüben bringt dich in andere Welten. Besiege erst 3 Bosse hier!' },
      { x: 330, y: 650, txt: 'Im Theater wartet Tante Tuba. Wenn der rote Streifen blinkt: springen oder unten bleiben!' }
    ]
  },
  {
    name: 'Sandmeer', sub: 'Welt 2', ground: '#e3c07e', tree: 'desert', water: '#6f9aa0',
    hub: { x: 300, y: 800 }, shop: { x: 560, y: 560 }, portal: { x: 300, y: 800 },
    lakes: [{ x: 1250, y: 820, rx: 170, ry: 110 }],
    regions: [{ x: 2050, y: 450, rx: 340, ry: 240, col: '#95a160', edge: '#6f7a44' }, { x: 1450, y: 330, rx: 300, ry: 200, col: '#c49a6a', edge: '#8a6a40' }],
    marks: [['pyramid', 1100, 1420, 1.3], ['pyramid', 1350, 1480, 0.9], ['pyramid', 2250, 800, 1]],
    locs: [
      { boss: 2, x: 850, y: 1250, name: 'Kakteen-Tal', deco: 'cactus' },
      { boss: 8, x: 1450, y: 330, name: 'Felsschlucht', deco: 'rocks' },
      { boss: 9, x: 1950, y: 1200, name: 'Große Dünen', deco: 'rocks' },
      { boss: 3, x: 2050, y: 450, name: 'Donnerhügel', deco: 'rod' }
    ],
    npcs: [
      { x: 520, y: 900, txt: 'Puh, ist das heiß hier! Sandwurm Sigi taucht unter dem Sand auf. Wenn ein "!" erscheint: schnell weg da!' },
      { x: 1250, y: 600, txt: 'Skorpion Skorpi zielt mit dem Stachel von oben. Achte auf den roten Kreis am Boden!' },
      { x: 1700, y: 800, txt: 'Wolke Wilma schickt Blitze. Wo es gelb blinkt, schlägt es gleich ein!' }
    ]
  },
  {
    name: 'Frostreich', sub: 'Welt 3', ground: '#eef0ec', tree: 'snow', water: '#bcdce8',
    hub: { x: 300, y: 450 }, shop: { x: 620, y: 300 }, portal: { x: 300, y: 450 },
    lakes: [{ x: 1200, y: 830, rx: 300, ry: 170, frozen: true }],
    regions: [],
    marks: [['mountain', 900, 230, 1.2], ['mountain', 1350, 200, 1.5], ['mountain', 1650, 260, 1], ['mountain', 2300, 700, 1.2]],
    locs: [
      { boss: 5, x: 550, y: 1150, name: 'Schneemann-Wiese', deco: 'igloo' },
      { boss: 10, x: 1250, y: 1250, name: 'Eisbahn', deco: 'igloo' },
      { boss: 11, x: 1950, y: 420, name: 'Eishöhle', deco: 'rocks' },
      { boss: 12, x: 2000, y: 1150, name: 'Nordwind-Klippe', deco: 'rod' }
    ],
    npcs: [
      { x: 400, y: 800, txt: 'Brrr! Bei Schneemann Schorsch fallen Eiszapfen herunter. Schau immer nach oben!' },
      { x: 1600, y: 700, txt: 'Nordwind Norbert pustet dich weg! Lauf gegen den Wind an.' },
      { x: 900, y: 1100, txt: 'Pinguin Paul rutscht auf dem Bauch über die Eisbahn. Spring einfach drüber!' }
    ]
  },
  {
    name: 'Schattenland', sub: 'Welt 4', ground: '#5e4e5e', tree: 'dark', water: '#4a5a3a',
    hub: { x: 300, y: 1200 }, shop: { x: 620, y: 1380 }, portal: { x: 300, y: 1200 },
    lakes: [{ x: 1150, y: 800, rx: 220, ry: 150 }],
    regions: [],
    marks: [['moon', 2200, 180, 1]],
    locs: [
      { boss: 13, x: 550, y: 450, name: 'Spukhaus', deco: 'graves' },
      { boss: 14, x: 1200, y: 1300, name: 'Kürbisfeld', deco: 'pumpkins' },
      { boss: 15, x: 1750, y: 400, name: 'Spinnenturm', deco: 'graves' },
      { boss: 6, x: 2050, y: 1150, name: 'Schloss Finsterling', castle: true }
    ],
    npcs: [
      { x: 500, y: 950, txt: 'Gespenst Gustav wird manchmal unsichtbar. Dann kannst du ihn nicht treffen – warte, bis er wieder auftaucht!' },
      { x: 1500, y: 1100, txt: 'Spinne Spindelbein lässt sich von oben fallen. Wenn der rote Kreis unter dir ist: weglaufen!' },
      { x: 1750, y: 900, txt: 'Das Schloss geht erst auf, wenn du die anderen 3 Bosse im Schattenland besiegt hast. Zum Glück leuchtest du!' }
    ]
  }
];
const TOWN = WORLDS[0].hub;   // Glimmerhausen

const inEll = (x, y, e, m = 0) => ((x - e.x) / (e.rx + m)) ** 2 + ((y - e.y) / (e.ry + m)) ** 2 < 1;
let curW = 0;                 // in welcher Welt wir gerade sind
const WD = () => WORLDS[curW];
function blocked(x, y) {
  if (x < 40 || y < 40 || x > WW - 40 || y > WH - 40) return true;
  return WD().lakes.some(l => !l.frozen && inEll(x, y, l, -15));
}
const worldBeaten = w => WORLDS[w].locs.filter(l => save.beaten[l.boss]).length;
const worldOpen = w => w === 0 || worldBeaten(w - 1) >= 3;
const castleOpen = () => WORLDS[3].locs.filter(l => !l.castle).every(l => save.beaten[l.boss]);

// ---- Wege (gebogene Linien)
function ctrlPt(a, b, off) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
  return { x: mx - dy / l * off, y: my + dx / l * off };
}
function qpt(a, c, b, t) { const u = 1 - t; return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }; }
function worldPaths(wd) {
  const offs = [90, -110, 120, -90, 100, -120, 80, -100];
  const P = [], targets = [...wd.locs, wd.shop];
  if (wd.portal !== wd.hub) targets.push(wd.portal);
  targets.forEach((t, i) => P.push([wd.hub, t, offs[i % offs.length]]));
  for (let i = 0; i < wd.locs.length - 1; i++) P.push([wd.locs[i], wd.locs[i + 1], offs[(i + 3) % offs.length]]);
  return P;
}
function seeded(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function wrapText(str, maxW) {
  const words = str.split(' '), lines = []; let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// ---------------------------------------------------------------- Welt einmal vorzeichnen
let mapCanvas = null, miniCanvas = null, builtW = -1, PATHS = [], COINS = [];
function buildWorld(w) {
  const wd = WORLDS[w];
  const c = mapCanvas || document.createElement('canvas'); c.width = WW; c.height = WH;
  const g = c.getContext('2d'), R = seeded(7 + w * 13);
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = wd.ground; g.fillRect(0, 0, WW, WH);
  for (let i = 0; i < 6000; i++) { g.fillStyle = R() < 0.5 ? 'rgba(60,50,30,0.15)' : 'rgba(255,250,220,0.18)'; g.fillRect(R() * WW, R() * WH, 3, 7); }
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
  for (const r of wd.regions) blob(r, r.col, r.edge);
  for (const l of wd.lakes) {
    blob({ x: l.x, y: l.y, rx: l.rx + 40, ry: l.ry + 40 }, w === 3 ? '#3a2e3a' : w === 2 ? '#d8e4e8' : '#e8d3a0', null, 0);
    blob(l, l.frozen ? '#bcdce8' : wd.water, '#3c5a60', 0);
  }
  g.strokeStyle = 'rgba(240,245,240,0.5)'; g.lineWidth = 3;
  for (let i = 0; i < 300; i++) {
    const x = R() * WW, y = R() * WH;
    if (wd.lakes.some(l => inEll(x, y, l, -30))) { g.beginPath(); g.arc(x, y, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  }
  // Wege
  PATHS = worldPaths(wd);
  const pathCols = [['#a88a52', '#dcc493'], ['#b08a52', '#f0d8a0'], ['#a8b8c0', '#dfe8ec'], ['#3a2e3a', '#7a6a78']][w];
  for (const [col, lw] of [[pathCols[0], 54], [pathCols[1], 42]]) {
    g.strokeStyle = col; g.lineWidth = lw;
    for (const [a, b, off] of PATHS) { const cp = ctrlPt(a, b, off); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(cp.x, cp.y, b.x, b.y); g.stroke(); }
  }
  const pathPts = [];
  for (const [a, b, off] of PATHS) { const cp = ctrlPt(a, b, off); for (let i = 0; i <= 50; i++) pathPts.push(qpt(a, cp, b, i / 50)); }
  // Marktplatz in Glimmerhausen
  if (wd.town) {
    g.fillStyle = '#c8b48a'; g.beginPath(); g.arc(TOWN.x, TOWN.y, 210, 0, TAU); g.fill();
    g.lineWidth = 5; g.strokeStyle = '#8a7450'; g.stroke();
    g.strokeStyle = 'rgba(100,80,50,0.35)'; g.lineWidth = 2;
    for (let r = 40; r < 210; r += 34) { g.beginPath(); g.arc(TOWN.x, TOWN.y, r, 0, TAU); g.stroke(); }
  }
  for (const l of wd.locs) { g.fillStyle = 'rgba(40,30,20,0.25)'; g.beginPath(); g.ellipse(l.x, l.y + 8, 150, 60, 0, 0, TAU); g.fill(); }
  // Wahrzeichen
  for (const [k, x, y, s] of wd.marks) {
    g.strokeStyle = INK; g.lineWidth = 4;
    if (k === 'mountain') {
      g.fillStyle = '#a8b0b4'; g.beginPath(); g.moveTo(x - 150 * s, y); g.lineTo(x, y - 210 * s); g.lineTo(x + 150 * s, y); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - 55 * s, y - 133 * s); g.lineTo(x, y - 210 * s); g.lineTo(x + 55 * s, y - 133 * s); g.lineTo(x + 15 * s, y - 145 * s); g.lineTo(x - 12 * s, y - 128 * s); g.closePath(); g.fill(); g.stroke();
    } else if (k === 'pyramid') {
      g.fillStyle = '#e8c888'; g.beginPath(); g.moveTo(x - 130 * s, y); g.lineTo(x, y - 140 * s); g.lineTo(x + 130 * s, y); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#c8a060'; g.beginPath(); g.moveTo(x, y - 140 * s); g.lineTo(x + 130 * s, y); g.lineTo(x + 30 * s, y); g.closePath(); g.fill(); g.stroke();
    } else if (k === 'moon') {
      g.fillStyle = '#fff0c8'; g.beginPath(); g.arc(x, y, 70, 0, TAU); g.fill(); g.stroke();
    }
  }
  // Bäume & Co.
  const items = [];
  const keep = [wd.hub, wd.shop, wd.portal, ...wd.locs, ...wd.npcs];
  for (let i = 0; i < 1300; i++) {
    const x = R() * WW, y = R() * WH;
    if (blocked(x, y) || wd.lakes.some(l => inEll(x, y, l, 50))) continue;
    if (wd.town && Math.hypot(x - TOWN.x, y - TOWN.y) < 340) continue;
    if (keep.some(p => Math.hypot(x - p.x, y - p.y) < 200)) continue;
    if (wd.marks.some(([k, mx, my, s]) => k !== 'moon' && Math.abs(x - mx) < 150 * s && y < my + 10 && y > my - 220 * s)) continue;
    if (pathPts.some(p => Math.abs(p.x - x) < 55 && Math.abs(p.y - y) < 55)) continue;
    items.push({ x, y, s: 0.8 + R() * 0.5, v: R() });
  }
  items.sort((a, b) => a.y - b.y);
  g.strokeStyle = INK;
  for (const it of items) {
    const { x, y, s, v } = it;
    g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 3; g.strokeStyle = INK;
    if (wd.tree === 'grass') {
      if (v < 0.25) {
        g.fillStyle = '#6f8a44'; g.beginPath(); g.arc(-10, -10, 14, 0, TAU); g.arc(10, -10, 14, 0, TAU); g.arc(0, -20, 15, 0, TAU); g.fill(); g.stroke();
        if (v < 0.1) { g.fillStyle = '#d65a6a'; for (const [fx, fy] of [[-8, -16], [8, -20], [2, -8]]) { g.beginPath(); g.arc(fx, fy, 3, 0, TAU); g.fill(); } }
      } else {
        g.fillStyle = '#7a5530'; g.fillRect(-6, -30, 12, 30); g.strokeRect(-6, -30, 12, 30);
        g.fillStyle = v < 0.6 ? '#5f7a3a' : '#6d8a40';
        g.beginPath(); g.arc(-16, -40, 20, 0, TAU); g.arc(16, -40, 20, 0, TAU); g.arc(0, -60, 24, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = '#5f7a3a'; g.beginPath(); g.arc(-16, -40, 18, 0, TAU); g.arc(16, -40, 18, 0, TAU); g.arc(0, -60, 22, 0, TAU); g.fill();
      }
    } else if (wd.tree === 'desert') {
      if (v < 0.4) { g.fillStyle = '#6f9a46'; g.fillRect(-7, -50, 14, 50); g.strokeRect(-7, -50, 14, 50); g.fillRect(-20, -34, 13, 8); g.fillRect(-20, -46, 8, 14); g.fillRect(7, -26, 12, 8); g.fillRect(12, -40, 8, 16); }
      else if (v < 0.55) { g.fillStyle = '#7a5530'; g.fillRect(-4, -60, 8, 60); g.fillStyle = '#5f8a3a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(Math.cos(k * 1.26) * 18, -62 + Math.sin(k * 1.26) * 6, 20, 6, k * 1.26, 0, TAU); g.fill(); g.stroke(); } }
      else { g.fillStyle = '#b49470'; g.beginPath(); g.ellipse(0, -8, 18, 11, 0, 0, TAU); g.fill(); g.stroke(); }
    } else if (wd.tree === 'snow') {
      g.fillStyle = '#7a5530'; g.fillRect(-4, -12, 8, 12);
      g.fillStyle = '#3e5a44'; g.beginPath(); g.moveTo(-24, -12); g.lineTo(0, -70); g.lineTo(24, -12); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-9, -48); g.lineTo(0, -70); g.lineTo(9, -48); g.closePath(); g.fill();
    } else {
      if (v < 0.55) {
        g.strokeStyle = '#1e161e'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -50); g.moveTo(0, -30); g.lineTo(-18, -48); g.moveTo(0, -38); g.lineTo(16, -58); g.stroke();
      } else if (v < 0.8) { g.fillStyle = '#8a8090'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(-12, -26); g.arc(0, -26, 12, Math.PI, 0); g.lineTo(12, 0); g.closePath(); g.fill(); g.stroke(); }
      else { g.fillStyle = '#d0702a'; g.beginPath(); g.ellipse(0, -10, 16, 12, 0, 0, TAU); g.fill(); g.stroke(); }
    }
    g.restore();
  }
  g.lineWidth = 24; g.strokeStyle = '#3a2a18'; g.strokeRect(0, 0, WW, WH);
  mapCanvas = c;
  miniCanvas = miniCanvas || document.createElement('canvas'); miniCanvas.width = 220; miniCanvas.height = 147;
  const mg = miniCanvas.getContext('2d'); mg.clearRect(0, 0, 220, 147); mg.drawImage(c, 0, 0, 220, 147);
  // Münzen, die auf der Karte herumliegen
  COINS = [];
  const RC = seeded(99 + w);
  for (let tries = 0; COINS.length < 12 && tries < 500; tries++) {
    const x = 120 + RC() * (WW - 240), y = 120 + RC() * (WH - 240);
    if (blocked(x, y) || keep.some(p => Math.hypot(x - p.x, y - p.y) < 160)) continue;
    COINS.push({ id: w + '-' + COINS.length, x, y });
  }
  builtW = w;
}

// ---------------------------------------------------------------- Zustand
const mapP = { x: TOWN.x, y: TOWN.y + 70, face: 1, on: true, vx: 0, vy: 0, dashT: 0, parryT: 0, shootAnim: 0, inv: 0, duck: false, target: null };
let mapMsg = null, nearLoc = null, nearNpc = null, nearShop = false, nearPortal = false, previews = null, camX = 0, camY = 0;

function makePreview(i) {
  const b = { id: i, hp: 1, max: 1, phase: 1, t: Math.random() * 5, flash: 0, x: 0, y: 0, a: {}, hit: [], dead: false, pv: true };
  BOSSES[i].init(b); return b;
}
function drawBossAt(i, pv, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  pv.x = 0; pv.y = 0; BOSSES[i].draw(pv);
  ctx.restore();
}
// Wie groß ein Boss auf der Karte/den Bildern gezeichnet wird
const PV_SCALE = { 5: 0.88, 9: 0.75, 11: 0.85, 15: 0.9 };

function savePos() { save.world = curW; save.pos[curW] = { x: mapP.x, y: mapP.y }; persist(); }

function goMap() {
  curW = clamp(save.world || 0, 0, 3);
  if (!worldOpen(curW)) curW = 0;
  if (builtW !== curW) buildWorld(curW);
  if (!previews) previews = BOSSES.map((B, i) => makePreview(i));
  const p = save.pos[curW], wd = WD();
  if (p && !blocked(p.x, p.y)) { mapP.x = p.x; mapP.y = p.y; }
  else { mapP.x = wd.hub.x; mapP.y = wd.hub.y + (wd.town ? 70 : 110); }
  mapP.target = null;
  state = 'map'; stateT = 0; paused = false; fx = []; eShots = []; pShots = []; WIND = 0;
  musicPlaying = true; musicRoot = [196, 220, 246.94, 174.61][curW]; musicStep = 0;
}

function travelTo(w) {
  savePos();
  save.world = w; persist();
  const wd = WORLDS[w];
  if (!save.pos[w]) save.pos[w] = { x: wd.portal.x, y: wd.portal.y + 110 };
  else save.pos[w] = { x: wd.portal.x, y: wd.portal.y + 110 };
  goMap();
  mapMsg = { txt: `Willkommen in ${wd.sub}: ${wd.name}!`, t: 2.5 };
}

function enterLoc(l) {
  if (l.castle && !castleOpen()) {
    mapMsg = { txt: 'Das Tor ist verschlossen! Besiege erst die anderen 3 Bosse im Schattenland.', t: 3 };
    tone(150, 0.3, 'square', 0.08); return;
  }
  savePos();
  startFight(l.boss);
}

function mapAction() {
  if (nearLoc) enterLoc(nearLoc);
  else if (nearShop) { savePos(); openShop(); }
  else if (nearPortal) { worldSel = curW; state = 'worldsel'; SFX.select(); }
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
  const wd = WD();
  nearLoc = wd.locs.find(l => Math.hypot(mapP.x - l.x, mapP.y - l.y) < 140) || null;
  nearNpc = wd.npcs.find(n => Math.hypot(mapP.x - n.x, mapP.y - n.y) < 110) || null;
  nearShop = !nearLoc && Math.hypot(mapP.x - wd.shop.x, mapP.y - wd.shop.y) < 120;
  nearPortal = !nearLoc && !nearShop && Math.hypot(mapP.x - wd.portal.x, mapP.y - wd.portal.y) < 110;
  // Münzen einsammeln
  for (const c of COINS) {
    if (!save.taken[c.id] && Math.hypot(mapP.x - c.x, mapP.y - c.y) < 40) {
      save.taken[c.id] = true; save.coins += 5; persist();
      tone(1200, 0.08, 'square', 0.06); tone(1600, 0.15, 'square', 0.06, 0.07);
    }
  }
  if (pressed['Enter'] || pressed['NumpadEnter'] || pressed['Space'] || padPressed.ok) mapAction();
  if (pressed['Escape']) { savePos(); state = 'menu'; stateT = 0; }
  if (pressed['KeyM']) musicOn = !musicOn;
  camX = clamp(mapP.x - W / 2, 0, WW - W); camY = clamp(mapP.y - H / 2 - 30, 0, WH - H);
}

function mapClick(mx, my) {
  if ((nearLoc || nearShop || nearPortal) && my > H - 120 && Math.abs(mx - W / 2) < 260) { mapAction(); return; }
  if (mx > W - 236 && my > H - 163) {
    const wx = (mx - (W - 230)) / 220 * WW, wy = (my - (H - 157)) / 147 * WH;
    if (!blocked(wx, wy)) mapP.target = { x: wx, y: wy };
    return;
  }
  const wx = mx + camX, wy = my + camY;
  const l = WD().locs.find(l => Math.hypot(wx - l.x, wy - (l.y - 50)) < 110);
  if (l && l === nearLoc) { enterLoc(l); return; }
  if (nearShop && Math.hypot(wx - WD().shop.x, wy - (WD().shop.y - 50)) < 90) { mapAction(); return; }
  if (nearPortal && Math.hypot(wx - WD().portal.x, wy - (WD().portal.y - 60)) < 90) { mapAction(); return; }
  if (!blocked(wx, wy)) mapP.target = { x: wx, y: wy };
}

// ---------------------------------------------------------------- Zeichnen
function drawHouse(x, y, i, lit) {
  const cols = ['#c98a5a', '#b8a07a', '#a86a5a', '#c0a070', '#9a8a6a'];
  ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x - 45, y - 70, 90, 70);
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(x - 45, y - 70, 90, 70);
  ctx.beginPath(); ctx.moveTo(x - 55, y - 68); ctx.lineTo(x, y - 115); ctx.lineTo(x + 55, y - 68); ctx.closePath();
  ctx.fillStyle = i % 2 ? '#8a3a2a' : '#6a4a3a'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a3a20'; ctx.fillRect(x - 10, y - 32, 20, 32); ctx.strokeRect(x - 10, y - 32, 20, 32);
  for (const wx of [x - 32, x + 16]) {
    if (lit) { ctx.fillStyle = 'rgba(255,220,120,0.35)'; ctx.beginPath(); ctx.arc(wx + 8, y - 48, 22, 0, TAU); ctx.fill(); }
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
function gradeBadge(x, y, id) {
  const bk = best[id + (easy ? '_l' : '_n')];
  if (bk !== undefined) { ell(x, y, 20, 20, '#ffe28a', 3); text(grade(bk), x, y + 1, 17, '#c0282d', 'center', 3); }
}
function drawLoc(l) {
  if (l.castle) { drawCastle(l); return; }
  const beaten = save.beaten[l.boss], near = nearLoc === l, pv = previews[l.boss];
  ell(l.x, l.y + 6, 120, 38, '#8a6a42', 4);
  ell(l.x, l.y, 112, 32, near ? '#f3e6c4' : '#d8c49a', 3);
  ctx.save(); ctx.translate(l.x, l.y); ctx.strokeStyle = INK; ctx.lineWidth = 3;
  switch (l.deco) {
    case 'cogs': cog(-95, -40, 26, 8, T, '#8f8a80', 3); cog(-60, -70, 16, 6, -T * 1.6, '#8f8a80', 3); break;
    case 'curtain': ctx.fillStyle = '#8b2020'; ctx.fillRect(-115, -120, 26, 110); ctx.fillRect(89, -120, 26, 110); ctx.strokeRect(-115, -120, 26, 110); ctx.strokeRect(89, -120, 26, 110); break;
    case 'rod': ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(95, 0); ctx.lineTo(95, -120); ctx.stroke(); ell(95, -124, 6, 6, '#d9a441', 3); break;
    case 'dock': ctx.fillStyle = '#6b4a28'; for (const x of [-100, -70]) { ctx.fillRect(x, -60, 14, 60); ctx.strokeRect(x, -60, 14, 60); } break;
    case 'igloo': ell(95, -20, 40, 30, '#f4f6f6', 4); ctx.fillStyle = '#3a4a5a'; ctx.beginPath(); ctx.arc(95, -8, 13, Math.PI, 0); ctx.fill(); break;
    case 'oven': ctx.fillStyle = '#b0503a'; ctx.beginPath(); ctx.moveTo(-125, 0); ctx.lineTo(-125, -50); ctx.quadraticCurveTo(-95, -90, -65, -50); ctx.lineTo(-65, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ell(-95, -60, 6, 8, 'rgba(200,200,200,0.6)', 0); break;
    case 'cactus': ctx.fillStyle = '#6f9a46'; ctx.fillRect(-110, -70, 16, 70); ctx.strokeRect(-110, -70, 16, 70); ctx.fillRect(-126, -50, 16, 10); ctx.strokeRect(-126, -50, 16, 10); break;
    case 'rocks': ell(-100, -14, 26, 18, '#9a8a7a', 3); ell(-80, -6, 18, 12, '#b0a090', 3); break;
    case 'graves': ctx.fillStyle = '#8a8090'; for (const x of [-110, 90]) { ctx.beginPath(); ctx.moveTo(x - 12, 0); ctx.lineTo(x - 12, -26); ctx.arc(x, -26, 12, Math.PI, 0); ctx.lineTo(x + 12, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); } break;
    case 'pumpkins': ell(-100, -10, 20, 15, '#d0702a', 3); ell(95, -8, 16, 12, '#d0702a', 3); break;
  }
  ctx.restore();
  const bob = Math.abs(Math.sin(T * 2 + l.boss)) * (near ? 10 : 4);
  drawBossAt(l.boss, pv, l.x, l.y - 58 - bob, 0.34 * (PV_SCALE[l.boss] || 1));
  drawSign(l.x - 120, l.y + 40, l.name);
  if (beaten) {
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(l.x + 110, l.y + 10); ctx.lineTo(l.x + 110, l.y - 90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(l.x + 110, l.y - 90); ctx.lineTo(l.x + 150 + Math.sin(T * 5) * 4, l.y - 78); ctx.lineTo(l.x + 110, l.y - 64); ctx.closePath();
    ctx.fillStyle = '#ffe28a'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    gradeBadge(l.x + 110, l.y + 32, l.boss);
  }
}
function drawCastle(l) {
  const open = castleOpen(), near = nearLoc === l, x = l.x, y = l.y;
  ctx.lineWidth = 4; ctx.strokeStyle = INK;
  ctx.fillStyle = '#4a3a50'; ctx.fillRect(x - 170, y - 190, 340, 190); ctx.strokeRect(x - 170, y - 190, 340, 190);
  for (const tx of [-190, 130]) {
    ctx.fillStyle = '#3e3044'; ctx.fillRect(x + tx, y - 270, 60, 270); ctx.strokeRect(x + tx, y - 270, 60, 270);
    ctx.beginPath(); ctx.moveTo(x + tx - 10, y - 268); ctx.lineTo(x + tx + 30, y - 340); ctx.lineTo(x + tx + 70, y - 268); ctx.closePath();
    ctx.fillStyle = '#2a1a30'; ctx.fill(); ctx.stroke();
    ell(x + tx + 30, y - 210, 9, 13, open ? '#ffe28a' : '#1a1020', 3);
  }
  for (let i = 0; i < 7; i++) { ctx.fillStyle = '#4a3a50'; ctx.fillRect(x - 170 + i * 50, y - 210, 30, 22); ctx.strokeRect(x - 170 + i * 50, y - 210, 30, 22); }
  ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.lineTo(x - 50, y - 80); ctx.quadraticCurveTo(x, y - 140, x + 50, y - 80); ctx.lineTo(x + 50, y); ctx.closePath();
  ctx.fillStyle = open ? '#1a1020' : '#5a3a20'; ctx.fill(); ctx.stroke();
  if (!open) {
    ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 3;
    for (let i = -30; i <= 30; i += 20) { ctx.beginPath(); ctx.moveTo(x + i, y); ctx.lineTo(x + i, y - 110); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y - 62, 12, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#d9a441'; ctx.fillRect(x - 17, y - 62, 34, 26); ctx.lineWidth = 3; ctx.strokeRect(x - 17, y - 62, 34, 26);
    const n = WORLDS[3].locs.filter(q => !q.castle && save.beaten[q.boss]).length;
    text(n + '/3', x, y - 49, 13, INK, 'center', 1);
  } else drawBossAt(FINAL, previews[FINAL], x, y - 60 - (near ? Math.abs(Math.sin(T * 3)) * 8 : 0), 0.3);
  drawSign(x - 230, y + 40, l.name);
  if (save.beaten[FINAL]) gradeBadge(x + 200, y + 20, FINAL);
}
function drawShopHut(s) {
  const x = s.x, y = s.y, near = nearShop;
  ell(x, y + 4, 90, 22, 'rgba(0,0,0,0.25)', 0);
  ctx.lineWidth = 4; ctx.strokeStyle = INK;
  ctx.fillStyle = '#b8865a'; ctx.fillRect(x - 70, y - 90, 140, 90); ctx.strokeRect(x - 70, y - 90, 140, 90);
  // gestreiftes Vordach
  for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#f3e6c4' : '#c0392b'; ctx.fillRect(x - 84 + i * 24, y - 110, 24, 26); }
  ctx.strokeRect(x - 84, y - 110, 168, 26);
  ctx.beginPath(); ctx.moveTo(x - 90, y - 108); ctx.lineTo(x, y - 160); ctx.lineTo(x + 90, y - 108); ctx.closePath(); ctx.fillStyle = '#7a4a2a'; ctx.fill(); ctx.stroke();
  // Fenster mit Opa Docht
  ctx.fillStyle = '#ffe8a8'; ctx.fillRect(x - 50, y - 75, 60, 45); ctx.strokeRect(x - 50, y - 75, 60, 45);
  ctx.fillStyle = '#efe4c8'; ctx.fillRect(x - 30, y - 60, 20, 30);
  ell(x - 20, y - 66, 4, 7, '#ffcf4a', 1.5);
  ctx.fillStyle = '#5a3a20'; ctx.fillRect(x + 25, y - 50, 30, 50); ctx.strokeRect(x + 25, y - 50, 30, 50);
  // Münz-Schild
  ell(x, y - 175, 22, 22, '#ffd34a', 4); text('$', x, y - 174, 22, '#a87a10', 'center', 2);
  drawSign(x + 110, y + 30, 'Opa Dochts Laden');
  if (near) { ctx.strokeStyle = 'rgba(255,240,180,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(x - 92, y - 165, 184, 172); }
}
function drawPortal(p) {
  const x = p.x, y = p.y - 60;
  ell(p.x, p.y + 4, 70, 18, 'rgba(0,0,0,0.25)', 0);
  ctx.fillStyle = '#7a7a8a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillRect(x - 70, p.y - 20, 140, 22); ctx.strokeRect(x - 70, p.y - 20, 140, 22);
  const g = ctx.createRadialGradient(x, y, 5, x, y, 70);
  g.addColorStop(0, 'rgba(255,250,200,0.95)'); g.addColorStop(0.6, 'rgba(180,140,255,0.6)'); g.addColorStop(1, 'rgba(120,80,200,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 55, 70, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x, y, 20 + i * 12, 28 + i * 14, T * (2 + i), 0, 4); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(x, y, 58, 74, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 4; ctx.stroke();
  drawSign(x + 110, p.y + 30, 'Welten-Tor');
}

function drawMap() {
  const wd = WD();
  ctx.drawImage(mapCanvas, camX, camY, W, H, 0, 0, W, H);
  ctx.save(); ctx.translate(-camX, -camY);
  ctx.strokeStyle = 'rgba(255,255,240,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 30; i++) {
    const x = camX + ((i * 197 + T * 20) % W), y = camY + ((i * 131) % H);
    if (wd.lakes.some(l => !l.frozen && inEll(x, y, l, -30))) { ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8 + Math.sin(T * 3 + i) * 3, y); ctx.stroke(); }
  }
  // Münzen
  for (const c of COINS) {
    if (save.taken[c.id]) continue;
    const sq = Math.abs(Math.cos(T * 3 + c.x));
    ell(c.x, c.y + 14, 10, 4, 'rgba(0,0,0,0.25)', 0);
    ell(c.x, c.y - Math.abs(Math.sin(T * 4 + c.y)) * 6, 12 * sq + 1, 12, '#ffd34a', 3);
  }
  const lit = beatenCount(), things = [];
  if (wd.town) {
    const dirs = PATHS.filter(p => p[0] === TOWN).map(([a, b, off]) => { const c = ctrlPt(a, b, off); return Math.atan2(c.y - a.y, c.x - a.x); });
    let hn = 0;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      if (dirs.some(d => Math.abs(Math.atan2(Math.sin(a - d), Math.cos(a - d))) < 0.33)) continue;
      const hx = TOWN.x + Math.cos(a) * 290, hy = TOWN.y + Math.sin(a) * 255, k = hn++;
      things.push({ y: hy, d: () => drawHouse(hx, hy, k, k < Math.round(lit / 15 * 8)) });
    }
    things.push({ y: TOWN.y, d: () => { drawLamp(TOWN.x, TOWN.y, lit / 15); text('Glimmerhausen', TOWN.x, TOWN.y - 175, 24, '#fff3d0'); } });
  }
  for (const l of wd.locs) things.push({ y: l.y, d: () => drawLoc(l) });
  for (const n of wd.npcs) things.push({ y: n.y, d: () => drawNpc(n) });
  things.push({ y: wd.shop.y, d: () => drawShopHut(wd.shop) });
  things.push({ y: wd.portal.y, d: () => drawPortal(wd.portal) });
  things.push({ y: mapP.y, d: () => { ell(mapP.x, mapP.y, 18, 6, 'rgba(0,0,0,0.3)', 0); drawPlayer(mapP, true); } });
  things.sort((a, b) => a.y - b.y);
  for (const t of things) t.d();
  if (mapP.target) { ctx.strokeStyle = 'rgba(255,240,180,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mapP.target.x, mapP.target.y, 10 + Math.sin(T * 8) * 3, 0, TAU); ctx.stroke(); }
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
  if (state === 'worldsel') return;

  // ---- Anzeige oben links
  panel(14, 12, 330, 92);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  text(`${wd.sub}: ${wd.name}`, 34, 38, 19, '#ffe28a', 'left', 4);
  ctx.font = 'bold 16px Georgia'; ctx.fillStyle = INK;
  ctx.fillText(`Lichtfunken: ${beatenCount()}/15`, 34, 70);
  ell(232, 70, 11, 11, '#ffd34a', 2.5);
  ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(`${save.coins}`, 250, 71);
  // ---- Mini-Karte
  const mx0 = W - 230, my0 = H - 157;
  ctx.fillStyle = INK; ctx.fillRect(mx0 - 5, my0 - 5, 230, 157);
  ctx.drawImage(miniCanvas, mx0, my0);
  for (const l of wd.locs) ell(mx0 + l.x / WW * 220, my0 + l.y / WH * 147, 5, 5, save.beaten[l.boss] ? '#ffe066' : (l.castle ? '#5a2a7a' : '#c0392b'), 1.5);
  ell(mx0 + wd.shop.x / WW * 220, my0 + wd.shop.y / WH * 147, 4, 4, '#ffd34a', 1.5);
  ell(mx0 + wd.portal.x / WW * 220, my0 + wd.portal.y / WH * 147, 4, 4, '#b48cff', 1.5);
  ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 1.5; ctx.strokeRect(mx0 + camX / WW * 220, my0 + camY / WH * 147, W / WW * 220, H / WH * 147);
  if (Math.floor(T * 4) % 2) ell(mx0 + mapP.x / WW * 220, my0 + mapP.y / WH * 147, 4, 4, '#ffffff', 1.5);
  // ---- Hilfe
  ctx.font = '14px Georgia'; ctx.fillStyle = '#fff3d0'; ctx.textAlign = 'left'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  const help = 'WASD laufen · Shift rennen · Klick = hinlaufen · Esc = Titel';
  if (!nearLoc && !nearShop && !nearPortal) { ctx.strokeText(help, 16, H - 16); ctx.fillText(help, 16, H - 16); }
  // ---- Knopf unten
  if (nearLoc || nearShop || nearPortal) {
    let title, sub, col = '#ffe28a';
    if (nearLoc) {
      const locked = nearLoc.castle && !castleOpen();
      title = BOSSES[nearLoc.boss].name; col = locked ? '#b8a8c0' : '#ffe28a';
      sub = locked ? 'Das Tor ist zu! Besiege erst die anderen 3 Bosse hier.' : 'Enter oder hier klicken = KÄMPFEN!';
    } else if (nearShop) { title = 'Opa Dochts Laden'; sub = 'Enter oder hier klicken = Laden betreten'; }
    else { title = 'Welten-Tor'; sub = 'Enter oder hier klicken = in eine andere Welt reisen'; col = '#d8c0ff'; }
    panel(W / 2 - 250, H - 112, 500, 88);
    text(title, W / 2, H - 82, 26, col);
    ctx.font = 'bold 17px Georgia'; ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.fillText(sub, W / 2, H - 46);
  }
  if (mapMsg) {
    ctx.globalAlpha = Math.min(1, mapMsg.t * 2);
    ctx.font = 'bold 20px Georgia'; const lines = wrapText(mapMsg.txt, 560);
    panel(W / 2 - 310, 120, 620, 30 + lines.length * 28);
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((ln, i) => ctx.fillText(ln, W / 2, 150 + i * 28));
    ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- Welten-Auswahl
let worldSel = 0;
const WCOL = ['#a3ad6c', '#e3c07e', '#eef0ec', '#5e4e5e'];
function worldCardX(i) { return 135 + i * 230; }
function worldGo(i) {
  if (!worldOpen(i)) { tone(150, 0.3, 'square', 0.08); return; }
  SFX.select();
  if (i === curW) { state = 'map'; return; }
  travelTo(i);
}
function worldUpdate(dt) {
  if (hit('left')) { worldSel = (worldSel + 3) % 4; SFX.select(); }
  if (hit('right')) { worldSel = (worldSel + 1) % 4; SFX.select(); }
  if (pressed['Escape']) { state = 'map'; return; }
  if (pressed['Enter'] || pressed['NumpadEnter'] || pressed['Space'] || padPressed.ok) worldGo(worldSel);
}
function worldClick(mx, my) {
  for (let i = 0; i < 4; i++) if (Math.abs(mx - worldCardX(i)) < 105 && my > 150 && my < 440) { worldSel = i; worldGo(i); return; }
  if (my > 460) state = 'map';
}
function drawWorldSel() {
  ctx.fillStyle = 'rgba(20,10,30,0.7)'; ctx.fillRect(0, 0, W, H);
  text('WELTEN-TOR', W / 2, 70, 48, '#d8c0ff', 'center', 8);
  text('Wohin soll die Reise gehen?', W / 2, 118, 20, '#f3e6c4');
  for (let i = 0; i < 4; i++) {
    const wd = WORLDS[i], x = worldCardX(i), s = worldSel === i, open = worldOpen(i);
    ctx.save(); ctx.translate(x, 295);
    if (s) { ctx.rotate(Math.sin(T * 4) * 0.02); ctx.scale(1.06, 1.06); }
    ctx.beginPath(); ctx.roundRect(-100, -140, 200, 280, 14);
    ctx.fillStyle = s ? '#f3e6c4' : '#cdb48a'; ctx.fill(); ctx.lineWidth = s ? 6 : 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-88, -128, 176, 150, 10); ctx.fillStyle = WCOL[i]; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.rect(-88, -128, 176, 150); ctx.clip();
    wd.locs.forEach((l, k) => drawBossAt(l.boss, previews[l.boss], -44 + (k % 2) * 88, -88 + Math.floor(k / 2) * 72, 0.17 * (PV_SCALE[l.boss] || 1)));
    if (!open) { ctx.fillStyle = 'rgba(20,10,20,0.75)'; ctx.fillRect(-88, -128, 176, 150); }
    ctx.restore();
    if (!open) {
      ctx.strokeStyle = '#f3e6c4'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -62, 14, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#d9a441'; ctx.fillRect(-20, -62, 40, 30); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-20, -62, 40, 30);
    }
    text(wd.sub, 0, 45, 16, '#fff3d0');
    text(wd.name, 0, 72, 22, '#ffe28a');
    ctx.font = 'bold 15px Georgia'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (open) ctx.fillText(`Besiegt: ${worldBeaten(i)} / 4`, 0, 102);
    else { ctx.fillText('Gesperrt!', 0, 98); ctx.font = '13px Georgia'; ctx.fillText(`3 Bosse in Welt ${i} besiegen`, 0, 118); }
    if (i === curW) text('Du bist hier', 0, -150, 15, '#9fe08a');
    ctx.restore();
  }
  ctx.font = 'bold 16px Georgia'; ctx.fillStyle = '#f3e6c4'; ctx.textAlign = 'center';
  ctx.fillText('A / D wählen · Enter oder Klick = reisen · Esc = zurück', W / 2, 500);
}
