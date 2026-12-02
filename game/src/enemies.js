// Enemy shapes and the wave director: what arrives, when, and how it escalates. Each type teaches
// one rule — motes chase, splitters divide, lancers telegraph a straight run, brutes hold ground.

import { ARENA, COLOURS, WAVES } from './config.js';

export const ENEMY = {
  mote: { radius: 14, hp: 1, speed: 62, score: 100, colour: COLOURS.mote },
  splitter: { radius: 21, hp: 2, speed: 42, score: 200, colour: COLOURS.splitter },
  lancer: { radius: 12, hp: 1, speed: 0, score: 250, colour: COLOURS.lancer },
  brute: { radius: 34, hp: 14, speed: 26, score: 1000, colour: COLOURS.brute },
};

let nextId = 1;

export function makeEnemy(kind, x, y, wave = 1) {
  const spec = ENEMY[kind];
  return {
    id: nextId++,
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    radius: spec.radius,
    hp: spec.hp + (kind === 'brute' ? Math.floor(wave / 5) * 3 : 0),
    maxHp: spec.hp + (kind === 'brute' ? Math.floor(wave / 5) * 3 : 0),
    speed: spec.speed * (1 + Math.min(0.6, wave * 0.035)),
    angle: 0,
    spin: (Math.random() - 0.5) * 2 + (kind === 'splitter' ? 0.8 : 0.3),
    hitFlash: 0,
    state: 'drift',
    timer: kind === 'lancer' ? 0.5 + Math.random() * 0.6 : 0,
    dashAngle: 0,
    shotTimer: 1.2,
    born: 0,
  };
}

export function updateEnemy(enemy, dt, spark, spawnShot) {
  enemy.born += dt;
  enemy.hitFlash = Math.max(0, enemy.hitFlash - dt * 4);
  enemy.angle += enemy.spin * dt;

  if (enemy.kind === 'lancer') {
    enemy.timer -= dt;
    if (enemy.state === 'drift') {
      // wind up: line up with the player, then commit to a straight run
      enemy.dashAngle = Math.atan2(spark.y - enemy.y, spark.x - enemy.x);
      if (enemy.timer <= 0) {
        enemy.state = 'dash';
        enemy.vx = Math.cos(enemy.dashAngle) * 560;
        enemy.vy = Math.sin(enemy.dashAngle) * 560;
      }
    } else {
      enemy.vx *= 1 - dt * 0.6;
      enemy.vy *= 1 - dt * 0.6;
      if (enemy.timer < -2.4) {
        enemy.state = 'drift';
        enemy.timer = 1.1;
        enemy.vx = 0;
        enemy.vy = 0;
      }
    }
  } else if (enemy.kind === 'brute') {
    // brutes keep their distance and fire a three-way spread
    const dx = spark.x - enemy.x;
    const dy = spark.y - enemy.y;
    const dist = Math.hypot(dx, dy) || 1;
    const want = 260;
    const push = dist > want ? 1 : -0.55;
    enemy.vx += (dx / dist) * enemy.speed * push * dt * 3;
    enemy.vy += (dy / dist) * enemy.speed * push * dt * 3;
    enemy.shotTimer -= dt;
    if (enemy.shotTimer <= 0) {
      enemy.shotTimer = Math.max(0.9, 1.7 - (enemy.maxHp - 14) * 0.02);
      const base = Math.atan2(dy, dx);
      for (const offset of [-0.28, 0, 0.28]) spawnShot(enemy.x, enemy.y, base + offset, 230);
    }
  } else {
    // motes and splitters drift toward the player with a little wobble
    const dx = spark.x - enemy.x;
    const dy = spark.y - enemy.y;
    const dist = Math.hypot(dx, dy) || 1;
    const wobble = Math.sin(enemy.born * 3 + enemy.id) * 0.5;
    enemy.vx += ((dx / dist) * enemy.speed - enemy.vy * 0.3 * wobble) * dt * 2.4;
    enemy.vy += ((dy / dist) * enemy.speed + enemy.vx * 0.3 * wobble) * dt * 2.4;
  }

  enemy.x += enemy.vx * dt;
  enemy.y += enemy.vy * dt;
  const pad = enemy.radius + 6;
  enemy.x = Math.max(ARENA.x - 20 + pad, Math.min(ARENA.x + ARENA.w + 20 - pad, enemy.x));
  enemy.y = Math.max(ARENA.y - 20 + pad, Math.min(ARENA.y + ARENA.h + 20 - pad, enemy.y));
}

/** Where a wave's enemies come from: just outside the arena edge, spread around it. */
export function spawnPointFor(index, count) {
  const t = (index + 0.5) / Math.max(1, count);
  const side = Math.floor(t * 4);
  const local = t * 4 - side;
  const inset = 34;
  const jitter = (Math.random() - 0.5) * 40;
  if (side === 0) return { x: ARENA.x + ARENA.w * local, y: ARENA.y - inset + jitter };
  if (side === 1) return { x: ARENA.x + ARENA.w + inset + jitter, y: ARENA.y + ARENA.h * local };
  if (side === 2) return { x: ARENA.x + ARENA.w * (1 - local), y: ARENA.y + ARENA.h + inset + jitter };
  return { x: ARENA.x - inset + jitter, y: ARENA.y + ARENA.h * (1 - local) };
}

/**
 * The director: how many, of what kind, and how fast a wave arrives. Waves 1-2 teach motes,
 * 3 adds splitters, 4 lancers, every fifth a brute, and past that the mix thickens.
 */
export function waveComposition(wave) {
  const list = [];
  const motes = WAVES.firstWave + Math.floor(wave * 0.8);
  for (let i = 0; i < motes; i += 1) list.push('mote');
  if (wave >= 3) for (let i = 0; i < Math.floor(wave / 3); i += 1) list.push('splitter');
  if (wave >= 4) for (let i = 0; i < Math.floor((wave - 2) / 2); i += 1) list.push('lancer');
  if (wave % 5 === 0) list.push('brute');
  return list;
}

export function waveGap(wave) {
  return Math.max(0.22, WAVES.spawnGap - wave * 0.012);
}
