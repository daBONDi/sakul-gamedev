'use strict';
// =====================================================================
//  NEUE BOSSE: Wolke Wilma, Kapitän Krake, Schneemann Schorsch
//  und der Endgegner Graf Finsterling
//  (Diese Datei wird nach index.html geladen und benutzt dessen Helfer:
//   ell, pieEye, xEye, hose, glove, text, C, INK, eShots, player ...)
// =====================================================================

// ------------------------------------------------------------ neue Schuss-Arten
// Blitz von oben: erst Warnung, dann kracht es
SHOT_MOVE.bolt = (e, dt) => {
  e.noGround = true;
  if (e.t < e.warn) e.harmless = true;
  else {
    if (e.harmless) { e.harmless = false; shake = Math.max(shake, 8); SFX.thud(); noise(0.3, 0.25, 3000); }
    e.rect = { x: e.x - e.w / 2, y: 0, w: e.w, h: GROUND };
  }
  if (e.t > e.warn + 0.3) e.dead = true;
};
SHOT_DRAW.bolt = e => {
  if (e.harmless) {
    ctx.fillStyle = `rgba(255,240,150,${0.12 + 0.12 * Math.sin(e.t * 30)})`;
    ctx.fillRect(e.x - e.w / 2, 0, e.w, GROUND);
    ctx.strokeStyle = 'rgba(40,20,0,0.5)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 2;
    ctx.strokeRect(e.x - e.w / 2, 0, e.w, GROUND); ctx.setLineDash([]);
    return;
  }
  ctx.lineJoin = 'miter';
  for (const [col, lw] of [[INK, 16], ['#fff6b0', 8]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(e.x, 0);
    for (let y = 40; y <= GROUND; y += 40) ctx.lineTo(e.x + ((y / 40) % 2 ? 18 : -18), y);
    ctx.stroke();
  }
  ctx.lineJoin = 'round';
};
SHOT_DRAW.drop = e => {
  ctx.beginPath(); ctx.moveTo(e.x, e.y - e.r * 2.2);
  ctx.quadraticCurveTo(e.x + e.r * 1.3, e.y, e.x, e.y + e.r);
  ctx.quadraticCurveTo(e.x - e.r * 1.3, e.y, e.x, e.y - e.r * 2.2);
  ctx.fillStyle = e.pink ? '#ff6fae' : '#9fc4d0'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
};
SHOT_DRAW.hail = e => { ell(e.x, e.y, e.r, e.r * 0.9, '#e6f2f4', 3); ell(e.x - 3, e.y - 3, 3, 3, '#ffffff', 0); };
SHOT_DRAW.orb = e => {
  ctx.fillStyle = 'rgba(150,80,200,0.3)'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.7, 0, TAU); ctx.fill();
  ell(e.x, e.y, e.r, e.r, e.pink ? '#ff6fae' : '#5a2a7a', 3); ell(e.x - 3, e.y - 3, 3, 3, '#d0a0ff', 0);
};
SHOT_DRAW.ink = e => {
  ell(e.x, e.y, e.r, e.r * 0.85, e.pink ? '#ff6fae' : '#2a1a3a', 3);
  ell(e.x - 4, e.y - 4, 3, 3, '#8a7aa0', 0);
};
// Kanonenkugel rollt über den Boden
SHOT_MOVE.cannon = (e, dt) => {
  e.noGround = true; e.x += e.vx * dt; e.y = GROUND - e.r; e.rot = (e.rot || 0) + e.vx * dt / e.r;
};
SHOT_DRAW.cannon = e => { ell(e.x, e.y, e.r, e.r, '#3a3a3a', 4); ell(e.x - 7, e.y - 7, 5, 4, '#9a9a9a', 0); };
SHOT_MOVE.tentacle = (e, dt) => moveSpike(e);
SHOT_DRAW.tentacle = e => {
  if (e.harmless) { ell(e.x, GROUND - 2, 30, 6, 'rgba(60,40,60,0.4)', 2); return; }
  const r = e.rect, wig = Math.sin(e.t * 20) * 6;
  ctx.beginPath(); ctx.moveTo(r.x, GROUND);
  ctx.quadraticCurveTo(r.x + wig, r.y + r.h / 2, r.x + r.w / 2 + wig, r.y);
  ctx.quadraticCurveTo(r.x + r.w + wig, r.y + r.h / 2, r.x + r.w, GROUND); ctx.closePath();
  ctx.fillStyle = '#b8506a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  for (let y = r.y + 30; y < GROUND - 10; y += 26) ell(r.x + r.w / 2 + wig * 0.5 - 6, y, 6, 5, '#f0b8c4', 2);
};
// Tentakel fegt über den Boden
SHOT_MOVE.sweep = (e, dt) => { e.noGround = true; e.x += e.vx * dt; e.rect = { x: e.x, y: GROUND - 50, w: e.w, h: 50 }; };
SHOT_DRAW.sweep = e => {
  const r = e.rect; if (!r) return;
  ctx.beginPath(); ctx.moveTo(r.x + r.w + 200, r.y);
  for (let x = r.w + 200; x >= 0; x -= 20) ctx.lineTo(r.x + x, r.y + 6 + Math.sin(x * 0.05 + e.t * 12) * 5 + (x < 30 ? (30 - x) * 0.5 : 0));
  ctx.lineTo(r.x, GROUND); ctx.lineTo(r.x + r.w + 200, GROUND); ctx.closePath();
  ctx.fillStyle = '#b8506a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  for (let x = 25; x < r.w + 200; x += 30) ell(r.x + x, GROUND - 14, 6, 5, '#f0b8c4', 2);
};
SHOT_DRAW.fish = e => {
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.atan2(e.vy, e.vx));
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-26, -10); ctx.lineTo(-26, 10); ctx.closePath();
  ctx.fillStyle = e.pink ? '#ff6fae' : '#8fb0b8'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  ell(0, 0, 16, 10, e.pink ? '#ff6fae' : '#8fb0b8', 2.5);
  ell(8, -3, 3, 3, '#fff', 1.5);
  ctx.restore();
};
SHOT_DRAW.snowball = e => { ell(e.x, e.y, e.r, e.r, e.pink ? '#ff6fae' : '#f6f6f2', 3); };
// Großer Schneeball rollt und wird immer dicker
SHOT_MOVE.bigball = (e, dt) => {
  e.noGround = true; e.x += e.vx * dt; e.r = Math.min(44, e.r + 12 * dt); e.y = GROUND - e.r;
  e.rot = (e.rot || 0) + e.vx * dt / e.r;
  if (Math.random() < 0.2) puff(e.x + e.r, GROUND, 1, 6, '#ffffff');
};
SHOT_DRAW.bigball = e => {
  ell(e.x, e.y, e.r, e.r, '#f6f6f2', 4);
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.strokeStyle = 'rgba(120,140,160,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, e.r * 0.6, 0, 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, e.r * 0.35, 3, 5); ctx.stroke();
  ctx.restore();
};
// Eiszapfen: wackelt oben, dann fällt er
SHOT_MOVE.icicle = (e, dt) => {
  if (e.t < e.warn) { e.harmless = true; e.y = 18; e.shakeX = Math.sin(e.t * 60) * 3; }
  else { e.harmless = false; e.shakeX = 0; e.vy = (e.vy || 0) + 2200 * dt; e.y += e.vy * dt; }
};
SHOT_DRAW.icicle = e => {
  const x = e.x + (e.shakeX || 0);
  ctx.beginPath(); ctx.moveTo(x - 12, e.y - 18); ctx.lineTo(x + 12, e.y - 18); ctx.lineTo(x, e.y + 26); ctx.closePath();
  ctx.fillStyle = '#cfe8f0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  if (e.harmless) { ctx.fillStyle = 'rgba(120,180,220,0.25)'; ctx.fillRect(x - 14, 0, 28, GROUND); }
};
// Fledermaus fliegt in Wellen
SHOT_MOVE.bat = (e, dt) => { e.noGround = true; e.x += e.vx * dt; e.y = e.y0 + Math.sin(e.t * e.wf) * e.wa; };
SHOT_DRAW.bat = e => {
  const flap = Math.sin(e.t * 25) * 10, col = e.pink ? '#ff6fae' : '#2a1a30';
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0 + e.x, e.y); ctx.lineTo(e.x + s * 26, e.y - 8 + flap); ctx.lineTo(e.x + s * 18, e.y + 2); ctx.lineTo(e.x + s * 10, e.y + 6); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ell(e.x, e.y, 10, 9, col, 2.5);
  ell(e.x - 4, e.y - 2, 2.5, 3, '#ffe066', 0); ell(e.x + 4, e.y - 2, 2.5, 3, '#ffe066', 0);
};
// Der riesige Lösch-Hut kracht von oben herunter
SHOT_MOVE.hatslam = (e, dt) => {
  e.noGround = true;
  if (e.t < e.warn) { e.harmless = true; e.top = -200; }
  else if (!e.landed) {
    e.harmless = false; e.top += 1700 * dt;
    if (e.top >= GROUND - 170) { e.top = GROUND - 170; e.landed = true; shake = 14; SFX.thud(); puff(e.x, GROUND, 8, 16, '#b8a8c0'); }
  } else {
    e.stay = (e.stay || 0) + dt;
    if (e.stay > 0.45) { e.harmless = true; e.top -= 900 * dt; if (e.top < -220) e.dead = true; }
  }
  e.rect = { x: e.x - 60, y: e.top, w: 120, h: 170 };
  e.y = e.top + 85;
};
SHOT_DRAW.hatslam = e => {
  if (e.t < e.warn) {
    const k = e.t / e.warn;
    ctx.fillStyle = `rgba(20,0,30,${0.2 + k * 0.4})`; ctx.beginPath(); ctx.ellipse(e.x, GROUND + 2, 30 + k * 40, 6 + k * 4, 0, 0, TAU); ctx.fill();
    return;
  }
  const t = e.top;
  ctx.beginPath(); ctx.moveTo(e.x - 60, t + 170); ctx.lineTo(e.x, t); ctx.lineTo(e.x + 60, t + 170); ctx.closePath();
  ctx.fillStyle = '#2a1a30'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#8a2030'; ctx.fillRect(e.x - 46, t + 128, 92, 14);
  ell(e.x, t + 170, 72, 12, '#2a1a30', 4);
};

// ------------------------------------------------------------ neue Hintergründe
BG_EXTRA[3] = () => { // Über den Dächern
  const g = ctx.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, '#c9cfc4'); g.addColorStop(1, '#ead9b4');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, GROUND);
  ctx.fillStyle = 'rgba(255,255,245,0.5)';
  for (let i = 0; i < 5; i++) { const x = ((i * 230 + T * 15) % (W + 200)) - 100, y = 60 + (i * 53) % 120; ctx.beginPath(); ctx.ellipse(x, y, 70, 22, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#9c8a72'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const x = i * 115 - 20, h = 60 + (i * 37) % 50;
    ctx.beginPath(); ctx.moveTo(x, GROUND - 40); ctx.lineTo(x + 50, GROUND - 40 - h); ctx.lineTo(x + 100, GROUND - 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillRect(x + 62, GROUND - 40 - h + 5, 14, 30); ctx.strokeRect(x + 62, GROUND - 40 - h + 5, 14, 30);
  }
  ctx.fillStyle = '#8a7a64'; ctx.fillRect(0, GROUND - 40, W, 40);
  ctx.fillStyle = '#7a4a3a'; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.strokeStyle = 'rgba(30,10,0,0.4)'; ctx.lineWidth = 2;
  for (let y = GROUND + 16; y < H; y += 16) for (let x = (y / 16 % 2) * 20; x < W; x += 40) { ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI); ctx.stroke(); }
};
BG_EXTRA[4] = () => { // Hafen
  const g = ctx.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#e9d7ae'); g.addColorStop(1, '#f2e2bc');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 300);
  // Schiff in der Ferne
  ctx.fillStyle = '#7a6048'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(120, 285); ctx.lineTo(300, 285); ctx.lineTo(280, 305); ctx.lineTo(140, 305); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(205, 190, 6, 95); ctx.fillStyle = '#efe4c8'; ctx.beginPath(); ctx.moveTo(213, 195); ctx.lineTo(270, 270); ctx.lineTo(213, 270); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Möwen
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const x = (i * 300 + T * 30) % W, y = 80 + i * 30 + Math.sin(T * 2 + i) * 8; ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.quadraticCurveTo(x - 6, y - 8, x, y); ctx.quadraticCurveTo(x + 6, y - 8, x + 12, y); ctx.stroke(); }
  ctx.fillStyle = '#5d7f86'; ctx.fillRect(0, 300, W, GROUND - 300);
  ctx.strokeStyle = 'rgba(230,240,230,0.6)'; ctx.lineWidth = 3;
  for (let y = 320; y < GROUND; y += 28) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const yy = y + Math.sin(x * 0.03 + T * 2 + y) * 4; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); }
  ctx.fillStyle = '#8a6238'; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.strokeStyle = 'rgba(30,15,0,0.4)'; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, GROUND); ctx.lineTo(x, H); ctx.stroke(); }
  ctx.fillStyle = '#6b4a28'; for (let x = 30; x < W; x += 190) { ctx.fillRect(x, GROUND - 40, 18, 40); ctx.strokeStyle = INK; ctx.strokeRect(x, GROUND - 40, 18, 40); }
};
BG_EXTRA[5] = () => { // Frostgipfel
  const g = ctx.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, '#cfd6d6'); g.addColorStop(1, '#ece8de');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, GROUND);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (const [x, h, w] of [[120, 260, 320], [420, 330, 380], [760, 280, 360]]) {
    ctx.fillStyle = '#a8b0b4'; ctx.beginPath(); ctx.moveTo(x - w / 2, GROUND - 40); ctx.lineTo(x, GROUND - 40 - h); ctx.lineTo(x + w / 2, GROUND - 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - w * 0.16, GROUND - 40 - h * 0.68); ctx.lineTo(x, GROUND - 40 - h); ctx.lineTo(x + w * 0.16, GROUND - 40 - h * 0.68);
    ctx.lineTo(x + w * 0.06, GROUND - 40 - h * 0.74); ctx.lineTo(x - w * 0.04, GROUND - 40 - h * 0.66); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#4e6a52';
  for (let x = 20; x < W; x += 110) { ctx.beginPath(); ctx.moveTo(x - 22, GROUND - 30); ctx.lineTo(x, GROUND - 100); ctx.lineTo(x + 22, GROUND - 30); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#f4f2ea'; ctx.fillRect(0, GROUND - 40, W, 40);
  ctx.fillStyle = '#f2f2ee'; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = 'rgba(140,170,190,0.35)'; for (let x = 0; x < W; x += 130) { ctx.beginPath(); ctx.ellipse(x + 40, GROUND + 40, 60, 10, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 50; i++) { const x = (i * 83 + Math.sin(T + i) * 20) % W, y = (i * 47 + T * 60) % GROUND; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, TAU); ctx.fill(); }
};
BG_EXTRA[6] = () => { // Schloss Finsterling
  ctx.fillStyle = '#2e2233'; ctx.fillRect(0, 0, W, GROUND);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let y = 0; y < GROUND; y += 36) for (let x = ((y / 36) % 2) * 40; x < W; x += 80) ctx.strokeRect(x, y, 80, 36);
  for (const x of [200, 480, 760]) {
    ctx.fillStyle = '#c8c0a0'; ctx.beginPath(); ctx.moveTo(x - 40, 260); ctx.lineTo(x - 40, 140); ctx.quadraticCurveTo(x, 70, x + 40, 140); ctx.lineTo(x + 40, 260); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x, 260); ctx.moveTo(x - 40, 190); ctx.lineTo(x + 40, 190); ctx.stroke();
    ell(x + 12, 140, 10, 10, '#f2ecd0', 0);
  }
  // ausgepustete Kerzen
  for (const x of [80, 340, 620, 880]) {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x - 8, GROUND - 80, 16, 50); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x - 8, GROUND - 80, 16, 50);
    ctx.fillStyle = '#5a4a3a'; ctx.fillRect(x - 20, GROUND - 32, 40, 10);
    ctx.strokeStyle = 'rgba(200,190,210,0.4)'; ctx.beginPath(); ctx.moveTo(x, GROUND - 82);
    ctx.quadraticCurveTo(x + Math.sin(T * 2 + x) * 10, GROUND - 110, x, GROUND - 140); ctx.stroke();
  }
  ctx.fillStyle = '#3d2b44'; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = '#4e3858'; for (let x = 0; x < W; x += 80) for (let y = GROUND; y < H; y += 40) if (((x / 80) + (y - GROUND) / 40) % 2 === 0) ctx.fillRect(x, y, 80, 40);
};

// ======================================================================
//  4) WOLKE WILMA
// ======================================================================
BOSSES.push({
  name: 'Wolke Wilma', sub: 'Die launische Regenmacherin', hp: 750, par: 105, bg: 3, root: 220,
  init(b) { b.x = 480; b.y = 150; b.r = 110; b.a = { drop: 0.5, dropN: 0, bolt: 2.5, hail: 1, orb: 2 }; },
  update(b, dt) {
    const a = b.a;
    b.x = 480 + Math.sin(b.t * 0.45) * 320; b.y = 150 + Math.sin(b.t * 1.3) * 20;
    a.drop -= dt;
    if (a.drop <= 0) {
      a.drop = b.phase === 1 ? 0.16 : 0.12; a.dropN++;
      const pk = a.dropN % 9 === 0;
      eShots.push({ kind: 'drop', x: b.x + rnd(-110, 110), y: b.y + 60, vx: 0, vy: rnd(260, 340), r: pk ? 10 : 6, pink: pk });
    }
    a.bolt -= dt;
    if (a.bolt <= 0) {
      a.bolt = [0, 2.6, 1.9, 1.7][b.phase];
      const xs = [clamp(player.x, 40, W - 40)];
      if (b.phase === 3) xs.push(rnd(40, W - 40));
      for (const x of xs) eShots.push({ kind: 'bolt', x, warn: 0.8, w: 50, solid: true, harmless: true });
    }
    if (b.phase >= 2) {
      a.orb -= dt;
      if (a.orb <= 0) {
        a.orb = 2.3; const an = Math.atan2(player.y - 35 - b.y, player.x - b.x);
        for (const d of [-0.25, 0, 0.25]) eShots.push({ kind: 'orb', x: b.x, y: b.y + 40, vx: Math.cos(an + d) * 300, vy: Math.sin(an + d) * 300, r: 12, pink: d === 0 && Math.random() < 0.4 });
        SFX.pew();
      }
    }
    if (b.phase === 3) {
      a.hail -= dt;
      if (a.hail <= 0) { a.hail = 0.55; eShots.push({ kind: 'hail', x: rnd(20, W - 20), y: -20, vx: rnd(-40, 40), vy: 150, g: 600, r: 11 }); }
    }
    b.hit = [{ x: b.x, y: b.y, r: 110 }];
  },
  draw(b) {
    ctx.save(); ctx.translate(b.x, b.y);
    const col = b.phase === 3 ? '#a8a296' : b.phase === 2 ? '#cbc5b8' : '#e9e3d5';
    // Arme
    const w = Math.sin(b.t * 4) * 12;
    hose([-110, 40, -150, 70 + w, -140, 100 + w], 7, INK); glove(-140, 102 + w, 11);
    hose([115, 40, 155, 70 - w, 145, 100 - w], 7, INK); glove(145, 102 - w, 11);
    const blobs = [[-95, 15, 52], [-50, -35, 62], [15, -52, 70], [78, -25, 58], [110, 22, 46], [-25, 28, 68], [50, 32, 60]];
    ctx.fillStyle = INK;
    for (const [x, y, r] of blobs) { ctx.beginPath(); ctx.arc(x, y + Math.sin(b.t * 2 + x) * 3, r + 5, 0, TAU); ctx.fill(); }
    ctx.fillStyle = C(col);
    for (const [x, y, r] of blobs) { ctx.beginPath(); ctx.arc(x, y + Math.sin(b.t * 2 + x) * 3, r, 0, TAU); ctx.fill(); }
    if (b.dead) { xEye(-28, -15, 13); xEye(32, -15, 13); }
    else {
      pieEye(-28, -15, 15, 22, -3, 4); pieEye(32, -15, 15, 22, -3, 4);
      if (b.phase >= 2) {
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
        ctx.moveTo(-48, -48); ctx.lineTo(-14, -38); ctx.moveTo(52, -48); ctx.lineTo(18, -38); ctx.stroke();
      }
    }
    ell(-50, 18, 12, 8, '#e8a090', 0); ell(55, 18, 12, 8, '#e8a090', 0);
    if (b.phase === 1) ell(2, 32, 12, 10, '#5a1414', 3);
    else { ctx.beginPath(); ctx.moveTo(-25, 40); ctx.quadraticCurveTo(2, 22, 30, 40); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.restore();
  }
});

// ======================================================================
//  5) KAPITÄN KRAKE
// ======================================================================
BOSSES.push({
  name: 'Kapitän Krake', sub: 'Der Schrecken der sieben Pfützen', hp: 800, par: 110, bg: 4, root: 207.65,
  init(b) { b.x = 780; b.y = GROUND - 175; b.r = 95; b.a = { ink: 1.2, inkN: 0, cannon: 3, tent: 1.5, sweep: 3.5, fish: 1 }; },
  update(b, dt) {
    const a = b.a;
    b.y = GROUND - 175 + Math.sin(b.t * 2) * 6;
    if (b.phase <= 2) {
      a.ink -= dt;
      if (a.ink <= 0) {
        a.ink = b.phase === 1 ? 1.6 : 2.2; a.inkN++;
        for (let i = 0; i < 3; i++) eShots.push({ kind: 'ink', x: b.x - 80, y: b.y - 30, vx: -rnd(230, 520), vy: -rnd(350, 620), g: 1000, r: 13, pink: i === 1 && a.inkN % 3 === 0 });
        SFX.whoosh();
      }
    }
    if (b.phase === 1) {
      a.cannon -= dt;
      if (a.cannon <= 0) { a.cannon = 3.8; eShots.push({ kind: 'cannon', x: b.x - 90, y: GROUND - 22, vx: -320, r: 22, solid: true }); SFX.boom(); puff(b.x - 90, GROUND - 30, 5, 14); }
    }
    if (b.phase >= 2) {
      a.tent -= dt;
      if (a.tent <= 0) {
        a.tent = b.phase === 2 ? 1.7 : 2.3;
        eShots.push({ kind: 'tentacle', x: clamp(player.x, 30, W - 230), warn: 0.75, h: 150, w: 56, solid: true, harmless: true, dust: '#5d7f86' });
      }
    }
    if (b.phase === 2) {
      a.sweep -= dt;
      if (a.sweep <= 0) { a.sweep = 4.2; eShots.push({ kind: 'sweep', x: b.x - 60, vx: -480, w: 60, solid: true }); }
    }
    if (b.phase === 3) {
      a.fish -= dt;
      if (a.fish <= 0) {
        a.fish = 0.9; a.inkN++;
        eShots.push({ kind: 'fish', x: -20, y: GROUND - 10, vx: rnd(220, 420), vy: -rnd(650, 850), g: 1100, r: 14, pink: a.inkN % 3 === 0 });
      }
    }
    b.hit = [{ x: b.x, y: b.y - 10, r: 95 }];
  },
  draw(b) {
    ctx.save(); ctx.translate(b.x, b.y);
    // Tentakel
    for (let i = 0; i < 6; i++) {
      const bx = -75 + i * 30, sw = Math.sin(b.t * 3 + i) * 18, ex = bx + (i - 2.5) * 25 + sw;
      hose([bx, 60, bx + sw, 120, ex, 172], 16, '#a8445a');
      ell(ex, 172, 13, 6, '#a8445a', 3);
    }
    ell(0, -10, 95, 100, '#b8506a', 6);
    ell(-55, -55, 11, 9, '#d77a8e', 0); ell(60, -40, 8, 7, '#d77a8e', 0); ell(45, 55, 10, 7, '#d77a8e', 0);
    // Piratenhut
    ctx.beginPath(); ctx.moveTo(-100, -78); ctx.quadraticCurveTo(0, -185, 100, -78); ctx.quadraticCurveTo(0, -108, -100, -78);
    ctx.fillStyle = C('#2a2020'); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ell(0, -122, 13, 12, '#f3e6c4', 2);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-5, -124, 3, 0, TAU); ctx.arc(5, -124, 3, 0, TAU); ctx.fill();
    // Gesicht mit Augenklappe
    if (b.dead) { xEye(-32, -20, 13); xEye(32, -20, 13); }
    else {
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-88, -50); ctx.lineTo(70, -70); ctx.stroke();
      ell(-32, -18, 19, 17, INK, 0);
      pieEye(32, -22, 17, 23, -5, 2);
      if (b.phase >= 2) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(14, -55); ctx.lineTo(52, -48); ctx.stroke(); }
    }
    ctx.beginPath(); ctx.moveTo(-38, 35); ctx.quadraticCurveTo(0, 62, 38, 30); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(14, 36, 9, 9); ctx.strokeRect(14, 36, 9, 9);
    ctx.restore();
  }
});

// ======================================================================
//  6) SCHNEEMANN SCHORSCH
// ======================================================================
BOSSES.push({
  name: 'Schneemann Schorsch', sub: 'Der coolste Kerl im Gebirge', hp: 850, par: 115, bg: 5, root: 246.94,
  init(b) { b.x = 790; b.y = GROUND - 160; b.r = 70; b.a = { snow: 1.2, snowN: 0, big: 3, ice: 1.2, iceN: 0, head: null }; },
  update(b, dt) {
    const a = b.a;
    // Schneebälle im Bogen auf Funzel werfen
    a.snow -= dt;
    if (a.snow <= 0) {
      a.snow = [0, 1.4, 1.8, 1.6][b.phase]; a.snowN++;
      const sx = b.x - 100, sy = GROUND - 220, ft = 0.95, g = 900;
      const tx = player.x + rnd(-30, 30);
      eShots.push({ kind: 'snowball', x: sx, y: sy, vx: (tx - sx) / ft, vy: (GROUND - 20 - sy - 0.5 * g * ft * ft) / ft, g, r: 13, pink: a.snowN % 4 === 0 });
      SFX.whoosh();
    }
    if (b.phase === 1) {
      a.big -= dt;
      if (a.big <= 0) { a.big = 4; eShots.push({ kind: 'bigball', x: b.x - 90, y: GROUND - 20, vx: -280, r: 20, solid: true }); }
    }
    if (b.phase >= 2) {
      a.ice -= dt;
      if (a.ice <= 0) {
        a.ice = b.phase === 2 ? 0.8 : 1.2; a.iceN++;
        const x = a.iceN % 3 === 0 ? clamp(player.x, 20, W - 20) : rnd(20, W - 120);
        eShots.push({ kind: 'icicle', x, y: 18, vy: 0, warn: 0.6, r: 13, harmless: true });
      }
    }
    // Phase 3: der Kopf springt ab und hüpft herum!
    if (b.phase === 3 && !a.head && !b.dead) { a.head = { x: b.x, y: GROUND - 262, vx: -320, vy: -600, rot: 0 }; shake = 10; SFX.boom(); }
    if (a.head && !b.dead) {
      const h = a.head;
      h.vy += 1400 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vx * dt / 40;
      if (h.y > GROUND - 40) { h.y = GROUND - 40; h.vy = -rnd(750, 950); puff(h.x, GROUND, 4, 12, '#ffffff'); SFX.thud(); }
      if (h.x < 50) { h.x = 50; h.vx = Math.abs(h.vx); }
      if (h.x > W - 50) { h.x = W - 50; h.vx = -Math.abs(h.vx); }
    }
    b.hit = [{ x: b.x, y: GROUND - 65, r: 68 }, { x: b.x, y: GROUND - 178, r: 50 }];
    b.hit.push(a.head ? { x: a.head.x, y: a.head.y, r: 40 } : { x: b.x, y: GROUND - 262, r: 40 });
  },
  draw(b) {
    const a = b.a, base = b.y + 160;
    ctx.save(); ctx.translate(b.x, base);
    // Stock-Arme
    const wave = Math.sin(b.t * 3) * 12;
    for (const [x1, y1, x2, y2] of [[-40, -185, -115, -225 + wave], [40, -185, 110, -150 - wave]]) {
      ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = C('#7a5530'); ctx.lineWidth = 6; ctx.stroke();
      glove(x2, y2, 12);
    }
    ell(0, -65, 72, 66, '#f4f1ea', 5);
    ell(0, -178, 54, 50, '#f4f1ea', 5);
    for (const y of [-200, -172, -144]) ell(0, y, 6, 6, INK, 0);
    // Schal
    ctx.beginPath(); ctx.roundRect(-48, -236, 96, 18, 9); ctx.fillStyle = C('#c0392b'); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(22, -226, 18, 52, 6); ctx.fill(); ctx.stroke();
    const head = (x, y, rot) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ell(0, 0, 42, 40, '#f4f1ea', 5);
      ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(-22, -74); ctx.lineTo(22, -74); ctx.lineTo(30, -30); ctx.closePath();
      ctx.fillStyle = C('#7a8a99'); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      if (b.dead) { xEye(-15, -6, 9); xEye(15, -6, 9); }
      else {
        pieEye(-15, -6, 10, 14, -3, 2); pieEye(15, -6, 10, 14, -3, 2);
        if (b.phase >= 2) { ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-28, -26); ctx.lineTo(-5, -20); ctx.moveTo(28, -26); ctx.lineTo(5, -20); ctx.stroke(); }
      }
      ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-38, 12); ctx.lineTo(0, 15); ctx.closePath();
      ctx.fillStyle = C('#e07a2a'); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
      for (let i = 0; i < 5; i++) ell(-16 + i * 8, 26 + Math.sin(i / 4 * Math.PI) * 4, 3, 3, INK, 0);
      ctx.restore();
    };
    if (a.head) {
      // Hals ohne Kopf
      ell(0, -226, 26, 8, '#dcd8d0', 3);
      head(a.head.x - b.x, a.head.y - base, a.head.rot);
    } else head(0, -262, 0);
    ctx.restore();
  }
});

// ======================================================================
//  7) GRAF FINSTERLING – der Endgegner
// ======================================================================
BOSSES.push({
  name: 'Graf Finsterling', sub: 'Er hasst Licht über alles', hp: 1000, par: 130, bg: 6, root: 185,
  init(b) { b.x = 770; b.y = GROUND - 170; b.r = 90; b.a = { bat: 1, batN: 0, orb: 1.8, slam: 2.5, ring: 2, hatOff: 0, cast: 0 }; },
  update(b, dt) {
    const a = b.a;
    a.hatOff -= dt; a.cast -= dt;
    b.x = 770 + Math.sin(b.t * 0.6) * 50; b.y = GROUND - 170 + Math.sin(b.t * 1.6) * 15;
    a.bat -= dt;
    if (a.bat <= 0) {
      a.bat = [0, 0.85, 1.1, 0.95][b.phase]; a.batN++;
      const y0 = rnd(GROUND - 260, GROUND - 45);
      eShots.push({ kind: 'bat', x: b.x - 70, y: y0, y0, vx: -rnd(210, 290), wa: 40, wf: 4, r: 14, pink: a.batN % 4 === 0 });
    }
    if (b.phase <= 2) {
      a.orb -= dt;
      if (a.orb <= 0) {
        a.orb = b.phase === 1 ? 1.8 : 2.4; a.cast = 0.3;
        const sx = b.x - 95, sy = b.y - 60, an = Math.atan2(player.y - 35 - sy, player.x - sx);
        for (const d of [-0.22, 0, 0.22]) eShots.push({ kind: 'orb', x: sx, y: sy, vx: Math.cos(an + d) * 330, vy: Math.sin(an + d) * 330, r: 12 });
        SFX.pew();
      }
    } else {
      a.ring -= dt;
      if (a.ring <= 0) {
        a.ring = 2.5; a.cast = 0.4;
        const n = 12, off = Math.random() * TAU;
        for (let i = 0; i < n; i++) {
          const an = off + i / n * TAU;
          eShots.push({ kind: 'orb', x: b.x, y: b.y - 40, vx: Math.cos(an) * 230, vy: Math.sin(an) * 230, r: 11, pink: i % 6 === 0 });
        }
        SFX.pew();
      }
    }
    if (b.phase >= 2) {
      a.slam -= dt;
      if (a.slam <= 0) {
        a.slam = b.phase === 2 ? 2.6 : 3.5; a.hatOff = 2.2;
        eShots.push({ kind: 'hatslam', x: clamp(player.x, 70, W - 70), warn: 0.9, solid: true, harmless: true });
        SFX.whoosh();
      }
    }
    b.hit = [{ x: b.x, y: b.y - 100, r: 45 }, { x: b.x, y: b.y + 40, r: 90 }];
  },
  draw(b) {
    const a = b.a, cast = a.cast > 0;
    ctx.save(); ctx.translate(b.x, b.y);
    const fl = Math.sin(b.t * 3) * 10;
    // Umhang
    ctx.beginPath(); ctx.moveTo(-30, -60); ctx.quadraticCurveTo(-125, 40, -115 + fl, 160); ctx.lineTo(115 - fl, 160); ctx.quadraticCurveTo(125, 40, 30, -60); ctx.closePath();
    ctx.fillStyle = C('#8a2030'); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-30, -60); ctx.quadraticCurveTo(-100, 40, -90 + fl, 160); ctx.lineTo(90 - fl, 160); ctx.quadraticCurveTo(100, 40, 30, -60); ctx.closePath();
    ctx.fillStyle = C('#3a2448'); ctx.fill(); ctx.stroke();
    // Körper
    ctx.beginPath(); ctx.roundRect(-30, -72, 60, 150, 20); ctx.fillStyle = C('#241828'); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-16, -70); ctx.lineTo(0, -20); ctx.lineTo(16, -70); ctx.closePath(); ctx.fillStyle = C('#efe8d8'); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, -66); ctx.lineTo(14, -58); ctx.lineTo(14, -74); ctx.lineTo(-14, -66); ctx.lineTo(-14, -74); ctx.lineTo(14, -58); ctx.fillStyle = C('#8a2030'); ctx.fill(); ctx.stroke();
    // Arme
    hose([-28, -45, -80, -20, -98, cast ? -90 : 15], 8, '#241828'); glove(-98, cast ? -92 : 17, 12);
    hose([28, -45, 80, -15, 92, 30], 8, '#241828'); glove(92, 32, 12);
    if (cast) { ctx.fillStyle = 'rgba(170,90,230,0.5)'; ctx.beginPath(); ctx.arc(-98, -92, 22 + Math.random() * 6, 0, TAU); ctx.fill(); }
    // Kopf
    ell(0, -110, 40, 46, '#cfc8d8', 5);
    if (b.dead) { xEye(-15, -118, 10); xEye(17, -118, 10); }
    else {
      pieEye(-15, -118, 10, 15, -4, 2); pieEye(17, -118, 10, 15, -4, 2);
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(-32, -140); ctx.lineTo(-6, -132); ctx.moveTo(34, -140); ctx.lineTo(8, -132); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(17, -118, 16, 0, TAU); ctx.stroke(); // Monokel
      ctx.beginPath(); ctx.moveTo(33, -118); ctx.quadraticCurveTo(40, -90, 30, -70); ctx.stroke();
    }
    // lange Nase + Zwirbelbart
    ctx.beginPath(); ctx.moveTo(-2, -110); ctx.quadraticCurveTo(-40, -95, -30, -88); ctx.quadraticCurveTo(-15, -92, 4, -98); ctx.closePath();
    ctx.fillStyle = C('#bdb4c8'); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -86); ctx.quadraticCurveTo(-25, -92, -32, -76); ctx.moveTo(0, -86); ctx.quadraticCurveTo(25, -92, 32, -76); ctx.stroke();
    // Lösch-Hut (fehlt, wenn er gerade auf Funzel herunterkracht)
    if (a.hatOff <= 0) {
      ctx.beginPath(); ctx.moveTo(-40, -145); ctx.lineTo(0, -245); ctx.lineTo(40, -145); ctx.closePath();
      ctx.fillStyle = C('#2a1a30'); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = C('#8a2030'); ctx.fillRect(-32, -170, 64, 10);
      ell(0, -145, 50, 9, '#2a1a30', 4);
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(25, -190); ctx.quadraticCurveTo(70, -200, 75, -175); ctx.stroke();
    } else {
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = -2; i <= 2; i++) { ctx.moveTo(i * 6, -154); ctx.lineTo(i * 9, -170); }
      ctx.stroke();
    }
    ctx.restore();
  },
  // Phase 3: Graf Finsterling macht alles dunkel – nur Funzel leuchtet!
  overlay(b) {
    if (b.phase < 3 || b.dead || state === 'result') return;
    const p = player, cx = p.x, cy = p.y - 40;
    const g = ctx.createRadialGradient(cx, cy, 70, cx, cy, 240);
    g.addColorStop(0, 'rgba(8,3,14,0)'); g.addColorStop(1, 'rgba(8,3,14,0.94)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // leuchtende Augen vom Grafen
    ell(b.x - 15, b.y - 118, 6, 8, '#ffe066', 0); ell(b.x + 17, b.y - 118, 6, 8, '#ffe066', 0);
    // Gefahren schimmern ein bisschen
    for (const e of eShots) {
      if (e.harmless) {
        if (e.kind === 'hatslam') { ctx.fillStyle = 'rgba(255,80,80,0.5)'; ctx.beginPath(); ctx.ellipse(e.x, GROUND + 2, 50, 7, 0, 0, TAU); ctx.fill(); }
        continue;
      }
      if (e.rect) continue;
      ctx.fillStyle = e.pink ? 'rgba(255,111,174,0.9)' : 'rgba(200,160,255,0.7)';
      ctx.beginPath(); ctx.arc(e.x, e.y, 5, 0, TAU); ctx.fill();
    }
    for (const s of pShots) { ctx.fillStyle = 'rgba(255,240,150,0.8)'; ctx.beginPath(); ctx.arc(s.x, s.y, s.ex ? 14 : 5, 0, TAU); ctx.fill(); }
  }
});
