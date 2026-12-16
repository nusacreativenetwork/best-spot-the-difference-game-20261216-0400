// Scene: a grand glasshouse of palms, ferns and a fountain, by day and
// again at midnight with string lights and fireflies.

import {
  PANEL_WIDTH, PANEL_HEIGHT, seededRandom, paintSkyGradient, paintStarField,
  paintGlow, fillCircle, fillRoundedRect, strokeRoundedRect, paintLine,
  paintTriangle, paintCloud,
} from './draw-helpers.js';

function paintSunOrMoon(ctx, changed, night) {
  const x = 518;
  const y = 72;
  if (night && changed) {
    paintGlow(ctx, x, y, 58, 'rgba(210,225,255,0.4)');
    fillCircle(ctx, x, y, 27, '#f4ecd2');
    fillCircle(ctx, x + 14, y - 8, 23, '#16224a');
    return;
  }
  if (night) {
    paintGlow(ctx, x, y, 58, 'rgba(210,225,255,0.4)');
    fillCircle(ctx, x, y, 27, '#f4ecd2');
    fillCircle(ctx, x - 8, y - 5, 5, '#e2d5b0');
    fillCircle(ctx, x + 9, y + 10, 4, '#e2d5b0');
    return;
  }
  paintGlow(ctx, x, y, 74, 'rgba(255,220,120,0.65)');
  ctx.strokeStyle = '#ffcf5c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 36, y + Math.sin(a) * 36);
    ctx.lineTo(x + Math.cos(a) * 48, y + Math.sin(a) * 48);
    ctx.stroke();
  }
  fillCircle(ctx, x, y, 30, '#ffd76a');
  fillCircle(ctx, x, y, 24, '#ffe29a');
  if (changed) paintCloud(ctx, x - 6, y + 16, 1.05, 'rgba(255,255,255,0.96)');
}

function paintGlassShell(ctx, night) {
  // Arched glass roof and walls
  const glass = night ? 'rgba(120,170,230,0.16)' : 'rgba(190,235,255,0.30)';
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(48, 470);
  ctx.lineTo(48, 250);
  ctx.quadraticCurveTo(48, 96, 298, 84);
  ctx.quadraticCurveTo(548, 96, 548, 250);
  ctx.lineTo(548, 470);
  ctx.closePath();
  ctx.fill();
  // Frame ribs
  ctx.strokeStyle = night ? '#8fa8c8' : '#4e7a6a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(48, 470);
  ctx.lineTo(48, 250);
  ctx.quadraticCurveTo(48, 96, 298, 84);
  ctx.quadraticCurveTo(548, 96, 548, 250);
  ctx.lineTo(548, 470);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (const x of [128, 208, 298, 388, 468]) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, x === 298 ? 86 : 118 + Math.abs(x - 298) * 0.32);
    ctx.stroke();
  }
  for (const y of [210, 300, 390]) {
    ctx.beginPath();
    ctx.moveTo(50, y);
    ctx.lineTo(546, y);
    ctx.stroke();
  }
  // Finial
  paintLine(ctx, 298, 84, 298, 58, night ? '#8fa8c8' : '#4e7a6a', 4);
  fillCircle(ctx, 298, 52, 7, '#e8c877');
}

function paintStringLights(ctx, changed, night) {
  const strands = [
    { from: [70, 150], to: [298, 108], sag: 46 },
    { from: [298, 108], to: [428, 142], sag: 34 },
    { from: [428, 142], to: [540, 170], sag: 30 },
  ];
  for (const strand of strands) {
    ctx.strokeStyle = 'rgba(40,50,60,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(strand.from[0], strand.from[1]);
    ctx.quadraticCurveTo(
      (strand.from[0] + strand.to[0]) / 2,
      Math.max(strand.from[1], strand.to[1]) + strand.sag,
      strand.to[0], strand.to[1],
    );
    ctx.stroke();
    for (let i = 1; i < 8; i += 1) {
      const t = i / 8;
      const x = (1 - t) * (1 - t) * strand.from[0] + 2 * (1 - t) * t * ((strand.from[0] + strand.to[0]) / 2) + t * t * strand.to[0];
      const y = (1 - t) * (1 - t) * strand.from[1] + 2 * (1 - t) * t * (Math.max(strand.from[1], strand.to[1]) + strand.sag) + t * t * strand.to[1];
      const warm = !changed || strand.to[0] !== 428;
      const color = night ? (warm ? '#ffd76a' : '#6ee7ff') : (warm ? '#ffe9a8' : '#a8ecff');
      if (night) paintGlow(ctx, x, y + 7, 17, warm ? 'rgba(255,200,90,0.5)' : 'rgba(110,231,255,0.55)');
      paintLine(ctx, x, y, x, y + 6, 'rgba(40,50,60,0.8)', 2);
      fillCircle(ctx, x, y + 10, 5, color);
    }
  }
}

function paintHangingPot(ctx, changed) {
  paintLine(ctx, 298, 96, 298, 128, '#5a4632', 3);
  const potColor = changed ? '#7a4fd0' : '#c85a3a';
  ctx.fillStyle = potColor;
  ctx.beginPath();
  ctx.moveTo(272, 148);
  ctx.lineTo(324, 148);
  ctx.lineTo(314, 182);
  ctx.lineTo(282, 182);
  ctx.closePath();
  ctx.fill();
  fillRoundedRect(ctx, 268, 140, 60, 12, 4, changed ? '#5f3aa8' : '#a8482e');
  const random = seededRandom(9);
  for (let i = 0; i < 16; i += 1) {
    const x = 276 + random() * 44;
    const y = 138 - random() * 22;
    fillCircle(ctx, x, y, 8 + random() * 6, i % 2 ? '#3f9e5f' : '#2e7d4f');
    if (random() > 0.7) fillCircle(ctx, x, y, 3.4, '#ff9ecb');
  }
  // Trailing vines
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 3;
  for (const dx of [-20, 0, 20]) {
    ctx.beginPath();
    ctx.moveTo(298 + dx, 168);
    ctx.quadraticCurveTo(298 + dx * 1.4, 196, 298 + dx * 0.8, 222);
    ctx.stroke();
  }
}

function paintButterfly(ctx, changed) {
  const x = 148;
  const y = 186;
  const wing = changed ? '#4f8fe8' : '#f28c28';
  const wingDark = changed ? '#2e5fb8' : '#c85a1e';
  for (const side of [-1, 1]) {
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.ellipse(x + side * 17, y - 9, 18, 12, side * -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = wingDark;
    ctx.beginPath();
    ctx.ellipse(x + side * 14, y + 11, 14, 10, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
    fillCircle(ctx, x + side * 20, y - 11, 4, '#ffffff');
    fillCircle(ctx, x + side * 13, y + 11, 3, '#ffffff');
  }
  ctx.fillStyle = '#33302e';
  ctx.beginPath();
  ctx.ellipse(x, y, 4.5, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  paintLine(ctx, x, y - 15, x - 10, y - 28, '#33302e', 2.4);
  paintLine(ctx, x, y - 15, x + 10, y - 28, '#33302e', 2.4);
}

function paintPalm(ctx, bananas) {
  // Trunk curving up from a big terracotta pot
  ctx.strokeStyle = '#8a6a48';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(92, 452);
  ctx.quadraticCurveTo(78, 380, 92, 306);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(80, 438 - i * 24);
    ctx.lineTo(98, 430 - i * 24);
    ctx.stroke();
  }
  // Fronds
  for (let i = 0; i < 7; i += 1) {
    const angle = Math.PI * (0.08 + i * 0.14);
    const tipX = 92 + Math.cos(angle + Math.PI) * -1 * 0 + Math.sin(angle) * (i < 3.5 ? -1 : 1) * 78;
    const tipY = 300 - Math.cos((i - 3) * 0.42) * 62 + Math.abs(i - 3) * 13;
    ctx.strokeStyle = i % 2 ? '#2e9e5b' : '#35b567';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(92, 302);
    ctx.quadraticCurveTo((92 + tipX) / 2, 252, tipX, tipY);
    ctx.stroke();
  }
  fillCircle(ctx, 84, 310, 9, '#6b4a2e');
  fillCircle(ctx, 101, 312, 8, '#7a5636');
  if (bananas) {
    for (let i = 0; i < 5; i += 1) {
      ctx.strokeStyle = '#ffd23e';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(92, 316);
      ctx.quadraticCurveTo(92 + (i - 2) * 10, 340, 92 + (i - 2) * 15, 356);
      ctx.stroke();
    }
  }
  // Pot
  ctx.fillStyle = '#b85c38';
  ctx.beginPath();
  ctx.moveTo(56, 452);
  ctx.lineTo(128, 452);
  ctx.lineTo(116, 498);
  ctx.lineTo(68, 498);
  ctx.closePath();
  ctx.fill();
  fillRoundedRect(ctx, 50, 440, 84, 16, 4, '#9c4a2c');
}

function paintFountain(ctx, duck, night) {
  const x = 298;
  // Basin
  ctx.fillStyle = night ? '#5d6f8f' : '#8fa8b8';
  ctx.beginPath();
  ctx.ellipse(x, 430, 104, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = night ? '#2e5f8f' : '#57b8d8';
  ctx.beginPath();
  ctx.ellipse(x, 424, 92, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.5;
  for (const r of [30, 55, 78]) {
    ctx.beginPath();
    ctx.ellipse(x, 424, r, r * 0.26, 0, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }
  // Central column and upper bowl
  ctx.fillStyle = night ? '#6d7f9f' : '#a8bfcc';
  ctx.fillRect(x - 11, 356, 22, 66);
  ctx.beginPath();
  ctx.ellipse(x, 356, 46, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = night ? '#2e5f8f' : '#57b8d8';
  ctx.beginPath();
  ctx.ellipse(x, 352, 38, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  fillCircle(ctx, x, 330, 10, night ? '#6d7f9f' : '#a8bfcc');
  // Water arcs
  ctx.strokeStyle = night ? 'rgba(160,210,255,0.85)' : 'rgba(220,245,255,0.95)';
  ctx.lineWidth = 3.4;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x, 330);
    ctx.quadraticCurveTo(x + side * 34, 338, x + side * 40, 356);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + side * 42, 360);
    ctx.quadraticCurveTo(x + side * 78, 386, x + side * 84, 424);
    ctx.stroke();
  }
  if (duck) {
    const dx = x + 44;
    const dy = 418;
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.ellipse(dx, dy, 19, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    fillCircle(ctx, dx + 15, dy - 13, 10, '#ffd23e');
    paintTriangle(ctx, dx + 23, dy - 14, dx + 36, dy - 10, dx + 23, dy - 6, '#f28c28');
    fillCircle(ctx, dx + 18, dy - 16, 2.4, '#22242e');
    paintTriangle(ctx, dx - 18, dy - 4, dx - 30, dy - 16, dx - 8, dy - 12, '#f2b81e');
  }
}

function paintGardenBeds(ctx, changed, night) {
  // Left flower bed (colour-change row)
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.ellipse(128, 462, 86, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  const random = seededRandom(55);
  const petal = changed('gh-flower-row') ? '#b678e8' : '#ff5f7e';
  const petalDark = changed('gh-flower-row') ? '#8a4fd0' : '#d63d5c';
  for (let i = 0; i < 26; i += 1) {
    const x = 56 + random() * 146;
    const y = 434 + random() * 44;
    paintLine(ctx, x, y + 12, x, y, '#2e7d4f', 3);
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      fillCircle(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5.4, p % 2 ? petal : petalDark);
    }
    fillCircle(ctx, x, y, 3.6, '#ffd76a');
  }
  // Right fern bed with the moonflower
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.ellipse(486, 466, 78, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  const fernRandom = seededRandom(71);
  for (let i = 0; i < 30; i += 1) {
    const x = 424 + fernRandom() * 126;
    const y = 452 + fernRandom() * 26;
    const lean = (fernRandom() - 0.5) * 34;
    ctx.strokeStyle = i % 2 ? '#2e9e5b' : '#257a46';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + lean * 0.4, y - 30, x + lean, y - 46 - fernRandom() * 18);
    ctx.stroke();
  }
  // Moonflower on a trellis stem
  paintLine(ctx, 520, 452, 520, 398, '#2e7d4f', 4);
  if (changed('gh-moonflower')) {
    paintGlow(ctx, 520, 386, 34, 'rgba(255,240,200,0.65)');
    for (let p = 0; p < 6; p += 1) {
      const a = (p / 6) * Math.PI * 2;
      ctx.fillStyle = '#fff6e0';
      ctx.beginPath();
      ctx.ellipse(520 + Math.cos(a) * 13, 386 + Math.sin(a) * 13, 12, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    fillCircle(ctx, 520, 386, 7, '#ffd76a');
  } else {
    ctx.fillStyle = night ? '#c9b8e8' : '#8a7ab8';
    ctx.beginPath();
    ctx.ellipse(520, 390, 9, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    paintLine(ctx, 520, 376, 520, 404, 'rgba(60,40,90,0.5)', 2.5);
  }
}

function paintSignAndCan(ctx, changed) {
  // Wooden sign; the painted arrow flips
  paintLine(ctx, 452, 356, 452, 302, '#6b4a2e', 7);
  fillRoundedRect(ctx, 408, 278, 88, 44, 7, '#8a623e');
  strokeRoundedRect(ctx, 408, 278, 88, 44, 7, '#5f4128', 3.5);
  const dir = changed('gh-sign') ? -1 : 1;
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.moveTo(452 - dir * 26, 294);
  ctx.lineTo(452 + dir * 8, 294);
  ctx.lineTo(452 + dir * 8, 286);
  ctx.lineTo(452 + dir * 30, 300);
  ctx.lineTo(452 + dir * 8, 314);
  ctx.lineTo(452 + dir * 8, 306);
  ctx.lineTo(452 - dir * 26, 306);
  ctx.closePath();
  ctx.fill();
  // Watering can
  const canColor = changed('gh-watering-can') ? '#e5484d' : '#2e9e8f';
  const x = 472;
  const y = 452;
  fillRoundedRect(ctx, x - 26, y - 18, 52, 42, 8, canColor);
  paintLine(ctx, x - 24, y - 6, x - 52, y - 30, canColor, 9);
  fillCircle(ctx, x - 55, y - 33, 8, canColor);
  ctx.strokeStyle = canColor;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x + 4, y - 24, 20, Math.PI, 0);
  ctx.stroke();
  paintLine(ctx, x + 26, y - 8, x + 42, y + 6, canColor, 8);
  fillCircle(ctx, x, y + 3, 8, 'rgba(255,255,255,0.85)');
  fillCircle(ctx, x, y + 3, 4.5, canColor);
}

function paintFireflies(ctx, present) {
  if (!present) return;
  const random = seededRandom(202);
  for (let i = 0; i < 18; i += 1) {
    const x = 132 + random() * 104;
    const y = 258 + random() * 92;
    paintGlow(ctx, x, y, 15, 'rgba(255,240,150,0.75)');
    fillCircle(ctx, x, y, 3, '#fff6b0');
  }
}

export function paintGlasshouseScene(ctx, variant, changed) {
  const night = variant === 'night';
  if (night) {
    paintSkyGradient(ctx, '#101c3f', '#27406e');
    paintStarField(ctx, 987, 120, 260);
  } else {
    paintSkyGradient(ctx, '#8fd4f2', '#dff6e8');
    paintCloud(ctx, 110, 70, 1.1, 'rgba(255,255,255,0.92)');
    paintCloud(ctx, 330, 48, 0.8, 'rgba(255,255,255,0.85)');
  }
  paintSunOrMoon(ctx, changed('gh-sun'), night);
  // Ground inside and out
  ctx.fillStyle = night ? '#274a38' : '#57a86b';
  ctx.fillRect(0, 458, PANEL_WIDTH, PANEL_HEIGHT - 458);
  ctx.fillStyle = night ? '#3a5f4a' : '#7cc48a';
  ctx.beginPath();
  ctx.ellipse(298, 512, 330, 62, 0, Math.PI, 0);
  ctx.fill();
  // Stone path
  ctx.fillStyle = night ? '#7d8aa0' : '#cfd4c2';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(298, 470 + i * 13, 44 - i * 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Back shrubs silhouettes
  const random = seededRandom(43);
  for (let i = 0; i < 22; i += 1) {
    const x = 66 + random() * 464;
    const y = 408 + random() * 44;
    fillCircle(ctx, x, y, 20 + random() * 22, night ? '#1e4030' : '#3f9455');
  }
  paintPalm(ctx, changed('gh-palm'));
  paintFountain(ctx, changed('gh-fountain'), night);
  paintGardenBeds(ctx, changed, night);
  paintSignAndCan(ctx, changed);
  paintFireflies(ctx, changed('gh-fireflies'));
  paintHangingPot(ctx, changed('gh-hanging-pot'));
  paintButterfly(ctx, changed('gh-butterfly'));
  paintStringLights(ctx, changed('gh-string-lights'), night);
  paintGlassShell(ctx, night);
  // Small potted plants along the front edge
  for (const x of [196, 398]) {
    ctx.fillStyle = '#b85c38';
    ctx.beginPath();
    ctx.moveTo(x - 17, 472);
    ctx.lineTo(x + 17, 472);
    ctx.lineTo(x + 12, 498);
    ctx.lineTo(x - 12, 498);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 7; i += 1) {
      fillCircle(ctx, x + (i - 3) * 7, 462 - Math.abs(i - 3) * -3, 8, i % 2 ? '#35b567' : '#2e9e5b');
    }
  }
}
