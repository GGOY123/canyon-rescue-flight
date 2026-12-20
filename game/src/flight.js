// flight.js — flight model: throttle, bank, pitch, stall, fuel and hull.
// Pure functions only, so tests/sim-test.mjs can fly the model headlessly.
import { clamp, lerp } from './random.js';
import { COURSE } from './config.js';

export const STALL_KT = 62;
export function newFlight() {
  return {
    z: 0, x: 0, altFt: 2600, speedKt: 128, throttle: 0.62,
    bank: 0, pitch: 0, headingDeg: 42, fuel: 100, hull: 100,
    verticalFpm: 0, stalled: false, boost: false, shake: 0,
  };
}
// steer: {bank:-1..1, pitch:-1..1, throttleDelta, boost}
export function stepFlight(f, steer, dt) {
  const authority = clamp(f.speedKt / 130, 0.35, 1.25); // controls answer at every speed, weaker slow
  f.bank = lerp(f.bank, clamp(steer.bank, -1, 1) * 0.95, 1 - Math.exp(-dt * 4.2));
  f.pitch = lerp(f.pitch, clamp(steer.pitch, -1, 1), 1 - Math.exp(-dt * 3.4));
  f.throttle = clamp(f.throttle + (steer.throttleDelta || 0) * dt, 0, 1);
  f.boost = !!steer.boost && f.fuel > 0;
  const targetSpeed = 46 + f.throttle * 128 + (f.boost ? 34 : 0) - f.pitch * 26;
  f.speedKt = lerp(f.speedKt, targetSpeed, 1 - Math.exp(-dt * 0.55));
  f.stalled = f.speedKt < STALL_KT;
  const climb = f.stalled ? -1450 : f.pitch * 2350 * authority + (f.throttle - 0.55) * 640;
  f.verticalFpm = lerp(f.verticalFpm, climb, 1 - Math.exp(-dt * 2.6));
  f.altFt = clamp(f.altFt + (f.verticalFpm / 60) * dt, COURSE.floorFt - 260, COURSE.ceilingFt);
  f.x = clamp(f.x + f.bank * dt * 0.62 * authority, -1.25, 1.25);
  f.headingDeg = (42 + f.bank * 38 + 360) % 360;
  f.z += f.speedKt * 1.55 * dt; // course metres
  f.fuel = clamp(f.fuel - dt * (0.55 + f.throttle * 1.15 + (f.boost ? 2.4 : 0)), 0, 100);
  if (f.fuel <= 0) f.throttle = Math.max(0, f.throttle - dt * 0.4);
  f.shake = Math.max(0, f.shake - dt * 2.2);
  return f;
}

// Canyon-wall scrape and hard ground contact damage the hull, never silently.
export function terrainHazards(f, dt) {
  const events = [];
  if (Math.abs(f.x) > 1.02 && f.altFt < 3400) {
    f.hull = clamp(f.hull - dt * 16, 0, 100); f.shake = Math.max(f.shake, 0.8);
    f.x = clamp(f.x, -1.08, 1.08); events.push('wall-scrape');
  }
  if (f.altFt <= COURSE.floorFt - 240) {
    f.hull = clamp(f.hull - dt * 30, 0, 100); f.shake = 1; events.push('ground-strike');
  }
  return events;
}
export function landingGrade(f) {
  // Judged at touchdown on the mesa strip: slow, level, centred, gentle sink.
  const speedOk = f.speedKt <= 118, levelOk = Math.abs(f.bank) < 0.22;
  const centreOk = Math.abs(f.x) < 0.34, sinkOk = f.verticalFpm > -950;
  const score = [speedOk, levelOk, centreOk, sinkOk].filter(Boolean).length;
  return { speedOk, levelOk, centreOk, sinkOk, score,
    grade: score === 4 ? 'S — GREASED IT' : score === 3 ? 'A — FIRM AND SAFE' : score === 2 ? 'B — ROUGH BUT DOWN' : 'C — HARD ARRIVAL' };
}
