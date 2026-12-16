// Scene: a hilltop observatory under a starry sky (night) or at dawn.
// `changed(id)` reports whether this panel carries that difference.

import {
  PANEL_WIDTH, PANEL_HEIGHT, seededRandom, paintSkyGradient, paintStarField,
  paintGlow, fillCircle, fillRoundedRect, paintLine, paintTriangle,
  paintPineTree, paintStar, paintWindow,
} from './draw-helpers.js';

function paintMoon(ctx, changedPhase, dawn) {
  const x = 505;
  const y = 72;
  paintGlow(ctx, x, y, 66, dawn ? 'rgba(255,220,170,0.35)' : 'rgba(210,225,255,0.35)');
  fillCircle(ctx, x, y, 30, '#f4ecd2');
  fillCircle(ctx, x - 10, y - 6, 6, '#e2d5b0');
  fillCircle(ctx, x + 8, y + 12, 4.5, '#e2d5b0');
  fillCircle(ctx, x + 14, y - 14, 3.5, '#e2d5b0');
  if (!changedPhase) {
    // Crescent: bite out of the disc with sky-coloured circle.
    fillCircle(ctx, x + 17, y - 9, 26, dawn ? '#7d86b8' : '#1b2a52');
  }
}

function paintConstellation(ctx, extraStar, dawn) {
  const points = [[70, 60], [104, 84], [118, 92], [142, 66], [168, 96]];
  ctx.strokeStyle = dawn ? 'rgba(255,255,255,0.35)' : 'rgba(180,205,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  points.forEach(([x, y], i) => {
    if (i === 2 && !extraStar) return; // the joining star is the difference
    const r = i === 2 ? 5 : 3.2;
    paintGlow(ctx, x, y, r * 4, 'rgba(190,215,255,0.5)');
    paintStar(ctx, x, y, r + 2, '#eaf2ff');
  });
}

function paintComet(ctx, visible) {
  if (!visible) return;
  const gradient = ctx.createLinearGradient(300, 44, 362, 84);
  gradient.addColorStop(0, 'rgba(160,220,255,0)');
  gradient.addColorStop(1, 'rgba(200,240,255,0.9)');
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(298, 42);
  ctx.lineTo(362, 84);
  ctx.stroke();
  paintGlow(ctx, 362, 84, 26, 'rgba(180,230,255,0.8)');
  fillCircle(ctx, 362, 84, 6, '#ffffff');
}

function paintDomeBuilding(ctx, changed, dawn) {
  const wall = dawn ? '#8d7d94' : '#4a5578';
  const wallDark = dawn ? '#6f5f7c' : '#39466a';
  const dome = dawn ? '#c9b8c9' : '#7e93bd';
  // Main hall
  fillRoundedRect(ctx, 105, 318, 262, 154, 6, wall);
  ctx.fillStyle = wallDark;
  ctx.fillRect(105, 318, 262, 14);
  // Brick hints
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 2;
  for (let y = 348; y < 466; y += 22) {
    ctx.beginPath();
    ctx.moveTo(112, y);
    ctx.lineTo(360, y);
    ctx.stroke();
  }
  // Dome
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(236, 322, 128, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,28,54,0.35)';
  ctx.lineWidth = 3;
  for (const offset of [-84, -42, 0, 42, 84]) {
    ctx.beginPath();
    ctx.arc(236, 322, 128, Math.PI + Math.asin(offset / 128) * 0 + (offset < 0 ? 0.0 : 0), Math.PI);
    ctx.stroke();
    paintLine(ctx, 236 + offset, 322 - Math.sqrt(128 * 128 - offset * offset) + 4, 236 + offset, 322, 'rgba(20,28,54,0.22)', 3);
  }
  // Observation slit + telescope tube poking out
  ctx.fillStyle = '#141e38';
  ctx.beginPath();
  ctx.moveTo(252, 322);
  ctx.lineTo(268, 208);
  ctx.lineTo(298, 214);
  ctx.lineTo(296, 322);
  ctx.closePath();
  ctx.fill();
  paintLine(ctx, 272, 262, 332, 196, '#d8b25c', 17);
  paintLine(ctx, 272, 262, 332, 196, '#8a6a2e', 17);
  paintLine(ctx, 280, 252, 338, 190, '#e8c877', 12);
  fillCircle(ctx, 340, 188, 10, '#3a4a72');
  fillCircle(ctx, 340, 188, 6, '#9fd8ff');
  // Flag on the dome crown
  paintLine(ctx, 236, 194, 236, 118, '#2c3550', 4);
  const flagColor = changed('obs-flag') ? '#1fb6a6' : '#e5484d';
  ctx.fillStyle = flagColor;
  ctx.beginPath();
  ctx.moveTo(236, 120);
  ctx.quadraticCurveTo(258, 114, 274, 124);
  ctx.quadraticCurveTo(258, 134, 236, 140);
  ctx.closePath();
  ctx.fill();
  paintStar(ctx, 250, 129, 6, '#ffffff');
  // Windows of the hall
  paintWindow(ctx, 128, 356, 34, 46, true);
  paintWindow(ctx, 306, 356, 34, 46, true);
  // Door with optional wreath
  fillRoundedRect(ctx, 212, 392, 46, 80, 20, '#5a3d28');
  fillRoundedRect(ctx, 218, 398, 34, 68, 16, '#6f4c33');
  fillCircle(ctx, 248, 434, 4, '#e8c877');
  if (changed('obs-door-wreath')) {
    ctx.strokeStyle = '#2e7d4f';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(235, 428, 15, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      fillCircle(ctx, 235 + Math.cos(a) * 15, 428 + Math.sin(a) * 15, 3.4, '#e5484d');
    }
  }
}

function paintAnnexAndDish(ctx, changed, dawn) {
  // Annex cottage
  fillRoundedRect(ctx, 398, 378, 118, 94, 5, dawn ? '#9a7f72' : '#5d5470');
  paintTriangle(ctx, 388, 382, 526, 382, 457, 332, dawn ? '#7a4a4a' : '#463d5c');
  paintWindow(ctx, 420, 384, 36, 36, !changed('obs-window'));
  fillRoundedRect(ctx, 476, 404, 30, 68, 4, '#4a3626');
  fillCircle(ctx, 500, 440, 3.5, '#e8c877');
  // Chimney with smoke curls
  ctx.fillStyle = '#6b5a52';
  ctx.fillRect(492, 322, 18, 34);
  const random = seededRandom(77);
  ctx.fillStyle = 'rgba(235,240,250,0.55)';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(501 + i * 7 + random() * 4, 312 - i * 13, 7 + i * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Radio dish on a mast behind the annex
  paintLine(ctx, 522, 392, 522, 338, '#39466a', 6);
  const tilt = changed('obs-dish') ? -0.85 : -0.35;
  ctx.save();
  ctx.translate(522, 332);
  ctx.rotate(tilt);
  ctx.fillStyle = dawn ? '#d9cdd6' : '#aebfe0';
  ctx.beginPath();
  ctx.arc(0, 0, 30, Math.PI * 0.15, Math.PI * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,28,54,0.4)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  paintLine(ctx, 0, 6, 0, -20, '#39466a', 3.5);
  fillCircle(ctx, 0, -22, 4.5, '#e5484d');
  ctx.restore();
}

function paintRoofCat(ctx, present) {
  if (!present) return;
  const x = 332;
  const y = 282;
  ctx.fillStyle = '#1c2338';
  ctx.beginPath(); // sitting body
  ctx.ellipse(x, y + 8, 15, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  fillCircle(ctx, x - 6, y - 8, 10, '#1c2338');
  paintTriangle(ctx, x - 15, y - 14, x - 11, y - 26, x - 5, y - 15, '#1c2338');
  paintTriangle(ctx, x - 4, y - 16, x + 1, y - 27, x + 5, y - 14, '#1c2338');
  ctx.strokeStyle = '#1c2338';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 13, y + 16);
  ctx.quadraticCurveTo(x + 30, y + 12, x + 26, y - 6);
  ctx.stroke();
  fillCircle(ctx, x - 9, y - 9, 2, '#ffd76a');
  fillCircle(ctx, x - 2, y - 9, 2, '#ffd76a');
}

function paintForeground(ctx, changed, dawn) {
  // Hill
  ctx.fillStyle = dawn ? '#5d7a5e' : '#2e4a3e';
  ctx.beginPath();
  ctx.moveTo(0, 448);
  ctx.quadraticCurveTo(300, 414, PANEL_WIDTH, 452);
  ctx.lineTo(PANEL_WIDTH, PANEL_HEIGHT);
  ctx.lineTo(0, PANEL_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Path to the door
  ctx.fillStyle = dawn ? '#c9b18c' : '#7d869e';
  ctx.beginPath();
  ctx.moveTo(218, 472);
  ctx.lineTo(254, 472);
  ctx.lineTo(292, PANEL_HEIGHT);
  ctx.lineTo(168, PANEL_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Pines framing the scene; left pine carries a star topper at dawn hunt
  paintPineTree(ctx, 60, 470, 218, '#3d2c1e', dawn ? '#2f6b4a' : '#1e4d38');
  paintPineTree(ctx, 556, 474, 176, '#3d2c1e', dawn ? '#2f6b4a' : '#1e4d38');
  paintPineTree(ctx, 96, 478, 128, '#3d2c1e', dawn ? '#35754f' : '#26573f');
  if (!changed('obs-pine-star')) {
    paintGlow(ctx, 60, 250, 24, 'rgba(255,215,106,0.55)');
    paintStar(ctx, 60, 250, 13, '#ffd76a');
  }
  // Path lantern
  paintLine(ctx, 148, 492, 148, 446, '#2c3550', 5);
  const lanternColor = changed('obs-lantern') ? '#6ee7ff' : '#ffb84d';
  paintGlow(ctx, 148, 458, 34, changed('obs-lantern') ? 'rgba(110,231,255,0.45)' : 'rgba(255,184,77,0.5)');
  fillRoundedRect(ctx, 136, 444, 24, 28, 5, '#2c3550');
  fillRoundedRect(ctx, 140, 448, 16, 20, 3, lanternColor);
  paintTriangle(ctx, 133, 446, 163, 446, 148, 434, '#2c3550');
  // Crates and a small tripod telescope at the right edge
  fillRoundedRect(ctx, 372, 446, 40, 30, 3, '#7a5a38');
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(372, 446, 40, 30);
  paintLine(ctx, 372, 461, 412, 461, 'rgba(0,0,0,0.25)', 2.5);
  // Grass tufts and flowers
  const random = seededRandom(31);
  for (let i = 0; i < 60; i += 1) {
    const x = random() * PANEL_WIDTH;
    const y = 452 + random() * 54;
    paintLine(ctx, x, y, x - 3, y - 8, dawn ? '#4c8a5c' : '#37755a', 2);
    paintLine(ctx, x, y, x + 3, y - 9, dawn ? '#4c8a5c' : '#37755a', 2);
    if (random() > 0.78) fillCircle(ctx, x, y - 10, 3, ['#ffd76a', '#ff9ecb', '#ffffff'][i % 3]);
  }
}

export function paintObservatoryScene(ctx, variant, changed) {
  const dawn = variant === 'dawn';
  if (dawn) paintSkyGradient(ctx, '#5f6fb4', '#f2b183');
  else paintSkyGradient(ctx, '#101c3f', '#2c4472');
  paintStarField(ctx, 1234, dawn ? 55 : 150, 300);
  if (dawn) {
    paintGlow(ctx, 70, 430, 190, 'rgba(255,170,90,0.5)');
    fillCircle(ctx, 70, 438, 34, '#ffb36b');
  }
  paintConstellation(ctx, changed('obs-constellation'), dawn);
  paintComet(ctx, changed('obs-comet'));
  paintMoon(ctx, changed('obs-moon'), dawn);
  // Distant ridge
  ctx.fillStyle = dawn ? '#6d6a96' : '#22355c';
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(120, 356);
  ctx.lineTo(250, 404);
  ctx.lineTo(390, 348);
  ctx.lineTo(510, 402);
  ctx.lineTo(PANEL_WIDTH, 372);
  ctx.lineTo(PANEL_WIDTH, PANEL_HEIGHT);
  ctx.lineTo(0, PANEL_HEIGHT);
  ctx.closePath();
  ctx.fill();
  paintAnnexAndDish(ctx, changed, dawn);
  paintDomeBuilding(ctx, changed, dawn);
  paintRoofCat(ctx, !changed('obs-cat'));
  paintForeground(ctx, changed, dawn);
}
