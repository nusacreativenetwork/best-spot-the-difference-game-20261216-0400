// Scene: a clockmaker's workshop wall of gears, blueprints and tools.

import {
  PANEL_WIDTH, PANEL_HEIGHT, seededRandom, paintSkyGradient,
  paintGlow, fillCircle, fillRoundedRect, strokeRoundedRect, paintLine,
  paintTriangle, paintLabel,
} from './draw-helpers.js';

function paintGear(ctx, x, y, radius, teeth, color, hubColor, rotation = 0) {
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i += 1) {
    const a = rotation + (i / teeth) * Math.PI * 2;
    ctx.save();
    ctx.translate(x + Math.cos(a) * radius, y + Math.sin(a) * radius);
    ctx.rotate(a);
    ctx.fillRect(-radius * 0.16, -radius * 0.17, radius * 0.34, radius * 0.34);
    ctx.restore();
  }
  fillCircle(ctx, x, y, radius, color);
  fillCircle(ctx, x, y, radius * 0.72, hubColor);
  for (let i = 0; i < 5; i += 1) {
    const a = rotation + (i / 5) * Math.PI * 2;
    fillCircle(ctx, x + Math.cos(a) * radius * 0.45, y + Math.sin(a) * radius * 0.45, radius * 0.16, color);
  }
  fillCircle(ctx, x, y, radius * 0.2, color);
  fillCircle(ctx, x, y, radius * 0.09, '#33302e');
}

function paintTowerClock(ctx, changed) {
  const x = 298;
  // Wooden case
  fillRoundedRect(ctx, x - 86, 34, 172, 330, 14, '#6b4630');
  fillRoundedRect(ctx, x - 74, 46, 148, 306, 10, '#7d563c');
  paintTriangle(ctx, x - 96, 44, x + 96, 44, x, -6, '#54382a');
  // Cuckoo door above the dial; the bird pops out when changed
  fillRoundedRect(ctx, x - 24, 50, 48, 48, 20, '#3d2a1e');
  if (changed('cw-cuckoo')) {
    paintLine(ctx, x, 98, x, 84, '#8a623e', 5);
    ctx.fillStyle = '#e5484d';
    ctx.beginPath();
    ctx.ellipse(x, 72, 15, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    fillCircle(ctx, x + 11, 60, 9, '#f2b81e');
    paintTriangle(ctx, x + 19, 59, x + 30, 63, x + 19, 67, '#f28c28');
    fillCircle(ctx, x + 13, 58, 2.2, '#22242e');
    ctx.fillStyle = '#b82e35';
    ctx.beginPath();
    ctx.ellipse(x - 4, 70, 10, 6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    paintTriangle(ctx, x - 14, 74, x - 28, 64, x - 12, 84, '#8a2e35');
  } else {
    fillRoundedRect(ctx, x - 18, 56, 36, 40, 16, '#8a623e');
    fillCircle(ctx, x + 10, 78, 3.2, '#e8c877');
    paintStarOnDoor(ctx, x - 4, 74);
  }
  // Dial
  fillCircle(ctx, x, 196, 66, '#3d2a1e');
  fillCircle(ctx, x, 196, 58, '#fdf6e0');
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    paintLine(
      ctx, x + Math.cos(a) * (big ? 44 : 49), 196 + Math.sin(a) * (big ? 44 : 49),
      x + Math.cos(a) * 54, 196 + Math.sin(a) * 54, '#3d2a1e', big ? 5 : 3,
    );
  }
  paintLabel(ctx, 'XII', x, 156, 'bold 17px Georgia, serif', '#6b4630');
  paintLabel(ctx, 'VI', x, 238, 'bold 17px Georgia, serif', '#6b4630');
  const hourAngle = changed('cw-clock-hands') ? 0.9 : -1.9;
  const minuteAngle = changed('cw-clock-hands') ? -2.4 : 1.1;
  paintLine(ctx, x, 196, x + Math.cos(hourAngle) * 32, 196 + Math.sin(hourAngle) * 32, '#22242e', 7);
  paintLine(ctx, x, 196, x + Math.cos(minuteAngle) * 46, 196 + Math.sin(minuteAngle) * 46, '#22242e', 5);
  fillCircle(ctx, x, 196, 6, '#c83d3d');
  // Glass pendulum chamber
  fillRoundedRect(ctx, x - 52, 272, 104, 118, 10, 'rgba(30,36,54,0.88)');
  strokeRoundedRect(ctx, x - 52, 272, 104, 118, 10, '#3d2a1e', 5);
  paintLine(ctx, x, 278, x + 14, 338, '#c8b088', 4);
  if (changed('cw-pendulum')) {
    paintStarShape(ctx, x + 16, 352, 21, '#e8c877');
  } else {
    fillCircle(ctx, x + 16, 352, 19, '#e8c877');
    fillCircle(ctx, x + 10, 345, 6, '#fff0c0');
  }
  // Weights on chains
  for (const dx of [-38, 38]) {
    ctx.strokeStyle = '#8d94a8';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x + dx, 272);
    ctx.lineTo(x + dx, 322);
    ctx.stroke();
    ctx.setLineDash([]);
    fillRoundedRect(ctx, x + dx - 8, 322, 16, 34, 7, '#a8843e');
  }
}

function paintStarOnDoor(ctx, x, y) {
  ctx.fillStyle = '#e8c877';
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 8 : 3.6;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function paintStarShape(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? radius : radius * 0.48;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function paintBlueprint(ctx, changed) {
  fillRoundedRect(ctx, 52, 282, 132, 108, 4, '#2e5f8f');
  strokeRoundedRect(ctx, 52, 282, 132, 108, 4, '#1f4568', 4);
  ctx.strokeStyle = 'rgba(220,240,255,0.9)';
  ctx.lineWidth = 2.6;
  if (changed('cw-blueprint')) {
    // Gear design
    ctx.beginPath();
    ctx.arc(118, 336, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(118, 336, 13, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      paintLine(ctx, 118 + Math.cos(a) * 30, 336 + Math.sin(a) * 30, 118 + Math.cos(a) * 40, 336 + Math.sin(a) * 40, 'rgba(220,240,255,0.9)', 5);
    }
  } else {
    // Tower design
    ctx.strokeRect(96, 306, 44, 66);
    ctx.beginPath();
    ctx.moveTo(90, 306);
    ctx.lineTo(118, 282 + 6);
    ctx.lineTo(146, 306);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(118, 330, 14, 0, Math.PI * 2);
    ctx.stroke();
    paintLine(ctx, 118, 330, 118, 320, 'rgba(220,240,255,0.9)', 2.6);
    paintLine(ctx, 118, 330, 126, 336, 'rgba(220,240,255,0.9)', 2.6);
  }
  ctx.strokeStyle = 'rgba(220,240,255,0.55)';
  ctx.lineWidth = 2;
  for (const y of [300, 362, 374]) {
    ctx.beginPath();
    ctx.moveTo(62, y);
    ctx.lineTo(y === 300 ? 92 : 174, y);
    ctx.stroke();
  }
  fillCircle(ctx, 60, 290, 4, '#e5484d');
  fillCircle(ctx, 176, 290, 4, '#e5484d');
}

function paintShelvesAndLamp(ctx, changed) {
  // Hanging lamp; lit or dark
  paintLine(ctx, 452, 0, 452, 62, '#33302e', 4);
  const lit = !changed('cw-lamp');
  if (lit) paintGlow(ctx, 452, 104, 78, 'rgba(255,205,100,0.55)');
  paintTriangle(ctx, 416, 104, 488, 104, 452, 58, lit ? '#2e7d6e' : '#5d6470');
  fillCircle(ctx, 452, 106, 13, lit ? '#ffe29a' : '#9aa2ae');
  // Right shelf with jars; one jar's contents change colour
  ctx.fillStyle = '#6b4630';
  ctx.fillRect(408, 362, 168, 11);
  ctx.fillRect(408, 268, 168, 11);
  const jarContents = ['#c85a3a', '#3f9e5f', '#e8c877'];
  for (let i = 0; i < 3; i += 1) {
    const x = 432 + i * 52;
    fillRoundedRect(ctx, x - 17, 224, 34, 44, 7, 'rgba(200,230,245,0.75)');
    fillRoundedRect(ctx, x - 13, 238, 26, 26, 5, jarContents[i]);
    fillRoundedRect(ctx, x - 14, 216, 28, 10, 3, '#8a623e');
  }
  for (let i = 0; i < 3; i += 1) {
    const x = 432 + i * 52;
    const isTarget = i === 2;
    const contents = isTarget && changed('cw-jar') ? '#4f8fe8' : ['#b678e8', '#e58fb0', '#f28c28'][i];
    fillRoundedRect(ctx, x - 17, 318, 34, 44, 7, 'rgba(200,230,245,0.75)');
    fillRoundedRect(ctx, x - 13, 332, 26, 26, 5, contents);
    fillRoundedRect(ctx, x - 14, 310, 28, 10, 3, '#8a623e');
    if (isTarget) {
      for (let s = 0; s < 4; s += 1) fillCircle(ctx, x - 7 + s * 5, 340 + (s % 2) * 9, 2.6, 'rgba(255,255,255,0.85)');
    }
  }
  // Books on the left wall shelf
  ctx.fillStyle = '#6b4630';
  ctx.fillRect(24, 268, 168, 11);
  const bookColors = ['#c83d3d', '#2e6e8f', '#3f9e5f', '#e8a13e', '#7a4fd0', '#2e7d6e'];
  let bx = 34;
  const random = seededRandom(18);
  for (let i = 0; i < 7; i += 1) {
    const w = 15 + random() * 9;
    const h = 40 + random() * 14;
    fillRoundedRect(ctx, bx, 268 - h, w, h, 2, bookColors[i % bookColors.length]);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(bx + 3, 268 - h + 7, w - 6, 3);
    bx += w + 4;
  }
}

function paintWorkbench(ctx, changed) {
  // Bench top and legs
  ctx.fillStyle = '#7d563c';
  ctx.fillRect(0, 446, PANEL_WIDTH, 18);
  ctx.fillStyle = '#5f4128';
  ctx.fillRect(0, 464, PANEL_WIDTH, PANEL_HEIGHT - 464);
  for (const x of [40, 200, 380, 536]) ctx.fillRect(x, 464, 16, 48);
  // Open pocket watch and tools on the bench
  fillCircle(ctx, 150, 436, 21, '#e8c877');
  fillCircle(ctx, 150, 436, 16, '#fdf6e0');
  paintLine(ctx, 150, 436, 150, 425, '#22242e', 3);
  paintLine(ctx, 150, 436, 159, 441, '#22242e', 3);
  paintLine(ctx, 196, 442, 238, 428, '#8d94a8', 6);
  fillRoundedRect(ctx, 186, 436, 22, 11, 4, '#c83d3d');
  paintLine(ctx, 262, 444, 306, 444, '#5d6470', 7);
  fillCircle(ctx, 312, 444, 8, '#5d6470');
  // Small gears scattered
  paintGear(ctx, 96, 434, 15, 8, '#b08a4a', '#8a6a34', 0.4);
  paintGear(ctx, 352, 438, 12, 8, '#8d94a8', '#6d7484', 1.1);
  // Toolbox; colour is the difference
  const boxColor = changed('cw-toolbox') ? '#2e9e8f' : '#c83d3d';
  const boxDark = changed('cw-toolbox') ? '#1f7a6e' : '#9c2e2e';
  fillRoundedRect(ctx, 420, 416, 92, 48, 8, boxColor);
  fillRoundedRect(ctx, 420, 416, 92, 16, 8, boxDark);
  ctx.strokeStyle = '#33302e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(466, 416, 24, Math.PI, 0);
  ctx.stroke();
  fillRoundedRect(ctx, 456, 430, 20, 16, 3, '#e8c877');
  fillCircle(ctx, 466, 438, 4, '#33302e');
  // Stool
  fillRoundedRect(ctx, 66, 470, 64, 12, 6, '#8a623e');
  paintLine(ctx, 78, 482, 70, 510, '#6b4630', 7);
  paintLine(ctx, 118, 482, 126, 510, '#6b4630', 7);
}

export function paintClockworkScene(ctx, variant, changed) {
  paintSkyGradient(ctx, '#4a3b34', '#6e5646');
  // Wall planks and wainscot
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2.5;
  for (let x = 48; x < PANEL_WIDTH; x += 62) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 446);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,170,0.10)';
  ctx.fillRect(0, 0, PANEL_WIDTH, 120);
  // Window with evening light, left
  fillRoundedRect(ctx, 28, 34, 92, 118, 8, '#3d2a1e');
  const gradient = ctx.createLinearGradient(0, 40, 0, 146);
  gradient.addColorStop(0, '#f2b183');
  gradient.addColorStop(1, '#7d86b8');
  ctx.fillStyle = gradient;
  ctx.fillRect(36, 42, 76, 102);
  fillCircle(ctx, 88, 118, 15, '#ffb36b');
  paintTriangle(ctx, 36, 144, 74, 100, 112, 144, 'rgba(60,50,80,0.65)');
  paintLine(ctx, 74, 42, 74, 144, '#3d2a1e', 5);
  paintLine(ctx, 36, 93, 112, 93, '#3d2a1e', 5);
  // Wall gears; metal colour is the difference
  paintGear(ctx, 108, 192, 42, 10, changed('cw-gear-big') ? '#4f8fe8' : '#c9973f', changed('cw-gear-big') ? '#2e5fb8' : '#9c742e', 0.25);
  paintGear(ctx, 492, 196, 36, 9, changed('cw-gear-small') ? '#e58fb0' : '#8d94a8', changed('cw-gear-small') ? '#b85c86' : '#6d7484', 0.7);
  paintGear(ctx, 182, 128, 20, 8, '#a8843e', '#7d5f28', 1.2);
  paintGear(ctx, 420, 150, 17, 8, '#b08a4a', '#8a6a34', 0.2);
  // Hanging keys
  for (const [x, y] of [[196, 330], [404, 330]]) {
    paintLine(ctx, x, y - 34, x, y, '#8d94a8', 3);
    ctx.strokeStyle = '#e8c877';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y + 8, 10, 0, Math.PI * 2);
    ctx.stroke();
    paintLine(ctx, x, y + 17, x, y + 42, '#e8c877', 6);
    paintLine(ctx, x, y + 34, x + 11, y + 34, '#e8c877', 5);
    paintLine(ctx, x, y + 43, x + 9, y + 43, '#e8c877', 5);
  }
  paintTowerClock(ctx, changed);
  paintBlueprint(ctx, changed);
  paintShelvesAndLamp(ctx, changed);
  paintWorkbench(ctx, changed);
}
