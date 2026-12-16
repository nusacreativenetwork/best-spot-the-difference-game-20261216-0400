// Twin Observatory — Spot the Difference.
// Engine, HUD, title trail, overlays, input, screenshot staging and the
// headless autotest. Scene painting lives in the scene-*.js modules.

import { HUNTS, totalDifferenceCount } from './levels.js';
import {
  PANEL_WIDTH, PANEL_HEIGHT, seededRandom, paintGlow, fillCircle,
  fillRoundedRect, strokeRoundedRect, paintLine, paintStar, paintLabel,
} from './draw-helpers.js';
import { paintObservatoryScene } from './scene-observatory.js';
import { paintGlasshouseScene } from './scene-glasshouse.js';
import { paintStationScene } from './scene-station.js';
import { paintClockworkScene } from './scene-clockwork.js';
import { paintOasisScene } from './scene-oasis.js';
import { paintOrchardScene } from './scene-orchard.js';
import { drawMagnifierLens } from './magnifier-lens.js';
import { ObservatoryAudio } from './audio-synth.js';

const VIEW_WIDTH = 1280;
const VIEW_HEIGHT = 720;
const LEFT_PANEL = { x: 24, y: 108 };
const RIGHT_PANEL = { x: 660, y: 108 };
const WRONG_CLICK_PENALTY_SECONDS = 8;
const HINT_POINT_COST = 150;
const SAVE_KEY = 'twin-observatory-save-v1';

const SCENE_PAINTERS = {
  observatory: paintObservatoryScene,
  glasshouse: paintGlasshouseScene,
  station: paintStationScene,
  clockwork: paintClockworkScene,
  oasis: paintOasisScene,
  orchard: paintOrchardScene,
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;
const statusLine = document.getElementById('status');
const audio = new ObservatoryAudio();

const query = new URLSearchParams(window.location.search);
const shotName = query.get('shot');
const autotestMode = query.get('autotest') === '1';
const stagedMode = Boolean(shotName) || autotestMode;

// ---------------------------------------------------------------- save data
function loadSave() {
  const fallback = { unlocked: 1, bestScores: {}, stars: {}, muted: false };
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

const save = loadSave();
audio.setMuted(save.muted);

function persistSave() {
  if (stagedMode) return;
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Storage may be unavailable; the game still plays.
  }
}

// ---------------------------------------------------------------- game state
const state = {
  screen: 'title', // title | playing | paused | complete | fail
  huntIndex: 0,
  foundIds: new Set(),
  foundAtMs: new Map(),
  wrongMarks: [],
  hint: null,
  hintsLeft: 0,
  hintsUsed: 0,
  wrongCount: 0,
  score: 0,
  combo: 0,
  bestCombo: 0,
  timeLeft: 0,
  timeBonus: 0,
  starsEarned: 0,
  message: '',
  messageTone: 'info',
  shakeUntilMs: 0,
  particles: [],
  floatingTexts: [],
  lensOn: false,
  pointer: { x: 640, y: 360, inside: false },
  crosshair: { active: false, side: 'left', x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2 },
  lastWholeSecond: -1,
  frozen: stagedMode,
};

let clickTargets = [];
const panelCanvases = {
  left: document.createElement('canvas'),
  right: document.createElement('canvas'),
};
panelCanvases.left.width = PANEL_WIDTH;
panelCanvases.left.height = PANEL_HEIGHT;
panelCanvases.right.width = PANEL_WIDTH;
panelCanvases.right.height = PANEL_HEIGHT;
const thumbnailCache = new Map();

function currentHunt() {
  return HUNTS[state.huntIndex];
}

function remainingCount() {
  return currentHunt().differences.length - state.foundIds.size;
}

function setMessage(text, tone = 'info') {
  state.message = text;
  state.messageTone = tone;
  statusLine.textContent = text;
}

// ---------------------------------------------------------------- hunt flow
function startHunt(huntIndex) {
  const hunt = HUNTS[huntIndex];
  state.huntIndex = huntIndex;
  state.screen = 'playing';
  state.foundIds = new Set();
  state.foundAtMs = new Map();
  state.wrongMarks = [];
  state.hint = null;
  state.hintsLeft = hunt.hintCount;
  state.hintsUsed = 0;
  state.wrongCount = 0;
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.timeLeft = hunt.timeLimitSeconds;
  state.timeBonus = 0;
  state.starsEarned = 0;
  state.particles = [];
  state.floatingTexts = [];
  state.lastWholeSecond = -1;
  state.crosshair.active = false;
  setMessage(`Hunt ${huntIndex + 1}: ${hunt.title} — find ${hunt.differences.length} differences. Click either picture.`);
  audio.ensureStarted();
  audio.startMusic();
}

function completeHunt() {
  const hunt = currentHunt();
  state.timeBonus = Math.ceil(state.timeLeft) * 10;
  state.score += state.timeBonus;
  const timeFraction = state.timeLeft / hunt.timeLimitSeconds;
  state.starsEarned = 1;
  if (state.wrongCount <= 2 && state.hintsUsed <= 1) state.starsEarned = 2;
  if (state.wrongCount === 0 && state.hintsUsed === 0 && timeFraction > 0.25) state.starsEarned = 3;
  save.unlocked = Math.max(save.unlocked, Math.min(HUNTS.length, state.huntIndex + 2));
  if (!save.bestScores[hunt.id] || state.score > save.bestScores[hunt.id]) {
    save.bestScores[hunt.id] = state.score;
  }
  save.stars[hunt.id] = Math.max(save.stars[hunt.id] || 0, state.starsEarned);
  persistSave();
  state.screen = 'complete';
  setMessage(`Hunt complete! ${hunt.title} solved with ${Math.ceil(state.timeLeft)} seconds to spare.`);
  audio.playCompleteFanfare();
}

function failHunt() {
  state.timeLeft = 0;
  state.screen = 'fail';
  setMessage(`Time up on ${currentHunt().title}. ${remainingCount()} differences stayed hidden.`, 'bad');
  audio.playFailTone();
}

function spawnFoundSparkles(side, diff) {
  const origin = side === 'left' ? LEFT_PANEL : RIGHT_PANEL;
  const random = seededRandom(diff.x * 7 + diff.y);
  for (let i = 0; i < 22; i += 1) {
    const angle = random() * Math.PI * 2;
    const speed = 40 + random() * 130;
    state.particles.push({
      x: origin.x + diff.x,
      y: origin.y + diff.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      bornMs: performance.now(),
      lifeMs: 650 + random() * 450,
      color: ['#ffd76a', '#fff3c8', '#6ee7ff'][i % 3],
    });
  }
}

/**
 * The one true marking path: mouse clicks, touch, the keyboard crosshair,
 * screenshot staging and the autotest all resolve through here.
 */
function tryMark(side, localX, localY) {
  if (state.screen !== 'playing') return 'ignored';
  const hunt = currentHunt();
  let nearest = null;
  let nearestDistance = Infinity;
  for (const diff of hunt.differences) {
    const distance = Math.hypot(localX - diff.x, localY - diff.y);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = diff;
    }
  }
  if (nearest && nearestDistance <= nearest.radius + 8) {
    if (state.foundIds.has(nearest.id)) {
      setMessage(`Already found: ${nearest.label}.`);
      return 'already';
    }
    state.foundIds.add(nearest.id);
    state.foundAtMs.set(nearest.id, performance.now());
    if (state.hint && state.hint.id === nearest.id) state.hint = null;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = 100 + 50 * (state.combo - 1);
    state.score += points;
    spawnFoundSparkles(side, nearest);
    const origin = side === 'left' ? LEFT_PANEL : RIGHT_PANEL;
    state.floatingTexts.push({
      x: origin.x + nearest.x, y: origin.y + nearest.y - 34,
      text: `+${points}`, bornMs: performance.now(),
    });
    audio.playFoundChime(state.combo);
    if (remainingCount() === 0) {
      completeHunt();
    } else {
      setMessage(`Found — ${nearest.label} · +${points} · combo ×${state.combo}`, 'good');
    }
    return 'found';
  }
  // Wrong click: time penalty, combo break, red X, shake, thud.
  state.wrongCount += 1;
  state.combo = 0;
  state.timeLeft -= WRONG_CLICK_PENALTY_SECONDS;
  state.wrongMarks.push({ side, x: localX, y: localY, untilMs: performance.now() + 1400 });
  state.shakeUntilMs = performance.now() + 320;
  audio.playWrongThud();
  setMessage(`Not a difference — minus ${WRONG_CLICK_PENALTY_SECONDS} seconds, combo broken.`, 'bad');
  if (state.timeLeft <= 0) failHunt();
  return 'wrong';
}

function useHint() {
  if (state.screen !== 'playing') return false;
  if (state.hintsLeft <= 0) {
    setMessage('No hints left in this hunt — trust the lens.', 'bad');
    return false;
  }
  const unfound = currentHunt().differences.filter((diff) => !state.foundIds.has(diff.id));
  if (unfound.length === 0) return false;
  const target = unfound[0];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_POINT_COST);
  state.hint = { id: target.id, untilMs: performance.now() + 3000 };
  audio.playHintSparkle();
  setMessage(`Hint: watch the pulsing ring (−${HINT_POINT_COST} pts). ${state.hintsLeft} hints left.`);
  return true;
}

function toggleLens() {
  state.lensOn = !state.lensOn;
  setMessage(state.lensOn
    ? 'Magnifier lens on — move over a picture to zoom 2×. Press L to put it away.'
    : 'Magnifier lens put away.');
  audio.playButtonClick();
  return state.lensOn;
}

function togglePause() {
  if (state.screen === 'playing') {
    state.screen = 'paused';
    setMessage('Paused.');
  } else if (state.screen === 'paused') {
    state.screen = 'playing';
    setMessage('Back to the hunt.');
  }
  audio.playButtonClick();
}

function toggleMute() {
  save.muted = !save.muted;
  audio.setMuted(save.muted);
  persistSave();
  setMessage(save.muted ? 'Sound off.' : 'Sound on.');
}

function goToTitle() {
  state.screen = 'title';
  setMessage('Twin Observatory — choose a hunt on the trail.');
  audio.playButtonClick();
}

// ---------------------------------------------------------------- painting
function paintPanel(side, nowMs) {
  const hunt = currentHunt();
  const panelCanvas = panelCanvases[side];
  const pctx = panelCanvas.getContext('2d');
  const changedIds = new Set(hunt.differences.map((diff) => diff.id));
  const changed = side === 'right' ? (id) => changedIds.has(id) : () => false;
  SCENE_PAINTERS[hunt.scene](pctx, hunt.variant, changed);

  // Hint pulse ring on both panels
  if (state.hint && nowMs < state.hint.untilMs) {
    const diff = hunt.differences.find((d) => d.id === state.hint.id);
    if (diff && !state.foundIds.has(diff.id)) {
      const pulse = 0.5 + 0.5 * Math.sin(nowMs / 160);
      pctx.save();
      pctx.strokeStyle = `rgba(110,231,255,${0.65 + pulse * 0.35})`;
      pctx.lineWidth = 4.5;
      pctx.setLineDash([12, 9]);
      pctx.lineDashOffset = -nowMs / 28;
      pctx.beginPath();
      pctx.arc(diff.x, diff.y, diff.radius + 9 + pulse * 7, 0, Math.PI * 2);
      pctx.stroke();
      pctx.setLineDash([]);
      pctx.restore();
      paintGlow(pctx, diff.x, diff.y, diff.radius + 26, 'rgba(110,231,255,0.20)');
    }
  }

  // Found markers: gold double ring plus a check badge, with a pop-in
  for (const diff of hunt.differences) {
    if (!state.foundIds.has(diff.id)) continue;
    const age = nowMs - (state.foundAtMs.get(diff.id) || 0);
    const pop = age < 320 ? 1 + 0.45 * Math.sin((age / 320) * Math.PI) : 1;
    const radius = diff.radius * pop;
    pctx.save();
    pctx.strokeStyle = 'rgba(20,26,48,0.55)';
    pctx.lineWidth = 8;
    pctx.beginPath();
    pctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
    pctx.stroke();
    pctx.strokeStyle = '#ffd76a';
    pctx.lineWidth = 4.5;
    pctx.beginPath();
    pctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
    pctx.stroke();
    pctx.strokeStyle = 'rgba(255,243,200,0.9)';
    pctx.lineWidth = 2;
    pctx.beginPath();
    pctx.arc(diff.x, diff.y, radius - 6, 0, Math.PI * 2);
    pctx.stroke();
    const badgeX = diff.x + radius * 0.72;
    const badgeY = diff.y - radius * 0.72;
    fillCircle(pctx, badgeX, badgeY, 13, '#2e9e5b');
    pctx.strokeStyle = '#ffffff';
    pctx.lineWidth = 2.5;
    pctx.beginPath();
    pctx.arc(badgeX, badgeY, 13, 0, Math.PI * 2);
    pctx.stroke();
    pctx.lineWidth = 3.6;
    pctx.lineCap = 'round';
    pctx.beginPath();
    pctx.moveTo(badgeX - 6, badgeY + 0.5);
    pctx.lineTo(badgeX - 1.5, badgeY + 5);
    pctx.lineTo(badgeX + 7, badgeY - 5.5);
    pctx.stroke();
    pctx.restore();
  }

  // Wrong-click X marks
  for (const mark of state.wrongMarks) {
    if (mark.side !== side || nowMs > mark.untilMs) continue;
    const alpha = Math.min(1, (mark.untilMs - nowMs) / 500);
    pctx.save();
    pctx.globalAlpha = alpha;
    paintLine(pctx, mark.x - 15, mark.y - 15, mark.x + 15, mark.y + 15, '#ff5252', 7);
    paintLine(pctx, mark.x + 15, mark.y - 15, mark.x - 15, mark.y + 15, '#ff5252', 7);
    pctx.restore();
  }

  // Keyboard crosshair
  if (state.crosshair.active && state.crosshair.side === side && state.screen === 'playing') {
    const { x, y } = state.crosshair;
    pctx.save();
    pctx.strokeStyle = '#ffd76a';
    pctx.lineWidth = 3;
    pctx.beginPath();
    pctx.arc(x, y, 24, 0, Math.PI * 2);
    pctx.stroke();
    paintLine(pctx, x - 36, y, x - 14, y, '#ffd76a', 3.5);
    paintLine(pctx, x + 14, y, x + 36, y, '#ffd76a', 3.5);
    paintLine(pctx, x, y - 36, x, y - 14, '#ffd76a', 3.5);
    paintLine(pctx, x, y + 14, x, y + 36, '#ffd76a', 3.5);
    fillCircle(pctx, x, y, 3.5, '#ffd76a');
    pctx.restore();
  }
}

function registerButton(x, y, width, height, label, action, options = {}) {
  const hovered = state.pointer.inside
    && state.pointer.x >= x && state.pointer.x <= x + width
    && state.pointer.y >= y && state.pointer.y <= y + height;
  const active = Boolean(options.active);
  const disabled = Boolean(options.disabled);
  fillRoundedRect(ctx, x, y, width, height, 10, disabled ? '#2a3350' : active ? '#8a6a2e' : hovered ? '#3d4f82' : '#2c3a63');
  strokeRoundedRect(ctx, x, y, width, height, 10, active ? '#ffd76a' : '#5d74a8', 2);
  paintLabel(ctx, label, x + width / 2, y + height / 2 + 1, `bold ${options.fontSize || 16}px Georgia, serif`, disabled ? '#7d8aa0' : '#fdf6e0');
  if (!disabled) clickTargets.push({ x, y, width, height, action });
  return hovered;
}

function drawNightBackdrop() {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, '#101c3f');
  gradient.addColorStop(0.6, '#1b2a52');
  gradient.addColorStop(1, '#24365e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const random = seededRandom(4242);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 130; i += 1) {
    ctx.globalAlpha = 0.25 + random() * 0.7;
    ctx.beginPath();
    ctx.arc(random() * VIEW_WIDTH, random() * VIEW_HEIGHT, 0.8 + random() * 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function drawHud(nowMs) {
  const hunt = currentHunt();
  ctx.fillStyle = 'rgba(13,20,42,0.92)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 98);
  ctx.fillStyle = '#e8c877';
  ctx.fillRect(0, 98, VIEW_WIDTH, 3);

  // Left: game and hunt names
  paintLabel(ctx, 'TWIN OBSERVATORY', 28, 28, 'bold 21px Georgia, serif', '#ffd76a', 'left');
  paintLabel(ctx, `Hunt ${state.huntIndex + 1} of ${HUNTS.length} · ${hunt.title}`, 28, 58, '17px Georgia, serif', '#dbe6ff', 'left');
  paintLabel(ctx, hunt.subtitle, 28, 82, 'italic 14px Georgia, serif', '#93a7cc', 'left');

  // Centre: the big remaining counter
  const remain = remainingCount();
  const urgent = state.screen === 'playing' && state.timeLeft <= 20;
  paintLabel(ctx, 'REMAIN', 640, 24, 'bold 16px Georgia, serif', '#93a7cc');
  const pulseScale = urgent ? 1 + 0.07 * Math.sin(nowMs / 130) : 1;
  ctx.save();
  ctx.translate(640, 64);
  ctx.scale(pulseScale, pulseScale);
  paintLabel(ctx, String(remain), 0, 0, 'bold 56px Georgia, serif', urgent ? '#ff7a7a' : '#ffd76a');
  ctx.restore();
  paintLabel(ctx, `FOUND ${state.foundIds.size} / ${hunt.differences.length}`, 640, 90, 'bold 14px Georgia, serif', '#dbe6ff');

  // Right: timer, shrinking bar, score and combo
  const timeColor = state.timeLeft <= 20 ? '#ff7a7a' : '#fdf6e0';
  paintLabel(ctx, `TIME ${formatTime(state.timeLeft)}`, 900, 30, 'bold 26px Georgia, serif', timeColor, 'left');
  const barX = 900;
  const barWidth = 352;
  fillRoundedRect(ctx, barX, 48, barWidth, 13, 6, '#2a3350');
  const fraction = Math.max(0, state.timeLeft / hunt.timeLimitSeconds);
  const barColor = fraction > 0.35 ? '#3ddc74' : fraction > 0.15 ? '#ffb84d' : '#ff5252';
  if (fraction > 0) fillRoundedRect(ctx, barX, 48, Math.max(13, barWidth * fraction), 13, 6, barColor);
  paintLabel(ctx, `SCORE ${state.score}`, 900, 82, 'bold 19px Georgia, serif', '#ffd76a', 'left');
  if (state.combo >= 2) {
    const flamePulse = 1 + 0.12 * Math.sin(nowMs / 110);
    ctx.save();
    ctx.translate(1096, 82);
    ctx.scale(flamePulse, flamePulse);
    paintLabel(ctx, `COMBO ×${state.combo}`, 0, 0, 'bold 19px Georgia, serif', '#ffb84d', 'left');
    ctx.restore();
  } else {
    paintLabel(ctx, `BEST COMBO ×${Math.max(1, state.bestCombo)}`, 1096, 82, '15px Georgia, serif', '#93a7cc', 'left');
  }
}

function drawTrailDots(centerX, y, compact = false) {
  const spacing = compact ? 44 : 58;
  const startX = centerX - ((HUNTS.length - 1) * spacing) / 2;
  ctx.strokeStyle = 'rgba(147,167,204,0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([2, 7]);
  ctx.beginPath();
  ctx.moveTo(startX, y);
  ctx.lineTo(startX + (HUNTS.length - 1) * spacing, y);
  ctx.stroke();
  ctx.setLineDash([]);
  HUNTS.forEach((hunt, index) => {
    const x = startX + index * spacing;
    const completed = (save.stars[hunt.id] || 0) > 0;
    const isCurrent = state.screen !== 'title' && index === state.huntIndex;
    const unlocked = index < save.unlocked;
    fillCircle(ctx, x, y, isCurrent ? 16 : 13, completed ? '#2e9e5b' : unlocked ? '#2c3a63' : '#1d2745');
    ctx.strokeStyle = isCurrent ? '#ffd76a' : completed ? '#7ee2a8' : '#5d74a8';
    ctx.lineWidth = isCurrent ? 3.5 : 2.2;
    ctx.beginPath();
    ctx.arc(x, y, isCurrent ? 16 : 13, 0, Math.PI * 2);
    ctx.stroke();
    if (completed) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 0.5);
      ctx.lineTo(x - 1.5, y + 5);
      ctx.lineTo(x + 7, y - 5.5);
      ctx.stroke();
    } else {
      paintLabel(ctx, String(index + 1), x, y + 1, 'bold 14px Georgia, serif', unlocked ? '#fdf6e0' : '#5d74a8');
    }
  });
}

function drawBottomBar(nowMs) {
  ctx.fillStyle = 'rgba(13,20,42,0.92)';
  ctx.fillRect(0, 628, VIEW_WIDTH, VIEW_HEIGHT - 628);
  ctx.fillStyle = '#e8c877';
  ctx.fillRect(0, 628, VIEW_WIDTH, 3);

  // Found progress dots, left
  const hunt = currentHunt();
  paintLabel(ctx, 'FOUND', 28, 650, 'bold 14px Georgia, serif', '#93a7cc', 'left');
  hunt.differences.forEach((diff, index) => {
    const x = 104 + index * 26;
    const found = state.foundIds.has(diff.id);
    fillCircle(ctx, x, 650, 9, found ? '#2e9e5b' : '#2a3350');
    ctx.strokeStyle = found ? '#7ee2a8' : '#5d74a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, 650, 9, 0, Math.PI * 2);
    ctx.stroke();
    if (found) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 4, 650.5);
      ctx.lineTo(x - 1, 654);
      ctx.lineTo(x + 5, 646);
      ctx.stroke();
    }
  });

  // Message line
  const toneColor = state.messageTone === 'good' ? '#7ee2a8' : state.messageTone === 'bad' ? '#ff9a9a' : '#dbe6ff';
  paintLabel(ctx, state.message, 28, 692, '15.5px Georgia, serif', toneColor, 'left');

  // Hunt trail, centre
  paintLabel(ctx, 'HUNT TRAIL', 640, 644, 'bold 12px Georgia, serif', '#93a7cc');
  drawTrailDots(640, 676, true);

  // Action buttons, right
  const buttonY = 644;
  const hintLabel = `Hint ${'●'.repeat(state.hintsLeft)}${'○'.repeat(Math.max(0, hunt.hintCount - state.hintsLeft))}`;
  registerButton(876, buttonY, 104, 46, hintLabel, () => useHint(), { fontSize: 15, disabled: state.hintsLeft <= 0 || state.screen !== 'playing' });
  registerButton(988, buttonY, 92, 46, state.lensOn ? 'Lens ON' : 'Lens 2×', () => toggleLens(), { active: state.lensOn, fontSize: 15 });
  registerButton(1088, buttonY, 80, 46, state.screen === 'paused' ? 'Resume' : 'Pause', () => togglePause(), { fontSize: 15 });
  registerButton(1176, buttonY, 80, 46, save.muted ? 'Muted' : 'Sound', () => toggleMute(), { fontSize: 15 });
  paintLabel(ctx, 'H hint · L lens · P pause · M mute · Tab+arrows+Enter', 1066, 706, '13px Georgia, serif', '#7d8fb8');
  void nowMs;
}

function drawPanels(nowMs) {
  paintPanel('left', nowMs);
  paintPanel('right', nowMs);
  let shakeX = 0;
  if (nowMs < state.shakeUntilMs) {
    shakeX = Math.sin(nowMs / 18) * 6 * ((state.shakeUntilMs - nowMs) / 320);
  }
  const panels = [
    { side: 'left', origin: LEFT_PANEL, tag: 'ORIGINAL' },
    { side: 'right', origin: RIGHT_PANEL, tag: 'THE TWIN' },
  ];
  for (const { side, origin, tag } of panels) {
    const x = origin.x + shakeX;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, origin.y, PANEL_WIDTH, PANEL_HEIGHT, 14);
    ctx.clip();
    ctx.drawImage(panelCanvases[side], x, origin.y);
    ctx.restore();
    strokeRoundedRect(ctx, x, origin.y, PANEL_WIDTH, PANEL_HEIGHT, 14, '#e8c877', 3.5);
    // Corner tag
    const tagWidth = tag === 'ORIGINAL' ? 104 : 92;
    fillRoundedRect(ctx, x + 12, origin.y + 12, tagWidth, 28, 8, 'rgba(13,20,42,0.82)');
    strokeRoundedRect(ctx, x + 12, origin.y + 12, tagWidth, 28, 8, '#e8c877', 1.8);
    paintLabel(ctx, tag, x + 12 + tagWidth / 2, origin.y + 27, 'bold 14px Georgia, serif', '#ffd76a');
  }
  // Divider star between the twins
  paintGlow(ctx, 640, 364, 34, 'rgba(255,215,106,0.35)');
  paintStar(ctx, 640, 364, 15, '#ffd76a');
  paintLine(ctx, 640, 150, 640, 332, 'rgba(232,200,119,0.4)', 2.5);
  paintLine(ctx, 640, 396, 640, 578, 'rgba(232,200,119,0.4)', 2.5);

  // Magnifier lens over whichever panel the pointer (or crosshair) is in
  if (state.lensOn && (state.screen === 'playing' || state.screen === 'paused')) {
    let lensX = state.pointer.x;
    let lensY = state.pointer.y;
    if (state.crosshair.active) {
      const origin = state.crosshair.side === 'left' ? LEFT_PANEL : RIGHT_PANEL;
      lensX = origin.x + state.crosshair.x;
      lensY = origin.y + state.crosshair.y;
    }
    const inLeft = lensX >= LEFT_PANEL.x && lensX <= LEFT_PANEL.x + PANEL_WIDTH
      && lensY >= LEFT_PANEL.y && lensY <= LEFT_PANEL.y + PANEL_HEIGHT;
    const inRight = lensX >= RIGHT_PANEL.x && lensX <= RIGHT_PANEL.x + PANEL_WIDTH
      && lensY >= RIGHT_PANEL.y && lensY <= RIGHT_PANEL.y + PANEL_HEIGHT;
    if (inLeft || inRight) {
      const side = inLeft ? 'left' : 'right';
      const origin = inLeft ? LEFT_PANEL : RIGHT_PANEL;
      drawMagnifierLens(ctx, panelCanvases[side], { x: origin.x + shakeX, y: origin.y }, lensX, lensY, nowMs);
    }
  }
}

function drawParticlesAndFloaters(nowMs) {
  state.particles = state.particles.filter((p) => nowMs - p.bornMs < p.lifeMs);
  for (const p of state.particles) {
    const age = (nowMs - p.bornMs) / 1000;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 190 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - (nowMs - p.bornMs) / p.lifeMs);
    paintStar(ctx, x, y, 6, p.color, age * 4);
  }
  ctx.globalAlpha = 1;
  state.floatingTexts = state.floatingTexts.filter((f) => nowMs - f.bornMs < 1100);
  for (const floater of state.floatingTexts) {
    const age = (nowMs - floater.bornMs) / 1100;
    ctx.globalAlpha = 1 - age;
    paintLabel(ctx, floater.text, floater.x, floater.y - age * 44, 'bold 26px Georgia, serif', '#ffd76a');
  }
  ctx.globalAlpha = 1;
}

function huntThumbnail(hunt) {
  if (thumbnailCache.has(hunt.id)) return thumbnailCache.get(hunt.id);
  const thumb = document.createElement('canvas');
  thumb.width = PANEL_WIDTH;
  thumb.height = PANEL_HEIGHT;
  const tctx = thumb.getContext('2d');
  const changedIds = new Set(hunt.differences.map((diff) => diff.id));
  SCENE_PAINTERS[hunt.scene](tctx, hunt.variant, (id) => changedIds.has(id));
  thumbnailCache.set(hunt.id, thumb);
  return thumb;
}

function drawTitleScreen(nowMs) {
  drawNightBackdrop();
  paintGlow(ctx, 640, 96, 300, 'rgba(255,215,106,0.14)');
  paintStar(ctx, 196, 74, 13, '#ffd76a', nowMs / 900);
  paintStar(ctx, 1084, 74, 13, '#ffd76a', -nowMs / 900);
  paintLabel(ctx, 'TWIN OBSERVATORY', 640, 66, 'bold 58px Georgia, serif', '#ffd76a');
  paintLabel(ctx, 'Spot the Difference — eight hunts, twin pictures, one brass magnifier lens', 640, 112, 'italic 20px Georgia, serif', '#dbe6ff');
  const solved = HUNTS.filter((hunt) => (save.stars[hunt.id] || 0) > 0).length;
  paintLabel(
    ctx,
    `Trail progress: ${solved} of ${HUNTS.length} hunts solved · ${totalDifferenceCount()} differences hidden in all · wrong clicks cost ${WRONG_CLICK_PENALTY_SECONDS}s`,
    640, 146, '16px Georgia, serif', '#93a7cc',
  );

  const cardWidth = 282;
  const cardHeight = 198;
  const gap = 16;
  const startX = (VIEW_WIDTH - (cardWidth * 4 + gap * 3)) / 2;
  HUNTS.forEach((hunt, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const x = startX + col * (cardWidth + gap);
    const y = 172 + row * (cardHeight + 18);
    const unlocked = index < save.unlocked;
    const hovered = state.pointer.inside && state.pointer.x >= x && state.pointer.x <= x + cardWidth
      && state.pointer.y >= y && state.pointer.y <= y + cardHeight;
    fillRoundedRect(ctx, x, y, cardWidth, cardHeight, 14, '#1d2a4a');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 6, y + 6, cardWidth - 12, 118, 10);
    ctx.clip();
    ctx.drawImage(huntThumbnail(hunt), 0, 30, PANEL_WIDTH, 452, x + 6, y + 6, cardWidth - 12, 118);
    if (!unlocked) {
      ctx.fillStyle = 'rgba(13,20,42,0.72)';
      ctx.fillRect(x + 6, y + 6, cardWidth - 12, 118);
    }
    ctx.restore();
    strokeRoundedRect(ctx, x, y, cardWidth, cardHeight, 14, hovered && unlocked ? '#ffd76a' : '#5d74a8', hovered && unlocked ? 3.5 : 2);
    paintLabel(ctx, `${index + 1}. ${hunt.title}`, x + 16, y + 142, 'bold 19px Georgia, serif', unlocked ? '#fdf6e0' : '#7d8fb8', 'left');
    paintLabel(ctx, `${hunt.differences.length} differences · ${formatTime(hunt.timeLimitSeconds)} · ${hunt.hintCount} hints`, x + 16, y + 166, '14px Georgia, serif', '#93a7cc', 'left');
    const stars = save.stars[hunt.id] || 0;
    if (unlocked) {
      for (let s = 0; s < 3; s += 1) {
        paintStar(ctx, x + 26 + s * 26, y + 186, 10, s < stars ? '#ffd76a' : '#3a4a72');
      }
      const best = save.bestScores[hunt.id];
      paintLabel(ctx, best ? `Best ${best}` : 'Not solved yet', x + cardWidth - 16, y + 186, '14px Georgia, serif', '#dbe6ff', 'right');
    } else {
      paintLabel(ctx, 'Locked — solve the hunt before', x + 16, y + 186, '14px Georgia, serif', '#7d8fb8', 'left');
      fillCircle(ctx, x + cardWidth / 2, y + 58, 21, 'rgba(13,20,42,0.85)');
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(x + cardWidth / 2, y + 52, 11, Math.PI, 0);
      ctx.stroke();
      fillRoundedRect(ctx, x + cardWidth / 2 - 15, y + 52, 30, 24, 5, '#e8c877');
      fillCircle(ctx, x + cardWidth / 2, y + 63, 4.5, '#1d2a4a');
    }
    if (unlocked) {
      clickTargets.push({
        x, y, width: cardWidth, height: cardHeight,
        action: () => { audio.playButtonClick(); startHunt(index); },
      });
    }
  });

  paintLabel(ctx, 'Click either picture to mark a difference · L magnifier lens · H hint · Tab + arrows + Enter keyboard crosshair · P pause', 640, 676, '16px Georgia, serif', '#93a7cc');
  drawTrailDots(640, 700, true);
}

function drawOverlayCard(title, lines) {
  ctx.fillStyle = 'rgba(8,12,26,0.68)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const cardX = 390;
  const cardY = 168;
  const cardWidth = 500;
  const cardHeight = 384;
  fillRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, 20, '#1d2a4a');
  strokeRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, 20, '#e8c877', 3.5);
  paintLabel(ctx, title, 640, cardY + 52, 'bold 40px Georgia, serif', '#ffd76a');
  lines.forEach((line, index) => {
    paintLabel(ctx, line, 640, cardY + 108 + index * 34, '19px Georgia, serif', '#dbe6ff');
  });
  return { cardX, cardY, cardWidth, cardHeight };
}

function drawPauseOverlay() {
  drawOverlayCard('Paused', [
    `${currentHunt().title} · ${remainingCount()} differences remain`,
    'Click either picture to mark a difference.',
    'L magnifier lens · H hint · M mute',
    'Tab + arrows move the crosshair, Enter marks.',
    `Wrong clicks cost ${WRONG_CLICK_PENALTY_SECONDS} seconds and break your combo.`,
  ]);
  registerButton(470, 452, 150, 52, 'Resume', () => togglePause());
  registerButton(640, 452, 150, 52, 'Restart', () => startHunt(state.huntIndex));
  registerButton(565, 516, 150, 44, 'Trail Menu', () => goToTitle(), { fontSize: 15 });
}

function drawCompleteOverlay(nowMs) {
  const hunt = currentHunt();
  drawOverlayCard('Hunt Complete!', [
    `${hunt.title} — all ${hunt.differences.length} differences found`,
    `Time bonus +${state.timeBonus} · best combo ×${Math.max(1, state.bestCombo)}`,
    `Wrong clicks ${state.wrongCount} · hints used ${state.hintsUsed}`,
    `Score ${state.score} · best ${save.bestScores[hunt.id] || state.score}`,
  ]);
  for (let s = 0; s < 3; s += 1) {
    const bounce = 1 + 0.1 * Math.sin(nowMs / 240 + s);
    ctx.save();
    ctx.translate(576 + s * 64, 392);
    ctx.scale(bounce, bounce);
    paintStar(ctx, 0, 0, 27, s < state.starsEarned ? '#ffd76a' : '#3a4a72');
    ctx.restore();
  }
  if (state.huntIndex + 1 < HUNTS.length) {
    registerButton(452, 452, 176, 52, 'Next Hunt ▸', () => startHunt(state.huntIndex + 1));
    registerButton(648, 452, 176, 52, 'Replay', () => startHunt(state.huntIndex));
  } else {
    paintLabel(ctx, 'The whole trail is solved. Master of the Twin Observatory!', 640, 440, 'bold 18px Georgia, serif', '#7ee2a8');
    registerButton(552, 452, 176, 52, 'Replay', () => startHunt(state.huntIndex));
  }
  registerButton(565, 516, 150, 44, 'Trail Menu', () => goToTitle(), { fontSize: 15 });
}

function drawFailOverlay() {
  const hunt = currentHunt();
  drawOverlayCard('Time Up', [
    `${hunt.title} kept ${remainingCount()} of ${hunt.differences.length} secrets.`,
    `You found ${state.foundIds.size} · score ${state.score}`,
    'The magnifier lens (L) reveals fine detail,',
    'and hints pulse on both pictures at once.',
  ]);
  registerButton(470, 452, 150, 52, 'Try Again', () => startHunt(state.huntIndex));
  registerButton(640, 452, 150, 52, 'Trail Menu', () => goToTitle());
}

function render(nowMs) {
  clickTargets = [];
  if (state.screen === 'title') {
    drawTitleScreen(nowMs);
    return;
  }
  drawNightBackdrop();
  drawHud(nowMs);
  drawPanels(nowMs);
  drawBottomBar(nowMs);
  drawParticlesAndFloaters(nowMs);
  if (state.screen === 'paused') drawPauseOverlay();
  if (state.screen === 'complete') drawCompleteOverlay(nowMs);
  if (state.screen === 'fail') drawFailOverlay();
}

// ---------------------------------------------------------------- main loop
let lastFrameMs = performance.now();
function frame(nowMs) {
  const deltaSeconds = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;
  if (state.screen === 'playing' && !state.frozen) {
    state.timeLeft -= deltaSeconds;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== state.lastWholeSecond) {
      state.lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) audio.playCountdownTick(whole <= 5);
    }
    if (state.timeLeft <= 0) failHunt();
  }
  render(nowMs);
  window.requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- input
function toViewCoordinates(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const point = toViewCoordinates(event);
  state.pointer.x = point.x;
  state.pointer.y = point.y;
  state.pointer.inside = true;
});
canvas.addEventListener('pointerleave', () => {
  state.pointer.inside = false;
});
canvas.addEventListener('pointerdown', (event) => {
  audio.ensureStarted();
  const point = toViewCoordinates(event);
  state.pointer.x = point.x;
  state.pointer.y = point.y;
  state.pointer.inside = true;
  for (let i = clickTargets.length - 1; i >= 0; i -= 1) {
    const target = clickTargets[i];
    if (point.x >= target.x && point.x <= target.x + target.width
      && point.y >= target.y && point.y <= target.y + target.height) {
      target.action();
      return;
    }
  }
  if (state.screen !== 'playing') return;
  if (point.x >= LEFT_PANEL.x && point.x <= LEFT_PANEL.x + PANEL_WIDTH
    && point.y >= LEFT_PANEL.y && point.y <= LEFT_PANEL.y + PANEL_HEIGHT) {
    tryMark('left', point.x - LEFT_PANEL.x, point.y - LEFT_PANEL.y);
  } else if (point.x >= RIGHT_PANEL.x && point.x <= RIGHT_PANEL.x + PANEL_WIDTH
    && point.y >= RIGHT_PANEL.y && point.y <= RIGHT_PANEL.y + PANEL_HEIGHT) {
    tryMark('right', point.x - RIGHT_PANEL.x, point.y - RIGHT_PANEL.y);
  }
});

function markAtCrosshair() {
  if (!state.crosshair.active) {
    state.crosshair.active = true;
    setMessage('Keyboard crosshair on — arrows move, Tab swaps picture, Enter marks.');
    return 'armed';
  }
  return tryMark(state.crosshair.side, state.crosshair.x, state.crosshair.y);
}

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) {
    event.preventDefault();
  }
  audio.ensureStarted();
  if (key === 'Tab') {
    state.crosshair.active = true;
    state.crosshair.side = state.crosshair.side === 'left' ? 'right' : 'left';
    setMessage(`Crosshair on the ${state.crosshair.side === 'left' ? 'original' : 'twin'} picture.`);
    return;
  }
  if (key.startsWith('Arrow')) {
    state.crosshair.active = true;
    const step = event.shiftKey ? 42 : 14;
    if (key === 'ArrowLeft') state.crosshair.x -= step;
    if (key === 'ArrowRight') state.crosshair.x += step;
    if (key === 'ArrowUp') state.crosshair.y -= step;
    if (key === 'ArrowDown') state.crosshair.y += step;
    state.crosshair.x = Math.max(8, Math.min(PANEL_WIDTH - 8, state.crosshair.x));
    state.crosshair.y = Math.max(8, Math.min(PANEL_HEIGHT - 8, state.crosshair.y));
    return;
  }
  const lower = key.toLowerCase();
  if (key === 'Enter' || key === ' ') {
    if (state.screen === 'title') startHunt(Math.min(save.unlocked, HUNTS.length) - 1);
    else if (state.screen === 'playing') markAtCrosshair();
    else if (state.screen === 'complete' && state.huntIndex + 1 < HUNTS.length) startHunt(state.huntIndex + 1);
    else if (state.screen === 'fail') startHunt(state.huntIndex);
  } else if (lower === 'h') useHint();
  else if (lower === 'l') toggleLens();
  else if (lower === 'p' || key === 'Escape') togglePause();
  else if (lower === 'm') toggleMute();
  else if (lower === 'r' && state.screen !== 'title') startHunt(state.huntIndex);
});

// ---------------------------------------------------------------- staging
function stageShot(name) {
  const stagePlans = {
    cover: { hunt: 0, find: 4, timeLeft: 96, lensDiff: 5, lensSide: 'right' },
    glasshouse: { hunt: 1, find: 4, timeLeft: 104, lensDiff: 5, lensSide: 'left' },
    station: { hunt: 2, find: 4, timeLeft: 88, lensDiff: 6, lensSide: 'right' },
    clockwork: { hunt: 3, find: 5, timeLeft: 112, lensDiff: 7, lensSide: 'left' },
    oasis: { hunt: 4, find: 5, timeLeft: 97, lensDiff: 6, lensSide: 'right' },
    orchard: { hunt: 5, find: 5, timeLeft: 121, lensDiff: 8, lensSide: 'left' },
    dawn: { hunt: 6, find: 5, timeLeft: 118, lensDiff: 7, lensSide: 'right' },
    midnight: { hunt: 7, find: 6, timeLeft: 126, lensDiff: 8, lensSide: 'left' },
  };
  if (name === 'title') {
    save.unlocked = 6;
    save.stars = {
      [HUNTS[0].id]: 3, [HUNTS[1].id]: 2, [HUNTS[2].id]: 3, [HUNTS[3].id]: 2, [HUNTS[4].id]: 1,
    };
    save.bestScores = {
      [HUNTS[0].id]: 1840, [HUNTS[1].id]: 1625, [HUNTS[2].id]: 2010, [HUNTS[3].id]: 1480, [HUNTS[4].id]: 1195,
    };
    state.screen = 'title';
    setMessage('Twin Observatory — choose a hunt on the trail.');
    return;
  }
  const plan = stagePlans[name] || stagePlans.cover;
  save.unlocked = Math.max(save.unlocked, plan.hunt + 1);
  for (let i = 0; i < plan.hunt; i += 1) {
    save.stars[HUNTS[i].id] = save.stars[HUNTS[i].id] || 2;
  }
  startHunt(plan.hunt);
  const hunt = currentHunt();
  for (let i = 0; i < plan.find; i += 1) {
    const diff = hunt.differences[i];
    tryMark(i % 2 === 0 ? 'left' : 'right', diff.x, diff.y);
    state.foundAtMs.set(diff.id, performance.now() - 900);
  }
  state.timeLeft = plan.timeLeft;
  state.particles = [];
  state.floatingTexts = [];
  useHint();
  if (state.hint) state.hint.untilMs = performance.now() + 120000;
  state.lensOn = true;
  const lensDiff = hunt.differences[Math.min(plan.lensDiff, hunt.differences.length - 1)];
  const lensOrigin = plan.lensSide === 'left' ? LEFT_PANEL : RIGHT_PANEL;
  state.pointer.x = lensOrigin.x + Math.max(80, Math.min(PANEL_WIDTH - 80, lensDiff.x));
  state.pointer.y = lensOrigin.y + Math.max(80, Math.min(PANEL_HEIGHT - 80, lensDiff.y));
  state.pointer.inside = true;
  setMessage(`Found ${state.foundIds.size} of ${hunt.differences.length} — ${remainingCount()} remain.`, 'good');
}

function runAutotest() {
  const results = { checks: {}, pass: false };
  const check = (name, condition) => {
    results.checks[name] = Boolean(condition);
  };
  startHunt(0);
  const hunt = currentHunt();
  check('huntLoaded', hunt.differences.length === 7 && state.screen === 'playing');
  const timeBeforeWrong = state.timeLeft;
  const wrongResult = tryMark('left', 18, 18);
  check('wrongClickPenalised', wrongResult === 'wrong'
    && state.timeLeft === timeBeforeWrong - WRONG_CLICK_PENALTY_SECONDS
    && state.combo === 0 && state.wrongCount === 1);
  const hintsBefore = state.hintsLeft;
  check('hintWorks', useHint() === true && state.hintsLeft === hintsBefore - 1 && state.hint !== null);
  check('lensToggles', toggleLens() === true && state.lensOn === true && toggleLens() === false);
  // Mark the first difference through the keyboard crosshair path.
  const first = hunt.differences[0];
  state.crosshair.active = true;
  state.crosshair.side = 'right';
  state.crosshair.x = first.x;
  state.crosshair.y = first.y;
  check('crosshairMarks', markAtCrosshair() === 'found' && state.foundIds.has(first.id));
  check('alreadyFoundSafe', tryMark('left', first.x, first.y) === 'already' && state.wrongCount === 1);
  for (const diff of hunt.differences.slice(1)) {
    tryMark('left', diff.x, diff.y);
  }
  check('huntCompletes', state.screen === 'complete' && remainingCount() === 0);
  check('scoreAndStars', state.score > 0 && state.starsEarned >= 1 && state.timeBonus > 0);
  results.completedScore = state.score;
  check('nextHuntUnlocked', save.unlocked >= 2);
  startHunt(7);
  check('finalHuntLoads', currentHunt().differences.length === 11 && state.hintsLeft === 2);
  togglePause();
  check('pauseWorks', state.screen === 'paused');
  togglePause();
  check('resumeWorks', state.screen === 'playing');
  results.pass = Object.values(results.checks).every(Boolean);
  statusLine.textContent = JSON.stringify(results);
  document.title = results.pass ? 'AUTOTEST PASS' : 'AUTOTEST FAIL';
  window.__twinObservatoryAutotest = results;
}

// ---------------------------------------------------------------- boot
if (autotestMode) {
  runAutotest();
} else if (shotName) {
  stageShot(shotName);
} else {
  setMessage('Twin Observatory — choose a hunt on the trail.');
}
window.requestAnimationFrame(frame);
