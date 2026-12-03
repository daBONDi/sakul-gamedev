'use strict';
// =====================================================================
//  NOCH MEHR BOSSE (Nummer 7 bis 15)
//  7 Bäcker Bruno · 8 Skorpion Skorpi · 9 Sandwurm Sigi · 10 Pinguin Paul
//  11 Yeti Yannick · 12 Nordwind Norbert · 13 Gespenst Gustav
//  14 Kürbis Kuno · 15 Spinne Spindelbein
// =====================================================================

// ------------------------------------------------------------ Helfer
// rollt über den Boden
function rollShot(e, dt) { e.noGround = true; e.x += e.vx * dt; e.y = GROUND - e.r; e.rot = (e.rot || 0) + e.vx * dt / e.r; }
// großer Sprung von einem Platz zum anderen (k = 0..1)
function hopStep(b, dt, groundY, height, dur, onLand) {
  const a = b.a;
  a.ht += dt; const k = Math.min(1, a.ht / dur);
  b.x = a.sx + (a.tx - a.sx) * k;
  b.y = groundY - Math.sin(k * Math.PI) * height;
  if (k >= 1) { b.y = groundY; onLand(); return true; }
  return false;
}
function landWaves(x) {
  shake = 14; SFX.thud(); puff(x, GROUND, 10, 20);
  eShots.push({ kind: 'wave', x: x - 100, vx: -400, w: 36, h: 46, solid: true });
  eShots.push({ kind: 'wave', x: x + 100, vx: 400, w: 36, h: 46, solid: true });
}
// zielt mit einem Bogenwurf genau auf Funzel
function lobAt(sx, sy, tx, ft, g) { return { vx: (tx - sx) / ft, vy: (GROUND - 20 - sy - 0.5 * g * ft * ft) / ft }; }
const PINK = '#ff6fae';

// ------------------------------------------------------------ neue Schuss-Arten
SHOT_DRAW.bun = e => {
  ell(e.x, e.y, e.r * 1.2, e.r, '#c8823a', 3);
  ctx.strokeStyle = '#f0d0a0'; ctx.lineWidth = 2;
  for (const d of [-5, 3]) { ctx.beginPath(); ctx.moveTo(e.x + d - 3, e.y - 6); ctx.lineTo(e.x + d + 3, e.y + 4); ctx.stroke(); }
};
SHOT_DRAW.donut = e => {
  ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, TAU); ctx.arc(e.x, e.y, e.r * 0.4, 0, TAU, true);
  ctx.fillStyle = PINK; ctx.fill('evenodd'); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
};
SHOT_MOVE.pin = rollShot;
SHOT_DRAW.pin = e => {
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.fillStyle = '#d8a868'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillRect(-40, -e.r * 0.7, 80, e.r * 1.4); ctx.strokeRect(-40, -e.r * 0.7, 80, e.r * 1.4);
  ctx.fillRect(-56, -5, 16, 10); ctx.strokeRect(-56, -5, 16, 10); ctx.fillRect(40, -5, 16, 10); ctx.strokeRect(40, -5, 16, 10);
  ctx.rotate(e.rot); ctx.restore();
};
SHOT_DRAW.fire = e => {
  const f = Math.sin(e.t * 30) * 3;
  ctx.beginPath(); ctx.moveTo(e.x + e.r + 18 + f, e.y);
  ctx.quadraticCurveTo(e.x, e.y - e.r * 1.6, e.x - e.r, e.y); ctx.quadraticCurveTo(e.x, e.y + e.r * 1.6, e.x + e.r + 18 + f, e.y);
  ctx.fillStyle = '#f08a2a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ell(e.x - 2, e.y, e.r * 0.5, e.r * 0.5, '#ffe066', 0);
};
SHOT_DRAW.sprinkle = e => {
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.t * 8);
  ctx.fillStyle = e.pink ? PINK : e.col; ctx.fillRect(-7, -3, 14, 6); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.strokeRect(-7, -3, 14, 6);
  ctx.restore();
};
SHOT_MOVE.claw = (e, dt) => {
  e.noGround = true;
  if (!e.back) { e.len += 1000 * dt; if (e.len >= e.max) { e.len = e.max; e.hold = (e.hold || 0) + dt; if (e.hold > 0.25) e.back = true; } }
  else { e.len -= 700 * dt; if (e.len <= 0) e.dead = true; }
  e.x = e.bx - e.len; e.y = GROUND - 25;
  e.rect = { x: e.x - 30, y: GROUND - 50, w: 60, h: 50 };
};
SHOT_DRAW.claw = e => {
  hose([e.bx, GROUND - 25, e.x + 20, GROUND - 25], 14, '#c0502a');
  ctx.save(); ctx.translate(e.x, GROUND - 25);
  const o = Math.sin(e.t * 20) * 0.3 + 0.4;
  for (const s of [-1, 1]) {
    ctx.save(); ctx.rotate(s * o);
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.quadraticCurveTo(-10, s * 22, -32, s * 6); ctx.quadraticCurveTo(-8, s * 8, 10, 0);
    ctx.fillStyle = '#d0603a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
};
SHOT_MOVE.sting = (e, dt) => SHOT_MOVE.bolt(e, dt);
SHOT_DRAW.sting = e => {
  if (e.harmless) {
    ctx.strokeStyle = `rgba(200,40,40,${0.5 + 0.4 * Math.sin(e.t * 25)})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(e.x, GROUND - 2, 30, 8, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(200,40,40,0.12)'; ctx.fillRect(e.x - e.w / 2, 0, e.w, GROUND);
    return;
  }
  ctx.fillStyle = '#c0502a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillRect(e.x - 14, 0, 28, GROUND - 60); ctx.strokeRect(e.x - 14, -5, 28, GROUND - 55);
  ctx.beginPath(); ctx.moveTo(e.x - 26, GROUND - 60); ctx.lineTo(e.x, GROUND); ctx.lineTo(e.x + 26, GROUND - 60); ctx.closePath();
  ctx.fillStyle = '#6a2a1a'; ctx.fill(); ctx.stroke();
};
SHOT_DRAW.rock = e => { ell(e.x, e.y, e.r, e.r * 0.85, '#9a7a5a', 3); ell(e.x - 4, e.y - 4, 4, 3, '#c0a080', 0); };
SHOT_DRAW.sand = e => { ell(e.x, e.y, e.r, e.r, e.pink ? PINK : '#d8b070', 3); ell(e.x - 3, e.y - 3, 3, 3, '#f0d8a0', 0); };
SHOT_DRAW.poison = e => { ell(e.x, e.y, e.r, e.r, e.pink ? PINK : '#8ac040', 3); ell(e.x - 3, e.y - 3, 3, 3, '#d8f0a0', 0); };
SHOT_MOVE.cube = rollShot;
SHOT_DRAW.cube = e => {
  ctx.fillStyle = '#cfe8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillRect(e.x - e.r, e.y - e.r, e.r * 2, e.r * 2); ctx.strokeRect(e.x - e.r, e.y - e.r, e.r * 2, e.r * 2);
  ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(e.x - e.r + 5, e.y - e.r + 12); ctx.lineTo(e.x - e.r + 12, e.y - e.r + 5); ctx.stroke();
};
SHOT_MOVE.chick = rollShot;
SHOT_DRAW.chick = e => {
  ctx.save(); ctx.translate(e.x, e.y);
  ell(0, 0, e.r * 1.3, e.r * 0.8, '#2a2a2a', 3); ell(-4, 3, e.r * 0.9, e.r * 0.5, '#f4f1ea', 0);
  ctx.beginPath(); ctx.moveTo(-e.r * 1.2, -4); ctx.lineTo(-e.r * 1.2 - 10, 0); ctx.lineTo(-e.r * 1.2, 3); ctx.fillStyle = '#f0a030'; ctx.fill();
  ell(-e.r * 0.7, -5, 3, 3, '#fff', 1.5);
  ctx.restore();
};
SHOT_MOVE.flake = (e, dt) => SHOT_MOVE.bat(e, dt);
SHOT_DRAW.flake = e => {
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.t * 3);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    ctx.beginPath();
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; ctx.moveTo(Math.cos(a) * e.r, Math.sin(a) * e.r); ctx.lineTo(-Math.cos(a) * e.r, -Math.sin(a) * e.r); }
    ctx.stroke(); ctx.strokeStyle = e.pink ? PINK : '#e8f4f8'; ctx.lineWidth = 3;
  }
  ctx.restore();
};
SHOT_MOVE.tornado = (e, dt) => {
  e.noGround = true; e.x += e.vx * dt;
  if (e.x < 40 || e.x > W - 40) e.vx *= -1;
  e.rect = { x: e.x - 35, y: GROUND - 190, w: 70, h: 190 };
  if (e.t > e.life) { e.dead = true; puff(e.x, GROUND - 90, 8, 16, '#e0e8ec'); }
};
SHOT_DRAW.tornado = e => {
  ctx.lineWidth = 4;
  for (let i = 0; i < 7; i++) {
    const y = GROUND - 15 - i * 27, w = 14 + i * 7, off = Math.sin(e.t * 10 + i) * 8;
    ctx.beginPath(); ctx.ellipse(e.x + off, y, w, 8, 0, 0, TAU);
    ctx.fillStyle = 'rgba(220,232,236,0.85)'; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
  }
};
SHOT_DRAW.shard = e => {
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.atan2(e.vy, e.vx));
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, -7); ctx.lineTo(-14, 0); ctx.lineTo(-10, 7); ctx.closePath();
  ctx.fillStyle = e.pink ? PINK : '#bfe0ec'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
};
SHOT_MOVE.ghostball = (e, dt) => {
  e.noGround = true;
  if (e.home) {
    const want = Math.atan2(player.y - 35 - e.y, player.x - e.x);
    let cur = Math.atan2(e.vy, e.vx);
    cur += clamp(Math.atan2(Math.sin(want - cur), Math.cos(want - cur)), -1.8 * dt, 1.8 * dt);
    const sp = Math.hypot(e.vx, e.vy); e.vx = Math.cos(cur) * sp; e.vy = Math.sin(cur) * sp;
  }
  e.x += e.vx * dt; e.y += e.vy * dt;
  if (e.y > GROUND - e.r) e.y = GROUND - e.r;
  if (e.t > (e.life || 6)) { e.dead = true; puff(e.x, e.y, 3, 8, '#e0f0ff'); }
};
SHOT_DRAW.ghostball = e => {
  ctx.globalAlpha = 0.9;
  ctx.beginPath(); ctx.arc(e.x, e.y, e.r, Math.PI, 0);
  ctx.lineTo(e.x + e.r, e.y + e.r * 0.8);
  for (let i = 0; i < 3; i++) ctx.lineTo(e.x + e.r - (i + 0.5) * e.r * 2 / 3, e.y + e.r * (i % 2 ? 0.8 : 0.4));
  ctx.lineTo(e.x - e.r, e.y + e.r * 0.8); ctx.closePath();
  ctx.fillStyle = e.pink ? PINK : '#e8f4ff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  ell(e.x - 4, e.y - 2, 2.5, 3.5, INK, 0); ell(e.x + 4, e.y - 2, 2.5, 3.5, INK, 0);
  ctx.globalAlpha = 1;
};
SHOT_DRAW.book = e => {
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.sin(e.t * 12) * 0.4);
  const flap = Math.abs(Math.sin(e.t * 14)) * 10;
  ctx.fillStyle = e.col || '#8a3a2a'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-18, -4 - flap); ctx.lineTo(-18, 10 - flap); ctx.lineTo(0, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(18, -4 - flap); ctx.lineTo(18, 10 - flap); ctx.lineTo(0, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
};
SHOT_DRAW.seed = e => {
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.atan2(e.vy, e.vx));
  ell(0, 0, e.r * 1.4, e.r * 0.8, e.pink ? PINK : '#f3e6c4', 2.5); ctx.restore();
};
SHOT_MOVE.pumpkin = rollShot;
SHOT_DRAW.pumpkin = e => {
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot);
  ell(0, 0, e.r, e.r * 0.9, '#e07a2a', 3);
  ctx.strokeStyle = '#a04a10'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, e.r * 0.4, e.r * 0.88, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#4e7530'; ctx.fillRect(-3, -e.r - 6, 6, 8);
  ctx.restore();
};
SHOT_MOVE.vine = (e, dt) => moveSpike(e);
SHOT_DRAW.vine = e => {
  if (e.harmless) { ell(e.x, GROUND - 2, 26, 6, 'rgba(40,60,20,0.5)', 2); return; }
  const r = e.rect, wig = Math.sin(e.t * 14) * 8;
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(e.x, GROUND); ctx.quadraticCurveTo(e.x + wig * 2, r.y + r.h / 2, e.x - wig, r.y + 6); ctx.stroke();
  ctx.strokeStyle = '#4e7a30'; ctx.lineWidth = 17; ctx.stroke();
  for (let y = r.y + 25; y < GROUND - 10; y += 30) ell(e.x + (y % 60 < 30 ? 14 : -14), y, 11, 6, '#6a9a40', 2, y % 60 < 30 ? 0.5 : -0.5);
  ctx.beginPath(); ctx.moveTo(e.x - wig - 12, r.y + 10); ctx.lineTo(e.x - wig, r.y - 14); ctx.lineTo(e.x - wig + 12, r.y + 10); ctx.closePath();
  ctx.fillStyle = '#e8dca8'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
};
SHOT_MOVE.crow = (e, dt) => SHOT_MOVE.bat(e, dt);
SHOT_DRAW.crow = e => {
  const flap = Math.sin(e.t * 22) * 12, col = e.pink ? PINK : '#1e1a22';
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(e.x + 4, e.y); ctx.lineTo(e.x + 14, e.y - 20 + flap); ctx.lineTo(e.x + 22, e.y - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ell(e.x, e.y, 15, 9, col, 2.5);
  ctx.beginPath(); ctx.moveTo(e.x - 14, e.y - 3); ctx.lineTo(e.x - 26, e.y); ctx.lineTo(e.x - 14, e.y + 3); ctx.fillStyle = '#e0a030'; ctx.fill(); ctx.stroke();
  ell(e.x - 8, e.y - 3, 2.5, 2.5, '#fff', 1);
};
SHOT_DRAW.webball = e => {
  ell(e.x, e.y, e.r, e.r, e.pink ? PINK : '#efeae0', 2.5);
  ctx.strokeStyle = 'rgba(40,30,30,0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(e.x - e.r, e.y); ctx.lineTo(e.x + e.r, e.y); ctx.moveTo(e.x, e.y - e.r); ctx.lineTo(e.x, e.y + e.r); ctx.stroke();
};
SHOT_MOVE.spiderling = (e, dt) => {
  e.noGround = true;
  if (e.y < GROUND - e.r) { e.y = Math.min(GROUND - e.r, e.y + 320 * dt); }
  else e.x += e.dir * 170 * dt;
  if (e.t > 7) e.dead = true;
};
SHOT_DRAW.spiderling = e => {
  if (e.y < GROUND - e.r) { ctx.strokeStyle = 'rgba(240,235,220,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(e.x, 0); ctx.lineTo(e.x, e.y); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const k = Math.sin(e.t * 20 + i) * 3;
    ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + s * (10 + i * 2), e.y - 6 + k); ctx.lineTo(e.x + s * (14 + i * 3), e.y + 10); ctx.stroke();
  }
  ell(e.x, e.y, e.r, e.r * 0.8, '#3a2a40', 2.5);
  ell(e.x - 3, e.y - 2, 2, 2.5, '#ff5050', 0); ell(e.x + 3, e.y - 2, 2, 2.5, '#ff5050', 0);
};
SHOT_MOVE.webwall = (e, dt) => { e.noGround = true; e.x += e.vx * dt; e.rect = { x: e.x - 16, y: e.y0, w: 32, h: e.h }; e.y = e.y0 + e.h / 2; };
SHOT_DRAW.webwall = e => {
  const r = e.rect; if (!r) return;
  ctx.fillStyle = 'rgba(240,235,220,0.35)'; ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = '#efeae0'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let y = r.y; y < r.y + r.h; y += 18) { ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.w, y + 9); ctx.moveTo(r.x + r.w, y); ctx.lineTo(r.x, y + 9); }
  ctx.moveTo(r.x, r.y); ctx.lineTo(r.x, r.y + r.h); ctx.moveTo(r.x + r.w, r.y); ctx.lineTo(r.x + r.w, r.y + r.h);
  ctx.stroke();
};

// ------------------------------------------------------------ Hintergründe 7–15
function floorFill(col, line) {
  ctx.fillStyle = col; ctx.fillRect(0, GROUND, W, H - GROUND);
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2; for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, GROUND); ctx.lineTo(x - 25, H); ctx.stroke(); } }
}
function skyFill(top, bottom) { const g = ctx.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, W, GROUND); }
BG_EXTRA[7] = () => { // Backstube
  ctx.fillStyle = '#e8d8b8'; ctx.fillRect(0, 0, W, GROUND);
  ctx.strokeStyle = 'rgba(120,90,50,0.3)'; ctx.lineWidth = 2;
  for (let y = 0; y < GROUND; y += 40) for (let x = 0; x < W; x += 40) ctx.strokeRect(x, y, 40, 40);
  // Ofen
  ctx.fillStyle = '#b0503a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(40, GROUND); ctx.lineTo(40, 230); ctx.quadraticCurveTo(170, 120, 300, 230); ctx.lineTo(300, GROUND); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a1408'; ctx.beginPath(); ctx.moveTo(110, GROUND); ctx.lineTo(110, 330); ctx.quadraticCurveTo(170, 280, 230, 330); ctx.lineTo(230, GROUND); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = `rgba(255,150,40,${0.5 + Math.sin(T * 6) * 0.2})`; ctx.beginPath(); ctx.ellipse(170, GROUND - 20, 45, 24, 0, Math.PI, 0); ctx.fill();
  // Regal mit Broten
  ctx.fillStyle = '#7a5530'; for (const y of [150, 250]) { ctx.fillRect(420, y, 380, 12); ctx.strokeRect(420, y, 380, 12); }
  for (let i = 0; i < 6; i++) { ell(450 + i * 62, 138, 24, 12, '#c8823a', 3); ell(450 + i * 62, 238, 18, 12, i % 2 ? '#e0b060' : '#a86a2a', 3); }
  floorFill('#a8865a', 'rgba(60,30,10,0.3)');
};
BG_EXTRA[8] = () => { // Felsschlucht
  skyFill('#f0c888', '#e8a868');
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillStyle = '#b8683a';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(220, 0); ctx.lineTo(180, 120); ctx.lineTo(240, 250); ctx.lineTo(170, GROUND); ctx.lineTo(0, GROUND); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 200, 0); ctx.lineTo(W - 160, 140); ctx.lineTo(W - 230, 280); ctx.lineTo(W - 150, GROUND); ctx.lineTo(W, GROUND); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(80,30,10,0.4)'; ctx.lineWidth = 3;
  for (const y of [80, 180, 300, 400]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(180, y + 10); ctx.moveTo(W, y + 20); ctx.lineTo(W - 180, y + 10); ctx.stroke(); }
  ctx.fillStyle = '#c98a52'; ctx.beginPath(); ctx.moveTo(300, GROUND); ctx.lineTo(360, 330); ctx.lineTo(600, 330); ctx.lineTo(660, GROUND); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  floorFill('#c8884a', 'rgba(90,40,10,0.25)');
};
BG_EXTRA[9] = () => { // Große Dünen
  skyFill('#f6e0a8', '#f0c880');
  ell(780, 100, 50, 50, '#fff0b8', 4);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (const [y, col, off] of [[300, '#e8b870', 0], [360, '#dcaa60', 200], [410, '#d29a55', 90]]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, GROUND);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + Math.sin((x + off) * 0.008) * 35);
    ctx.lineTo(W, GROUND); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Pyramide
  ctx.fillStyle = '#e0c080'; ctx.beginPath(); ctx.moveTo(90, 330); ctx.lineTo(190, 220); ctx.lineTo(290, 330); ctx.closePath(); ctx.fill(); ctx.stroke();
  floorFill('#d8a658');
  ctx.fillStyle = 'rgba(120,70,20,0.3)'; for (let i = 0; i < 30; i++) ctx.fillRect((i * 97) % W, GROUND + 10 + (i * 37) % 70, 5, 3);
};
BG_EXTRA[10] = () => { // Eisbahn
  skyFill('#c8d8e0', '#eef2f2');
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (const [x, w, h] of [[100, 260, 160], [500, 300, 200], [850, 240, 140]]) {
    ctx.fillStyle = '#f4f6f6'; ctx.beginPath(); ctx.moveTo(x - w / 2, GROUND - 30); ctx.quadraticCurveTo(x, GROUND - 30 - h * 2, x + w / 2, GROUND - 30); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Lichterkette
  ctx.beginPath(); ctx.moveTo(0, 60); ctx.quadraticCurveTo(W / 2, 140, W, 60); ctx.stroke();
  for (let i = 1; i < 12; i++) { const x = i * W / 12, y = 60 + Math.sin(i / 12 * Math.PI) * 40; ell(x, y + 8, 6, 8, ['#e05050', '#ffe066', '#60a0e0'][i % 3], 2); }
  ctx.fillStyle = '#e8e4dc'; ctx.fillRect(0, GROUND - 30, W, 30); ctx.strokeRect(-5, GROUND - 30, W + 10, 30);
  ctx.fillStyle = '#bcdce8'; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(i * 130, GROUND + 20 + (i % 3) * 20); ctx.quadraticCurveTo(i * 130 + 60, GROUND + 50, i * 130 + 120, GROUND + 25 + (i % 2) * 30); ctx.stroke(); }
};
BG_EXTRA[11] = () => { // Eishöhle
  skyFill('#6a8a9a', '#9ab8c4');
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillStyle = '#c8e0ea';
  for (let x = 0; x < W; x += 70) { const h = 40 + (x * 7) % 70; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 35, h); ctx.lineTo(x + 70, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = 'rgba(200,230,240,0.5)';
  for (const [x, y, s] of [[150, 260, 60], [480, 220, 80], [800, 280, 50]]) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.5, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.5, y); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#d8eaf0'; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = 'rgba(100,140,160,0.3)'; for (let x = 0; x < W; x += 150) { ctx.beginPath(); ctx.ellipse(x + 60, GROUND + 40, 70, 10, 0, 0, TAU); ctx.fill(); }
};
BG_EXTRA[12] = () => { // Nordwind-Klippe
  skyFill('#a8c0cc', '#dde6e6');
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const y = 40 + (i * 43) % 380, x = (W + 200) - ((T * 300 + i * 170) % (W + 400));
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 80, y); ctx.arc(x + 80, y - 10, 10, Math.PI / 2, -Math.PI / 2, true); ctx.stroke();
  }
  ctx.fillStyle = '#5d7f86'; ctx.fillRect(0, 360, W, GROUND - 360);
  ctx.fillStyle = '#f4f6f6'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (const [x, w] of [[120, 90], [380, 60], [700, 110]]) { ctx.beginPath(); ctx.moveTo(x - w, 380); ctx.lineTo(x - w * 0.6, 350); ctx.lineTo(x + w * 0.5, 345); ctx.lineTo(x + w, 380); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#e8eef0'; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = '#9aa8b0'; ctx.fillRect(0, GROUND, W, 10);
};
BG_EXTRA[13] = () => { // Spukhaus
  ctx.fillStyle = '#3a3048'; ctx.fillRect(0, 0, W, GROUND);
  ctx.fillStyle = 'rgba(120,90,140,0.25)'; for (let x = 0; x < W; x += 60) ctx.fillRect(x, 0, 30, GROUND);
  // Bilder an der Wand
  for (const [x, y] of [[150, 120], [480, 90], [810, 130]]) {
    ctx.fillStyle = '#8a6a30'; ctx.fillRect(x - 55, y - 70, 110, 140); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(x - 55, y - 70, 110, 140);
    ctx.fillStyle = '#5a5060'; ctx.fillRect(x - 42, y - 57, 84, 114);
    const look = Math.sin(T * 0.7 + x) * 4;
    ell(x - 14 + look, y - 10, 6, 8, '#fff', 2); ell(x + 14 + look, y - 10, 6, 8, '#fff', 2);
  }
  // Treppe + Kronleuchter
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(480, 0); ctx.lineTo(480, 210 + Math.sin(T) * 4); ctx.stroke();
  ell(480, 220, 70, 14, '#8a7a50', 3);
  for (let i = -2; i <= 2; i++) { ctx.fillStyle = '#e8dcc0'; ctx.fillRect(480 + i * 28 - 4, 196, 8, 20); }
  ctx.fillStyle = '#4a2e2a'; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = '#7a2a2a'; ctx.fillRect(100, GROUND + 10, W - 200, 50); ctx.strokeRect(100, GROUND + 10, W - 200, 50);
};
BG_EXTRA[14] = () => { // Kürbisfeld bei Nacht
  skyFill('#2a2440', '#6a4a5a');
  ell(160, 110, 55, 55, '#fff0c8', 4); ell(180, 100, 50, 50, '#2a2440', 0);
  ctx.fillStyle = '#fff8d8'; for (let i = 0; i < 30; i++) ctx.fillRect((i * 137) % W, (i * 53) % 250, 2, 2);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillStyle = '#3a3040'; ctx.beginPath(); ctx.moveTo(0, 380);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 360 + Math.sin(x * 0.01) * 20);
  ctx.lineTo(W, GROUND); ctx.lineTo(0, GROUND); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Zaun
  ctx.fillStyle = '#6a5040';
  for (let x = 10; x < W; x += 50) { ctx.fillRect(x, GROUND - 70, 14, 70); ctx.strokeRect(x, GROUND - 70, 14, 70); }
  ctx.fillRect(0, GROUND - 55, W, 10); ctx.strokeRect(-5, GROUND - 55, W + 10, 10);
  for (let x = 40; x < W; x += 150) { ell(x, GROUND - 14, 22, 16, '#d0702a', 3); }
  floorFill('#4a3a2a', 'rgba(0,0,0,0.25)');
};
BG_EXTRA[15] = () => { // Spinnenturm
  ctx.fillStyle = '#3a3238'; ctx.fillRect(0, 0, W, GROUND);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let y = 0; y < GROUND; y += 40) for (let x = ((y / 40) % 2) * 45; x < W; x += 90) ctx.strokeRect(x, y, 90, 40);
  // Spinnennetze in den Ecken
  ctx.strokeStyle = 'rgba(240,235,220,0.55)'; ctx.lineWidth = 1.5;
  for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1]]) {
    for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + sx * Math.cos(a) * 220, cy + sy * Math.sin(a) * 220); ctx.stroke(); }
    for (let r = 40; r <= 200; r += 40) { ctx.beginPath(); for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; ctx.lineTo(cx + sx * Math.cos(a) * r, cy + sy * Math.sin(a) * r); } ctx.stroke(); }
  }
  ctx.fillStyle = '#c8c0a0'; ctx.beginPath(); ctx.arc(480, 160, 50, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#3a3238'; ctx.fillRect(476, 110, 8, 100); ctx.fillRect(430, 156, 100, 8);
  floorFill('#2a2228');
  ctx.fillStyle = '#4a3e48'; for (let x = 0; x < W; x += 80) for (let y = GROUND; y < H; y += 40) if (((x / 80) + (y - GROUND) / 40) % 2 === 0) ctx.fillRect(x, y, 80, 40);
};

// ======================================================================
//  7) BÄCKER BRUNO
// ======================================================================
BOSSES.push({
  name: 'Bäcker Bruno', sub: 'Der Meister der heißen Brötchen', hp: 650, par: 95, bg: 7, root: 261.63,
  init(b) { b.x = 780; b.y = GROUND - 120; b.r = 100; b.a = { bun: 1.2, bunN: 0, pin: 3, fire: 2, fireQ: 0, fireLow: true, fireGap: 0, hop: 'idle', hopT: 1.4, sx: 0, tx: 0, ht: 0, spr: 0.3, sprN: 0 }; },
  update(b, dt) {
    const a = b.a;
    if (b.phase <= 2) {
      a.bun -= dt;
      if (a.bun <= 0) {
        a.bun = b.phase === 1 ? 1.3 : 2; a.bunN++;
        for (let i = 0; i < 2; i++) {
          const pink = i === 0 && a.bunN % 3 === 0;
          eShots.push({ kind: pink ? 'donut' : 'bun', x: b.x - 70, y: b.y - 50, vx: -rnd(200, 480), vy: -rnd(500, 700), g: 1100, r: 14, pink });
        }
        SFX.whoosh();
      }
    }
    if (b.phase === 1) {
      a.pin -= dt;
      if (a.pin <= 0) { a.pin = 3.6; eShots.push({ kind: 'pin', x: b.x - 110, y: GROUND - 18, vx: -340, r: 18, solid: true }); }
    }
    if (b.phase === 2) {
      a.fire -= dt;
      if (a.fire <= 0 && a.fireQ <= 0) { a.fire = 2.4; a.fireQ = 3; a.fireLow = Math.random() < 0.5; a.fireGap = 0; }
      if (a.fireQ > 0) {
        a.fireGap -= dt;
        if (a.fireGap <= 0) {
          a.fireGap = 0.17; a.fireQ--;
          eShots.push({ kind: 'fire', x: b.x - 110, y: a.fireLow ? GROUND - 28 : GROUND - 150, vx: -480, vy: 0, r: 16, noGround: true });
          tone(200, 0.1, 'sawtooth', 0.05);
        }
      }
    }
    if (b.phase === 3) {
      if (a.hop === 'idle') {
        a.hopT -= dt;
        if (a.hopT <= 0) { a.hop = 'air'; a.sx = b.x; a.tx = clamp(player.x, 120, 840); a.ht = 0; SFX.jump(); }
      } else if (hopStep(b, dt, GROUND - 120, 220, 0.9, () => {
        landWaves(b.x);
        for (let i = 0; i < 6; i++) eShots.push({ kind: 'sprinkle', x: b.x + rnd(-60, 60), y: b.y - 100, vx: rnd(-300, 300), vy: -rnd(400, 650), g: 1100, r: 8, col: ['#e05050', '#60a0e0', '#ffe066', '#7ac050'][i % 4], pink: i === 0 });
      })) { a.hop = 'idle'; a.hopT = 1.2; }
      a.spr -= dt;
      if (a.spr <= 0) { a.spr = 0.3; a.sprN++; eShots.push({ kind: 'sprinkle', x: rnd(20, W - 20), y: -20, vx: 0, vy: rnd(200, 280), r: 7, col: ['#e05050', '#60a0e0', '#ffe066', '#7ac050'][a.sprN % 4], pink: a.sprN % 7 === 0 }); }
    }
    b.hit = [{ x: b.x, y: b.y, r: 100 }];
  },
  draw(b) {
    const a = b.a, air = a.hop === 'air';
    ctx.save(); ctx.translate(b.x, b.y);
    for (const s of [-1, 1]) { hose([s * 40, 80, s * 46, 110], 10, INK); ell(s * 48, air ? 112 : 118, 22, 10, '#3a2a1a', 4); }
    // Arme mit Nudelholz
    const sw = Math.sin(b.t * 4) * 10;
    hose([-90, 0, -130, -30 + sw, -110, -70 + sw], 9, '#e8c890'); glove(-110, -72 + sw, 13);
    hose([90, 0, 130, 30, 115, 60], 9, '#e8c890'); glove(115, 62, 13);
    if (b.phase === 1) { ctx.fillStyle = '#d8a868'; ctx.save(); ctx.translate(-110, -72 + sw); ctx.rotate(-0.6); ctx.fillRect(-40, -9, 80, 18); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(-40, -9, 80, 18); ctx.restore(); }
    // Körper (Teig) + Schürze
    ell(0, 0, 100, 100, '#e8c890', 6);
    ctx.beginPath(); ctx.moveTo(-70, 20); ctx.lineTo(70, 20); ctx.quadraticCurveTo(75, 90, 0, 98); ctx.quadraticCurveTo(-75, 90, -70, 20); ctx.closePath();
    ctx.fillStyle = C('#fbf6ea'); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ell(-40, -60, 8, 6, '#fff8e8', 0); ell(50, -40, 6, 5, '#fff8e8', 0);
    // Kochmütze
    ctx.fillStyle = C('#ffffff'); ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-30, -125, 30, 0, TAU); ctx.arc(0, -140, 34, 0, TAU); ctx.arc(30, -125, 30, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(-30, -125, 30, Math.PI * 0.6, Math.PI * 1.7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -140, 34, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(30, -125, 30, Math.PI * 1.3, Math.PI * 0.4); ctx.stroke();
    ctx.fillRect(-48, -112, 96, 22); ctx.strokeRect(-48, -112, 96, 22);
    // Gesicht
    if (b.dead) { xEye(-28, -35, 12); xEye(28, -35, 12); }
    else {
      pieEye(-28, -35, 14, 20, -4, 2); pieEye(28, -35, 14, 20, -4, 2);
      if (b.phase >= 2) { ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-46, -64); ctx.lineTo(-14, -56); ctx.moveTo(46, -64); ctx.lineTo(14, -56); ctx.stroke(); }
    }
    ell(-55, -5, 13, 9, '#e8907a', 0); ell(55, -5, 13, 9, '#e8907a', 0);
    ell(0, -10, 10, 8, '#d8a070', 3);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, -6, -40, 12); ctx.quadraticCurveTo(-20, 4, 0, 8); ctx.quadraticCurveTo(20, 4, 40, 12); ctx.quadraticCurveTo(30, -6, 0, 0); ctx.fill();
    ctx.restore();
  }
});

// ======================================================================
//  8) SKORPION SKORPI
// ======================================================================
BOSSES.push({
  name: 'Skorpion Skorpi', sub: 'Der Stachel der Schlucht', hp: 700, par: 100, bg: 8, root: 233.08,
  init(b) { b.x = 760; b.y = GROUND - 70; b.r = 80; b.a = { spit: 1.2, spitN: 0, claw: 2.5, sting: 2, rock: 0.5, ring: 2 }; },
  update(b, dt) {
    const a = b.a;
    b.y = GROUND - 70 + Math.sin(b.t * 3) * 3;
    const tipX = b.x + 20, tipY = b.y - 170;
    if (b.phase <= 2) {
      a.spit -= dt;
      if (a.spit <= 0) {
        a.spit = b.phase === 1 ? 1.5 : 2.2; a.spitN++;
        for (const d of [-70, 0, 70]) { const v = lobAt(tipX, tipY, player.x + d, 1.0, 900); eShots.push({ kind: 'poison', x: tipX, y: tipY, vx: v.vx, vy: v.vy, g: 900, r: 11, pink: d === 0 && a.spitN % 3 === 0 }); }
        SFX.pew();
      }
    }
    if (b.phase === 1) {
      a.claw -= dt;
      if (a.claw <= 0) { a.claw = 3; eShots.push({ kind: 'claw', bx: b.x - 90, x: b.x - 90, len: 0, max: 540, solid: true }); SFX.whoosh(); }
    }
    if (b.phase >= 2) {
      a.sting -= dt;
      if (a.sting <= 0) { a.sting = b.phase === 2 ? 1.9 : 2.6; eShots.push({ kind: 'sting', x: clamp(player.x, 30, W - 30), warn: 0.7, w: 52, solid: true, harmless: true }); }
    }
    if (b.phase === 3) {
      a.rock -= dt;
      if (a.rock <= 0) { a.rock = 0.5; eShots.push({ kind: 'rock', x: rnd(20, W - 200), y: -20, vx: 0, vy: 120, g: 700, r: 14 }); }
      a.ring -= dt;
      if (a.ring <= 0) {
        a.ring = 2.4; const n = 9, off = rnd(0, TAU), pi = Math.floor(rnd(0, n));
        for (let i = 0; i < n; i++) { const an = off + i / n * TAU; eShots.push({ kind: 'poison', x: tipX, y: tipY, vx: Math.cos(an) * 240, vy: Math.sin(an) * 240, r: 10, pink: i === pi }); }
        SFX.pew();
      }
    }
    b.hit = [{ x: b.x, y: b.y - 20, r: 80 }, { x: b.x + 20, y: b.y - 165, r: 38 }];
  },
  draw(b) {
    ctx.save(); ctx.translate(b.x, b.y);
    // Beine
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const lx = -40 + i * 28, k = Math.sin(b.t * 8 + i) * 4;
      hose([lx, 20, lx + s * 10 - 15, 45 + k, lx - 20, 68], 6, '#a8402a');
    }
    // Schwanz (Bogen über den Rücken)
    const seg = [[60, -20, 30], [85, -60, 27], [90, -105, 25], [70, -145, 23], [35, -170, 22]];
    for (const [x, y, r] of seg) ell(x, y + Math.sin(b.t * 3 + y) * 3, r, r, '#c0502a', 4);
    ctx.beginPath(); ctx.moveTo(15, -178); ctx.lineTo(-8, -158); ctx.lineTo(18, -160); ctx.closePath(); ctx.fillStyle = C('#4a1a10'); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    // Körper
    ell(10, 0, 80, 45, '#c0502a', 5);
    for (const x of [-20, 20, 50]) { ctx.strokeStyle = 'rgba(60,20,10,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, 40); ctx.stroke(); }
    // Scheren vorne
    const snap = Math.abs(Math.sin(b.t * 4)) * 0.4;
    for (const [y, s] of [[-30, -1], [30, 1]]) {
      hose([-60, y * 0.4, -95, y, -115, y], 10, '#c0502a');
      ctx.save(); ctx.translate(-125, y);
      for (const ss of [-1, 1]) { ctx.save(); ctx.rotate(ss * snap); ctx.beginPath(); ctx.moveTo(10, 0); ctx.quadraticCurveTo(-8, ss * 22, -34, ss * 5); ctx.quadraticCurveTo(-8, ss * 8, 10, 0); ctx.fillStyle = C('#d0603a'); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
      ctx.restore();
    }
    // Kopf + Halstuch
    ell(-60, -10, 34, 30, '#d0603a', 4);
    ctx.beginPath(); ctx.moveTo(-40, 8); ctx.lineTo(-70, 22); ctx.lineTo(-30, 30); ctx.closePath(); ctx.fillStyle = C('#3a6ab0'); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    if (b.dead) { xEye(-72, -20, 9); xEye(-50, -20, 9); }
    else { pieEye(-72, -20, 9, 13, -3, 2); pieEye(-50, -20, 9, 13, -3, 2); }
    ctx.beginPath(); ctx.arc(-64, 0, 8, 0.2, Math.PI - 0.2); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  }
});

// ======================================================================
//  9) SANDWURM SIGI – taucht ab und schießt unter Funzel wieder hoch!
// ======================================================================
BOSSES.push({
  name: 'Sandwurm Sigi', sub: 'Der König unter den Dünen', hp: 720, par: 105, bg: 9, root: 207.65,
  init(b) { b.x = 760; b.y = GROUND - 150; b.r = 70; b.a = { st: 'up', stT: 3.5, ball: 1, ballN: 0, wave: 2.2, rock: 0.6, tx: 760, warn: 0 }; },
  update(b, dt) {
    const a = b.a; a.stT -= dt;
    const upY = GROUND - 150, downY = GROUND + 170;
    if (a.st === 'up') {
      b.y = upY + Math.sin(b.t * 3) * 6;
      a.ball -= dt;
      if (a.ball <= 0) {
        a.ball = b.phase === 3 ? 0.8 : 1.05; a.ballN++;
        const sx = b.x - 40, sy = b.y - 60, an = Math.atan2(player.y - 35 - sy, player.x - sx);
        for (const d of [-0.2, 0, 0.2]) eShots.push({ kind: 'sand', x: sx, y: sy, vx: Math.cos(an + d) * 360, vy: Math.sin(an + d) * 360, r: 12, pink: d === 0 && a.ballN % 3 === 0 });
        SFX.pew();
      }
      if (b.phase === 1) {
        a.wave -= dt;
        if (a.wave <= 0) { a.wave = 2.4; eShots.push({ kind: 'wave', x: b.x - 80, vx: -380, w: 36, h: 46, solid: true }); }
      }
      if (a.stT <= 0) { a.st = 'dive'; a.stT = 0.5; SFX.whoosh(); }
    } else if (a.st === 'dive') {
      b.y += (downY - upY) / 0.5 * dt;
      if (Math.random() < 0.4) puff(b.x + rnd(-40, 40), GROUND, 1, 12, '#e0b878');
      if (a.stT <= 0) { a.st = 'under'; a.stT = b.phase === 3 ? 0.7 : 0.9; a.tx = clamp(player.x, 110, 850); b.y = downY; }
    } else if (a.st === 'under') {
      if (Math.random() < 0.5) puff(a.tx + rnd(-50, 50), GROUND, 1, 8, '#e0b878');
      shake = Math.max(shake, 2);
      if (a.stT <= 0) { a.st = 'rise'; a.stT = 0.3; b.x = a.tx; SFX.thud(); }
    } else if (a.st === 'rise') {
      b.y -= (downY - upY) / 0.3 * dt;
      puff(b.x + rnd(-50, 50), GROUND, 1, 14, '#e0b878');
      if (a.stT <= 0) { a.st = 'up'; a.stT = [0, 3.5, 2.8, 2.2][b.phase]; b.y = upY; shake = 10; }
    }
    if (b.phase === 3) {
      a.rock -= dt;
      if (a.rock <= 0) { a.rock = 0.6; eShots.push({ kind: 'rock', x: rnd(20, W - 20), y: -20, vx: 0, vy: 120, g: 700, r: 13 }); }
    }
    // Unter dem Sand kann man ihn nicht treffen
    b.hit = (a.st === 'under' || b.y > GROUND) ? [] : [{ x: b.x, y: b.y - 40, r: 70 }, { x: b.x, y: b.y + 80, r: 55 }];
  },
  draw(b) {
    const a = b.a, gy = b.pv ? b.y + 150 : GROUND;
    if (a.st === 'under' && !b.pv) {
      ctx.fillStyle = `rgba(120,70,20,${0.3 + 0.2 * Math.sin(b.t * 30)})`;
      ctx.beginPath(); ctx.ellipse(a.tx, GROUND + 4, 80, 12, 0, 0, TAU); ctx.fill();
      text('!', a.tx, GROUND - 60, 40, '#ff9a7a');
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(b.x - 200, gy - 900, 400, 900); ctx.clip();
    ctx.translate(b.x, b.y);
    // Körper-Ringe
    for (let i = 5; i >= 0; i--) {
      const y = 40 + i * 45, sw = Math.sin(b.t * 4 + i) * 6;
      ell(sw, y, 58 - i * 1, 30, i % 2 ? '#c89a5a' : '#d8aa68', 4);
    }
    // Kopf
    ell(0, -40, 75, 70, '#d8aa68', 5);
    ctx.strokeStyle = 'rgba(90,50,10,0.4)'; ctx.lineWidth = 3;
    for (const y of [-80, -60]) { ctx.beginPath(); ctx.moveTo(-60, y); ctx.quadraticCurveTo(0, y - 12, 60, y); ctx.stroke(); }
    // Mund mit Zähnen
    const open = a.st === 'rise' || a.ball < 0.3 ? 30 : 16;
    ctx.beginPath(); ctx.ellipse(-20, 0, 40, open, 0, 0, TAU); ctx.fillStyle = C('#4a1010'); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#fff';
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-20 + i * 14 - 6, -open + 4); ctx.lineTo(-20 + i * 14, -open + 16); ctx.lineTo(-20 + i * 14 + 6, -open + 4); ctx.fill(); }
    // Fliegerbrille
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-75, -55); ctx.lineTo(75, -60); ctx.stroke();
    if (b.dead) { xEye(-30, -55, 13); xEye(20, -57, 13); }
    else {
      ell(-30, -55, 22, 22, '#a8c8d0', 5); ell(20, -57, 22, 22, '#a8c8d0', 5);
      pieEye(-30, -55, 12, 16, -4, 2); pieEye(20, -57, 12, 16, -4, 2);
    }
    ctx.restore();
    // Sandhügel um ihn herum
    if (b.y < gy + 60) { ell(b.x, gy, 95, 18, '#d8a658', 4); ell(b.x, gy + 2, 70, 10, '#c89648', 0); }
  }
});

// ======================================================================
// 10) PINGUIN PAUL – rutscht auf dem Bauch!
// ======================================================================
BOSSES.push({
  name: 'Pinguin Paul', sub: 'Der schnellste Bauchrutscher', hp: 720, par: 100, bg: 10, root: 293.66,
  init(b) { b.x = 790; b.y = GROUND - 95; b.r = 80; b.a = { st: 'stand', stT: 4, fish: 1.2, fishN: 0, cube: 2.2, chick: 1.6, flake: 0.6, flakeN: 0, dir: -1 }; },
  update(b, dt) {
    const a = b.a;
    if (a.st === 'stand') {
      b.y = GROUND - 95; a.stT -= dt;
      a.fish -= dt;
      if (a.fish <= 0) {
        a.fish = b.phase === 1 ? 1.3 : 1.8; a.fishN++;
        const v = lobAt(b.x - 60, b.y - 40, player.x + rnd(-40, 40), 1.0, 1000);
        eShots.push({ kind: 'fish', x: b.x - 60, y: b.y - 40, vx: v.vx, vy: v.vy, g: 1000, r: 14, pink: a.fishN % 3 === 0 });
        SFX.whoosh();
      }
      if (b.phase >= 2) {
        a.cube -= dt;
        if (a.cube <= 0) { a.cube = 2.4; eShots.push({ kind: 'cube', x: b.x - 80, y: GROUND - 18, vx: -400, r: 18, solid: true }); }
      }
      if (a.stT <= 0) { a.st = 'slide'; a.dir = -1; SFX.whoosh(); }
    } else {
      // Bauchrutscher: nach links und wieder zurück – drüberspringen!
      b.y = GROUND - 42;
      b.x += a.dir * (b.phase === 3 ? 720 : 620) * dt;
      if (Math.random() < 0.5) puff(b.x - a.dir * 60, GROUND, 1, 8, '#ffffff');
      if (a.dir < 0 && b.x < 90) { b.x = 90; a.dir = 1; }
      if (a.dir > 0 && b.x > 790) { b.x = 790; a.st = 'stand'; a.stT = [0, 5, 4.5, 3.5][b.phase]; }
    }
    if (b.phase === 3) {
      a.chick -= dt;
      if (a.chick <= 0 && a.st === 'stand') { a.chick = 1.7; eShots.push({ kind: 'chick', x: b.x - 70, y: GROUND - 14, vx: -330, r: 14, solid: true }); }
      a.flake -= dt;
      if (a.flake <= 0) {
        a.flake = 0.6; a.flakeN++;
        const y0 = rnd(GROUND - 300, GROUND - 160);
        eShots.push({ kind: 'flake', x: W + 20, y: y0, y0, vx: -rnd(180, 250), wa: 40, wf: 3, r: 13, pink: a.flakeN % 5 === 0 });
      }
    }
    b.hit = a.st === 'slide' ? [{ x: b.x, y: GROUND - 42, r: 44 }] : [{ x: b.x, y: b.y, r: 80 }];
  },
  draw(b) {
    const a = b.a, slide = a.st === 'slide';
    ctx.save(); ctx.translate(b.x, b.y);
    if (slide) { ctx.rotate(a.dir < 0 ? -Math.PI / 2 : Math.PI / 2); ctx.scale(0.55, 0.55); }
    // Füße
    if (!slide) for (const s of [-1, 1]) ell(s * 28, 92, 24, 10, '#f0a030', 4);
    // Flügel
    const fl = Math.sin(b.t * 6) * 0.3;
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 66, -10); ctx.rotate(s * (0.3 + fl)); ell(0, 25, 16, 45, '#2a2a2a', 4); ctx.restore(); }
    ell(0, 0, 72, 96, '#2a2a2a', 6);
    ell(0, 18, 52, 72, '#f4f1ea', 0);
    ell(0, -48, 50, 38, '#f4f1ea', 0);
    // Fliege
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(-22, -24); ctx.lineTo(-22, 0); ctx.closePath(); ctx.moveTo(0, -12); ctx.lineTo(22, -24); ctx.lineTo(22, 0); ctx.closePath();
    ctx.fillStyle = C('#c0282d'); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    if (b.dead) { xEye(-20, -55, 11); xEye(20, -55, 11); }
    else {
      pieEye(-20, -55, 12, 17, -4, 2); pieEye(20, -55, 12, 17, -4, 2);
      if (b.phase >= 2) { ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-36, -80); ctx.lineTo(-8, -72); ctx.moveTo(36, -80); ctx.lineTo(8, -72); ctx.stroke(); }
    }
    ctx.beginPath(); ctx.moveTo(-12, -36); ctx.lineTo(-34, -30); ctx.lineTo(-12, -24); ctx.lineTo(10, -30); ctx.closePath();
    ctx.fillStyle = C('#f0a030'); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
});

// ======================================================================
// 11) YETI YANNICK
// ======================================================================
BOSSES.push({
  name: 'Yeti Yannick', sub: 'Der große Zottelige', hp: 800, par: 110, bg: 11, root: 196,
  init(b) { b.x = 780; b.y = GROUND - 130; b.r = 105; b.a = { pound: 2.2, raise: 0, boulder: 3.5, roar: 3, roarT: 0, hop: 'idle', hopT: 2, sx: 0, tx: 0, ht: 0, ice: 1, iceN: 0 }; },
  update(b, dt) {
    const a = b.a; a.roarT -= dt;
    if (b.phase <= 2) {
      // Faust auf den Boden -> Schockwelle
      if (a.raise > 0) {
        a.raise -= dt;
        if (a.raise <= 0) { shake = 14; SFX.thud(); puff(b.x - 80, GROUND, 8, 18, '#ffffff'); eShots.push({ kind: 'wave', x: b.x - 120, vx: -430, w: 36, h: 50, solid: true }); }
      } else {
        a.pound -= dt;
        if (a.pound <= 0) { a.pound = b.phase === 1 ? 2.6 : 3; a.raise = 0.55; }
      }
      a.boulder -= dt;
      if (a.boulder <= 0) { a.boulder = b.phase === 1 ? 3.8 : 4.6; eShots.push({ kind: 'bigball', x: b.x - 100, y: GROUND - 20, vx: -300, r: 20, solid: true }); }
    }
    if (b.phase === 2) {
      a.roar -= dt;
      if (a.roar <= 0) {
        a.roar = 3.2; a.roarT = 0.8; tone(90, 0.7, 'sawtooth', 0.15, 0, 0.6); shake = 8;
        for (let i = 0; i < 5; i++) eShots.push({ kind: 'icicle', x: i === 0 ? clamp(player.x, 20, W - 20) : rnd(20, W - 150), y: 18, vy: 0, warn: 0.6 + i * 0.08, r: 13, harmless: true });
      }
    }
    if (b.phase === 3) {
      // springt von einer Seite zur anderen
      if (a.hop === 'idle') {
        a.hopT -= dt;
        if (a.hopT <= 0) { a.hop = 'air'; a.sx = b.x; a.tx = b.x > 480 ? 180 : 780; a.ht = 0; SFX.jump(); }
      } else if (hopStep(b, dt, GROUND - 130, 260, 1.0, () => landWaves(b.x))) { a.hop = 'idle'; a.hopT = 1.6; }
      a.ice -= dt;
      if (a.ice <= 0) { a.ice = 0.9; a.iceN++; eShots.push({ kind: 'icicle', x: a.iceN % 3 === 0 ? clamp(player.x, 20, W - 20) : rnd(20, W - 20), y: 18, vy: 0, warn: 0.6, r: 13, harmless: true }); }
    }
    b.hit = [{ x: b.x, y: b.y - 20, r: 105 }];
  },
  draw(b) {
    const a = b.a, up = a.raise > 0 || a.hop === 'air', roar = a.roarT > 0;
    const face = (b.a.hop === 'idle' && b.x < 480) ? -1 : 1;
    ctx.save(); ctx.translate(b.x, b.y); ctx.scale(face, 1);
    for (const s of [-1, 1]) ell(s * 45, 122, 34, 14, '#8aa0b0', 4);
    // Arme
    const ay = up ? -150 : 40;
    hose([-90, -40, -150, up ? -110 : 0, -120, ay], 26, '#e8eef0'); ell(-120, ay, 22, 20, '#8aa0b0', 4);
    hose([90, -40, 140, 0, 120, 50], 26, '#e8eef0'); ell(120, 52, 22, 20, '#8aa0b0', 4);
    // Fell-Körper (zackig)
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const an = i / 40 * TAU, r = (i % 2 ? 100 : 112) + Math.sin(b.t * 5 + i) * 2; ctx.lineTo(Math.cos(an) * r * 0.95, -20 + Math.sin(an) * r * 1.2); }
    ctx.closePath(); ctx.fillStyle = C('#e8eef0'); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    // Hörner
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 40, -130); ctx.quadraticCurveTo(s * 70, -180, s * 50, -190); ctx.quadraticCurveTo(s * 50, -160, s * 25, -140); ctx.closePath(); ctx.fillStyle = C('#d8c8a0'); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); }
    // Gesicht
    ell(0, -60, 55, 48, '#8aa0b0', 4);
    if (b.dead) { xEye(-20, -72, 11); xEye(20, -72, 11); }
    else {
      pieEye(-20, -72, 12, 16, -4, 2); pieEye(20, -72, 12, 16, -4, 2);
      ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-38, -96); ctx.lineTo(-6, -88); ctx.moveTo(38, -96); ctx.lineTo(6, -88); ctx.stroke();
    }
    ell(0, -30, roar ? 26 : 22, roar ? 18 : 8, '#4a1010', 3);
    ctx.fillStyle = '#fff'; ctx.fillRect(-14, roar ? -46 : -36, 8, 8); ctx.fillRect(6, roar ? -46 : -36, 8, 8);
    ctx.restore();
  }
});

// ======================================================================
// 12) NORDWIND NORBERT – pustet Funzel weg!
// ======================================================================
BOSSES.push({
  name: 'Nordwind Norbert', sub: 'Er pustet alles um', hp: 700, par: 100, bg: 12, root: 220,
  init(b) { b.x = 760; b.y = 190; b.r = 95; b.a = { flake: 0.5, flakeN: 0, gust: 3, gustT: 0, dir: -1, tornado: 3, hail: 0.6, shard: 1.5, blow: 0 }; },
  update(b, dt) {
    const a = b.a;
    b.x = 740 + Math.sin(b.t * 0.6) * 60; b.y = 190 + Math.sin(b.t * 1.4) * 25;
    a.flake -= dt;
    if (a.flake <= 0) {
      a.flake = b.phase === 3 ? 0.7 : 0.5; a.flakeN++;
      const y0 = rnd(GROUND - 320, GROUND - 40);
      eShots.push({ kind: 'flake', x: b.x - 100, y: y0, y0, vx: -rnd(200, 280), wa: 35, wf: 3, r: 13, pink: a.flakeN % 6 === 0 });
    }
    // Windstöße schieben Funzel
    if (b.phase < 3) {
      a.gust -= dt;
      if (a.gust <= 0) { a.gust = 4.5; a.gustT = 2; a.dir = -1; noise(1.5, 0.1, 900); }
    } else {
      a.gust -= dt;
      if (a.gust <= 0) { a.gust = 3; a.gustT = 3; a.dir = -a.dir; noise(1.5, 0.1, 900); }
    }
    a.gustT -= dt;
    WIND = a.gustT > 0 ? a.dir * 180 : 0;
    if (b.phase === 2) {
      a.tornado -= dt;
      if (a.tornado <= 0) { a.tornado = 7; eShots.push({ kind: 'tornado', x: b.x - 100, vx: -260, life: 6, solid: true }); }
    }
    if (b.phase === 3) {
      a.hail -= dt;
      if (a.hail <= 0) { a.hail = 0.6; eShots.push({ kind: 'hail', x: rnd(20, W - 20), y: -20, vx: rnd(-40, 40), vy: 150, g: 600, r: 11 }); }
      a.shard -= dt;
      if (a.shard <= 0) {
        a.shard = 1.6; const an = Math.atan2(player.y - 35 - b.y, player.x - b.x);
        eShots.push({ kind: 'shard', x: b.x - 60, y: b.y + 20, vx: Math.cos(an) * 400, vy: Math.sin(an) * 400, r: 10 });
      }
    }
    b.hit = [{ x: b.x, y: b.y, r: 95 }];
  },
  draw(b) {
    const a = b.a, blowing = a.gustT > 0;
    ctx.save(); ctx.translate(b.x, b.y);
    // Bart aus Eiswirbeln
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
      const x = -50 + i * 25, sw = Math.sin(b.t * 3 + i) * 8;
      ctx.beginPath(); ctx.moveTo(x, 60); ctx.quadraticCurveTo(x + sw, 110, x - 10, 140); ctx.stroke();
      ctx.strokeStyle = C('#e8f4f8'); ctx.lineWidth = 5; ctx.stroke();
    }
    // Haare (Eisspitzen)
    ctx.fillStyle = C('#cfe8f0'); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) { const an = Math.PI + 0.3 + i / 6 * (Math.PI - 0.6); ctx.beginPath(); ctx.moveTo(Math.cos(an - 0.15) * 80, Math.sin(an - 0.15) * 80); ctx.lineTo(Math.cos(an) * 125, Math.sin(an) * 125); ctx.lineTo(Math.cos(an + 0.15) * 80, Math.sin(an + 0.15) * 80); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ell(0, 0, 92, 90, '#c8d8e0', 6);
    // Pausbacken beim Pusten
    const cheek = blowing ? 24 : 14;
    ell(-55, 25, cheek + 6, cheek, '#e8b0b0', 3); ell(45, 25, cheek + 6, cheek, '#e8b0b0', 3);
    if (b.dead) { xEye(-28, -22, 12); xEye(26, -22, 12); }
    else {
      pieEye(-28, -22, 14, 20, -5, 2); pieEye(26, -22, 14, 20, -5, 2);
      ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-50, -55); ctx.lineTo(-12, -46); ctx.moveTo(48, -55); ctx.lineTo(10, -46); ctx.stroke();
    }
    ell(-62, 35, blowing ? 12 : 8, blowing ? 14 : 6, '#5a1414', 3);
    ctx.restore();
    // Windlinien, wenn er pustet
    if (blowing) {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const y = 120 + (i * 47) % 330, x = a.dir < 0 ? W - ((T * 700 + i * 140) % (W + 100)) : ((T * 700 + i * 140) % (W + 100)) - 100;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 70, y); ctx.stroke();
      }
    }
  }
});

// ======================================================================
// 13) GESPENST GUSTAV – wird unsichtbar!
// ======================================================================
BOSSES.push({
  name: 'Gespenst Gustav', sub: 'Buuuh! Der Spuk vom Dachboden', hp: 720, par: 105, bg: 13, root: 233.08,
  init(b) { b.x = 740; b.y = GROUND - 200; b.r = 85; b.a = { alpha: 1, st: 'vis', stT: 4.5, ball: 1.2, ballN: 0, book: 1 }; },
  update(b, dt) {
    const a = b.a; a.stT -= dt;
    if (a.st === 'vis') {
      a.alpha = Math.min(1, a.alpha + dt * 3);
      b.y += Math.sin(b.t * 2) * 20 * dt;
      a.ball -= dt;
      if (a.ball <= 0) {
        a.ball = b.phase === 1 ? 1.3 : 1.6; a.ballN++;
        const an = Math.atan2(player.y - 35 - b.y, player.x - b.x);
        eShots.push({ kind: 'ghostball', x: b.x - 40, y: b.y, vx: Math.cos(an) * 230, vy: Math.sin(an) * 230, r: 14, home: true, life: 4.5, pink: a.ballN % 3 === 0 });
        tone(600, 0.25, 'sine', 0.06, 0, 0.5);
      }
      if (a.stT <= 0) { a.st = 'fade'; a.stT = 0.6; tone(400, 0.6, 'sine', 0.08, 0, 0.3); }
    } else if (a.st === 'fade') {
      a.alpha = Math.max(0, a.stT / 0.6);
      if (a.stT <= 0) { a.st = 'hidden'; a.stT = 0.7; }
    } else if (a.st === 'hidden') {
      a.alpha = 0;
      if (a.stT <= 0) {
        // neuer Platz, nicht zu nah an Funzel
        for (let i = 0; i < 20; i++) { b.x = rnd(160, 820); b.y = rnd(GROUND - 330, GROUND - 160); if (Math.abs(b.x - player.x) > 230) break; }
        a.st = 'appear'; a.stT = 0.6;
      }
    } else if (a.st === 'appear') {
      a.alpha = 1 - Math.max(0, a.stT / 0.6);
      if (a.stT <= 0) {
        a.st = 'vis'; a.stT = [0, 5, 3.6, 3.6][b.phase];
        if (b.phase >= 2) {
          const n = 10, off = rnd(0, TAU);
          for (let i = 0; i < n; i++) { const an = off + i / n * TAU; eShots.push({ kind: 'ghostball', x: b.x, y: b.y, vx: Math.cos(an) * 220, vy: Math.sin(an) * 220, r: 12, life: 4, pink: i % 5 === 0 }); }
        }
      }
    }
    if (b.phase === 3) {
      a.book -= dt;
      if (a.book <= 0) {
        a.book = 0.85; const left = Math.random() < 0.5;
        eShots.push({ kind: 'book', x: left ? -20 : W + 20, y: rnd(GROUND - 200, GROUND - 25), vx: left ? 300 : -300, vy: 0, r: 15, noGround: true, col: ['#8a3a2a', '#2a5a8a', '#4a7a3a'][Math.floor(rnd(0, 3))] });
      }
    }
    b.hit = a.alpha > 0.5 ? [{ x: b.x, y: b.y, r: 80 }] : [];
  },
  draw(b) {
    const a = b.a;
    ctx.save(); ctx.translate(b.x, b.y); ctx.globalAlpha = Math.max(0.05, a.alpha);
    // Laken mit welligem Saum
    ctx.beginPath(); ctx.moveTo(-85, 0); ctx.arc(0, 0, 85, Math.PI, 0);
    ctx.lineTo(85, 80);
    for (let i = 0; i <= 6; i++) ctx.lineTo(85 - i * 170 / 6, 80 + (i % 2 ? -18 : 12) + Math.sin(b.t * 6 + i) * 6);
    ctx.closePath(); ctx.fillStyle = C('#f4f6fa'); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    // Ärmchen
    const w = Math.sin(b.t * 4) * 10;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 70, 10); ctx.quadraticCurveTo(s * 120, w, s * 115, -30 + w); ctx.quadraticCurveTo(s * 100, 0, s * 70, 30); ctx.closePath(); ctx.fillStyle = C('#f4f6fa'); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); }
    if (b.dead) { xEye(-25, -20, 12); xEye(25, -20, 12); }
    else { pieEye(-25, -20, 15, 22, -4, 3); pieEye(25, -20, 15, 22, -4, 3); }
    ell(0, 30, 18, b.phase >= 2 ? 22 : 14, '#3a2a3a', 3);
    // Kette um den Hals
    ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(-50 + i * 20, 58 + Math.sin(i) * 3, 8, 5, 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
});

// ======================================================================
// 14) KÜRBIS KUNO
// ======================================================================
BOSSES.push({
  name: 'Kürbis Kuno', sub: 'Die Vogelscheuche mit Grips', hp: 760, par: 105, bg: 14, root: 196,
  init(b) { b.x = 780; b.y = GROUND - 150; b.r = 85; b.a = { seed: 1.2, seedN: 0, pump: 3, vine: 1.5, crow: 1, crowN: 0 }; },
  update(b, dt) {
    const a = b.a;
    b.x = 780 + Math.sin(b.t * 1.2) * 15;
    if (b.phase <= 2) {
      a.seed -= dt;
      if (a.seed <= 0) {
        a.seed = b.phase === 1 ? 1.4 : 2; a.seedN++;
        const sx = b.x - 50, sy = b.y - 60, an = Math.atan2(player.y - 35 - sy, player.x - sx);
        for (const d of [-0.3, -0.15, 0, 0.15, 0.3]) eShots.push({ kind: 'seed', x: sx, y: sy, vx: Math.cos(an + d) * 380, vy: Math.sin(an + d) * 380, r: 7, pink: d === 0 && a.seedN % 3 === 0 });
        SFX.pew();
      }
    }
    if (b.phase === 1) {
      a.pump -= dt;
      if (a.pump <= 0) { a.pump = 3.2; eShots.push({ kind: 'pumpkin', x: b.x - 60, y: GROUND - 20, vx: -300, r: 20, solid: true }); }
    }
    if (b.phase >= 2) {
      a.vine -= dt;
      if (a.vine <= 0) { a.vine = b.phase === 2 ? 1.6 : 2.4; eShots.push({ kind: 'vine', x: clamp(player.x, 30, W - 200), warn: 0.75, h: 150, w: 40, solid: true, harmless: true, dust: '#6a5a3a' }); }
    }
    if (b.phase === 3) {
      a.crow -= dt;
      if (a.crow <= 0) {
        a.crow = 0.8; a.crowN++;
        const y0 = rnd(GROUND - 280, GROUND - 50);
        eShots.push({ kind: 'crow', x: W + 20, y: y0, y0, vx: -rnd(230, 320), wa: 30, wf: 5, r: 14, pink: a.crowN % 4 === 0 });
      }
    }
    b.hit = [{ x: b.x, y: b.y - 60, r: 62 }, { x: b.x, y: b.y + 50, r: 55 }];
  },
  draw(b) {
    ctx.save(); ctx.translate(b.x, b.y);
    // Pfahl + Querstange
    ctx.fillStyle = '#7a5530'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.fillRect(-10, -10, 20, 160); ctx.strokeRect(-10, -10, 20, 160);
    ctx.fillRect(-130, 0, 260, 16); ctx.strokeRect(-130, 0, 260, 16);
    // Hemd
    ctx.beginPath(); ctx.moveTo(-120, -5); ctx.lineTo(120, -5); ctx.lineTo(120, 30); ctx.lineTo(55, 30); ctx.lineTo(60, 110); ctx.lineTo(-60, 110); ctx.lineTo(-55, 30); ctx.lineTo(-120, 30); ctx.closePath();
    ctx.fillStyle = C('#6a4a8a'); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C('#c8a040'); ctx.fillRect(-30, 50, 30, 26); ctx.strokeRect(-30, 50, 30, 26);
    // Stroh-Hände
    ctx.strokeStyle = '#e0c060'; ctx.lineWidth = 3;
    for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(s * 120, 12); ctx.lineTo(s * (140 + Math.abs(i) * 3), 12 + i * 7 + Math.sin(b.t * 6 + i) * 2); ctx.stroke(); }
    // Kürbiskopf
    ell(0, -60, 72, 62, '#e07a2a', 5);
    ctx.strokeStyle = '#a04a10'; ctx.lineWidth = 3;
    for (const rx of [25, 50]) { ctx.beginPath(); ctx.ellipse(0, -60, rx, 61, 0, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#4e7530'; ctx.fillRect(-6, -136, 12, 18); ctx.strokeStyle = INK; ctx.strokeRect(-6, -136, 12, 18);
    ell(18, -126, 16, 7, '#6a9a40', 2.5, -0.4);
    // geschnitztes, leuchtendes Gesicht
    const glow = 0.7 + Math.sin(b.t * 8) * 0.2;
    ctx.fillStyle = b.dead ? INK : `rgba(255,${200 + glow * 40},80,1)`;
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 12, -66); ctx.lineTo(s * 40, -66); ctx.lineTo(s * 26, b.phase >= 2 ? -98 : -90); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(-25, -30); ctx.lineTo(-12, -40); ctx.lineTo(0, -28); ctx.lineTo(12, -40); ctx.lineTo(25, -30); ctx.lineTo(40, -40); ctx.quadraticCurveTo(0, -5, -40, -40);
    ctx.fill(); ctx.stroke();
    if (b.dead) { xEye(-26, -76, 9); xEye(26, -76, 9); }
    // Hut
    ctx.beginPath(); ctx.moveTo(-75, -108); ctx.lineTo(75, -108); ctx.lineTo(30, -118); ctx.lineTo(10, -175); ctx.lineTo(-30, -118); ctx.closePath();
    ctx.fillStyle = C('#5a4a3a'); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }
});

// ======================================================================
// 15) SPINNE SPINDELBEIN
// ======================================================================
BOSSES.push({
  name: 'Spinne Spindelbein', sub: 'Sie hängt am seidenen Faden', hp: 780, par: 110, bg: 15, root: 185,
  init(b) { b.x = 700; b.y = 180; b.r = 75; b.a = { st: 'hang', drop: 3.5, web: 1.2, webN: 0, tx: 700, baby: 2, wall: 3, stT: 0 }; },
  update(b, dt) {
    const a = b.a; a.stT -= dt;
    if (a.st === 'hang') {
      b.y += (180 - b.y) * Math.min(1, dt * 3);
      if (Math.abs(b.x - a.tx) < 10) a.tx = rnd(220, 820);
      b.x += Math.sign(a.tx - b.x) * 120 * dt;
      a.web -= dt;
      if (a.web <= 0) {
        a.web = b.phase === 1 ? 1.4 : 1.9; a.webN++;
        const an = Math.atan2(player.y - 35 - b.y, player.x - b.x);
        for (const d of [-0.22, 0, 0.22]) eShots.push({ kind: 'webball', x: b.x, y: b.y + 40, vx: Math.cos(an + d) * 320, vy: Math.sin(an + d) * 320, r: 11, pink: d === 0 && a.webN % 3 === 0 });
        SFX.pew();
      }
      a.drop -= dt;
      if (a.drop <= 0) { a.st = 'aim'; a.stT = 0.7; a.drop = [0, 4, 3.4, 3.8][b.phase]; }
    } else if (a.st === 'aim') {
      b.x += clamp(player.x - b.x, -700 * dt, 700 * dt);
      if (a.stT <= 0) { a.st = 'fall'; SFX.whoosh(); }
    } else if (a.st === 'fall') {
      b.y += 1300 * dt;
      if (b.y >= GROUND - 85) { b.y = GROUND - 85; a.st = 'bottom'; a.stT = 0.5; shake = 12; SFX.thud(); puff(b.x, GROUND, 8, 16); }
    } else if (a.st === 'bottom') {
      if (a.stT <= 0) a.st = 'climb';
    } else if (a.st === 'climb') {
      b.y -= 420 * dt;
      if (b.y <= 180) { b.y = 180; a.st = 'hang'; }
    }
    if (b.phase === 2) {
      a.baby -= dt;
      if (a.baby <= 0) { a.baby = 2; const x = rnd(60, W - 60); eShots.push({ kind: 'spiderling', x, y: -10, r: 12, dir: x < player.x ? 1 : -1, solid: true }); }
    }
    if (b.phase === 3) {
      a.wall -= dt;
      if (a.wall <= 0) {
        a.wall = 3.2;
        if (Math.random() < 0.5) {
          // Lücke unten: einfach stehen bleiben (nicht springen!)
          eShots.push({ kind: 'webwall', x: W + 30, vx: -270, y0: 0, h: GROUND - 92, solid: true });
        } else {
          // Lücke in der Mitte: im richtigen Moment springen!
          eShots.push({ kind: 'webwall', x: W + 30, vx: -270, y0: 0, h: GROUND - 300, solid: true });
          eShots.push({ kind: 'webwall', x: W + 30, vx: -270, y0: GROUND - 105, h: 105, solid: true });
        }
      }
    }
    b.hit = [{ x: b.x, y: b.y, r: 75 }];
  },
  draw(b) {
    const a = b.a;
    // Faden
    ctx.strokeStyle = 'rgba(240,235,220,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x, 0); ctx.lineTo(b.x, b.y - 70); ctx.stroke();
    if (a.st === 'aim') { ctx.strokeStyle = `rgba(220,40,40,${0.6 + 0.3 * Math.sin(b.t * 30)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(b.x, GROUND - 2, 60, 10, 0, 0, TAU); ctx.stroke(); }
    ctx.save(); ctx.translate(b.x, b.y);
    // 8 Beine
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const k = Math.sin(b.t * 6 + i + (s > 0 ? 1 : 0)) * 8, ky = -30 + i * 20;
      hose([s * 50, ky * 0.5, s * (100 + i * 6), ky - 40 + k, s * (115 + i * 8), ky + 50], 7, '#3a2a40');
    }
    ell(0, 30, 62, 55, '#3a2a40', 5);
    ell(0, 30, 30, 25, '#c0282d', 0);
    ell(0, -30, 52, 46, '#4a3450', 5);
    // Schleife oben
    ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(-22, -86); ctx.lineTo(-22, -62); ctx.closePath(); ctx.moveTo(0, -72); ctx.lineTo(22, -86); ctx.lineTo(22, -62); ctx.closePath();
    ctx.fillStyle = C('#ff7fb0'); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    if (b.dead) { xEye(-18, -35, 11); xEye(18, -35, 11); }
    else {
      pieEye(-18, -35, 13, 18, -2, 3); pieEye(18, -35, 13, 18, -2, 3);
      for (const [x, y] of [[-36, -52], [36, -52], [-30, -10], [30, -10]]) ell(x, y, 4, 4, '#e8e0f0', 1.5);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 26, -66); ctx.lineTo(s * 34, -60); ctx.stroke(); }
    }
    // Giftzähne
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 6, -10); ctx.lineTo(s * 14, 8); ctx.lineTo(s * 18, -10); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
});
