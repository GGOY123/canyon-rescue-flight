// config.js — palette, course constants and the three rescue missions.
export const VIEW = { w: 1280, h: 720, horizon: 318 };
export const PALETTE = {
  skyTop: '#2e1a4d', skyMid: '#b83a5e', skyLow: '#ff9a3c', sun: '#ffd76a',
  rockDark: '#5e2418', rockMid: '#9c3d1e', rockLight: '#d97b36', rockPale: '#f2b06e',
  river: '#1e7f8c', riverLight: '#7fe3d4', mesaTop: '#c95f2a',
  planeBody: '#f4f1e6', planeAccent: '#d7263d', planeDark: '#23232e',
  gate: '#ffd76a', gateHot: '#fff3b0', hud: '#0d1526', hudLine: '#7fe3d4',
  text: '#ffffff', warn: '#ff5252', ok: '#69f0ae',
};
export const COURSE = {
  gateCount: 6, gateSpacing: 900, firstGateZ: 900,
  beaconZ: 6400, runwayZ: 8200, runwayLength: 1400,
  canyonHalfWidth: 1, ceilingFt: 5200, floorFt: 900,
};
export const MISSIONS = [
  { id: 'gates', label: 'THREAD 6 CANYON GATES', hint: 'Fly through each glowing ring' },
  { id: 'beacon', label: 'DROP THE RESCUE BEACON', hint: 'Press SPACE over the marked camp' },
  { id: 'landing', label: 'LAND ON THE MESA STRIP', hint: 'Touch down slow, level and centred' },
];

export const CONTROLS_LINE = 'W/S throttle · A/D bank · ↑/↓ pitch · mouse steer · SHIFT boost · SPACE drop beacon · P pause · R restart';
export const SCORING = { gate: 300, gateCentre: 150, beacon: 600, beaconNear: 250, landing: 800, fuelBonusPerUnit: 6, hullBonusPerUnit: 8 };
