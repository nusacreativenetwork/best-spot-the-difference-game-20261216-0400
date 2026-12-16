// Scene: a snowy country station with the evening train at the platform.

import {
  PANEL_WIDTH, PANEL_HEIGHT, seededRandom, paintSkyGradient,
  paintGlow, fillCircle, fillRoundedRect, strokeRoundedRect, paintLine,
  paintTriangle, paintPineTree, paintWindow, paintLabel,
} from './draw-helpers.js';

function paintStationBuilding(ctx, changed) {
  // Walls and snowy roof
  fillRoundedRect(ctx, 36, 216, 208, 196, 6, '#8a5a48');
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 2;
  for (let y = 244; y < 404; y += 24) {
    ctx.beginPath();
    ctx.moveTo(42, y);
    ctx.lineTo(238, y);
    ctx.stroke();
  }
  paintTriangle(ctx, 22, 222, 258, 222, 140, 138, '#5d4038');
  ctx.fillStyle = '#f4f8fc';
  ctx.beginPath();
  ctx.moveTo(22, 222);
  ctx.lineTo(140, 138);
  ctx.lineTo(258, 222);
  ctx.lineTo(238, 222);
  ctx.lineTo(140, 154);
  ctx.lineTo(42, 222);
  ctx.closePath();
  ctx.fill();
  // Clock in the gable; hands tell a different time when changed
  fillCircle(ctx, 138, 148, 30, '#3a2c22');
  fillCircle(ctx, 138, 148, 25, '#fdf6e0');
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    paintLine(ctx, 138 + Math.cos(a) * 19, 148 + Math.sin(a) * 19, 138 + Math.cos(a) * 23, 148 + Math.sin(a) * 23, '#3a2c22', 2.4);
  }
  const hourAngle = changed('st-clock') ? -0.4 : -2.2;
  const minuteAngle = changed('st-clock') ? 2.6 : 0.5;
  paintLine(ctx, 138, 148, 138 + Math.cos(hourAngle) * 13, 148 + Math.sin(hourAngle) * 13, '#22242e', 4.5);
  paintLine(ctx, 138, 148, 138 + Math.cos(minuteAngle) * 20, 148 + Math.sin(minuteAngle) * 20, '#22242e', 3.2);
  fillCircle(ctx, 138, 148, 3.4, '#c83d3d');
  // Sign board
  fillRoundedRect(ctx, 62, 232, 156, 30, 6, '#2e4a6e');
  paintLabel(ctx, 'PINECREST', 140, 248, 'bold 19px Georgia, serif', '#fdf6e0');
  // Door and windows
  fillRoundedRect(ctx, 196, 322, 38, 90, 5, '#4a3626');
  paintWindow(ctx, 196, 334, 26, 30, true);
  fillCircle(ctx, 228, 380, 3.4, '#e8c877');
  paintWindow(ctx, 56, 282, 36, 44, true);
  // Travel poster; picture swaps between peaks and sun
  fillRoundedRect(ctx, 152, 292, 68, 64, 4, '#fdf6e0');
  strokeRoundedRect(ctx, 152, 292, 68, 64, 4, '#2e4a6e', 3.5);
  if (changed('st-poster')) {
    ctx.fillStyle = '#8fd4f2';
    ctx.fillRect(157, 297, 58, 40);
    fillCircle(ctx, 186, 317, 13, '#ffd76a');
    ctx.fillStyle = '#57a86b';
    ctx.beginPath();
    ctx.ellipse(186, 340, 30, 9, 0, Math.PI, 0);
    ctx.fill();
  } else {
    ctx.fillStyle = '#bfe0f2';
    ctx.fillRect(157, 297, 58, 40);
    paintTriangle(ctx, 158, 337, 182, 302, 200, 337, '#4a6a8f');
    paintTriangle(ctx, 186, 337, 204, 310, 215, 337, '#5d7fa3');
    paintTriangle(ctx, 176, 312, 182, 302, 189, 312, '#ffffff');
  }
  paintLabel(ctx, 'VISIT', 186, 347, 'bold 11px Georgia, serif', '#2e4a6e');
}

function paintTrain(ctx, changed) {
  const bodyY = 262;
  // Locomotive body
  fillRoundedRect(ctx, 330, bodyY, 248, 104, 12, '#2e6e5e');
  fillRoundedRect(ctx, 330, bodyY, 248, 26, 12, '#256355');
  ctx.fillStyle = '#f4f8fc';
  ctx.beginPath();
  ctx.ellipse(454, bodyY + 2, 126, 13, 0, Math.PI, 0);
  ctx.fill();
  // Cab
  fillRoundedRect(ctx, 500, bodyY - 58, 78, 66, 9, '#2e6e5e');
  fillRoundedRect(ctx, 492, bodyY - 68, 94, 16, 7, '#1f4d42');
  ctx.fillStyle = '#f4f8fc';
  ctx.fillRect(492, bodyY - 72, 94, 7);
  paintWindow(ctx, 518, bodyY - 48, 42, 38, true, '#1f4d42');
  // Chimney and steam
  ctx.fillStyle = '#33363e';
  ctx.fillRect(352, bodyY - 44, 26, 46);
  fillRoundedRect(ctx, 344, bodyY - 56, 42, 15, 5, '#33363e');
  const random = seededRandom(64);
  ctx.fillStyle = 'rgba(245,248,252,0.8)';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(366 + i * 20 + random() * 8, bodyY - 72 - i * 15, 13 + i * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass dome and stripe
  ctx.fillStyle = '#e8c877';
  ctx.beginPath();
  ctx.arc(428, bodyY + 2, 19, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(330, bodyY + 66, 248, 9);
  // Carriage windows; one gains a passenger
  for (let i = 0; i < 3; i += 1) {
    const x = 348 + i * 62;
    paintWindow(ctx, x, bodyY + 20, 40, 38, true, '#1f4d42');
    if (i === 1 && changed('st-train-window')) {
      fillCircle(ctx, x + 20, bodyY + 36, 9, '#8a5a3a');
      ctx.fillStyle = '#c83d3d';
      ctx.beginPath();
      ctx.ellipse(x + 20, bodyY + 56, 13, 9, 0, Math.PI, 0);
      ctx.fill();
      fillRoundedRect(ctx, x + 9, bodyY + 22, 22, 8, 4, '#2e4a6e');
    }
  }
  // Wheels and rods
  for (const [x, r] of [[366, 24], [432, 30], [512, 24], [556, 18]]) {
    fillCircle(ctx, x, bodyY + 116, r, '#33363e');
    fillCircle(ctx, x, bodyY + 116, r * 0.55, '#5d6470');
    fillCircle(ctx, x, bodyY + 116, 5, '#e8c877');
    for (let s = 0; s < 4; s += 1) {
      const a = (s / 4) * Math.PI;
      paintLine(ctx, x - Math.cos(a) * r * 0.8, bodyY + 116 - Math.sin(a) * r * 0.8, x + Math.cos(a) * r * 0.8, bodyY + 116 + Math.sin(a) * r * 0.8, '#454b56', 4);
    }
  }
  paintLine(ctx, 366, bodyY + 116, 512, bodyY + 116, '#c8ccd4', 5);
  // Headlamp
  paintGlow(ctx, 338, bodyY + 40, 42, 'rgba(255,220,130,0.55)');
  fillCircle(ctx, 338, bodyY + 40, 11, '#ffe29a');
  strokeRoundedRect(ctx, 327, bodyY + 29, 22, 22, 6, '#33363e', 3.5);
}

function paintSignalAndLamp(ctx, changed) {
  // Signal gantry light
  paintLine(ctx, 530, 300, 530, 196, '#3a3f4a', 7);
  fillRoundedRect(ctx, 514, 176, 32, 66, 8, '#22242e');
  const green = changed('st-signal');
  fillCircle(ctx, 530, 194, 10, green ? '#3d2b2b' : '#ff5252');
  if (!green) paintGlow(ctx, 530, 194, 26, 'rgba(255,82,82,0.55)');
  fillCircle(ctx, 530, 224, 10, green ? '#3ddc74' : '#24382c');
  if (green) paintGlow(ctx, 530, 224, 26, 'rgba(61,220,116,0.55)');
  // Platform lamp; glow colour is the difference
  paintLine(ctx, 252, 412, 252, 272, '#2e3a4a', 6);
  paintLine(ctx, 252, 272, 252, 258, '#2e3a4a', 6);
  const lampColor = changed('st-lamp') ? '#8fe3ff' : '#ffd76a';
  paintGlow(ctx, 252, 252, 46, changed('st-lamp') ? 'rgba(143,227,255,0.5)' : 'rgba(255,200,90,0.55)');
  fillRoundedRect(ctx, 238, 234, 28, 36, 7, '#2e3a4a');
  fillRoundedRect(ctx, 243, 239, 18, 26, 4, lampColor);
  paintTriangle(ctx, 234, 236, 270, 236, 252, 220, '#2e3a4a');
  ctx.fillStyle = '#f4f8fc';
  ctx.beginPath();
  ctx.ellipse(252, 228, 17, 6, 0, Math.PI, 0);
  ctx.fill();
}

function paintSnowman(ctx, changed) {
  const x = 84;
  fillCircle(ctx, x, 452, 34, '#ffffff');
  fillCircle(ctx, x, 404, 25, '#ffffff');
  fillCircle(ctx, x, 366, 18, '#ffffff');
  ctx.strokeStyle = 'rgba(140,170,200,0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, 452, 34, 0.2, Math.PI - 0.4);
  ctx.stroke();
  fillCircle(ctx, x - 6, 362, 2.6, '#22242e');
  fillCircle(ctx, x + 6, 362, 2.6, '#22242e');
  paintTriangle(ctx, x, 366, x + 24, 371, x, 374, '#f28c28');
  fillCircle(ctx, x, 398, 3.4, '#22242e');
  fillCircle(ctx, x, 414, 3.4, '#22242e');
  // Scarf: red normally, teal when changed, with stripes and a tail
  const scarf = changed('st-snowman') ? '#1fb6a6' : '#e5484d';
  const scarfDark = changed('st-snowman') ? '#128a7d' : '#b82e35';
  fillRoundedRect(ctx, x - 19, 378, 38, 13, 6, scarf);
  fillRoundedRect(ctx, x + 6, 386, 13, 34, 5, scarf);
  ctx.fillStyle = scarfDark;
  ctx.fillRect(x + 6, 402, 13, 6);
  ctx.fillRect(x - 19, 383, 38, 4);
  // Twig arms and hat
  paintLine(ctx, x - 20, 402, x - 48, 378, '#6b4a2e', 4.5);
  paintLine(ctx, x + 20, 402, x + 46, 384, '#6b4a2e', 4.5);
  fillRoundedRect(ctx, x - 17, 344, 34, 8, 3, '#33363e');
  fillRoundedRect(ctx, x - 12, 322, 24, 24, 4, '#33363e');
  ctx.fillStyle = '#f4f8fc';
  ctx.fillRect(x - 12, 320, 24, 6);
}

function paintPlatformLife(ctx, changed) {
  // Bench with snow
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(140, 428, 96, 9);
  ctx.fillRect(140, 404, 96, 8);
  ctx.fillRect(148, 437, 8, 26);
  ctx.fillRect(220, 437, 8, 26);
  ctx.fillStyle = '#f4f8fc';
  ctx.fillRect(140, 422, 96, 7);
  ctx.fillRect(140, 399, 96, 6);
  // Suitcase stack; the big case changes colour
  const caseColor = changed('st-suitcase') ? '#7a4fd0' : '#c83d3d';
  fillRoundedRect(ctx, 262, 424, 80, 56, 9, caseColor);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 4;
  ctx.strokeRect(262, 424, 80, 56);
  paintLine(ctx, 286, 424, 286, 480, 'rgba(0,0,0,0.3)', 5);
  paintLine(ctx, 318, 424, 318, 480, 'rgba(0,0,0,0.3)', 5);
  ctx.strokeStyle = '#3a2c22';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(302, 424, 16, Math.PI, 0);
  ctx.stroke();
  fillRoundedRect(ctx, 278, 440, 20, 14, 3, '#fdf6e0');
  fillCircle(ctx, 288, 447, 4.5, '#2e6e5e');
  fillRoundedRect(ctx, 276, 392, 54, 34, 7, '#2e6e8f');
  paintLine(ctx, 303, 392, 303, 426, 'rgba(0,0,0,0.3)', 4);
  // Pigeons pecking on the platform; one extra joins when changed
  const pigeons = changed('st-pigeons') ? [452, 484, 516] : [452, 516];
  for (const [index, x] of pigeons.entries()) {
    const y = 452 + (index % 2) * 8;
    ctx.fillStyle = index === 1 ? '#7d8aa0' : '#98a4b8';
    ctx.beginPath();
    ctx.ellipse(x, y, 17, 12, -0.25, 0, Math.PI * 2);
    ctx.fill();
    fillCircle(ctx, x + 15, y - 11, 8, index === 1 ? '#5d7fa3' : '#6d8aa8');
    paintTriangle(ctx, x + 22, y - 12, x + 31, y - 9, x + 22, y - 6, '#f2a03d');
    fillCircle(ctx, x + 17, y - 13, 1.9, '#22242e');
    paintTriangle(ctx, x - 15, y - 2, x - 30, y - 12, x - 12, y + 6, '#6d7a90');
    paintLine(ctx, x - 3, y + 11, x - 3, y + 19, '#e06a6a', 2.6);
    paintLine(ctx, x + 5, y + 11, x + 5, y + 19, '#e06a6a', 2.6);
  }
}

export function paintStationScene(ctx, variant, changed) {
  paintSkyGradient(ctx, '#a8c8e8', '#e8f2fa');
  // Pale winter sun and mountains
  paintGlow(ctx, 452, 66, 66, 'rgba(255,240,200,0.7)');
  fillCircle(ctx, 452, 66, 26, '#fdf0c0');
  ctx.fillStyle = '#7d9cc0';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(110, 176);
  ctx.lineTo(210, 268);
  ctx.lineTo(330, 162);
  ctx.lineTo(452, 272);
  ctx.lineTo(PANEL_WIDTH, 196);
  ctx.lineTo(PANEL_WIDTH, PANEL_HEIGHT);
  ctx.lineTo(0, PANEL_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (const [x, y, w] of [[110, 176, 34], [330, 162, 40], [596, 196, 30]]) {
    ctx.beginPath();
    ctx.moveTo(x - w, y + 34);
    ctx.lineTo(x, y);
    ctx.lineTo(x + w, y + 34);
    ctx.lineTo(x + w * 0.4, y + 24);
    ctx.lineTo(x, y + 36);
    ctx.lineTo(x - w * 0.45, y + 22);
    ctx.closePath();
    ctx.fill();
  }
  paintPineTree(ctx, 282, 330, 130, '#4a3626', '#2e5f4a');
  paintPineTree(ctx, 312, 338, 96, '#4a3626', '#35705a');
  // Snowy ground and platform
  ctx.fillStyle = '#eef5fb';
  ctx.fillRect(0, 392, PANEL_WIDTH, PANEL_HEIGHT - 392);
  ctx.fillStyle = '#c9d6e4';
  ctx.fillRect(0, 404, PANEL_WIDTH, 62);
  ctx.fillStyle = '#f7fbff';
  ctx.fillRect(0, 404, PANEL_WIDTH, 10);
  ctx.strokeStyle = 'rgba(90,110,140,0.35)';
  ctx.lineWidth = 2.5;
  for (let x = 30; x < PANEL_WIDTH; x += 74) {
    ctx.beginPath();
    ctx.moveTo(x, 414);
    ctx.lineTo(x - 14, 466);
    ctx.stroke();
  }
  paintStationBuilding(ctx, changed);
  paintTrain(ctx, changed);
  paintSignalAndLamp(ctx, changed);
  // Tracks in the foreground
  ctx.fillStyle = '#8d99ac';
  ctx.fillRect(0, 472, PANEL_WIDTH, 40);
  ctx.fillStyle = '#5d4632';
  for (let x = 8; x < PANEL_WIDTH; x += 42) ctx.fillRect(x, 482, 26, 9);
  ctx.fillStyle = '#c8d2de';
  ctx.fillRect(0, 478, PANEL_WIDTH, 5);
  ctx.fillRect(0, 494, PANEL_WIDTH, 5);
  paintSnowman(ctx, changed);
  paintPlatformLife(ctx, changed);
  // Falling snow, identical in both panels
  const random = seededRandom(314);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 130; i += 1) {
    ctx.beginPath();
    ctx.arc(random() * PANEL_WIDTH, random() * PANEL_HEIGHT, 1.4 + random() * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
