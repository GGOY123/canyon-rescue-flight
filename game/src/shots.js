// shots.js — deterministic ?shot= states so screenshots are real renders
// of exact game moments: cover, title, landing approach and the win screen.
import { newFlight } from './flight.js';
import { newRun } from './world.js';

export function shotState(name, seed = 7) {
  const f = newFlight(); const run = newRun(seed);
  if (name === 'cover') {
    // Mid-sortie: gate 3 dead ahead, two threaded, canyon walls in foreground.
    run.gatesThreaded = 2; run.score = 900; run.elapsed = 74;
    run.course.gates[0].state = 'threaded'; run.course.gates[1].state = 'threaded';
    const gate = run.course.gates[2];
    f.z = gate.z - 660; f.x = gate.x * 0.4; f.altFt = gate.altFt - 190;
    f.speedKt = 142; f.throttle = 0.72; f.bank = 0.16; f.pitch = 0.1;
    f.headingDeg = 48; f.fuel = 78; f.hull = 94; f.verticalFpm = 320;
    return { f, run, screen: 'flying', t: 12.4 };
  }
  if (name === 'title') {
    f.z = 420; f.altFt = 2750; f.speedKt = 136; f.bank = -0.1; f.headingDeg = 38;
    return { f, run, screen: 'title', t: 4.2 };
  }
  if (name === 'landing') {
    run.missionIndex = 2; run.gatesThreaded = 5; run.score = 2650; run.elapsed = 168;
    run.course.gates.forEach((g, i) => { g.state = i < 5 ? 'threaded' : 'missed'; });
    run.course.beacon.dropped = true; run.course.beacon.landed = true;
    const r = run.course.runway;
    f.z = r.z - 780; f.x = 0.06; f.altFt = r.altFt + 330; f.speedKt = 104;
    f.throttle = 0.34; f.bank = 0.05; f.pitch = -0.22; f.headingDeg = 42;
    f.fuel = 41; f.hull = 88; f.verticalFpm = -520;
    run.message = 'MESA STRIP AHEAD — SLOW AND LEVEL'; run.messageUntil = 1e9;
    return { f, run, screen: 'flying', t: 21.7 };
  }
  if (name === 'win') {
    run.missionIndex = 2; run.gatesThreaded = 6; run.score = 3420; run.elapsed = 196;
    run.course.gates.forEach((g) => { g.state = 'threaded'; });
    run.course.beacon.dropped = true; run.course.beacon.landed = true; run.beaconScore = 560;
    run.finished = 'win';
    run.landing = { grade: 'S — GREASED IT', score: 4, speedOk: true, levelOk: true, centreOk: true, sinkOk: true };
    f.z = run.course.runway.z + 900; f.x = 0; f.altFt = run.course.runway.altFt;
    f.speedKt = 38; f.throttle = 0.08; f.fuel = 36; f.hull = 92; f.headingDeg = 42;
    return { f, run, screen: 'win', t: 30.1 };
  }
  return null;
}

export const SHOT_NAMES = ['cover', 'title', 'landing', 'win'];
export function parseShot(search) {
  const q = new URLSearchParams(search);
  const name = q.get('shot');
  if (!SHOT_NAMES.includes(name)) return null;
  return shotState(name, Number(q.get('seed') || 7));
}
