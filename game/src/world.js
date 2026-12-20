// world.js — course layout and mission state: gates, beacon camp, mesa strip.
import { COURSE, MISSIONS, SCORING } from './config.js';
import { mulberry32, clamp } from './random.js';

export function buildCourse(seed = 7) {
  const rnd = mulberry32(seed);
  const gates = [];
  for (let i = 0; i < COURSE.gateCount; i++) {
    gates.push({
      index: i, z: COURSE.firstGateZ + i * COURSE.gateSpacing,
      x: (rnd() * 2 - 1) * 0.52, altFt: 2150 + rnd() * 1300,
      radiusX: 0.46, radiusFt: 640, state: 'pending', // pending|threaded|missed
    });
  }
  return {
    seed, gates,
    beacon: { z: COURSE.beaconZ, x: 0.28, dropped: false, landed: false, accuracy: 0 },
    runway: { z: COURSE.runwayZ, length: COURSE.runwayLength, x: 0, altFt: 1980 },
    camp: { z: COURSE.beaconZ, x: 0.28 },
  };
}
export function newRun(seed = 7) {
  return {
    course: buildCourse(seed), missionIndex: 0, score: 0, elapsed: 0,
    gatesThreaded: 0, message: '', messageUntil: 0, finished: null, // win|crash
    landing: null, beaconScore: 0,
  };
}
export const currentMission = (run) => MISSIONS[Math.min(run.missionIndex, MISSIONS.length - 1)];
export function nextGate(run) {
  return run.course.gates.find((g) => g.state === 'pending') || null;
}

// Advance missions from the flight state; returns event strings for the HUD.
export function stepMissions(run, f, prevZ, actions = {}) {
  const events = [];
  run.elapsed += actions.dt || 0;
  for (const gate of run.course.gates) {
    if (gate.state !== 'pending' || prevZ >= gate.z || f.z < gate.z) continue;
    const dx = (f.x - gate.x) / gate.radiusX, dAlt = (f.altFt - gate.altFt) / gate.radiusFt;
    const dist = Math.hypot(dx, dAlt);
    if (dist <= 1) {
      gate.state = 'threaded'; run.gatesThreaded++;
      const centre = dist <= 0.45;
      run.score += SCORING.gate + (centre ? SCORING.gateCentre : 0);
      events.push(centre ? `GATE ${gate.index + 1} DEAD CENTRE +${SCORING.gate + SCORING.gateCentre}` : `GATE ${gate.index + 1} THREADED +${SCORING.gate}`);
    } else {
      gate.state = 'missed'; f.hull = clamp(f.hull - 6, 0, 100); f.shake = Math.max(f.shake, 0.55);
      events.push(`GATE ${gate.index + 1} MISSED — CLIPPED THE RING`);
    }
    if (run.course.gates.every((g) => g.state !== 'pending') && run.missionIndex === 0) {
      run.missionIndex = 1; events.push('ALL GATES DONE — FIND THE CAMP, DROP THE BEACON');
    }
  }
  const beacon = run.course.beacon;
  if (actions.dropBeacon && run.missionIndex >= 1 && !beacon.dropped) {
    beacon.dropped = true;
    const dz = Math.abs(f.z - beacon.z), dx = Math.abs(f.x - beacon.x);
    beacon.accuracy = clamp(1 - (dz / 900 + dx), 0, 1);
    beacon.landed = beacon.accuracy > 0.25;
    run.beaconScore = beacon.landed ? Math.round(SCORING.beaconNear + (SCORING.beacon - SCORING.beaconNear) * beacon.accuracy) : 0;
    run.score += run.beaconScore;
    events.push(beacon.landed ? `BEACON DOWN BY THE CAMP +${run.beaconScore}` : 'BEACON LOST IN THE RIVER');
    run.missionIndex = 2;
  }
  if (run.missionIndex === 1 && f.z > beacon.z + 1100 && !beacon.dropped) {
    beacon.dropped = true; events.push('CAMP BEHIND YOU — BEACON NEVER DROPPED');
    run.missionIndex = 2;
  }
  return events;
}
export function finalScore(run, f) {
  return run.score + Math.round(f.fuel * SCORING.fuelBonusPerUnit + f.hull * SCORING.hullBonusPerUnit);
}
