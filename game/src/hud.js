// The cabinet's face: wave in the top-left, the score in the top-centre, lives and best in the
// top-right, heat and surge along the bottom, the wave banner, and the game-over card.

import { COLOURS, PLAYER, SURGE, VIEW } from './config.js';

const NUM = '"Consolas", "SF Mono", "DejaVu Sans Mono", monospace';
const UI = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

export function text(ctx, value, x, y, size, colour, weight = '700', font = UI, align = 'left') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
  ctx.textAlign = 'left';
}

export function pad(n, width = 6) {
  return String(Math.max(0, Math.floor(n))).padStart(width, '0');
}

function chevron(ctx, x, y, alive) {
  ctx.beginPath();
  ctx.moveTo(x + 13, y);
  ctx.lineTo(x, y + 16);
  ctx.lineTo(x + 13, y + 32);
  ctx.lineTo(x + 13, y + 20);
  ctx.lineTo(x + 4, y + 16);
  ctx.lineTo(x + 13, y + 12);
  ctx.closePath();
  if (alive) {
    ctx.fillStyle = COLOURS.player;
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(120, 170, 210, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function topStrip(ctx, state, spark) {
  ctx.fillStyle = 'rgba(6, 8, 16, 0.86)';
  ctx.fillRect(0, 0, VIEW.width, 88);
  ctx.strokeStyle = 'rgba(120, 200, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 88);
  ctx.lineTo(VIEW.width, 88);
  ctx.stroke();

  // wave, left
  text(ctx, 'WAVE', 42, 32, 15, COLOURS.dim);
  text(ctx, pad(state.wave, 2), 42, 74, 44, COLOURS.score, '700', NUM);
  const left = state.enemies.length + state.spawnQueue.length;
  text(ctx, state.breakTimer > 0 ? 'NEXT IN ' + Math.max(0, state.breakTimer).toFixed(1) : `${left} HOSTILE${left === 1 ? '' : 'S'}`, 132, 64, 15, COLOURS.faint);

  // score, centre
  text(ctx, 'SCORE', VIEW.width / 2, 30, 15, COLOURS.dim, '700', UI, 'center');
  text(ctx, pad(state.score), VIEW.width / 2, 74, 46, COLOURS.score, '700', NUM, 'center');
  text(ctx, 'BEST ' + pad(state.best), VIEW.width / 2, 96, 14, COLOURS.faint, '700', NUM, 'center');

  // lives, right
  text(ctx, 'SHIELDS', VIEW.width - 42, 32, 15, COLOURS.dim, '700', UI, 'right');
  for (let i = 0; i < PLAYER.lives; i += 1) {
    chevron(ctx, VIEW.width - 42 - 13 - i * 24, 44, i < spark.lives);
  }

  // combo badge
  if (state.combo > 1) {
    const bob = Math.sin(state.t * 8) * 2;
    const alpha = Math.min(1, state.comboTimer / 0.5);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(240, 199, 94, 0.16)';
    ctx.fillRect(VIEW.width / 2 - 108, 98 + bob, 216, 46);
    ctx.strokeStyle = 'rgba(255, 217, 119, 0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(VIEW.width / 2 - 108, 98 + bob, 216, 46);
    text(ctx, `COMBO \u00d7${state.combo}`, VIEW.width / 2, 132 + bob, 30, '#ffd977', '700', NUM, 'center');
    ctx.globalAlpha = 1;
  }
}

function gauges(ctx, spark) {
  // heat, bottom-left, inside the arena frame
  const hx = 62;
  const hy = VIEW.height - 58;
  const hw = 260;
  text(ctx, spark.venting > 0 ? 'VENTING' : 'HEAT', hx, hy - 10, 14, spark.venting > 0 ? '#ff8a4a' : COLOURS.dim);
  ctx.fillStyle = 'rgba(10, 14, 26, 0.9)';
  ctx.fillRect(hx, hy, hw, 14);
  const heat = spark.heat;
  const heatGrad = ctx.createLinearGradient(hx, 0, hx + hw, 0);
  heatGrad.addColorStop(0, '#7ff2ff');
  heatGrad.addColorStop(0.7, '#ffd977');
  heatGrad.addColorStop(1, '#ff5e7a');
  ctx.fillStyle = heatGrad;
  ctx.fillRect(hx, hy, hw * Math.min(1, heat), 14);
  ctx.strokeStyle = 'rgba(140, 200, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(hx, hy, hw, 14);
  for (let i = 1; i < 4; i += 1) {
    ctx.fillStyle = 'rgba(6, 10, 20, 0.7)';
    ctx.fillRect(hx + (hw / 4) * i, hy, 2, 14);
  }

  // surge, bottom-right
  const sx = VIEW.width - 62 - 260;
  text(ctx, 'SURGE', sx + 260, hy - 10, 14, spark.surge >= SURGE.cost ? COLOURS.surge : COLOURS.dim, '700', UI, 'right');
  ctx.fillStyle = 'rgba(10, 14, 26, 0.9)';
  ctx.fillRect(sx, hy, 260, 14);
  ctx.fillStyle = spark.surge >= SURGE.cost ? COLOURS.surge : 'rgba(120, 220, 200, 0.55)';
  ctx.fillRect(sx, hy, 260 * (spark.surge / SURGE.max), 14);
  ctx.strokeStyle = 'rgba(140, 255, 220, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sx, hy, 260, 14);
  if (spark.surge >= SURGE.cost) {
    text(ctx, 'RIGHT CLICK', sx + 130, hy + 44, 15, COLOURS.surge, '700', UI, 'center');
  } else {
    text(ctx, 'GRAZE SHOTS TO CHARGE', sx + 130, hy + 44, 13, COLOURS.faint, '700', UI, 'center');
  }
}

export function drawHud(ctx, state, spark) {
  topStrip(ctx, state, spark);
  gauges(ctx, spark);
}

export function drawWaveBanner(ctx, state) {
  if (state.banner <= 0) return;
  const k = state.banner / 1.5;
  const alpha = Math.min(1, k * 2.2);
  ctx.globalAlpha = alpha;
  text(ctx, `WAVE ${state.wave}`, VIEW.width / 2, VIEW.height / 2 - 30, 64, COLOURS.score, '700', UI, 'center');
  const threat = state.wave % 5 === 0 ? 'HEAVY SIGNATURE DETECTED' : state.wave >= 4 ? 'LANCERS INBOUND' : state.wave >= 3 ? 'SPLITTERS INBOUND' : 'MOTES INBOUND';
  text(ctx, threat, VIEW.width / 2, VIEW.height / 2 + 12, 20, '#ff9ec6', '700', UI, 'center');
  ctx.globalAlpha = 1;
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(4, 6, 14, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const cx = VIEW.width / 2;
  // the wordmark: letterspaced caps with a neon underline
  text(ctx, 'S P A R K L I N E', cx, 268, 76, COLOURS.player, '700', UI, 'center');
  ctx.strokeStyle = 'rgba(127, 242, 255, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 250, 288);
  ctx.lineTo(cx + 250, 288);
  ctx.stroke();
  text(ctx, 'a neon arena shooter', cx, 322, 20, COLOURS.dim, '600', UI, 'center');
  text(ctx, 'MOVE  WASD', cx - 220, 396, 18, COLOURS.score, '700', UI, 'center');
  text(ctx, 'FIRE  HOLD LEFT MOUSE', cx, 396, 18, COLOURS.score, '700', UI, 'center');
  text(ctx, 'SURGE  RIGHT MOUSE', cx + 230, 396, 18, COLOURS.score, '700', UI, 'center');
  text(ctx, 'Grazing enemy fire charges the surge; firing builds heat. Vent before it vents for you.', cx, 440, 16, COLOURS.faint, '600', UI, 'center');
  const pulse = 0.6 + Math.sin(state.t * 3.4) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS SPACE OR CLICK TO START', cx, 520, 24, '#baf9ff', '700', UI, 'center');
  ctx.globalAlpha = 1;
  text(ctx, `BEST ${pad(state.best)}`, cx, 574, 18, COLOURS.faint, '700', NUM, 'center');
}

export function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(4, 6, 14, 0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 620;
  const h = 380;
  const x = (VIEW.width - w) / 2;
  const y = (VIEW.height - h) / 2;
  ctx.fillStyle = 'rgba(12, 16, 30, 0.96)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255, 94, 168, 0.65)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);

  text(ctx, 'GAME OVER', VIEW.width / 2, y + 74, 54, '#ff8fb4', '700', UI, 'center');
  text(ctx, 'FINAL SCORE', VIEW.width / 2, y + 128, 16, COLOURS.dim, '700', UI, 'center');
  text(ctx, pad(state.score), VIEW.width / 2, y + 196, 62, COLOURS.score, '700', NUM, 'center');
  text(ctx, `WAVE REACHED  ${pad(state.wave, 2)}`, VIEW.width / 2, y + 236, 22, '#baf9ff', '700', UI, 'center');
  const cause = {
    shot: 'LOST THE LAST SHIELD TO A SHOT THAT CLOSED IN',
    lancer: 'LOST THE LAST SHIELD TO A LANCER RUN',
    mote: 'LOST THE LAST SHIELD TO A MOTE THAT REACHED YOU',
    splitter: 'LOST THE LAST SHIELD TO A SPLITTER',
    brute: 'LOST THE LAST SHIELD TO A BRUTE',
  }[state.lastHitBy] ?? 'ALL SHIELDS SPENT';
  text(ctx, cause, VIEW.width / 2, y + 266, 15, '#ff9ec6', '700', UI, 'center');
  text(ctx, `KILLS ${pad(state.kills, 3)}   GRAZES ${pad(state.grazes, 3)}   BEST ${pad(state.best)}`, VIEW.width / 2, y + 296, 16, COLOURS.faint, '700', NUM, 'center');
  const pulse = 0.6 + Math.sin(state.t * 4) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS R OR CLICK TO RETRY', VIEW.width / 2, y + 336, 22, '#ffd977', '700', UI, 'center');
  ctx.globalAlpha = 1;
}
