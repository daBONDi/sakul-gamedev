'use strict';
// =====================================================================
//  TITELBILD, VORGESCHICHTE und ENDE
// =====================================================================

// ---------------------------------------------------------------- Die Geschichte
const STORY = [
  { scene: 'town', text: 'Es war einmal die fröhliche Stadt Glimmerhausen. Dort leuchtete jede Lampe hell und warm – Tag und Nacht.' },
  { scene: 'graf', text: 'Doch eines Nachts kam der böse Graf Finsterling. Er hasst Licht über alles!' },
  { scene: 'steal', text: 'Mit seinem riesigen Lösch-Hut stahl er die 15 Lichtfunken der Stadt und versteckte sie bei seinen Helfern – verteilt auf 4 Welten!' },
  { scene: 'dark', text: 'Glimmerhausen wurde stockdunkel. Nur eine einzige kleine Glühbirne leuchtete noch …' },
  { scene: 'hero', text: '… FUNZEL! „Ich hole uns das Licht zurück!“ Reise durch die 4 Welten, besiege die Helfer, sammle die Lichtfunken – und dann ab ins Schloss von Graf Finsterling!' }
];
const ENDING = [
  { scene: 'end1', text: 'Graf Finsterling ist besiegt! Sein Lösch-Hut ist kaputt – er kann nie wieder Licht stehlen.' },
  { scene: 'end2', text: 'Alle Lichtfunken fliegen zurück nach Glimmerhausen. Die ganze Stadt leuchtet wieder und feiert ihren Helden!' },
  { scene: 'end3', text: 'Und sogar die Bosse haben gemerkt: Mit Licht macht alles viel mehr Spaß. ENDE' }
];

let story = null, storyPv = null;
function startStory(slides, done) {
  if (!storyPv) storyPv = BOSSES.map((B, i) => makePreview(i));
  story = { slides, i: 0, t: 0, done };
  state = 'story'; stateT = 0; fx = [];
  musicPlaying = true; musicRoot = 174.61; musicStep = 0;
}
function storyNext() {
  const s = story.slides[story.i];
  if (story.t * 40 < s.text.length) { story.t = 999; return; } // erst den ganzen Text zeigen
  story.i++; story.t = 0; stateT = 0; SFX.select();
  if (story.i >= story.slides.length) storyEnd();
}
function storyEnd() { const cb = story.done; story = null; cb(); }
function storyUpdate(dt) {
  story.t += dt; stateT += dt;
  for (const pv of storyPv) pv.t += dt;
  if (pressed['Escape']) { storyEnd(); return; }
  if (stateT > 0.3 && (hit('ok') || pressed['Mouse0'])) storyNext();
}

// ---- kleine Zeichen-Helfer für die Bilder
function funzelAt(x, y, s, face = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  drawPlayer({ x: 0, y: 0, face, on: true, vx: 0, vy: 0, dashT: 0, parryT: 0, shootAnim: 0, inv: 0, duck: false }, true);
  ctx.restore();
}
function nightSky(top = '#1e2238', bottom = '#4a3a50') {
  const g = ctx.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 400);
  ctx.fillStyle = '#fff8d8';
  for (let i = 0; i < 40; i++) { const x = (i * 137) % W, y = (i * 59) % 220, s = 1 + (i % 3); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 2 + i); ctx.fillRect(x, y, s, s); }
  ctx.globalAlpha = 1;
}
function rowOfHouses(litK) {
  for (let i = 0; i < 7; i++) drawHouse(70 + i * 140, 360 + (i % 2) * 12, i, i / 7 < litK);
  ctx.fillStyle = '#5a4a3a'; ctx.fillRect(0, 380, W, 20);
}
function rays(col) {
  ctx.fillStyle = '#6b3e22'; ctx.fillRect(0, 0, W, 400);
  ctx.save(); ctx.translate(W / 2, 260); ctx.rotate(T * 0.15); ctx.fillStyle = col;
  for (let i = 0; i < 18; i++) { ctx.rotate(TAU / 18); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-50, -800); ctx.lineTo(50, -800); ctx.fill(); }
  ctx.restore();
}
function glowAt(x, y, r, a = 0.6) {
  const g = ctx.createRadialGradient(x, y, 5, x, y, r);
  g.addColorStop(0, `rgba(255,240,160,${a})`); g.addColorStop(1, 'rgba(255,240,160,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function spark(x, y, s = 1) {
  glowAt(x, y, 26 * s, 0.7);
  ctx.beginPath();
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + T * 2, r = (k % 2 ? 5 : 13) * s; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath(); ctx.fillStyle = '#ffe066'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
}

const SCENES = {
  town() {
    nightSky('#3a3a5a', '#c08a5a'); ell(820, 80, 40, 40, '#fff3c0', 3);
    rowOfHouses(1);
    for (const x of [140, 480, 820]) drawLamp(x, 395, 1);
    funzelAt(330, 392, 1.4);
  },
  graf() {
    nightSky(); rowOfHouses(0.4);
    glowAt(480, 230, 300, 0.15);
    drawBossAt(6, storyPv[6], 620, 210, 0.85);
    funzelAt(200, 392, 1.3);
    text('!', 200, 250, 50, '#ffe28a');
  },
  steal() {
    nightSky('#141628', '#2a2236'); rowOfHouses(0);
    drawBossAt(FINAL, storyPv[FINAL], 130, 200, 0.55);
    LIGHT_IDS.forEach((id, i) => {
      const tx = 300 + (i % 8) * 88 + (i >= 8 ? 44 : 0), ty = i < 8 ? 150 : 290;
      const k = clamp((story.t - i * 0.12) / 1.1, 0, 1);
      const x = 130 + (tx - 130) * k, y = 60 + (ty - 60) * k - Math.sin(k * Math.PI) * 80;
      drawBossAt(id, storyPv[id], tx, ty, 0.17 * (PV_SCALE[id] || 1));
      spark(x, y - (k >= 1 ? 50 : 0), 0.6);
    });
  },
  dark() {
    ctx.fillStyle = '#07050c'; ctx.fillRect(0, 0, W, 400);
    glowAt(480, 320, 220, 0.55);
    funzelAt(480, 392, 1.6);
  },
  hero() {
    rays('rgba(255,220,150,0.1)');
    glowAt(480, 230, 260, 0.4);
    funzelAt(480, 390, 2.6);
    text('FUNZEL', 480, 60, 64, '#ffe28a', 'center', 10);
  },
  end1() {
    BG_EXTRA[6]();
    storyPv[6].dead = true; storyPv[6].a.hatOff = 9;
    drawBossAt(6, storyPv[6], 640, 230, 0.8);
    // Kaputter Hut
    ctx.save(); ctx.translate(820, 360); ctx.rotate(0.6);
    ctx.beginPath(); ctx.moveTo(-40, 30); ctx.lineTo(0, -60); ctx.lineTo(10, -10); ctx.lineTo(-5, 0); ctx.lineTo(40, 30); ctx.closePath();
    ctx.fillStyle = '#2a1a30'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 6; i++) spark(600 + Math.cos(T * 2 + i) * 160, 140 + Math.sin(T * 2 + i) * 60, 0.9);
    funzelAt(240, 392, 1.4);
  },
  end2() {
    nightSky('#3a3a6a', '#c89a6a');
    // Feuerwerk
    for (let i = 0; i < 4; i++) {
      const ft = (T * 0.8 + i * 0.37) % 1.5, cx = 140 + i * 230, cy = 80 + (i % 2) * 50;
      if (ft < 1) {
        ctx.globalAlpha = 1 - ft;
        for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.fillStyle = ['#ffe066', '#ff8fc0', '#9fe08a', '#8fd0ff'][i]; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * ft * 70, cy + Math.sin(a) * ft * 70, 4, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1;
      }
    }
    rowOfHouses(1);
    for (const x of [140, 480, 820]) drawLamp(x, 395, 1);
    funzelAt(330, 392 - Math.abs(Math.sin(T * 5)) * 20, 1.4);
  },
  end3() {
    rays('rgba(255,220,150,0.1)');
    LIGHT_IDS.forEach((id, i) => { storyPv[id].dead = false; drawBossAt(id, storyPv[id], 70 + (i % 8) * 117 + (i >= 8 ? 58 : 0), (i < 8 ? 300 : 375) + Math.sin(T * 4 + i) * 5, 0.15 * (PV_SCALE[id] || 1)); });
    funzelAt(480, 230 - Math.abs(Math.sin(T * 4)) * 15, 1.6);
    text('ENDE', 480, 60, 64, '#ffe28a', 'center', 10);
  }
};

function drawStory() {
  const s = story.slides[story.i];
  SCENES[s.scene]();
  panel(30, 400, 900, 128);
  const shown = s.text.slice(0, Math.floor(story.t * 40));
  ctx.font = '22px Georgia'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  wrapText(shown, 840).forEach((ln, i) => ctx.fillText(ln, 60, 432 + i * 30));
  ctx.font = 'italic 14px Georgia'; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(26,16,8,0.7)';
  ctx.fillText(`${story.i + 1}/${story.slides.length}   Enter / Klick = weiter · Esc = überspringen`, 910, 512);
}

// ---------------------------------------------------------------- Titelbild
let titleSel = 0, newConfirm = 0, titlePv = null;
function titleButtons() {
  return [
    { label: save.story ? 'WEITERSPIELEN' : 'SPIELEN', act: titlePlay },
    { label: 'Vorgeschichte ansehen', act: () => startStory(STORY, goMap) },
    { label: `Modus: ${easy ? 'LEICHT (6 Leben)' : 'NORMAL (3 Leben)'}`, act: () => { easy = !easy; player = makePlayer(); } },
    { label: newConfirm > 0 ? 'Wirklich alles neu? Nochmal!' : 'Neues Spiel', act: titleNew }
  ];
}
function titlePlay() {
  if (!save.story) startStory(STORY, () => { save.story = true; persist(); goMap(); });
  else goMap();
}
function titleNew() {
  if (newConfirm <= 0) { newConfirm = 3; return; }
  newConfirm = 0;
  save = newSave(); persist(); player = makePlayer();
  mapP.x = TOWN.x; mapP.y = TOWN.y + 70;
  titlePlay();
}
const BTN_Y = i => 215 + i * 58;
function titleUpdate(dt) {
  stateT += dt; newConfirm -= dt;
  if (!titlePv) titlePv = BOSSES.map((B, i) => makePreview(i));
  for (const pv of titlePv) pv.t += dt;
  const btns = titleButtons();
  if (pressed['KeyW'] || pressed['ArrowUp']) { titleSel = (titleSel + btns.length - 1) % btns.length; SFX.select(); }
  if (pressed['KeyS'] || pressed['ArrowDown']) { titleSel = (titleSel + 1) % btns.length; SFX.select(); }
  if (pressed['KeyE']) { easy = !easy; player = makePlayer(); SFX.select(); }
  if (pressed['KeyM']) musicOn = !musicOn;
  if (pressed['Enter'] || pressed['NumpadEnter'] || pressed['Space'] || padPressed.ok) { SFX.select(); btns[titleSel].act(); }
}
function titleClick(mx, my) {
  const btns = titleButtons();
  for (let i = 0; i < btns.length; i++) {
    if (Math.abs(mx - W / 2) < 170 && Math.abs(my - BTN_Y(i)) < 24) { titleSel = i; SFX.select(); btns[i].act(); return; }
  }
}
function drawTitle() {
  if (!titlePv) titlePv = BOSSES.map((B, i) => makePreview(i));
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6b3e22'); g.addColorStop(1, '#3a2012');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, 90); ctx.rotate(T * 0.1); ctx.fillStyle = 'rgba(255,220,150,0.07)';
  for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -700); ctx.lineTo(40, -700); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.translate(W / 2, 66); ctx.rotate(Math.sin(T * 3) * 0.03); text('FUNZEL', 0, 0, 76, '#ffe28a', 'center', 10); ctx.restore();
  text('~ Die große Boss-Parade ~', W / 2, 126, 26, '#f3e6c4');
  // Funzel links, Graf Finsterling rechts
  glowAt(150, 330, 160, 0.35);
  funzelAt(150, 430, 2.4);
  drawBossAt(6, titlePv[6], 815, 300, 0.62);
  // Knöpfe
  const btns = titleButtons();
  btns.forEach((b, i) => {
    const y = BTN_Y(i), s = titleSel === i;
    ctx.save(); ctx.translate(W / 2, y);
    if (s) { ctx.rotate(Math.sin(T * 5) * 0.015); ctx.scale(1.06, 1.06); }
    ctx.beginPath(); ctx.roundRect(-170, -23, 340, 46, 12);
    ctx.fillStyle = s ? '#f3e6c4' : '#cdb48a'; ctx.fill(); ctx.lineWidth = s ? 5 : 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.font = `bold ${i === 0 ? 22 : 18}px Georgia`; ctx.fillStyle = i === 3 && newConfirm > 0 ? '#c0282d' : INK;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.label, 0, 1);
    ctx.restore();
  });
  // kleine Boss-Parade unten
  LIGHT_IDS.forEach((id, i) => drawBossAt(id, titlePv[id], 200 + i * 40, 478 + Math.sin(T * 4 + i) * 4, 0.085 * (PV_SCALE[id] || 1)));
  ctx.font = '15px Georgia'; ctx.fillStyle = '#f3e6c4'; ctx.textAlign = 'center';
  ctx.fillText(`Lichtfunken: ${beatenCount()} / 15   ·   Münzen: ${save.coins}   ·   W/S + Enter oder Maus   ·   M = Musik ${musicOn ? 'an' : 'aus'}`, W / 2, 527);
}
