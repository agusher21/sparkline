// The cabinet's backdrop: a dark arena with a hex lattice, a soft vignette, scanlines and the
// corner brackets that frame the play field. Drawn behind everything, cheap enough for 60 fps.

import { ARENA, COLOURS, VIEW } from './config.js';

export function drawArena(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, '#070a16');
  grad.addColorStop(0.55, '#05070f');
  grad.addColorStop(1, '#03040a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // a slow pulse of light behind the play field, like a tube warming up
  const pulse = 0.5 + Math.sin(state.t * 0.6) * 0.12;
  const glow = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 40, VIEW.width / 2, VIEW.height / 2, 620);
  glow.addColorStop(0, `rgba(40, 90, 160, ${0.20 * pulse})`);
  glow.addColorStop(0.6, 'rgba(20, 44, 90, 0.10)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // hex lattice: cheap rows of slanted strokes
  ctx.strokeStyle = COLOURS.grid;
  ctx.lineWidth = 1;
  const step = 46;
  for (let y = ARENA.y - step; y < ARENA.y + ARENA.h + step; y += step) {
    ctx.beginPath();
    for (let x = ARENA.x - step; x < ARENA.x + ARENA.w + step; x += step) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + step * 0.5, y + step * 0.44);
      ctx.lineTo(x + step, y);
    }
    ctx.stroke();
  }
  for (let x = ARENA.x; x <= ARENA.x + ARENA.w; x += step * 4) {
    ctx.strokeStyle = COLOURS.gridMajor;
    ctx.beginPath();
    ctx.moveTo(x, ARENA.y);
    ctx.lineTo(x, ARENA.y + ARENA.h);
    ctx.stroke();
    ctx.strokeStyle = COLOURS.grid;
  }
  for (let y = ARENA.y; y <= ARENA.y + ARENA.h; y += step * 4) {
    ctx.strokeStyle = COLOURS.gridMajor;
    ctx.beginPath();
    ctx.moveTo(ARENA.x, y);
    ctx.lineTo(ARENA.x + ARENA.w, y);
    ctx.stroke();
    ctx.strokeStyle = COLOURS.grid;
  }

  // arena edge: a thin lit line with corner brackets
  ctx.strokeStyle = 'rgba(120, 200, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
  ctx.strokeStyle = 'rgba(150, 232, 255, 0.75)';
  ctx.lineWidth = 4;
  const corner = 26;
  for (const [cx, cy, sx, sy] of [
    [ARENA.x, ARENA.y, 1, 1],
    [ARENA.x + ARENA.w, ARENA.y, -1, 1],
    [ARENA.x, ARENA.y + ARENA.h, 1, -1],
    [ARENA.x + ARENA.w, ARENA.y + ARENA.h, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * corner, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * corner);
    ctx.stroke();
  }
}

/** Scanlines and a vignette, drawn over the play field but under the HUD. */
export function drawGlass(ctx) {
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#000000';
  for (let y = 0; y < VIEW.height; y += 4) ctx.fillRect(0, y, VIEW.width, 1.4);
  ctx.restore();
  const vig = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 320, VIEW.width / 2, VIEW.height / 2, 780);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}
