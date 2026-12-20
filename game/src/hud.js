// hud.js — lit instruments flown live: ALT/SPD/HDG, horizon, gauges, mission.
import { VIEW, PALETTE, CONTROLS_LINE } from './config.js';
import { clamp, formatClock } from './random.js';
import { currentMission } from './world.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,16,32,0.78)';
  ctx.strokeStyle = 'rgba(127,227,212,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
}
function readout(ctx, x, label, value, unit, warn = false) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.hudLine; ctx.font = '700 17px system-ui';
  ctx.fillText(label, x, 42);
  ctx.fillStyle = warn ? PALETTE.warn : '#fff'; ctx.font = '800 44px system-ui';
  ctx.fillText(value, x, 86);
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '600 15px system-ui';
  ctx.fillText(unit, x, 108);
}
export function drawHud(ctx, f, run, t) {
  // Top instrument bar: the three numbers the brief demands, huge.
  panel(ctx, 330, 14, 620, 108);
  readout(ctx, 452, 'ALTITUDE', String(Math.round(f.altFt)), 'FEET');
  readout(ctx, 640, 'SPEED', String(Math.round(f.speedKt)), 'KNOTS', f.stalled);
  readout(ctx, 828, 'HEADING', String(Math.round(f.headingDeg)).padStart(3, '0') + '°', 'DEGREES');
  // Compass tape under the bar.
  ctx.save(); ctx.beginPath(); ctx.rect(408, 130, 464, 30); ctx.clip();
  ctx.fillStyle = 'rgba(10,16,32,0.65)'; ctx.fillRect(408, 130, 464, 30);
  ctx.fillStyle = '#fff'; ctx.font = '700 17px system-ui'; ctx.textAlign = 'center';
  const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  for (let d = -60; d <= 60; d += 15) {
    const deg = ((Math.round(f.headingDeg / 15) * 15 + d) % 360 + 360) % 360;
    const x = 640 + (Math.round(f.headingDeg / 15) * 15 + d - f.headingDeg) * 3.4;
    ctx.fillText(names[deg] || String(deg), x, 152);
  }
  ctx.restore();
  ctx.fillStyle = PALETTE.gate; ctx.beginPath();
  ctx.moveTo(640, 162); ctx.lineTo(631, 176); ctx.lineTo(649, 176); ctx.closePath(); ctx.fill();
  // Mission banner + score/clock.
  const mission = currentMission(run);
  panel(ctx, 352, 182, 576, 58);
  ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.gate; ctx.font = '800 27px system-ui';
  const gateNote = run.missionIndex === 0 ? `  ${run.gatesThreaded}/6` : '';
  ctx.fillText(mission.label + gateNote, 640, 219);
  panel(ctx, 22, 14, 252, 86);
  ctx.textAlign = 'left'; ctx.fillStyle = PALETTE.hudLine; ctx.font = '700 16px system-ui';
  ctx.fillText('SCORE', 42, 42); ctx.fillText('TIME', 168, 42);
  ctx.fillStyle = '#fff'; ctx.font = '800 36px system-ui';
  ctx.fillText(String(run.score), 42, 84);
  ctx.font = '800 32px system-ui'; ctx.fillText(formatClock(run.elapsed), 168, 84);
}

function gauge(ctx, x, y, label, value, color) {
  panel(ctx, x, y, 196, 64);
  ctx.textAlign = 'left'; ctx.fillStyle = PALETTE.hudLine; ctx.font = '700 16px system-ui';
  ctx.fillText(label, x + 16, y + 26);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x + 16, y + 36, 164, 14);
  ctx.fillStyle = value < 25 ? PALETTE.warn : color;
  ctx.fillRect(x + 16, y + 36, 164 * clamp(value, 0, 100) / 100, 14);
  ctx.fillStyle = '#fff'; ctx.font = '800 20px system-ui'; ctx.textAlign = 'right';
  ctx.fillText(String(Math.round(value)), x + 180, y + 26);
}
export function drawGauges(ctx, f, run, t) {
  gauge(ctx, 22, 548, 'THROTTLE', f.throttle * 100, PALETTE.gate);
  gauge(ctx, 22, 626, 'FUEL', f.fuel, PALETTE.ok);
  gauge(ctx, 1062, 548, 'HULL', f.hull, '#7fe3d4');
  // Artificial horizon, bottom right: sky/ground split rolls with the bank.
  panel(ctx, 1062, 626, 196, 80);
  ctx.save(); ctx.beginPath(); ctx.roundRect(1078, 636, 164, 60, 10); ctx.clip();
  ctx.translate(1160, 666); ctx.rotate(-f.bank * 0.62);
  ctx.fillStyle = '#3a6ea8'; ctx.fillRect(-120, -70 + f.pitch * 18, 240, 70);
  ctx.fillStyle = '#9c5a2a'; ctx.fillRect(-120, f.pitch * 18, 240, 70);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-120, f.pitch * 18); ctx.lineTo(120, f.pitch * 18); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = PALETTE.gate; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1122, 666); ctx.lineTo(1148, 666); ctx.moveTo(1172, 666); ctx.lineTo(1198, 666); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(1160, 666, 4, 0, 7); ctx.fill();
  // Vertical-speed + stall warning.
  ctx.textAlign = 'center';
  ctx.fillStyle = f.verticalFpm < -900 ? PALETTE.warn : '#fff'; ctx.font = '700 19px system-ui';
  ctx.fillText(`V/S ${f.verticalFpm >= 0 ? '+' : ''}${Math.round(f.verticalFpm)} fpm`, 640, 694);
  if (f.stalled && Math.sin(t * 9) > -0.2) {
    ctx.fillStyle = PALETTE.warn; ctx.font = '900 40px system-ui';
    ctx.fillText('⚠ STALL — NOSE DOWN, POWER UP', 640, 292);
  }
  if (run.message && t < run.messageUntil) {
    ctx.font = '800 26px system-ui';
    const w = ctx.measureText(run.message).width;
    ctx.fillStyle = 'rgba(10,16,32,0.82)';
    ctx.beginPath(); ctx.roundRect(640 - w / 2 - 26, 248, w + 52, 46, 12); ctx.fill();
    ctx.fillStyle = PALETTE.gateHot;
    ctx.fillText(run.message, 640, 280);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.font = '600 17px system-ui';
  ctx.fillText(CONTROLS_LINE, 640, 716 - 2);
}
export { VIEW };
