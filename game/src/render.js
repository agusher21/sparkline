// Drawing the things that move: the spark and its comet tail, each enemy shape, tracers and
// shots. Neon on dark: every silhouette is one filled shape plus a glow, so it reads at a glance.

import { COLOURS } from './config.js';

function glowCircle(ctx, x, y, r, colour, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawSpark(ctx, spark, t) {
  const blink = spark.invuln > 0 && Math.floor(t * 18) % 2 === 0;
  if (blink) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // comet tail: the last positions, fading and shrinking
  for (let i = spark.trail.length - 1; i > 0; i -= 1) {
    const p = spark.trail[i];
    const k = 1 - i / spark.trail.length;
    ctx.globalAlpha = 0.24 * k;
    ctx.fillStyle = COLOURS.tracer;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 7 * k + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  glowCircle(ctx, spark.x, spark.y, 62, 'rgba(90, 220, 255, 0.55)', 0.55);

  // hull: a dart pointing where the mouse points, with a hot core
  ctx.globalAlpha = 1;
  ctx.translate(spark.x, spark.y);
  ctx.rotate(spark.aim);
  ctx.scale(1.45, 1.45);
  const venting = spark.venting > 0;
  ctx.fillStyle = venting ? '#ff8a4a' : COLOURS.player;
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-10, 9);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-10, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLOURS.playerCore;
  ctx.beginPath();
  ctx.arc(2, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // thruster flicker against the direction of travel
  const thrust = Math.hypot(spark.vx, spark.vy) / 330;
  ctx.fillStyle = `rgba(120, 240, 255, ${0.35 + thrust * 0.5})`;
  ctx.beginPath();
  ctx.moveTo(-9, 3.5);
  ctx.lineTo(-16 - thrust * 12, 0);
  ctx.lineTo(-9, -3.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawAimLine(ctx, spark) {
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.strokeStyle = COLOURS.tracer;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.moveTo(spark.x + Math.cos(spark.aim) * 22, spark.y + Math.sin(spark.aim) * 22);
  ctx.lineTo(spark.x + Math.cos(spark.aim) * 190, spark.y + Math.sin(spark.aim) * 190);
  ctx.stroke();
  ctx.restore();
}

export function drawEnemy(ctx, enemy, t) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  const flash = enemy.hitFlash > 0;
  if (enemy.kind === 'mote') {
    glowCircle(ctx, 0, 0, 34, 'rgba(255, 94, 168, 0.45)', 0.5);
    ctx.rotate(enemy.angle);
    ctx.fillStyle = flash ? '#ffffff' : COLOURS.mote;
    ctx.beginPath();
    ctx.moveTo(0, -enemy.radius);
    ctx.lineTo(enemy.radius * 0.8, 0);
    ctx.lineTo(0, enemy.radius);
    ctx.lineTo(-enemy.radius * 0.8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 60, 110, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius * 0.55 + Math.sin(t * 6 + enemy.id) * 1.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff0f6';
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.kind === 'splitter') {
    glowCircle(ctx, 0, 0, 46, 'rgba(196, 107, 255, 0.4)', 0.45);
    ctx.rotate(enemy.angle * 0.6);
    ctx.fillStyle = flash ? '#ffffff' : COLOURS.splitter;
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const px = Math.cos(a) * enemy.radius;
      const py = Math.sin(a) * enemy.radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius * 0.45, 0, Math.PI * 2);
    ctx.stroke();
  } else if (enemy.kind === 'lancer') {
    // the telegraph: a bright line where the lancer will run
    const charging = enemy.state === 'drift';
    ctx.strokeStyle = charging ? 'rgba(255, 180, 60, 0.55)' : 'rgba(255, 120, 60, 0.9)';
    ctx.lineWidth = charging ? 2 : 4;
    ctx.setLineDash(charging ? [10, 8] : []);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(enemy.dashAngle) * 640, Math.sin(enemy.dashAngle) * 640);
    ctx.stroke();
    ctx.setLineDash([]);
    glowCircle(ctx, 0, 0, 26, 'rgba(255, 180, 60, 0.5)', 0.5);
    ctx.rotate(enemy.dashAngle);
    ctx.fillStyle = flash ? '#ffffff' : COLOURS.lancer;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-8, 8);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-8, -8);
    ctx.closePath();
    ctx.fill();
  } else {
    // brute: a heavy octagon with a health ring
    glowCircle(ctx, 0, 0, 64, 'rgba(255, 122, 60, 0.4)', 0.45);
    ctx.rotate(enemy.angle * 0.4);
    ctx.fillStyle = flash ? '#ffffff' : COLOURS.brute;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const r = enemy.radius * (i % 2 === 0 ? 1 : 0.82);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.rotate(-enemy.angle * 0.4);
    ctx.strokeStyle = 'rgba(255, 240, 200, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius + 8, -Math.PI / 2, -Math.PI / 2 + (enemy.hp / enemy.maxHp) * Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawField(ctx, field) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const t of field.tracers) {
    ctx.strokeStyle = '#e8ffff';
    ctx.lineWidth = 3.4;
    ctx.globalAlpha = Math.min(1, t.life * 3);
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x - Math.cos(t.angle) * 30, t.y - Math.sin(t.angle) * 30);
    ctx.stroke();
  }
  for (const s of field.shots) {
    ctx.globalAlpha = 1;
    // a bright core with a short tail, so a wave of fire reads without being cluttered
    ctx.strokeStyle = 'rgba(255, 110, 150, 0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.vx * 0.028, s.y - s.vy * 0.028);
    ctx.stroke();
    const g = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, 17);
    g.addColorStop(0, 'rgba(255, 190, 210, 0.95)');
    g.addColorStop(0.45, 'rgba(255, 80, 140, 0.55)');
    g.addColorStop(1, 'rgba(255, 60, 110, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6fa';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 4.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}
