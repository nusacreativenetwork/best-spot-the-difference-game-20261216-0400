// Scene: an autumn orchard at harvest, barn, scarecrow and beehive.

import {
  PANEL_WIDTH, PANEL_HEIGHT, seededRandom, paintSkyGradient,
  paintGlow, fillCircle, fillRoundedRect, strokeRoundedRect, paintLine,
  paintTriangle, paintCloud, paintRoundTree, paintWindow,
} from './draw-helpers.js';

function scatterApples(ctx, x, y, spread, count, color, seed) {
  const random = seededRandom(seed);
  for (let i = 0; i < count; i += 1) {
    const ax = x + (random() - 0.5) * spread * 2;
    const ay = y + (random() - 0.5) * spread * 1.3;
    fillCircle(ctx, ax, ay, 6.5, color);
    fillCircle(ctx, ax - 2, ay - 2, 2.2, 'rgba(255,255,255,0.75)');
    paintLine(ctx, ax, ay - 6, ax + 2, ay - 11, '#5a4632', 2.2);
  }
}

function paintBarn(ctx, changed) {
  // Barn body and roof
  fillRoundedRect(ctx, 404, 222, 164, 150, 5, '#b8433a');
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 2.5;
  for (let x = 424; x < 560; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 226);
    ctx.lineTo(x, 368);
    ctx.stroke();
  }
  paintTriangle(ctx, 388, 228, 584, 228, 486, 142, '#7a3a34');
  paintTriangle(ctx, 404, 228, 568, 228, 486, 158, '#8f443c');
  // Loft window; hay bales appear when changed
  fillRoundedRect(ctx, 442, 172, 48, 48, 5, '#5f2e2a');
  if (changed('or-barn-window')) {
    ctx.fillStyle = '#e8c877';
    ctx.fillRect(447, 177, 38, 38);
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(449, 184 + i * 7);
      ctx.lineTo(483, 180 + i * 7);
      ctx.stroke();
    }
    ctx.strokeStyle = '#a8843e';
    ctx.strokeRect(447, 177, 38, 38);
  } else {
    paintWindow(ctx, 447, 177, 38, 38, false, '#5f2e2a');
  }
  // Big doors with cross braces
  fillRoundedRect(ctx, 440, 282, 92, 90, 4, '#9c3830');
  ctx.strokeStyle = '#fdf0d8';
  ctx.lineWidth = 6;
  ctx.strokeRect(446, 288, 80, 78);
  paintLine(ctx, 446, 288, 526, 366, '#fdf0d8', 6);
  paintLine(ctx, 526, 288, 446, 366, '#fdf0d8', 6);
  paintLine(ctx, 486, 288, 486, 366, '#fdf0d8', 5);
  // Silo beside the barn
  fillRoundedRect(ctx, 548, 196, 40, 176, 6, '#c8ccd4');
  ctx.fillStyle = '#9aa2ae';
  ctx.beginPath();
  ctx.arc(568, 198, 20, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2.5;
  for (let y = 232; y < 364; y += 30) {
    ctx.beginPath();
    ctx.moveTo(550, y);
    ctx.lineTo(586, y);
    ctx.stroke();
  }
}

function paintScarecrow(ctx, changed) {
  const x = 150;
  paintLine(ctx, x, 430, x, 286, '#6b4a2e', 9);
  paintLine(ctx, x - 58, 330, x + 58, 318, '#6b4a2e', 8);
  // Shirt and trousers
  ctx.fillStyle = '#3e7cb8';
  ctx.beginPath();
  ctx.moveTo(x - 30, 368);
  ctx.lineTo(x - 58, 332);
  ctx.lineTo(x - 44, 316);
  ctx.lineTo(x - 18, 338);
  ctx.lineTo(x + 18, 338);
  ctx.lineTo(x + 46, 306);
  ctx.lineTo(x + 60, 322);
  ctx.lineTo(x + 30, 362);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3.5;
  paintLine(ctx, x - 26, 352, x + 26, 348, 'rgba(255,255,255,0.5)', 3.5);
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(x - 24, 364, 20, 52);
  ctx.fillRect(x + 5, 364, 20, 52);
  // Straw poking out
  ctx.strokeStyle = '#e8c877';
  ctx.lineWidth = 3.5;
  for (const [sx, sy, dx, dy] of [[-58, 330, -72, 344], [58, 318, 72, 306], [-14, 416, -20, 432], [16, 416, 22, 432]]) {
    paintLine(ctx, x + sx, sy, x + dx, dy, '#e8c877', 3.5);
  }
  // Head
  fillCircle(ctx, x, 310, 23, '#e8d5a8');
  fillCircle(ctx, x - 8, 306, 3, '#33302e');
  fillCircle(ctx, x + 8, 306, 3, '#33302e');
  ctx.strokeStyle = '#b85c38';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, 314, 10, 0.25, Math.PI - 0.25);
  ctx.stroke();
  fillCircle(ctx, x - 15, 316, 5, 'rgba(240,140,120,0.7)');
  fillCircle(ctx, x + 15, 316, 5, 'rgba(240,140,120,0.7)');
  // Hat: straw boater normally, purple witch hat when changed
  if (changed('or-scarecrow-hat')) {
    ctx.fillStyle = '#5f3aa8';
    ctx.beginPath();
    ctx.ellipse(x, 292, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    paintTriangle(ctx, x - 20, 292, x + 20, 292, x + 30, 238, '#7a4fd0');
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(x - 17, 280, 36, 9);
    fillCircle(ctx, x + 30, 238, 6, '#ffd76a');
  } else {
    ctx.fillStyle = '#e8c877';
    ctx.beginPath();
    ctx.ellipse(x, 292, 36, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRoundedRect(ctx, x - 19, 264, 38, 30, 8, '#dcb45e');
    ctx.fillStyle = '#c83d3d';
    ctx.fillRect(x - 19, 282, 38, 9);
  }
  // Crow on the arm
  const crowX = x + 52;
  const crowY = 306;
  ctx.fillStyle = '#2c2f3a';
  ctx.beginPath();
  ctx.ellipse(crowX, crowY, 15, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  fillCircle(ctx, crowX + 13, crowY - 9, 7.5, '#2c2f3a');
  paintTriangle(ctx, crowX + 19, crowY - 10, crowX + 30, crowY - 6, crowX + 19, crowY - 3, '#f2a03d');
  fillCircle(ctx, crowX + 15, crowY - 11, 1.8, '#ffffff');
  paintTriangle(ctx, crowX - 13, crowY - 2, crowX - 27, crowY - 13, crowX - 9, crowY + 6, '#22242e');
}

function paintBeehive(ctx, changed) {
  const x = 72;
  paintLine(ctx, x, 252, x, 214, '#6b4a2e', 8);
  fillRoundedRect(ctx, x - 30, 246, 60, 10, 4, '#8a623e');
  const stripeA = changed('or-beehive') ? '#4f8fe8' : '#f2b81e';
  const stripeB = changed('or-beehive') ? '#dceeff' : '#c98f14';
  for (let i = 0; i < 4; i += 1) {
    const w = 56 - Math.abs(i - 1.2) * 7;
    fillRoundedRect(ctx, x - w / 2, 152 + i * 24, w, 26, 11, i % 2 ? stripeB : stripeA);
  }
  paintTriangle(ctx, x - 26, 156, x + 26, 156, x, 128, '#8a623e');
  fillCircle(ctx, x, 216, 7, '#5a4632');
  // Bees looping around
  const random = seededRandom(47);
  for (let i = 0; i < 7; i += 1) {
    const bx = x + (random() - 0.5) * 96;
    const by = 150 + random() * 84;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(bx - 4, by - 6, 6, 3.6, -0.6, 0, Math.PI * 2);
    ctx.ellipse(bx + 4, by - 6, 6, 3.6, 0.6, 0, Math.PI * 2);
    ctx.fill();
    fillCircle(ctx, bx, by, 6, '#ffd23e');
    paintLine(ctx, bx - 2, by - 5, bx - 2, by + 5, '#33302e', 3);
    paintLine(ctx, bx + 3, by - 5, bx + 3, by + 5, '#33302e', 3);
  }
}

function paintHarvestProps(ctx, changed) {
  // Ladder leaning on the middle tree; it leans the other way when changed
  const lean = changed('or-ladder') ? -1 : 1;
  const baseX = 392;
  const topX = baseX + lean * 44;
  paintLine(ctx, baseX - 17, 452, topX - 13, 282, '#a87a48', 8);
  paintLine(ctx, baseX + 17, 452, topX + 13, 282, '#a87a48', 8);
  for (let i = 0; i < 6; i += 1) {
    const t = i / 5;
    const y = 434 - t * 140;
    const cx = baseX + lean * 44 * t;
    paintLine(ctx, cx - 16 + t * 3, y, cx + 16 - t * 3, y, '#c9975c', 6);
  }
  // Orchard sign; the painted apple flips side
  paintLine(ctx, 262, 482, 262, 434, '#6b4a2e', 8);
  fillRoundedRect(ctx, 216, 408, 92, 48, 8, '#8a623e');
  strokeRoundedRect(ctx, 216, 408, 92, 48, 8, '#5f4128', 3.5);
  const appleX = changed('or-sign') ? 286 : 240;
  fillCircle(ctx, appleX - 6, 436, 11, '#e5484d');
  fillCircle(ctx, appleX + 6, 436, 11, '#d63d45');
  paintLine(ctx, appleX, 428, appleX + 3, 418, '#5a4632', 3.5);
  ctx.fillStyle = '#3f9e5f';
  ctx.beginPath();
  ctx.ellipse(appleX + 11, 420, 9, 5, 0.6, 0, Math.PI * 2);
  ctx.fill();
  const arrowDir = changed('or-sign') ? -1 : 1;
  const arrowX = changed('or-sign') ? 240 : 284;
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.moveTo(arrowX - arrowDir * 14, 428);
  ctx.lineTo(arrowX + arrowDir * 4, 428);
  ctx.lineTo(arrowX + arrowDir * 4, 421);
  ctx.lineTo(arrowX + arrowDir * 17, 432);
  ctx.lineTo(arrowX + arrowDir * 4, 443);
  ctx.lineTo(arrowX + arrowDir * 4, 436);
  ctx.lineTo(arrowX - arrowDir * 14, 436);
  ctx.closePath();
  ctx.fill();
  // Apple crate; fruit colour is the difference
  fillRoundedRect(ctx, 66, 436, 104, 58, 5, '#a87a48');
  ctx.strokeStyle = '#7d5a34';
  ctx.lineWidth = 4;
  for (const y of [452, 470]) {
    ctx.beginPath();
    ctx.moveTo(66, y);
    ctx.lineTo(170, y);
    ctx.stroke();
  }
  paintLine(ctx, 92, 436, 92, 494, '#7d5a34', 4);
  paintLine(ctx, 144, 436, 144, 494, '#7d5a34', 4);
  scatterApples(ctx, 118, 434, 40, 11, changed('or-crate') ? '#8fd14f' : '#e5484d', 91);
  // Second crate of pears
  fillRoundedRect(ctx, 182, 458, 76, 42, 5, '#b8895a');
  ctx.strokeStyle = '#7d5a34';
  ctx.strokeRect(182, 458, 76, 42);
  const random = seededRandom(12);
  for (let i = 0; i < 7; i += 1) {
    const px = 196 + random() * 48;
    const py = 452 + random() * 12;
    fillCircle(ctx, px, py + 5, 8, '#cfe07a');
    fillCircle(ctx, px, py - 4, 5.5, '#dceb92');
  }
  // Pumpkin pile; one extra pumpkin joins when changed
  const pumpkins = changed('or-pumpkins')
    ? [[466, 466, 30], [528, 462, 34], [500, 424, 27]]
    : [[466, 466, 30], [528, 462, 34]];
  for (const [px, py, r] of pumpkins) {
    ctx.fillStyle = '#f28c28';
    ctx.beginPath();
    ctx.ellipse(px, py, r, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97316';
    ctx.lineWidth = 3.5;
    for (const k of [-0.55, -0.25, 0, 0.25, 0.55]) {
      ctx.beginPath();
      ctx.ellipse(px + k * r, py, r * 0.34, r * 0.8, 0, -1.2, 1.2);
      ctx.stroke();
    }
    fillRoundedRect(ctx, px - 4, py - r * 0.95, 8, 13, 3, '#2e7d4f');
  }
  // Wheelbarrow with hay
  ctx.fillStyle = '#3f9e5f';
  ctx.beginPath();
  ctx.moveTo(300, 472);
  ctx.lineTo(386, 472);
  ctx.lineTo(368, 500);
  ctx.lineTo(316, 500);
  ctx.closePath();
  ctx.fill();
  fillCircle(ctx, 318, 504, 11, '#33363e');
  fillCircle(ctx, 318, 504, 4.5, '#c8ccd4');
  paintLine(ctx, 380, 486, 404, 498, '#6b4a2e', 6);
  ctx.fillStyle = '#e8c877';
  ctx.beginPath();
  ctx.ellipse(343, 468, 42, 15, 0, Math.PI, 0);
  ctx.fill();
  scatterApples(ctx, 343, 462, 30, 6, '#e5484d', 37);
}

export function paintOrchardScene(ctx, variant, changed) {
  paintSkyGradient(ctx, '#8fd0f2', '#fdf0d0');
  // Sun with an optional drifting cloud
  paintGlow(ctx, 518, 80, 80, 'rgba(255,220,120,0.7)');
  ctx.strokeStyle = '#ffcf5c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(518 + Math.cos(a) * 38, 80 + Math.sin(a) * 38);
    ctx.lineTo(518 + Math.cos(a) * 51, 80 + Math.sin(a) * 51);
    ctx.stroke();
  }
  fillCircle(ctx, 518, 80, 32, '#ffd76a');
  fillCircle(ctx, 518, 80, 25, '#ffe29a');
  if (changed('or-sun-cloud')) paintCloud(ctx, 506, 98, 1.15, 'rgba(255,255,255,0.97)');
  paintCloud(ctx, 96, 62, 1.0, 'rgba(255,255,255,0.92)');
  paintCloud(ctx, 330, 44, 0.75, 'rgba(255,255,255,0.85)');
  // Birds; one extra joins the flight
  const birds = changed('or-birds') ? [[168, 104], [202, 92], [238, 106]] : [[168, 104], [238, 106]];
  ctx.strokeStyle = '#3a4a6e';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  for (const [bx, by] of birds) {
    ctx.beginPath();
    ctx.moveTo(bx - 15, by);
    ctx.quadraticCurveTo(bx - 6, by - 10, bx, by);
    ctx.quadraticCurveTo(bx + 6, by - 10, bx + 15, by);
    ctx.stroke();
  }
  // Rolling hills and field
  ctx.fillStyle = '#8fc46e';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(200, 282, 420, 322);
  ctx.quadraticCurveTo(520, 340, PANEL_WIDTH, 318);
  ctx.lineTo(PANEL_WIDTH, PANEL_HEIGHT);
  ctx.lineTo(0, PANEL_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6fae52';
  ctx.fillRect(0, 414, PANEL_WIDTH, PANEL_HEIGHT - 414);
  ctx.strokeStyle = 'rgba(70,130,60,0.5)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 436 + i * 15);
    ctx.quadraticCurveTo(298, 424 + i * 15, PANEL_WIDTH, 436 + i * 15);
    ctx.stroke();
  }
  paintBarn(ctx, changed);
  // Fence line
  ctx.fillStyle = '#a87a48';
  for (let x = 14; x < 400; x += 52) ctx.fillRect(x, 372, 9, 46);
  ctx.fillRect(0, 382, 402, 7);
  ctx.fillRect(0, 402, 402, 7);
  // Apple trees; the middle cluster ripens red when changed
  paintRoundTree(ctx, 238, 430, 92, 66, '#6b4a2e', ['#3f9455', '#57a86b', '#2e7d4f'], 61);
  scatterApples(ctx, 238, 292, 46, 13, '#e5484d', 62);
  paintRoundTree(ctx, 336, 446, 112, 84, '#6b4a2e', ['#e8a13e', '#57a86b', '#3f9455'], 63);
  scatterApples(ctx, 302, 222, 34, 12, changed('or-apple-cluster') ? '#e5484d' : '#8fd14f', 64);
  scatterApples(ctx, 368, 292, 44, 10, '#e5484d', 65);
  paintRoundTree(ctx, 64, 452, 66, 46, '#6b4a2e', ['#57a86b', '#3f9455', '#e8a13e'], 66);
  scatterApples(ctx, 64, 356, 30, 8, '#e5484d', 67);
  paintBeehive(ctx, changed);
  paintScarecrow(ctx, changed);
  paintHarvestProps(ctx, changed);
  // Fallen leaves
  const random = seededRandom(99);
  for (let i = 0; i < 44; i += 1) {
    const x = random() * PANEL_WIDTH;
    const y = 420 + random() * 86;
    ctx.fillStyle = ['#e8a13e', '#d97316', '#c85a3a'][i % 3];
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 3.4, random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
}
