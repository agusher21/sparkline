// The spark: the ship the player steers. Movement has weight, firing builds heat, and the surge
// meter fills by grazing enemy fire — the game's one risk worth taking.

import { ARENA, COLOURS, PLAYER, SURGE } from './config.js';

export function createSpark() {
  return {
    x: ARENA.x + ARENA.w / 2,
    y: ARENA.y + ARENA.h / 2,
    vx: 0,
    vy: 0,
    radius: PLAYER.radius,
    lives: PLAYER.lives,
    heat: 0,
    venting: 0,
    cooldown: 0,
    invuln: 0,
    surge: 0,
    aim: 0,
    thrust: 0,
    trail: [],
  };
}

export function resetSpark(spark) {
  spark.x = ARENA.x + ARENA.w / 2;
  spark.y = ARENA.y + ARENA.h / 2;
  spark.vx = 0;
  spark.vy = 0;
  spark.lives = PLAYER.lives;
  spark.heat = 0;
  spark.venting = 0;
  spark.cooldown = 0;
  spark.invuln = PLAYER.invuln;
  spark.surge = 0;
  spark.trail.length = 0;
}

export function updateSpark(spark, dt, axis, pointer) {
  // movement: acceleration toward the key vector, with drag, so the ship has weight but answers
  if (spark.venting > 0) spark.venting = Math.max(0, spark.venting - dt);
  const slow = spark.venting > 0 ? 0.55 : 1;
  if (axis.dx || axis.dy) {
    const len = Math.hypot(axis.dx, axis.dy) || 1;
    spark.vx += (axis.dx / len) * PLAYER.accel * slow * dt;
    spark.vy += (axis.dy / len) * PLAYER.accel * slow * dt;
    spark.thrust = Math.min(1, spark.thrust + dt * 6);
  } else {
    spark.thrust = Math.max(0, spark.thrust - dt * 4);
  }
  spark.vx *= 1 - Math.min(1, PLAYER.drag * dt);
  spark.vy *= 1 - Math.min(1, PLAYER.drag * dt);
  const speed = Math.hypot(spark.vx, spark.vy);
  const max = PLAYER.maxSpeed * slow;
  if (speed > max) {
    spark.vx = (spark.vx / speed) * max;
    spark.vy = (spark.vy / speed) * max;
  }
  spark.x += spark.vx * dt;
  spark.y += spark.vy * dt;
  spark.x = Math.max(ARENA.x + spark.radius, Math.min(ARENA.x + ARENA.w - spark.radius, spark.x));
  spark.y = Math.max(ARENA.y + spark.radius, Math.min(ARENA.y + ARENA.h - spark.radius, spark.y));

  // aim follows the pointer
  spark.aim = Math.atan2(pointer.y - spark.y, pointer.x - spark.x);

  // heat: fires climb it, cooling drains it; a full gauge forces a vent
  spark.cooldown = Math.max(0, spark.cooldown - dt);
  spark.heat = Math.max(0, spark.heat - PLAYER.heatCool * dt);
  if (spark.invuln > 0) spark.invuln = Math.max(0, spark.invuln - dt);

  // trail: the last few positions, for the comet tail
  spark.trail.unshift({ x: spark.x, y: spark.y });
  if (spark.trail.length > 12) spark.trail.pop();
}

export function canFire(spark) {
  return spark.cooldown <= 0 && spark.venting <= 0 && spark.heat < 1;
}

export function fireSpark(spark, spawnTracer) {
  spark.cooldown = 1 / PLAYER.fireRate;
  spark.heat = Math.min(1, spark.heat + PLAYER.heatPerShot);
  const spread = (Math.random() - 0.5) * 0.03;
  const angle = spark.aim + spread;
  spawnTracer(spark.x + Math.cos(angle) * 16, spark.y + Math.sin(angle) * 16, angle);
  if (spark.heat >= 1) {
    spark.venting = PLAYER.ventTime;
    return true;
  }
  return false;
}

export function addSurge(spark, amount) {
  spark.surge = Math.min(SURGE.max, spark.surge + amount);
}

export function spendSurge(spark) {
  if (spark.surge < SURGE.cost) return false;
  spark.surge -= SURGE.cost;
  return true;
}

export function hurtSpark(spark) {
  if (spark.invuln > 0) return false;
  spark.lives -= 1;
  spark.invuln = PLAYER.invuln;
  spark.heat = 0;
  spark.venting = 0;
  return true;
}

export function heatColour(spark) {
  if (spark.venting > 0) return '#ff8a4a';
  if (spark.heat > 0.75) return '#ff5e7a';
  return COLOURS.tracer;
}
