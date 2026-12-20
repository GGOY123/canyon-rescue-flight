// render-world.js — sunset canyon: sky, layered rock walls, river, gates, strip.
// Pseudo-3D chase view: distance compresses toward the horizon vanishing point.
import { VIEW, PALETTE } from './config.js';
import { clamp, lerp, hash01 } from './random.js';

const CX = VIEW.w / 2;
export function project(f, worldX, altFt, z) {
  const dz = Math.max(1, z - f.z);
  const scale = 900 / (dz + 260);
  return {
    x: CX + (worldX - f.x * 0.55) * 620 * scale,
    y: VIEW.horizon + (f.altFt - altFt) * 0.16 * scale + 120 * scale,
    scale, dz,
  };
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
export function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 90);
  g.addColorStop(0, PALETTE.skyTop); g.addColorStop(0.55, PALETTE.skyMid); g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Low sun dead ahead, the light the whole canyon is lit by.
  const sun = ctx.createRadialGradient(CX, VIEW.horizon - 46, 8, CX, VIEW.horizon - 46, 240);
  sun.addColorStop(0, 'rgba(255,240,180,0.95)'); sun.addColorStop(0.25, 'rgba(255,190,90,0.55)'); sun.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = sun; ctx.fillRect(0, 0, VIEW.w, VIEW.horizon + 120);
  ctx.fillStyle = PALETTE.sun; ctx.beginPath(); ctx.arc(CX, VIEW.horizon - 46, 44, 0, 7); ctx.fill();
  // Drifting cloud bands.
  ctx.fillStyle = 'rgba(255,205,170,0.26)';
  for (let i = 0; i < 9; i++) {
    const y = 30 + hash01(i * 3 + 1) * 150, w = 150 + hash01(i * 7) * 280;
    const x = ((hash01(i * 11) * 1500 + t * (4 + i)) % 1600) - 220;
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, 7 + hash01(i) * 7, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + w * 0.22, y + 9, w / 3, 6, 0, 0, 7); ctx.fill();
  }
  // Distant mesa silhouettes on the horizon.
  poly(ctx, [[0, VIEW.horizon + 6], [150, VIEW.horizon - 74], [330, VIEW.horizon - 74], [430, VIEW.horizon + 6]], '#7a2d3a');
  poly(ctx, [[850, VIEW.horizon + 6], [960, VIEW.horizon - 92], [1160, VIEW.horizon - 92], [1280, VIEW.horizon + 6]], '#6d2735');
}

// One canyon wall: stacked strata slabs marching from horizon to foreground.
// Foreground slabs are huge and dark — the terrain must read at thumbnail size.
function drawWall(ctx, f, side) {
  const slabs = 9;
  for (let i = slabs - 1; i >= 0; i--) {
    const zNear = f.z + i * 620 - (f.z % 620);
    const seg = Math.floor(zNear / 620);
    const jag = (hash01(seg * 13 + (side > 0 ? 5 : 0)) - 0.5) * 0.62;
    const inner = side * (1.08 + jag);
    const topAlt = 3650 + hash01(seg * 7 + side) * 1150;
    const a = project(f, inner, topAlt, zNear + 620);
    const b = project(f, inner, topAlt, zNear);
    const c = project(f, inner, 620, zNear);
    const d = project(f, inner, 620, zNear + 620);
    const edge = side < 0 ? -80 : VIEW.w + 80;
    const tones = [PALETTE.rockDark, PALETTE.rockMid, PALETTE.rockLight, PALETTE.rockMid];
    poly(ctx, [[edge, b.y - 130 * b.scale], [b.x, b.y], [c.x, c.y], [edge, VIEW.h + 40]], i < 2 ? '#6e2a14' : tones[(seg + i) % 4]);
    // Sunlit strata stripes across the slab face.
    ctx.strokeStyle = 'rgba(255,190,120,0.35)'; ctx.lineWidth = Math.max(1, 7 * b.scale);
    for (let s = 1; s <= 3; s++) {
      const y1 = lerp(b.y, c.y, s / 4), y2 = lerp(a.y, d.y, s / 4);
      ctx.beginPath(); ctx.moveTo(edge, y1 - 90 * b.scale); ctx.lineTo(b.x, y1); ctx.lineTo(a.x, y2); ctx.stroke();
    }
    // Flat mesa cap catching the last light.
    poly(ctx, [[edge, b.y - 130 * b.scale], [b.x, b.y], [a.x, a.y], [edge, a.y - 130 * a.scale]], PALETTE.mesaTop);
    // Vertical cracks + a scrub bush or cactus silhouette on the slab face.
    ctx.strokeStyle = 'rgba(40,14,8,0.45)'; ctx.lineWidth = Math.max(1, 4 * b.scale);
    const cxk = lerp(edge, b.x, 0.55 + hash01(seg * 3) * 0.3);
    ctx.beginPath(); ctx.moveTo(cxk, b.y + 30 * b.scale);
    ctx.lineTo(cxk + (hash01(seg) - 0.5) * 60 * b.scale, lerp(b.y, c.y, 0.72)); ctx.stroke();
    if (hash01(seg * 17 + side) > 0.45) {
      const bx = lerp(edge, b.x, 0.72), by = lerp(b.y, c.y, 0.8), bs = 46 * b.scale;
      ctx.fillStyle = '#2e4a22';
      ctx.beginPath(); ctx.ellipse(bx, by, bs * 0.7, bs * 0.42, 0, 0, 7); ctx.fill();
      ctx.fillRect(bx - bs * 0.08, by - bs * 0.95, bs * 0.16, bs * 0.8);
      ctx.fillRect(bx - bs * 0.42, by - bs * 0.72, bs * 0.13, bs * 0.42);
      ctx.fillRect(bx + bs * 0.3, by - bs * 0.62, bs * 0.13, bs * 0.34);
    }
  }
}
function drawRiver(ctx, f) {
  // Canyon floor + winding river, drawn as converging ribbons.
  poly(ctx, [[-80, VIEW.h + 40], [CX - 300, VIEW.horizon + 26], [CX + 300, VIEW.horizon + 26], [VIEW.w + 80, VIEW.h + 40]], '#8a4423');
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const z = f.z + i * 260, p = project(f, Math.sin(z / 1500) * 0.34, 700, z);
    const wdt = 190 * p.scale;
    if (i === 0) ctx.moveTo(p.x - wdt, p.y); else ctx.lineTo(p.x - wdt, p.y);
  }
  for (let i = 24; i >= 0; i--) {
    const z = f.z + i * 260, p = project(f, Math.sin(z / 1500) * 0.34, 700, z);
    ctx.lineTo(p.x + 190 * p.scale, p.y);
  }
  ctx.closePath(); ctx.fillStyle = PALETTE.river; ctx.fill();
  ctx.strokeStyle = 'rgba(160,255,240,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const z = f.z + i * 260, p = project(f, Math.sin(z / 1500) * 0.34, 700, z);
    if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
}

export function drawGate(ctx, f, gate, t, isNext) {
  const p = project(f, gate.x, gate.altFt, gate.z);
  if (p.dz > (isNext ? 4200 : 2400) || p.dz < 12) return;
  const rx = Math.max(9, gate.radiusX * 620 * p.scale);
  const ry = Math.max(8, gate.radiusFt * 0.25 * p.scale);
  const done = gate.state === 'threaded', missed = gate.state === 'missed';
  ctx.save();
  ctx.shadowColor = done ? PALETTE.ok : PALETTE.gate; ctx.shadowBlur = isNext ? 34 : 14;
  ctx.strokeStyle = done ? PALETTE.ok : missed ? 'rgba(255,120,120,0.6)' : PALETTE.gate;
  ctx.lineWidth = clamp(15 * p.scale, 2.5, 17);
  ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, ry, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = PALETTE.gateHot; ctx.lineWidth = clamp(4 * p.scale, 1, 5);
  ctx.beginPath(); ctx.ellipse(p.x, p.y, rx * 0.93, ry * 0.93, 0, 0, 7); ctx.stroke();
  ctx.restore();
  if (isNext && p.dz > 950) {
    ctx.fillStyle = '#fff'; ctx.font = `700 ${clamp(30 * p.scale, 13, 30)}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText(`GATE ${gate.index + 1} · ${Math.round(p.dz)}m`, p.x, p.y - ry - 14);
  }
  // Pulsing chevrons point into the ring.
  if (isNext) {
    ctx.fillStyle = `rgba(255,230,150,${0.55 + 0.4 * Math.sin(t * 6)})`;
    for (const s of [-1, 1]) {
      const x = p.x + s * (rx + 26 * p.scale + 6);
      poly(ctx, [[x, p.y - 16 * p.scale], [x - s * 20 * p.scale, p.y], [x, p.y + 16 * p.scale]], ctx.fillStyle);
    }
  }
}
export function drawCampAndStrip(ctx, f, course) {
  // Rescue camp: tents + smoke column beside the river at the beacon point.
  const camp = project(f, course.camp.x + 0.42, 760, course.camp.z);
  if (camp.dz < 5200 && camp.dz > 20) {
    const s = camp.scale;
    poly(ctx, [[camp.x - 60 * s, camp.y], [camp.x, camp.y - 52 * s], [camp.x + 60 * s, camp.y]], '#e4572e');
    poly(ctx, [[camp.x + 46 * s, camp.y], [camp.x + 88 * s, camp.y - 38 * s], [camp.x + 130 * s, camp.y]], '#f2b06e');
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = Math.max(2, 9 * s);
    ctx.beginPath(); ctx.moveTo(camp.x + 20 * s, camp.y - 40 * s);
    ctx.quadraticCurveTo(camp.x + 60 * s, camp.y - 150 * s, camp.x + 30 * s, camp.y - 260 * s); ctx.stroke();
    if (camp.dz > 500 && camp.dz < 3200) { ctx.fillStyle = '#fff'; ctx.font = `700 ${clamp(26 * s, 12, 26)}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('RESCUE CAMP', camp.x, camp.y - 285 * s); }
  }
  // Mesa landing strip: pale trapezoid with threshold bars and edge lights.
  const r = course.runway;
  const near = project(f, r.x, r.altFt, r.z), far = project(f, r.x, r.altFt, r.z + r.length);
  if (near.dz < 6500) {
    const nw = 250 * near.scale, fw = 250 * far.scale;
    poly(ctx, [[near.x - nw, near.y], [far.x - fw, far.y], [far.x + fw, far.y], [near.x + nw, near.y]], '#3d3d47');
    ctx.strokeStyle = '#fff'; ctx.lineWidth = clamp(7 * near.scale, 1.5, 7); ctx.setLineDash([26 * near.scale, 20 * near.scale]);
    ctx.beginPath(); ctx.moveTo(near.x, near.y); ctx.lineTo(far.x, far.y); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const p = project(f, r.x, r.altFt, r.z + (i / 5) * r.length), w = 250 * p.scale;
      ctx.fillStyle = '#ffd76a';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(p.x + s * w, p.y, clamp(7 * p.scale, 1.6, 7), 0, 7); ctx.fill(); }
    }
    if (near.dz > 600 && near.dz < 3200) { ctx.fillStyle = '#fff'; ctx.font = `700 ${clamp(28 * near.scale, 12, 28)}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('MESA STRIP', near.x, near.y + 44 * near.scale + 16); }
  }
}
export function drawWorld(ctx, f, run, t) {
  drawSky(ctx, t);
  drawRiver(ctx, f);
  drawCampAndStrip(ctx, f, run.course);
  const next = run.course.gates.find((g) => g.state === 'pending');
  // Far gates first so the next ring sits on top.
  for (const gate of [...run.course.gates].reverse()) drawGate(ctx, f, gate, t, gate === next);
  drawWall(ctx, f, -1); drawWall(ctx, f, 1);
}
