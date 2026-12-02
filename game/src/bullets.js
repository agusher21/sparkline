// Bullets both ways: the player's tracers, the enemies' shots, and the collision helpers the
// game uses to spend them. Pools are plain arrays; a run never lives long enough to need more.

import { ARENA } from './config.js';

export function createField() {
  return { tracers: [], shots: [], nextShot: 1 };
}

export function spawnTracer(field, x, y, angle, speed) {
  field.tracers.push({
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle,
    life: 0.9,
  });
}

export function spawnShot(field, x, y, angle, speed = 230) {
  field.shots.push({
    id: field.nextShot++,
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 6,
    grazed: false,
  });
}

export function updateField(field, dt) {
  for (let i = field.tracers.length - 1; i >= 0; i -= 1) {
    const t = field.tracers[i];
    t.x += t.vx * dt;
    t.y += t.vy * dt;
    t.life -= dt;
    if (t.life <= 0 || t.x < ARENA.x - 30 || t.x > ARENA.x + ARENA.w + 30 || t.y < ARENA.y - 30 || t.y > ARENA.y + ARENA.h + 30) {
      field.tracers.splice(i, 1);
    }
  }
  for (let i = field.shots.length - 1; i >= 0; i -= 1) {
    const s = field.shots[i];
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (s.life <= 0 || s.x < ARENA.x - 40 || s.x > ARENA.x + ARENA.w + 40 || s.y < ARENA.y - 40 || s.y > ARENA.y + ARENA.h + 40) {
      field.shots.splice(i, 1);
    }
  }
}

/** Nearest tracer hit against an enemy; the tracer is spent when it lands. */
export function hitTest(field, enemies) {
  const hits = [];
  for (let i = field.tracers.length - 1; i >= 0; i -= 1) {
    const t = field.tracers[i];
    for (const enemy of enemies) {
      if (enemy.dead) continue;
      const dx = enemy.x - t.x;
      const dy = enemy.y - t.y;
      if (dx * dx + dy * dy <= (enemy.radius + 4) ** 2) {
        field.tracers.splice(i, 1);
        hits.push(enemy);
        break;
      }
    }
  }
  return hits;
}

/** Enemy shots against the spark; returns the shot that landed, if any. */
export function shotHit(field, spark) {
  for (let i = field.shots.length - 1; i >= 0; i -= 1) {
    const s = field.shots[i];
    const dx = s.x - spark.x;
    const dy = s.y - spark.y;
    if (dx * dx + dy * dy <= (spark.radius + 5) ** 2) {
      field.shots.splice(i, 1);
      return s;
    }
  }
  return null;
}

/** Enemies that touch the spark are spent too, so a body-block costs a life, not a grind. */
export function bodyHit(enemies, spark) {
  for (let i = enemies.length - 1; i >= 0; i -= 1) {
    const e = enemies[i];
    const dx = e.x - spark.x;
    const dy = e.y - spark.y;
    if (dx * dx + dy * dy <= (spark.radius + e.radius * 0.8) ** 2) return e;
  }
  return null;
}

export function clearShots(field) {
  field.shots.length = 0;
}
