// main.js — game loop and screens: title, flying, paused, win, crash.
import { createInput, readSteer } from './input.js';
import { newFlight, stepFlight, terrainHazards, landingGrade } from './flight.js';
import { newRun, stepMissions, finalScore } from './world.js';
import { drawWorld } from './render-world.js';
import { drawPlane, drawBeaconCrate } from './render-plane.js';
import { drawHud, drawGauges } from './hud.js';
import { parseShot } from './shots.js';
import { PALETTE, CONTROLS_LINE } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const shot = parseShot(location.search);
let f = newFlight(), run = newRun(7), screen = 'title', t = 0, last = performance.now();
if (shot) { f = shot.f; run = shot.run; screen = shot.screen; t = shot.t; }

function reset() { f = newFlight(); run = newRun(7); screen = 'flying'; }
function say(msg) { run.message = msg; run.messageUntil = t + 2.6; }

function update(dt) {
  t += dt;
  if (input.takePressed('KeyR')) { reset(); return; }
  if (screen === 'title') { if (input.takePressed('Enter') || input.takePressed('Space')) reset(); return; }
  if (screen === 'win' || screen === 'crash') { if (input.takePressed('Enter')) reset(); return; }
  if (input.takePressed('KeyP')) screen = screen === 'paused' ? 'flying' : 'paused';
  if (screen !== 'flying') return;
  const prevZ = f.z;
  stepFlight(f, readSteer(input), dt);
  for (const e of terrainHazards(f, dt)) say(e === 'wall-scrape' ? 'WALL SCRAPE — HULL DAMAGE' : 'GROUND STRIKE');
  const events = stepMissions(run, f, prevZ, { dt, dropBeacon: input.takePressed('Space') });
  events.forEach(say);
  const r = run.course.runway;
  if (run.missionIndex === 2 && f.z >= r.z && f.z <= r.z + r.length && f.altFt <= r.altFt + 46) {
    run.landing = landingGrade(f);
    run.score += 400 + run.landing.score * 100;
    run.finished = 'win'; screen = 'win';
  } else if (f.hull <= 0 || (run.missionIndex === 2 && f.z > r.z + r.length + 700)) {
    run.finished = 'crash'; screen = 'crash';
  }
  input.clearPressed();
}

function centreText(lines) {
  ctx.textAlign = 'center';
  for (const [text, y, size, color, weight = 800] of lines) {
    ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui`;
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10;
    ctx.fillText(text, 640, y); ctx.shadowBlur = 0;
  }
}
function draw() {
  drawWorld(ctx, f, run, t);
  drawPlane(ctx, f, t);
  if (!run.course.beacon.dropped && screen !== 'title') drawBeaconCrate(ctx, f);
  if (screen === 'title') {
    ctx.fillStyle = 'rgba(16,6,20,0.34)'; ctx.fillRect(0, 0, 1280, 720);
    centreText([
      ['CANYON RESCUE FLIGHT', 196, 76, '#ffffff', 900],
      ['Thread 6 Gates · Drop the Beacon · Land the Mesa Strip', 248, 31, PALETTE.gateHot],
      ['A stranded camp waits in the canyon. You are the only way in.', 300, 24, '#ffffff', 600],
      ['PRESS ENTER TO FLY', 636, 34, PALETTE.ok],
      [CONTROLS_LINE, 680, 19, 'rgba(255,255,255,0.92)', 600],
    ]);
    return;
  }
  drawHud(ctx, f, run, t);
  drawGauges(ctx, f, run, t);
  if (screen === 'paused') centreText([['PAUSED — P TO RESUME', 360, 44, '#fff', 900]]);
  if (screen === 'win') {
    ctx.fillStyle = 'rgba(10,20,16,0.62)'; ctx.fillRect(0, 0, 1280, 720);
    centreText([
      ['CAMP RESCUED — YOU MADE IT HOME', 300, 52, PALETTE.ok, 900],
      [`Landing ${run.landing ? run.landing.grade : ''} · Gates ${run.gatesThreaded}/6 · Beacon ${run.course.beacon.landed ? 'delivered' : 'lost'}`, 356, 28, '#fff'],
      [`FINAL SCORE ${finalScore(run, f)}`, 428, 58, PALETTE.gateHot, 900],
      [`Fuel ${Math.round(f.fuel)} · Hull ${Math.round(f.hull)} · Time ${Math.floor(run.elapsed / 60)}:${String(Math.floor(run.elapsed % 60)).padStart(2, '0')}`, 474, 24, '#fff', 600],
      ['ENTER — FLY IT AGAIN', 640, 30, '#fff'],
    ]);
  }
  if (screen === 'crash') {
    ctx.fillStyle = 'rgba(30,4,8,0.5)'; ctx.fillRect(0, 0, 1280, 720);
    centreText([
      ['THE CANYON WINS THIS TIME', 260, 54, PALETTE.warn, 900],
      [`Gates ${run.gatesThreaded}/6 · Score ${run.score}`, 330, 30, '#fff'],
      ['ENTER — TRY THE RESCUE AGAIN', 620, 30, '#fff'],
    ]);
  }
}
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
