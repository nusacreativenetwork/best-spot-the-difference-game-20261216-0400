// Shared canvas painting helpers for every Twin Observatory scene.
// Scenes are painted procedurally into a 596x512 panel; these helpers keep
// the individual scene files focused on composition, not boilerplate.

export const PANEL_WIDTH = 596;
export const PANEL_HEIGHT = 512;

/** Deterministic pseudo-random generator so both panels match exactly. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Vertical two-stop gradient filling the whole panel (skies, walls). */
export function paintSkyGradient(ctx, topColor, bottomColor) {
  const gradient = ctx.createLinearGradient(0, 0, 0, PANEL_HEIGHT);
  gradient.addColorStop(0, topColor);
  gradient.addColorStop(1, bottomColor);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
}

/** Scatter of small stars, identical in both panels thanks to the seed. */
export function paintStarField(ctx, seed, count, maxY, color = '#ffffff') {
  const random = seededRandom(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i += 1) {
    const x = random() * PANEL_WIDTH;
    const y = random() * maxY;
    const r = 0.7 + random() * 1.6;
    ctx.globalAlpha = 0.35 + random() * 0.65;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Soft round glow (lamps, windows, lanterns). */
export function paintGlow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function fillCircle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function strokeCircle(ctx, x, y, radius, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

export function fillRoundedRect(ctx, x, y, width, height, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

export function strokeRoundedRect(ctx, x, y, width, height, radius, color, width2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width2;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.stroke();
}

/** Straight thick line segment with round caps. */
export function paintLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** Simple filled triangle (roofs, flags, pine tiers, sails). */
export function paintTriangle(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

/** Puffy cloud made of overlapping circles. */
export function paintCloud(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  const puffs = [[0, 0, 26], [-30, 6, 19], [30, 6, 20], [-12, -10, 20], [14, -9, 18]];
  for (const [dx, dy, r] of puffs) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(x - 44 * scale, y, 88 * scale, 14 * scale);
}

/** Pine tree with layered tiers and an optional star topper. */
export function paintPineTree(ctx, x, baseY, height, trunkColor, leafColor) {
  ctx.fillStyle = trunkColor;
  ctx.fillRect(x - 5, baseY - height * 0.16, 10, height * 0.16);
  const tiers = 4;
  for (let i = 0; i < tiers; i += 1) {
    const tierY = baseY - height * 0.12 - (height * 0.78 * i) / tiers;
    const halfWidth = height * 0.30 * (1 - i * 0.18);
    const tierHeight = height * 0.34;
    paintTriangle(ctx, x - halfWidth, tierY, x + halfWidth, tierY, x, tierY - tierHeight, leafColor);
  }
}

/** Five-pointed star (toppers, sparkles, rating stars). */
export function paintStar(ctx, x, y, radius, color, rotation = -Math.PI / 2) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? radius : radius * 0.45;
    const angle = rotation + (i * Math.PI) / 5;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

/** Leafy round tree canopy with a trunk, for orchards and gardens. */
export function paintRoundTree(ctx, x, baseY, trunkHeight, canopyRadius, trunkColor, leafColors, seed) {
  ctx.fillStyle = trunkColor;
  ctx.fillRect(x - 7, baseY - trunkHeight, 14, trunkHeight);
  paintLine(ctx, x, baseY - trunkHeight + 18, x - canopyRadius * 0.55, baseY - trunkHeight - canopyRadius * 0.35, trunkColor, 9);
  paintLine(ctx, x, baseY - trunkHeight + 12, x + canopyRadius * 0.55, baseY - trunkHeight - canopyRadius * 0.4, trunkColor, 9);
  const random = seededRandom(seed);
  const centerY = baseY - trunkHeight - canopyRadius * 0.55;
  for (let i = 0; i < 26; i += 1) {
    const angle = random() * Math.PI * 2;
    const dist = random() * canopyRadius * 0.78;
    const r = canopyRadius * (0.30 + random() * 0.28);
    fillCircle(ctx, x + Math.cos(angle) * dist, centerY + Math.sin(angle) * dist * 0.82, r, leafColors[i % leafColors.length]);
  }
}

/** Centered bold label text with a soft shadow. */
export function paintLabel(ctx, text, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(10,14,28,0.45)';
  ctx.fillText(text, x + 2, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

/** Window with frame, cross mullions and optional warm light. */
export function paintWindow(ctx, x, y, width, height, lit, frameColor = '#3a2c22') {
  fillRoundedRect(ctx, x - 3, y - 3, width + 6, height + 6, 4, frameColor);
  const gradient = ctx.createLinearGradient(0, y, 0, y + height);
  if (lit) {
    gradient.addColorStop(0, '#ffe9a8');
    gradient.addColorStop(1, '#ffb84d');
  } else {
    gradient.addColorStop(0, '#2c3e5e');
    gradient.addColorStop(1, '#16223c');
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = frameColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + width / 2, y);
  ctx.lineTo(x + width / 2, y + height);
  ctx.moveTo(x, y + height / 2);
  ctx.lineTo(x + width, y + height / 2);
  ctx.stroke();
  if (lit) paintGlow(ctx, x + width / 2, y + height / 2, width * 1.15, 'rgba(255,190,80,0.30)');
}
