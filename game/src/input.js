// input.js — keyboard + mouse flight controls, no libraries.
export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: 0, y: 0, active: false };
  const pressed = new Set();
  addEventListener('keydown', (e) => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    mouse.active = true;
  });
  canvas.addEventListener('mouseleave', () => { mouse.active = false; });
  return {
    keys, mouse,
    down: (...codes) => codes.some((c) => keys.has(c)),
    takePressed(code) { const hit = pressed.has(code); pressed.delete(code); return hit; },
    clearPressed() { pressed.clear(); },
  };
}

// Translate raw devices into the steer shape flight.js consumes.
export function readSteer(input) {
  let bank = 0, pitch = 0, throttleDelta = 0;
  if (input.down('KeyA', 'ArrowLeft')) bank -= 1;
  if (input.down('KeyD', 'ArrowRight')) bank += 1;
  if (input.down('ArrowUp')) pitch += 1;
  if (input.down('ArrowDown')) pitch -= 1;
  if (input.down('KeyW')) throttleDelta += 0.55;
  if (input.down('KeyS')) throttleDelta -= 0.55;
  if (bank === 0 && input.mouse.active) bank = input.mouse.x * 0.85;
  if (pitch === 0 && input.mouse.active) pitch = -input.mouse.y * 0.7;
  return { bank, pitch, throttleDelta, boost: input.down('ShiftLeft', 'ShiftRight') };
}
