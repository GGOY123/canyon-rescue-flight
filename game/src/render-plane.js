// render-plane.js — the rescue aircraft, big in the chase frame, banking live.
import { PALETTE } from './config.js';
import { clamp } from './random.js';

export function planeScreenPos(f) {
  return { x: 640 + f.x * 190, y: 512 - f.pitch * 46 + Math.sin(f.z / 90) * 4 };
}
export function drawPlane(ctx, f, t) {
  const { x, y } = planeScreenPos(f);
  const s = 1.28; // deliberately large: aircraft must read at thumbnail size
  ctx.save(); ctx.translate(x, y); ctx.rotate(f.bank * 0.62);
  if (f.shake > 0) ctx.translate((Math.random() - 0.5) * 9 * f.shake, (Math.random() - 0.5) * 7 * f.shake);
  ctx.scale(s, s);
  // Soft shadow blob far below sells altitude over the river.
  ctx.fillStyle = 'rgba(20,8,10,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 168, 150, 20, 0, 0, 7); ctx.fill();
  // Main wing with red tips and lit nav lights.
  const wing = ctx.createLinearGradient(-260, 0, 260, 0);
  wing.addColorStop(0, PALETTE.planeAccent); wing.addColorStop(0.18, PALETTE.planeBody);
  wing.addColorStop(0.82, PALETTE.planeBody); wing.addColorStop(1, PALETTE.planeAccent);
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-268, 26); ctx.lineTo(-70, -6); ctx.lineTo(70, -6); ctx.lineTo(268, 26);
  ctx.lineTo(252, 52); ctx.lineTo(64, 30); ctx.lineTo(-64, 30); ctx.lineTo(-252, 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.planeDark;
  ctx.fillRect(-268, 24, 44, 9); ctx.fillRect(224, 24, 44, 9);
  for (const [lx, c] of [[-262, '#ff3b30'], [262, '#34f5a2']]) {
    ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 18; ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(lx, 30, 7, 0, 7); ctx.fill(); ctx.restore();
  }
  // Tailplane + tall red fin with white cross.
  ctx.fillStyle = PALETTE.planeBody;
  ctx.beginPath(); ctx.moveTo(-96, 86); ctx.lineTo(96, 86); ctx.lineTo(78, 106); ctx.lineTo(-78, 106); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.planeAccent;
  ctx.beginPath(); ctx.moveTo(-13, 96); ctx.lineTo(0, 6); ctx.lineTo(16, 96); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-4, 42, 9, 30); ctx.fillRect(-14, 52, 29, 9);

  // Fuselage tapering to the prop hub, canopy glass catching sunset.
  const body = ctx.createLinearGradient(0, -96, 0, 104);
  body.addColorStop(0, '#ffffff'); body.addColorStop(0.6, PALETTE.planeBody); body.addColorStop(1, '#cbbfa8');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -104); ctx.quadraticCurveTo(40, -70, 38, 6);
  ctx.quadraticCurveTo(34, 72, 14, 104); ctx.lineTo(-14, 104);
  ctx.quadraticCurveTo(-34, 72, -38, 6); ctx.quadraticCurveTo(-40, -70, 0, -104);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.planeAccent; ctx.fillRect(-38, 22, 76, 13);
  const glass = ctx.createLinearGradient(0, -86, 0, -18);
  glass.addColorStop(0, '#bfefff'); glass.addColorStop(1, '#1c4d6e');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(0, -50, 25, 38, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(-9, -66, 8, 18, -0.4, 0, 7); ctx.fill();
  // Spinning prop blur + hub, speed lines when boosting.
  ctx.fillStyle = 'rgba(240,240,255,0.30)';
  ctx.beginPath(); ctx.ellipse(0, -104, 86, 13, Math.sin(t * 40) * 0.12, 0, 7); ctx.fill();
  ctx.fillStyle = PALETTE.planeDark; ctx.beginPath(); ctx.arc(0, -104, 13, 0, 7); ctx.fill();
  ctx.fillStyle = PALETTE.planeAccent; ctx.beginPath(); ctx.arc(0, -104, 6, 0, 7); ctx.fill();
  if (f.boost) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const lx = (i - 3.5) * 74, ly = -70 + (i % 3) * 56;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 86); ctx.stroke();
    }
  }
  // Beacon crate slung under the belly until dropped.
  ctx.restore();
}
export function drawBeaconCrate(ctx, f) {
  const { x, y } = planeScreenPos(f);
  ctx.save(); ctx.translate(x + 96, y + 118); ctx.rotate(f.bank * 0.62);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-70, -86); ctx.lineTo(0, -20); ctx.stroke();
  ctx.fillStyle = '#e4572e'; ctx.fillRect(-34, -20, 68, 42);
  ctx.fillStyle = '#fff'; ctx.fillRect(-6, -15, 12, 32); ctx.fillRect(-21, -5, 42, 12);
  ctx.restore();
}
export const bankDegrees = (f) => Math.round(clamp(f.bank, -1, 1) * 55);
