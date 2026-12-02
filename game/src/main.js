// SPARKLINE: boot, the state machine, the wave director, collisions and scoring. The cabinet holds
// one screen at a time — title, playing, game over — and a run restarts on a single key.

import { ARENA, COLOURS, PLAYER, SCORE, SURGE, VIEW, WAVES } from './config.js';
import { attachInput, drainQueue, clearQueue, axis, pointer } from './input.js';
import { drawArena, drawGlass } from './arena.js';
import { drawSpark, drawAimLine, drawEnemy, drawField } from './render.js';
import { drawHud, drawTitle, drawGameOver, drawWaveBanner, pad } from './hud.js';
import { createSpark, resetSpark, updateSpark, fireSpark, canFire, addSurge, spendSurge, hurtSpark } from './spark.js';
import { makeEnemy, updateEnemy, spawnPointFor, waveComposition, waveGap } from './enemies.js';
import { createField, spawnTracer, spawnShot, updateField, hitTest, shotHit, bodyHit, clearShots } from './bullets.js';
import { spawnBurst, spawnShards, spawnRing, spawnPopup, addShake, updateFx, drawFx, clearFx, shake } from './fx.js';
import { sfx } from './audio.js';
import { buildScreen } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
attachInput(canvas);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const best = Number(localStorage.getItem('sparkline.best') ?? 0) || 0;

export const state = {
  mode: 'title',
  t: 0,
  score: 0,
  best,
  wave: 1,
  combo: 0,
  comboTimer: 0,
  banner: 0,
  breakTimer: 1.2,
  spawnTimer: 0,
  spawnQueue: [],
  enemies: [],
  field: createField(),
  spark: createSpark(),
  shotsFired: 0,
  kills: 0,
  grazes: 0,
  overReason: '',
  lastHitBy: '',
};

function startRun() {
  clearFx();
  state.mode = 'playing';
  state.score = 0;
  state.wave = 1;
  state.combo = 0;
  state.comboTimer = 0;
  state.banner = 0;
  state.breakTimer = 1.1;
  state.spawnTimer = 0;
  state.spawnQueue = [];
  state.enemies = [];
  state.field = createField();
  state.shotsFired = 0;
  state.kills = 0;
  state.grazes = 0;
  resetSpark(state.spark);
  sfx.start();
  statusLine.textContent = 'Wave 1';
}

function saveBest() {
  if (state.score > state.best) {
    state.best = state.score;
    try {
      localStorage.setItem('sparkline.best', String(state.best));
    } catch {
      /* private mode: the run's best just stays in memory */
    }
  }
}

function endRun(reason) {
  state.mode = 'over';
  state.overReason = reason;
  saveBest();
  sfx.over();
  addShake(14, 0.5);
  statusLine.textContent = `Game over. Final score ${state.score}.`;
}

function startWave(wave) {
  const kinds = waveComposition(wave);
  state.spawnQueue = kinds;
  state.spawnTimer = 0;
  state.banner = WAVES.bannerTime;
  sfx.wave();
}

function spawnFromQueue() {
  if (state.spawnQueue.length === 0) return;
  const kind = state.spawnQueue.shift();
  const total = Math.max(1, state.spawnQueue.length + 1);
  const point = spawnPointFor(total - state.spawnQueue.length, total);
  const enemy = makeEnemy(kind, point.x, point.y, state.wave);
  state.enemies.push(enemy);
  spawnRingpoint(point.x, point.y, kind);
}

function spawnRingpoint(x, y, kind) {
  const colour = kind === 'brute' ? 'rgba(255, 122, 60, 0.9)' : kind === 'lancer' ? 'rgba(255, 180, 60, 0.8)' : 'rgba(255, 94, 168, 0.7)';
  spawnRing(x, y, colour, 46);
}

function addScore(points, x, y, label) {
  const gained = Math.round(points * Math.max(1, state.combo));
  state.score += gained;
  spawnPopup(x, y, `+${gained}${state.combo > 1 ? ` \u00d7${state.combo}` : ''}`, state.combo > 3 ? '#ffd977' : COLOURS.score);
  if (label) spawnPopup(x, y + 22, label, COLOURS.faint);
}

function registerKill(enemy) {
  state.kills += 1;
  const base = enemy.kind === 'mote' ? SCORE.mote : enemy.kind === 'splitter' ? SCORE.splitter : enemy.kind === 'lancer' ? SCORE.lancer : SCORE.brute;
  addScore(base, enemy.x, enemy.y - 18);
  state.combo = Math.min(SCORE.comboMax, state.combo + 1);
  state.comboTimer = SCORE.comboWindow;
  addSurge(state.spark, SURGE.killGain);
  spawnBurst(enemy.x, enemy.y, enemy.kind === 'brute' ? '#ff9a5c' : '#ff7fb0', enemy.kind === 'brute' ? 34 : 14, enemy.kind === 'brute' ? 320 : 220);
  spawnShards(enemy.x, enemy.y, '#ffffff', enemy.kind === 'brute' ? 14 : 6);
  addShake(enemy.kind === 'brute' ? 9 : 2.5, 0.2);
  sfx.kill();
  // splitters divide when they die: one rule, learned once
  if (enemy.kind === 'splitter') {
    for (let i = 0; i < 2; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const child = makeEnemy('mote', enemy.x + Math.cos(angle) * 22, enemy.y + Math.sin(angle) * 22, state.wave);
      state.enemies.push(child);
    }
  }
}

function useSurge() {
  if (!spendSurge(state.spark)) {
    sfx.vent();
    return;
  }
  const { x, y } = state.spark;
  spawnRing(x, y, 'rgba(157, 255, 207, 0.95)', SURGE.radius);
  addShake(8, 0.3);
  sfx.surge();
  let caught = 0;
  for (const enemy of state.enemies) {
    if (enemy.dead) continue;
    if (Math.hypot(enemy.x - x, enemy.y - y) <= SURGE.radius) {
      enemy.hp -= SURGE.damage;
      enemy.hitFlash = 1;
      caught += 1;
      if (enemy.hp <= 0) {
        enemy.dead = true;
        registerKill(enemy);
      }
    }
  }
  // enemy fire inside the ring is spent for points: the payoff for letting it get close
  let eaten = 0;
  for (let i = state.field.shots.length - 1; i >= 0; i -= 1) {
    const s = state.field.shots[i];
    if (Math.hypot(s.x - x, s.y - y) <= SURGE.radius) {
      state.field.shots.splice(i, 1);
      eaten += 1;
    }
  }
  if (caught + eaten > 0) {
    const bonus = caught * SURGE.killsPerEnemy + eaten * SURGE.perBullet;
    state.score += bonus;
    spawnPopup(x, y - 40, `SURGE +${bonus}`, '#9dffcf');
  }
}

function handleVerbs(verbs) {
  for (const verb of verbs) {
    if (state.mode === 'title') {
      if (verb === 'Space' || verb === 'PointerDown' || verb === 'Enter') startRun();
      continue;
    }
    if (state.mode === 'over') {
      if (verb === 'KeyR' || verb === 'PointerDown' || verb === 'Enter') startRun();
      continue;
    }
    if (verb === 'Escape') state.mode = 'title';
  }
}

function updatePlaying(dt) {
  const spark = state.spark;
  updateSpark(spark, dt, axis(), pointer);

  if (state.banner > 0) state.banner = Math.max(0, state.banner - dt);

  // firing: held mouse, gated by heat and the vent
  if (pointer.down && canFire(spark)) {
    const vented = fireSpark(spark, (x, y, angle) => {
      spawnTracer(state.field, x, y, angle, PLAYER.tracerSpeed);
      state.shotsFired += 1;
    });
    if (state.shotsFired % 2 === 0) sfx.shot();
    if (vented) {
      sfx.vent();
      spawnBurst(spark.x, spark.y, '#ff8a4a', 16, 160, 0.5);
      addShake(3, 0.2);
    }
  }
  if (pointer.rightDown) {
    if (spark.surge >= SURGE.cost) useSurge();
    pointer.rightDown = false;
  }

  // the wave director
  if (state.spawnQueue.length > 0) {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnFromQueue();
      state.spawnTimer = waveGap(state.wave);
    }
  } else if (state.enemies.length === 0) {
    state.breakTimer -= dt;
    if (state.breakTimer <= 0) {
      state.wave += 1;
      startWave(state.wave);
      state.breakTimer = WAVES.restBetween;
    }
  }

  // enemies
  for (const enemy of state.enemies) {
    updateEnemy(enemy, dt, spark, (x, y, angle, speed) => spawnShot(state.field, x, y, angle, speed));
  }
  updateField(state.field, dt);

  // player fire lands
  for (const enemy of hitTest(state.field, state.enemies)) {
    enemy.hp -= 1;
    enemy.hitFlash = 1;
    spawnBurst(enemy.x, enemy.y, '#ffd1e6', 5, 120, 0.3);
    if (enemy.hp <= 0) {
      enemy.dead = true;
      registerKill(enemy);
    }
  }

  // graze: enemy fire close to the hull charges the surge
  for (const s of state.field.shots) {
    if (s.grazed) continue;
    const d = Math.hypot(s.x - spark.x, s.y - spark.y);
    if (d < SURGE.grazeRadius + spark.radius) {
      s.grazed = true;
      state.grazes += 1;
      addSurge(spark, SURGE.grazeGain);
      spawnBurst(s.x, s.y, '#9dffcf', 3, 90, 0.25);
      sfx.graze();
    }
  }

  // damage: a shot or a body, and the run ends when the shields do
  const incoming = shotHit(state.field, spark);
  const body = bodyHit(state.enemies, spark);
  if ((incoming || body) && spark.invuln <= 0) {
    state.lastHitBy = body ? body.kind : incoming ? 'shot' : '';
    const hit = hurtSpark(spark);
    if (hit) {
      addShake(12, 0.4);
      spawnBurst(spark.x, spark.y, '#ff5e7a', 22, 260, 0.6);
      spawnRing(spark.x, spark.y, 'rgba(255, 94, 122, 0.9)', 120);
      clearShots(state.field);
      state.combo = 0;
      state.comboTimer = 0;
      sfx.hurt();
      if (spark.lives <= 0) endRun(body ? 'body' : 'shot');
      else statusLine.textContent = `Hit. ${spark.lives} shields left.`;
    }
  }

  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 0;
  }

  state.enemies = state.enemies.filter((enemy) => !enemy.dead);
}

function update(dt) {
  state.t += dt;
  updateFx(dt);
  const verbs = drainQueue();
  handleVerbs(verbs);
  if (state.mode === 'playing') updatePlaying(dt);
}

function render() {
  ctx.save();
  if (shake.amount > 0) {
    ctx.translate((Math.random() - 0.5) * shake.amount, (Math.random() - 0.5) * shake.amount);
  }
  drawArena(ctx, state);
  for (const enemy of state.enemies) drawEnemy(ctx, enemy, state.t);
  drawField(ctx, state.field);
  if (state.mode !== 'title') {
    drawAimLine(ctx, state.spark);
    drawSpark(ctx, state.spark, state.t);
  }
  drawFx(ctx);
  drawGlass(ctx);
  ctx.restore();

  if (state.mode === 'playing') {
    drawHud(ctx, state, state.spark);
    drawWaveBanner(ctx, state);
  }
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'over') {
    drawHud(ctx, state, state.spark);
    drawGameOver(ctx, state);
  }
}

if (shot) {
  canvas.style.width = `${VIEW.width}px`;
  canvas.style.height = `${VIEW.height}px`;
  document.getElementById('stage').style.display = 'block';
  const posed = buildScreen(shot);
  Object.assign(state, posed.state);
  state.enemies = posed.enemies;
  state.field = posed.field;
  state.spark = posed.spark;
  ctx.save();
  drawArena(ctx, state);
  for (const enemy of state.enemies) drawEnemy(ctx, enemy, state.t);
  drawField(ctx, state.field);
  if (state.mode !== 'title') {
    drawAimLine(ctx, state.spark);
    drawSpark(ctx, state.spark, state.t);
  }
  drawFx(ctx);
  drawGlass(ctx);
  ctx.restore();
  if (state.mode === 'playing') {
    drawHud(ctx, state, state.spark);
    drawWaveBanner(ctx, state);
  }
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'over') {
    drawHud(ctx, state, state.spark);
    drawGameOver(ctx, state);
  }
  window.__shotReady = true;
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    try {
      update(dt);
      render();
    } catch (error) {
      console.error('frame error', error);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__gameReady = true;
}

window.__sparkline = {
  get state() {
    return state;
  },
  startRun,
  useSurge,
  pad,
  arena: ARENA,
  colours: COLOURS,
};
