// sim-test.mjs — headless checks of the flight model and mission logic.
import assert from 'node:assert';
import { newFlight, stepFlight, terrainHazards, landingGrade, STALL_KT } from '../game/src/flight.js';
import { newRun, stepMissions, finalScore } from '../game/src/world.js';

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('ok -', name); };

check('throttle up gains speed, throttle down loses it', () => {
  const f = newFlight(); const s0 = f.speedKt;
  for (let i = 0; i < 240; i++) stepFlight(f, { bank: 0, pitch: 0, throttleDelta: 0.55 }, 1 / 60);
  assert.ok(f.speedKt > s0 + 30, `${f.speedKt}`);
  for (let i = 0; i < 600; i++) stepFlight(f, { bank: 0, pitch: 0, throttleDelta: -0.55 }, 1 / 60);
  assert.ok(f.speedKt < STALL_KT && f.stalled);
});
check('bank moves the aircraft sideways and swings heading', () => {
  const f = newFlight();
  for (let i = 0; i < 120; i++) stepFlight(f, { bank: 1, pitch: 0, throttleDelta: 0 }, 1 / 60);
  assert.ok(f.x > 0.4 && f.headingDeg > 60, `x=${f.x} hdg=${f.headingDeg}`);
});
check('pitch climbs, boost burns extra fuel', () => {
  const a = newFlight(), b = newFlight();
  for (let i = 0; i < 600; i++) { stepFlight(a, { bank: 0, pitch: 0.8, throttleDelta: 0 }, 1 / 60); stepFlight(b, { bank: 0, pitch: 0, throttleDelta: 0, boost: true }, 1 / 60); }
  assert.ok(a.altFt > 2820, `${a.altFt}`);
  assert.ok(b.fuel < a.fuel - 8, `${b.fuel} vs ${a.fuel}`);
});
check('wall scrape damages hull', () => {
  const f = newFlight(); f.x = 1.2; f.altFt = 2600;
  const events = terrainHazards(f, 0.5);
  assert.ok(events.includes('wall-scrape') && f.hull < 100);
});

check('threading a gate scores and advances the mission chain', () => {
  const run = newRun(7), f = newFlight();
  for (const gate of run.course.gates) {
    f.x = gate.x; f.altFt = gate.altFt; const prev = gate.z - 10; f.z = gate.z + 10;
    stepMissions(run, f, prev, { dt: 0 });
  }
  assert.equal(run.gatesThreaded, 6);
  assert.equal(run.missionIndex, 1);
  assert.ok(run.score >= 6 * 300);
});
check('beacon drop near the camp scores, far drop does not', () => {
  const run = newRun(7); run.missionIndex = 1;
  const f = newFlight(); f.z = run.course.beacon.z; f.x = run.course.beacon.x;
  stepMissions(run, f, f.z - 10, { dt: 0, dropBeacon: true });
  assert.ok(run.course.beacon.landed && run.beaconScore > 400 && run.missionIndex === 2);
  const run2 = newRun(7); run2.missionIndex = 1;
  const g = newFlight(); g.z = run2.course.beacon.z - 3000; g.x = -1;
  stepMissions(run2, g, g.z - 10, { dt: 0, dropBeacon: true });
  assert.ok(!run2.course.beacon.landed && run2.beaconScore === 0);
});
check('landing grade rewards slow, level, centred, gentle', () => {
  const f = newFlight(); f.speedKt = 96; f.bank = 0.04; f.x = 0.05; f.verticalFpm = -420;
  assert.equal(landingGrade(f).score, 4);
  f.speedKt = 165; f.bank = 0.7; f.x = 0.9; f.verticalFpm = -1800;
  assert.equal(landingGrade(f).score, 0);
});
check('full autopilot sortie reaches the strip with a final score', () => {
  const run = newRun(7), f = newFlight();
  for (let i = 0; i < 60 * 240 && f.z < run.course.runway.z; i++) {
    const gate = run.course.gates.find((g) => g.state === 'pending');
    const targetX = gate ? gate.x : run.missionIndex === 1 ? run.course.beacon.x : 0;
    const targetAlt = gate ? gate.altFt : run.missionIndex === 2 ? run.course.runway.altFt + 200 : 2600;
    const prev = f.z;
    stepFlight(f, {
      bank: Math.max(-1, Math.min(1, (targetX - f.x) * 2.2)),
      pitch: Math.max(-1, Math.min(1, (targetAlt - f.altFt) / 900)),
      throttleDelta: f.speedKt < 132 ? 0.4 : -0.2,
    }, 1 / 60);
    stepMissions(run, f, prev, { dt: 1 / 60, dropBeacon: run.missionIndex === 1 && Math.abs(f.z - run.course.beacon.z) < 40 });
  }
  assert.ok(f.z >= run.course.runway.z, `z=${f.z}`);
  assert.ok(run.gatesThreaded >= 4, `gates=${run.gatesThreaded}`);
  assert.ok(finalScore(run, f) > run.score);
});
console.log(`${passed}/8 sim tests passed`);
