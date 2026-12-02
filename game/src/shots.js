// Four posed frames for the screenshots: ?shot=cover|threat|surge|over. Each one sets up a real
// state of the game — enemies, tracers, heat, surge, score — and renders a single frame.

import { ARENA, PLAYER, SCORE, SURGE } from './config.js';
import { createSpark } from './spark.js';
import { createField, spawnShot, spawnTracer } from './bullets.js';
import { makeEnemy } from './enemies.js';
import { spawnBurst, spawnRing, spawnPopup, updateFx } from './fx.js';

function baseState(overrides = {}) {
  return {
    mode: 'playing',
    t: 3.2,
    score: 12480,
    best: 31200,
    wave: 3,
    combo: 4,
    comboTimer: 1.2,
    banner: 0,
    breakTimer: 0,
    spawnTimer: 0,
    spawnQueue: [],
    enemies: [],
    field: createField(),
    spark: createSpark(),
    shotsFired: 380,
    kills: 42,
    grazes: 19,
    overReason: '',
    ...overrides,
  };
}

function enemyAt(kind, x, y, extra = {}) {
  const enemy = makeEnemy(kind, x, y, 3);
  Object.assign(enemy, extra);
  return enemy;
}

/** The cover: a busy wave, the spark mid-strafe, tracers crossing, all four HUD corners busy. */
function coverShot() {
  const spark = createSpark();
  spark.x = 610;
  spark.y = 372;
  spark.aim = -0.32;
  spark.heat = 0.38;
  spark.surge = 58;
  spark.lives = 2;
  spark.trail = [];
  for (let i = 0; i < 12; i += 1) {
    spark.trail.push({ x: spark.x - i * 13, y: spark.y + i * 7 });
  }
  const field = createField();
  for (let i = 0; i < 5; i += 1) {
    spawnTracer(field, spark.x + 20 + i * 46, spark.y - 12 - i * 12, -0.34, 980);
  }
  spawnShot(field, spark.x + 34, spark.y - 26, Math.PI * 0.55, 230);
  spawnShot(field, spark.x - 30, spark.y + 34, -Math.PI * 0.35, 230);
  spawnShot(field, 900, 250, Math.PI * 0.82, 230);
  spawnShot(field, 1010, 470, Math.PI * 0.94, 230);
  spawnShot(field, 330, 300, -0.2, 230);

  const enemies = [
    enemyAt('mote', 865, 246, { angle: 0.6 }),
    enemyAt('mote', 985, 418, { angle: 1.9 }),
    enemyAt('mote', 762, 168, { angle: 2.6 }),
    enemyAt('mote', 452, 250, { angle: 0.2 }),
    enemyAt('mote', 330, 620, { angle: 1.2 }),
    enemyAt('mote', 1080, 300, { angle: 0.9 }),
    enemyAt('splitter', 1010, 560, { angle: 1.1 }),
    enemyAt('splitter', 300, 470, { angle: 0.4 }),
    enemyAt('mote', 214, 356, { angle: 2.2 }),
    enemyAt('mote', 930, 120, { angle: 0.3 }),
  ];
  for (let i = 0; i < 4; i += 1) spawnShot(field, 870 + i * 34, 210 + i * 40, Math.PI * 0.8, 230);
  // sparks where fire has already landed
  spawnBurst(985, 418, '#ff7fb0', 10, 180, 0.5);
  spawnBurst(762, 168, '#ffd1e6', 6, 140, 0.4);

  return { state: baseState({ spark, field, enemies, score: 12480, wave: 3, combo: 4 }), enemies, field, spark };
}

/** Wave five: the brute arrives with a lancer winding up, wave banner up. */
function threatShot() {
  const spark = createSpark();
  spark.x = 420;
  spark.y = 480;
  spark.aim = -0.75;
  spark.heat = 0.66;
  spark.surge = 34;
  spark.lives = 3;
  spark.trail = [];
  for (let i = 0; i < 10; i += 1) spark.trail.push({ x: spark.x - i * 11, y: spark.y + i * 5 });
  const field = createField();
  for (let i = 0; i < 4; i += 1) spawnTracer(field, spark.x + 24, spark.y - 30 - i * 26, -0.8, 980);
  spawnShot(field, 760, 380, Math.PI * 0.95, 230);
  spawnShot(field, 800, 300, Math.PI * 0.88, 230);

  const enemies = [
    enemyAt('brute', 900, 330, { angle: 0.3, hp: 11, maxHp: 17 }),
    enemyAt('lancer', 1050, 210, { angle: 0.2, state: 'drift', timer: 0.35, dashAngle: Math.PI * 0.86 }),
    enemyAt('mote', 690, 560, { angle: 1.4 }),
    enemyAt('mote', 1010, 520, { angle: 2.1 }),
    enemyAt('splitter', 300, 190, { angle: 0.9 }),
  ];
  spawnRing(900, 330, 'rgba(255, 122, 60, 0.8)', 72);
  updateFx(0.2);

  return {
    state: baseState({ spark, field, enemies, score: 28760, wave: 5, combo: 6, banner: 1.1 }),
    enemies,
    field,
    spark,
  };
}

/** The surge: the ring going out, enemies inside it, the bonus on screen. */
function surgeShot() {
  const spark = createSpark();
  spark.x = 700;
  spark.y = 380;
  spark.aim = 0.4;
  spark.heat = 0.22;
  spark.surge = 6;
  spark.lives = 2;
  spark.trail = [];
  for (let i = 0; i < 8; i += 1) spark.trail.push({ x: spark.x - i * 9, y: spark.y - i * 4 });
  const field = createField();
  spawnShot(field, 760, 300, Math.PI * 0.7, 230);
  spawnShot(field, 640, 300, Math.PI * 0.4, 230);

  const enemies = [
    enemyAt('mote', 790, 340, { angle: 0.4, hitFlash: 1 }),
    enemyAt('mote', 620, 420, { angle: 1.6, hitFlash: 1 }),
    enemyAt('splitter', 830, 470, { angle: 0.9, hitFlash: 1, hp: 1 }),
    enemyAt('mote', 560, 300, { angle: 2.4, hitFlash: 1 }),
  ];
  spawnRing(700, 380, 'rgba(157, 255, 207, 0.95)', 150);
  updateFx(0.28);
  spawnBurst(790, 340, '#9dffcf', 18, 240, 0.6);
  spawnPopup(700, 320, 'SURGE +420', '#9dffcf');

  return { state: baseState({ spark, field, enemies, score: 38240, wave: 6, combo: 7, surgeLabel: true }), enemies, field, spark };
}

/** Game over: final score, wave reached, best. */
function overShot() {
  const spark = createSpark();
  spark.lives = 0;
  spark.x = 700;
  spark.y = 380;
  const enemies = [enemyAt('brute', 900, 300, { angle: 0.2, hp: 9, maxHp: 17 })];
  return {
    state: baseState({ mode: 'over', spark, enemies, field: createField(), score: 46850, best: 52100, wave: 9, combo: 0, lastHitBy: 'lancer', kills: 214, grazes: 96 }),
    enemies,
    field: createField(),
    spark,
  };
}

const SCREENS = { cover: coverShot, threat: threatShot, surge: surgeShot, over: overShot };

export function buildScreen(name) {
  return (SCREENS[name] ?? coverShot)();
}

export const SCREEN_NAMES = Object.keys(SCREENS);
