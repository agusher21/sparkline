// Arena size, the neon palette, and every number that decides how the game feels.
// Tuning lives here so the whole cabinet can be re-balanced in one file.

export const VIEW = { width: 1280, height: 720 };
export const ARENA = { x: 40, y: 96, w: 1200, h: 564 };

export const COLOURS = {
  void: '#06070f',
  grid: 'rgba(88, 132, 196, 0.10)',
  gridMajor: 'rgba(110, 170, 240, 0.18)',
  player: '#7ff2ff',
  playerCore: '#ffffff',
  tracer: '#a8f7ff',
  mote: '#ff5ea8',
  splitter: '#c46bff',
  lancer: '#ffb43c',
  brute: '#ff7a3c',
  shot: '#ff4d7d',
  surge: '#9dffcf',
  score: '#fff4d6',
  dim: 'rgba(214, 232, 255, 0.55)',
  faint: 'rgba(214, 232, 255, 0.28)',
  panel: 'rgba(9, 12, 24, 0.82)',
};

export const PLAYER = {
  radius: 12,
  accel: 1900,
  maxSpeed: 330,
  drag: 7.5,
  lives: 3,
  fireRate: 9.5,
  tracerSpeed: 980,
  heatPerShot: 0.055,
  heatCool: 0.42,
  ventTime: 1.15,
  invuln: 1.6,
};

export const SURGE = {
  max: 100,
  grazeRadius: 30,
  grazeGain: 34,
  killGain: 2,
  cost: 40,
  radius: 168,
  damage: 3,
  killsPerEnemy: 80,
  perBullet: 12,
};

export const WAVES = {
  restBetween: 2.4,
  bannerTime: 1.5,
  spawnGap: 0.55,
  firstWave: 3,
};

export const SCORE = {
  mote: 100,
  splitter: 200,
  lancer: 250,
  brute: 1000,
  comboWindow: 1.6,
  comboMax: 9,
};

// The four poses the screenshots use; the game itself only ever runs this state machine.
export const SCREENS = ['title', 'playing', 'over'];
