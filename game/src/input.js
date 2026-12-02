// Keyboard and pointer: held keys for movement, a one-shot queue for verbs, and the pointer in
// canvas pixels so aiming and the mouse share one coordinate space.

export const held = new Set();
const queue = [];
export const pointer = { x: 640, y: 360, down: false, rightDown: false };
let canvasEl = null;

const VERBS = new Set(['Space', 'KeyR', 'Escape', 'Enter']);

export function attachInput(canvas) {
  canvasEl = canvas;
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
    if (!held.has(event.code) && VERBS.has(event.code)) queue.push(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => {
    held.clear();
    pointer.down = false;
    pointer.rightDown = false;
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = toCanvas(event);
    pointer.x = p.x;
    pointer.y = p.y;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toCanvas(event);
    pointer.x = p.x;
    pointer.y = p.y;
    if (event.button === 2) pointer.rightDown = true;
    else {
      pointer.down = true;
      queue.push('PointerDown');
    }
  });
  window.addEventListener('pointerup', (event) => {
    if (event.button === 2) pointer.rightDown = false;
    else pointer.down = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}

function toCanvas(event) {
  const rect = canvasEl.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvasEl.width,
    y: ((event.clientY - rect.top) / rect.height) * canvasEl.height,
  };
}

export function drainQueue() {
  const copy = queue.slice();
  queue.length = 0;
  return copy;
}

export function clearQueue() {
  queue.length = 0;
}

export function axis() {
  let dx = 0;
  let dy = 0;
  if (held.has('KeyA') || held.has('ArrowLeft')) dx -= 1;
  if (held.has('KeyD') || held.has('ArrowRight')) dx += 1;
  if (held.has('KeyW') || held.has('ArrowUp')) dy -= 1;
  if (held.has('KeyS') || held.has('ArrowDown')) dy += 1;
  return { dx, dy };
}
