// Effects: sparks, shards, score popups, the surge ring and screen shake. Everything is drawn as
// light on darkness, so particles are additive and short.

import { COLOURS } from './config.js';

const parts = [];
const pops = [];
export const shake = { amount: 0, time: 0 };

export function spawnBurst(x, y, colour, count = 12, speed = 220, life = 0.5) {
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.75);
    parts.push({
      kind: 'spark',
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: life * (0.6 + Math.random() * 0.7),
      age: 0,
      size: 1.5 + Math.random() * 2.6,
      colour,
    });
  }
}

export function spawnShards(x, y, colour, count = 7) {
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const v = 90 + Math.random() * 200;
    parts.push({
      kind: 'shard',
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      spin: (Math.random() - 0.5) * 12,
      angle: Math.random() * Math.PI,
      life: 0.5 + Math.random() * 0.6,
      age: 0,
      size: 4 + Math.random() * 6,
      colour,
    });
  }
}

export function spawnRing(x, y, colour, radius = 168) {
  parts.push({ kind: 'ring', x, y, radius: 8, target: radius, life: 0.45, age: 0, colour });
}

export function spawnPopup(x, y, text, colour = COLOURS.score) {
  pops.push({ x, y, text, colour, life: 0.85, age: 0 });
}

export function addShake(amount, time = 0.25) {
  shake.amount = Math.max(shake.amount, amount);
  shake.time = Math.max(shake.time, time);
}

export function updateFx(dt) {
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const p = parts[i];
    p.age += dt;
    if (p.age >= p.life) {
      parts.splice(i, 1);
      continue;
    }
    if (p.kind === 'ring') {
      p.radius += (p.target - p.radius) * Math.min(1, dt * 9);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 1 - dt * 2.4;
    p.vy *= 1 - dt * 2.4;
    if (p.kind === 'shard') p.angle += p.spin * dt;
  }
  for (let i = pops.length - 1; i >= 0; i -= 1) {
    const p = pops[i];
    p.age += dt;
    p.y -= dt * 34;
    if (p.age >= p.life) pops.splice(i, 1);
  }
  if (shake.time > 0) {
    shake.time -= dt;
    shake.amount *= 1 - dt * 6;
    if (shake.time <= 0) shake.amount = 0;
  }
}

export function drawFx(ctx) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of parts) {
    const k = 1 - p.age / p.life;
    ctx.globalAlpha = Math.max(0, k);
    if (p.kind === 'spark') {
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * k + 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'shard') {
      ctx.strokeStyle = p.colour;
      ctx.lineWidth = 2;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.beginPath();
      ctx.moveTo(-p.size, 0);
      ctx.lineTo(p.size, 0);
      ctx.stroke();
      ctx.restore();
    } else if (p.kind === 'ring') {
      ctx.strokeStyle = p.colour;
      ctx.lineWidth = 3.5 * k + 0.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  for (const p of pops) {
    const k = 1 - p.age / p.life;
    ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.6));
    ctx.fillStyle = p.colour;
    ctx.font = '700 22px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, p.x, p.y);
    ctx.textAlign = 'left';
  }
  ctx.globalAlpha = 1;
}

export function clearFx() {
  parts.length = 0;
  pops.length = 0;
  shake.amount = 0;
  shake.time = 0;
}
