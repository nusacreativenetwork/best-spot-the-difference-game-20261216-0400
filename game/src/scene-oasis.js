// Scene: a desert oasis camp at dusk, palms around still water.

import {
  PANEL_WIDTH, PANEL_HEIGHT, seededRandom, paintSkyGradient, paintStarField,
  paintGlow, fillCircle, fillRoundedRect, paintLine, paintTriangle, paintStar,
} from './draw-helpers.js';

function paintPalmTree(ctx, x, baseY, height, lean, dates) {
  const topX = x + lean;
  const topY = baseY - height;
  ctx.strokeStyle = '#8a6a48';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + lean * 0.3, baseY - height * 0.6, topX, topY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 7; i += 1) {
    const t = i / 7;
    const px = x + lean * t * t;
    const py = baseY - height * t;
    ctx.beginPath();
    ctx.moveTo(px - 8, py);
    ctx.lineTo(px + 8, py - 5);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i += 1) {
    const spread = (i - 3.5) * 24;
    ctx.strokeStyle = i % 2 ? '#2e9e5b' : '#35a862';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + spread * 0.7, topY - 42, topX + spread * 1.55, topY + 16 + Math.abs(i - 3.5) * 9);
    ctx.stroke();
  }
  fillCircle(ctx, topX - 9, topY + 10, 8.5, '#6b4a2e');
  fillCircle(ctx, topX + 9, topY + 12, 8, '#7a5636');
  if (dates) {
    // Hanging cluster of ripe dates (the difference on the tall palm)
    const random = seededRandom(8);
    for (let i = 0; i < 22; i += 1) {
      const dx = (random() - 0.5) * 30;
      const dy = random() * 44;
      fillCircle(ctx, topX + 18 + dx * 0.6, topY + 22 + dy, 5.2, i % 2 ? '#e5484d' : '#f28c28');
    }
  }
}

function paintTent(ctx, changed) {
  const x = 202;
  // Canvas tent with striped trim
  paintTriangle(ctx, x - 96, 420, x + 96, 420, x, 292, '#e8dcc0');
  paintTriangle(ctx, x - 96, 420, x, 292, x - 30, 420, '#d9c8a4');
  ctx.strokeStyle = '#b85c38';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 78, 396);
  ctx.lineTo(x + 78, 396);
  ctx.stroke();
  // Door flap with warm light
  paintTriangle(ctx, x - 30, 420, x + 30, 420, x, 336, '#8a5a34');
  paintTriangle(ctx, x - 18, 420, x + 18, 420, x, 352, '#ffb84d');
  paintGlow(ctx, x, 404, 44, 'rgba(255,184,77,0.45)');
  // Flag on the tent pole; colour is the difference
  paintLine(ctx, x, 292, x, 262, '#6b4a2e', 4.5);
  const flag = changed('oa-tent-flag') ? '#1fb6a6' : '#e5484d';
  ctx.fillStyle = flag;
  ctx.beginPath();
  ctx.moveTo(x, 264);
  ctx.quadraticCurveTo(x + 22, 258, x + 38, 268);
  ctx.quadraticCurveTo(x + 22, 278, x, 282);
  ctx.closePath();
  ctx.fill();
  paintStar(ctx, x + 15, 271, 5.5, '#ffffff');
  // Guy ropes and pegs
  paintLine(ctx, x - 80, 400, x - 122, 448, 'rgba(90,70,50,0.8)', 2.6);
  paintLine(ctx, x + 80, 400, x + 122, 448, 'rgba(90,70,50,0.8)', 2.6);
  // Clay pots beside the tent
  for (const [px, scale] of [[96, 1], [122, 0.72]]) {
    ctx.fillStyle = '#b85c38';
    ctx.beginPath();
    ctx.ellipse(px, 438, 17 * scale, 21 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRoundedRect(ctx, px - 9 * scale, 412, 18 * scale, 10, 3, '#9c4a2c');
    ctx.strokeStyle = '#fdf0d8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(px, 438, 13 * scale, 7 * scale, 0, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
}

function paintCamel(ctx, changed) {
  const x = 458;
  const y = 336;
  const coat = '#c9975c';
  const coatDark = '#a87a42';
  // Legs
  for (const [dx, bend] of [[-52, 6], [-34, -4], [40, -5], [58, 7]]) {
    paintLine(ctx, x + dx, y + 34, x + dx + bend, y + 78, coatDark, 11);
    paintLine(ctx, x + dx + bend, y + 78, x + dx + bend + 3, y + 116, coat, 9);
    fillRoundedRect(ctx, x + dx + bend - 4, y + 112, 17, 8, 3, coatDark);
  }
  // Body with one hump
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 74, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - 4, y - 16, 34, 27, 0, Math.PI, 0);
  ctx.fill();
  // Saddle blanket; pattern colour is the difference
  const blanket = changed('oa-camel') ? '#1fb6a6' : '#c83d6e';
  const blanketTrim = changed('oa-camel') ? '#ffd76a' : '#7a4fd0';
  fillRoundedRect(ctx, x - 40, y - 34, 76, 46, 9, blanket);
  ctx.fillStyle = blanketTrim;
  ctx.fillRect(x - 40, y + 2, 76, 9);
  for (let i = 0; i < 4; i += 1) {
    paintStar(ctx, x - 26 + i * 19, y - 16, 6.5, '#ffffff');
  }
  // Neck and head
  ctx.strokeStyle = coat;
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 62, y + 2);
  ctx.quadraticCurveTo(x + 92, y - 34, x + 96, y - 72);
  ctx.stroke();
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(x + 108, y - 78, 24, 14, 0.25, 0, Math.PI * 2);
  ctx.fill();
  fillCircle(ctx, x + 94, y - 90, 7, coatDark);
  fillCircle(ctx, x + 104, y - 82, 3.2, '#2c2118');
  fillCircle(ctx, x + 124, y - 72, 2.8, '#2c2118');
  paintLine(ctx, x + 112, y - 66, x + 126, y - 68, coatDark, 3);
  // Halter with tassel
  ctx.strokeStyle = '#c83d3d';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.ellipse(x + 104, y - 76, 17, 12, 0.25, 0, Math.PI * 2);
  ctx.stroke();
  paintLine(ctx, x + 92, y - 64, x + 90, y - 40, '#c83d3d', 3.5);
  fillCircle(ctx, x + 90, y - 36, 5, '#ffd76a');
  // Tail
  paintLine(ctx, x - 72, y + 4, x - 84, y + 52, coatDark, 6);
  fillCircle(ctx, x - 85, y + 58, 7, '#6b4a2e');
}

function paintCampfire(ctx, changed) {
  const x = 322;
  const y = 442;
  paintGlow(ctx, x, y - 6, 74, 'rgba(255,150,60,0.5)');
  // Logs
  paintLine(ctx, x - 34, y + 16, x + 30, y + 4, '#6b4630', 11);
  paintLine(ctx, x + 34, y + 16, x - 28, y + 2, '#7d563c', 11);
  // Flames
  const flameLayers = [
    [30, 52, '#e85d28'], [21, 40, '#f28c28'], [12, 28, '#ffd23e'],
  ];
  for (const [w, h, color] of flameLayers) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - w, y + 12);
    ctx.quadraticCurveTo(x - w * 0.7, y - h * 0.5, x, y - h);
    ctx.quadraticCurveTo(x + w * 0.7, y - h * 0.5, x + w, y + 12);
    ctx.quadraticCurveTo(x, y + 20, x - w, y + 12);
    ctx.fill();
  }
  // Stones around the fire
  const random = seededRandom(21);
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * Math.PI * 2;
    fillCircle(ctx, x + Math.cos(a) * 46, y + 14 + Math.sin(a) * 13, 8 + random() * 4, '#8d8578');
  }
  if (changed('oa-fire')) {
    // Kettle on a tripod over the flames
    paintLine(ctx, x - 30, y + 18, x, y - 62, '#4a4038', 5);
    paintLine(ctx, x + 30, y + 18, x, y - 62, '#4a4038', 5);
    paintLine(ctx, x, y - 62, x, y - 40, '#4a4038', 3.5);
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath();
    ctx.ellipse(x, y - 26, 19, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    paintTriangle(ctx, x + 16, y - 32, x + 32, y - 40, x + 18, y - 20, '#3a3f4a');
    ctx.strokeStyle = '#3a3f4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y - 38, 12, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x + 34 + i * 5, y - 48 - i * 11, 4.5 + i * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintPond(ctx, changed) {
  const gradient = ctx.createLinearGradient(0, 440, 0, 512);
  gradient.addColorStop(0, '#3e8fb8');
  gradient.addColorStop(1, '#256a96');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(228, 486, 196, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  // Sunset reflections
  ctx.strokeStyle = 'rgba(255,190,110,0.75)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const random = seededRandom(33);
  for (let i = 0; i < 12; i += 1) {
    const x = 90 + random() * 270;
    const y = 458 + random() * 44;
    const len = 16 + random() * 34;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220,245,255,0.6)';
  ctx.lineWidth = 2.6;
  for (const r of [46, 84, 128]) {
    ctx.beginPath();
    ctx.ellipse(228, 486, r, r * 0.22, 0, 0.4, Math.PI - 0.6);
    ctx.stroke();
  }
  // Reeds at the edge
  for (const baseX of [52, 70, 392, 410]) {
    for (let i = 0; i < 5; i += 1) {
      const x = baseX + (i - 2) * 7;
      paintLine(ctx, x, 478, x + (i - 2) * 5, 428 - Math.abs(i - 2) * -6, '#2e7d5b', 4);
      fillRoundedRect(ctx, x + (i - 2) * 5 - 3, 420 - Math.abs(i - 2) * -6, 6, 15, 3, '#8a623e');
    }
  }
  if (changed('oa-pond-duck')) {
    const x = 228;
    const y = 478;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(x, y + 10, 34, 8, 0, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = '#f4f0e4';
    ctx.beginPath();
    ctx.ellipse(x, y, 21, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e7d5b';
    ctx.beginPath();
    ctx.ellipse(x - 3, y - 3, 13, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    fillCircle(ctx, x + 17, y - 14, 10, '#f4f0e4');
    paintTriangle(ctx, x + 25, y - 15, x + 39, y - 11, x + 25, y - 7, '#f28c28');
    fillCircle(ctx, x + 20, y - 17, 2.4, '#22242e');
    paintTriangle(ctx, x - 19, y - 4, x - 33, y - 17, x - 9, y - 13, '#d9d2bc');
  }
}

export function paintOasisScene(ctx, variant, changed) {
  paintSkyGradient(ctx, '#3a3f78', '#f28c5c');
  paintStarField(ctx, 555, 70, 190);
  // Sun low over the dunes; it sinks further when changed
  const sunY = changed('oa-sun') ? 132 : 104;
  paintGlow(ctx, 108, sunY, 92, 'rgba(255,170,90,0.65)');
  fillCircle(ctx, 108, sunY, 38, '#ffb36b');
  fillCircle(ctx, 108, sunY, 30, '#ffd29a');
  // Evening star; it flares when changed
  if (changed('oa-star')) {
    paintGlow(ctx, 402, 92, 40, 'rgba(255,246,200,0.85)');
    paintStar(ctx, 402, 92, 17, '#fff6c8');
  } else {
    paintGlow(ctx, 402, 92, 16, 'rgba(255,246,200,0.5)');
    paintStar(ctx, 402, 92, 8, '#fff6c8');
  }
  fillCircle(ctx, 486, 58, 17, '#f4ecd2');
  fillCircle(ctx, 494, 52, 14, '#454a80');
  // Dunes
  const duneLayers = [
    ['#d99a5c', 330, 60], ['#e8ae6e', 386, 74], ['#f2c184', 448, 66],
  ];
  for (const [color, baseY, lift] of duneLayers) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.quadraticCurveTo(160, baseY - lift, 330, baseY - 12);
    ctx.quadraticCurveTo(480, baseY + 26, PANEL_WIDTH, baseY - lift * 0.55);
    ctx.lineTo(PANEL_WIDTH, PANEL_HEIGHT);
    ctx.lineTo(0, PANEL_HEIGHT);
    ctx.closePath();
    ctx.fill();
  }
  // Cactus with an optional bloom
  const cactusX = 72;
  ctx.strokeStyle = '#2e8f5b';
  ctx.lineCap = 'round';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(cactusX, 420);
  ctx.lineTo(cactusX, 292);
  ctx.stroke();
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(cactusX - 4, 356);
  ctx.quadraticCurveTo(cactusX - 38, 352, cactusX - 38, 316);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cactusX + 4, 376);
  ctx.quadraticCurveTo(cactusX + 36, 372, cactusX + 36, 338);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  paintLine(ctx, cactusX - 6, 408, cactusX - 6, 300, 'rgba(255,255,255,0.35)', 3);
  if (changed('oa-cactus-flower')) {
    paintGlow(ctx, cactusX, 282, 30, 'rgba(255,158,203,0.6)');
    for (let p = 0; p < 6; p += 1) {
      const a = (p / 6) * Math.PI * 2;
      fillCircle(ctx, cactusX + Math.cos(a) * 11, 282 + Math.sin(a) * 11, 8.5, '#ff7eb0');
    }
    fillCircle(ctx, cactusX, 282, 6.5, '#ffd76a');
  }
  paintTent(ctx, changed);
  paintPalmTree(ctx, 500, 452, 268, 18, changed('oa-palm-dates'));
  paintPalmTree(ctx, 548, 466, 196, -14, false);
  paintPalmTree(ctx, 356, 440, 150, -20, false);
  paintCamel(ctx, changed);
  paintPond(ctx, changed);
  paintCampfire(ctx, changed);
  // Camp lantern on a post; glow colour is the difference
  paintLine(ctx, 140, 486, 140, 438, '#5a4632', 6);
  paintLine(ctx, 140, 438, 140, 428, '#5a4632', 6);
  const lantern = changed('oa-lantern') ? '#6ee7ff' : '#ffb84d';
  paintGlow(ctx, 140, 424, 40, changed('oa-lantern') ? 'rgba(110,231,255,0.5)' : 'rgba(255,184,77,0.55)');
  fillRoundedRect(ctx, 126, 406, 28, 36, 7, '#4a3626');
  fillRoundedRect(ctx, 131, 411, 18, 26, 4, lantern);
  paintTriangle(ctx, 122, 408, 158, 408, 140, 392, '#4a3626');
  // Rug and cushions by the fire
  ctx.fillStyle = '#a83d5c';
  ctx.beginPath();
  ctx.moveTo(396, 488);
  ctx.lineTo(510, 488);
  ctx.lineTo(532, 512);
  ctx.lineTo(378, 512);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 3;
  ctx.stroke();
  fillRoundedRect(ctx, 420, 472, 34, 20, 8, '#1fb6a6');
  fillRoundedRect(ctx, 462, 474, 34, 20, 8, '#7a4fd0');
}
