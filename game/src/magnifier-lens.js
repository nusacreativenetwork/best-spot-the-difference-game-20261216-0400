// The magnifier lens: a brass-rimmed 2x zoom circle that follows the
// pointer (or the keyboard crosshair) over either panel, redrawing the
// panel's own pixels scaled up inside a clipped circle.

export const LENS_RADIUS = 84;
export const LENS_ZOOM = 2;

/**
 * Draw the lens centred at (lensX, lensY) in screen coordinates.
 * panelCanvas holds the fully painted panel; panelOrigin is where that
 * panel sits on screen, so the zoomed source window stays registered
 * with the pixels underneath.
 */
export function drawMagnifierLens(ctx, panelCanvas, panelOrigin, lensX, lensY, timeMs) {
  const localX = lensX - panelOrigin.x;
  const localY = lensY - panelOrigin.y;
  const sourceRadius = LENS_RADIUS / LENS_ZOOM;

  ctx.save();
  // Drop shadow under the glass
  ctx.beginPath();
  ctx.arc(lensX + 5, lensY + 8, LENS_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(8,12,26,0.4)';
  ctx.fill();

  // Zoomed panel pixels inside the glass
  ctx.beginPath();
  ctx.arc(lensX, lensY, LENS_RADIUS, 0, Math.PI * 2);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    panelCanvas,
    localX - sourceRadius, localY - sourceRadius, sourceRadius * 2, sourceRadius * 2,
    lensX - LENS_RADIUS, lensY - LENS_RADIUS, LENS_RADIUS * 2, LENS_RADIUS * 2,
  );
  // Glass sheen sweeping slowly across the lens
  const sheenX = lensX - LENS_RADIUS * 0.45 + Math.sin(timeMs / 1400) * 9;
  const sheen = ctx.createLinearGradient(sheenX - 34, lensY - LENS_RADIUS, sheenX + 34, lensY + LENS_RADIUS);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(lensX - LENS_RADIUS, lensY - LENS_RADIUS, LENS_RADIUS * 2, LENS_RADIUS * 2);
  // Centre reticle
  ctx.strokeStyle = 'rgba(255,215,106,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(lensX, lensY, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(lensX - 19, lensY);
  ctx.lineTo(lensX - 13, lensY);
  ctx.moveTo(lensX + 13, lensY);
  ctx.lineTo(lensX + 19, lensY);
  ctx.moveTo(lensX, lensY - 19);
  ctx.lineTo(lensX, lensY - 13);
  ctx.moveTo(lensX, lensY + 13);
  ctx.lineTo(lensX, lensY + 19);
  ctx.stroke();
  ctx.restore();

  // Brass rim with a wooden handle angled down-right
  const handleAngle = Math.PI * 0.25;
  const handleStartX = lensX + Math.cos(handleAngle) * (LENS_RADIUS - 4);
  const handleStartY = lensY + Math.sin(handleAngle) * (LENS_RADIUS - 4);
  const handleEndX = lensX + Math.cos(handleAngle) * (LENS_RADIUS + 52);
  const handleEndY = lensY + Math.sin(handleAngle) * (LENS_RADIUS + 52);
  ctx.strokeStyle = '#6b4630';
  ctx.lineWidth = 21;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(handleStartX, handleStartY);
  ctx.lineTo(handleEndX, handleEndY);
  ctx.stroke();
  ctx.strokeStyle = '#8a623e';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(handleStartX, handleStartY);
  ctx.lineTo(handleEndX, handleEndY);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lensX, lensY, LENS_RADIUS + 3, 0, Math.PI * 2);
  ctx.strokeStyle = '#a8843e';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lensX, lensY, LENS_RADIUS + 7, 0, Math.PI * 2);
  ctx.strokeStyle = '#e8c877';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Zoom badge on the rim
  const badgeX = lensX - LENS_RADIUS * 0.72;
  const badgeY = lensY - LENS_RADIUS * 0.72;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#1d2a4a';
  ctx.fill();
  ctx.strokeStyle = '#e8c877';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2×', badgeX, badgeY + 1);
}
