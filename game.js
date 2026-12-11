'use strict';

/* =================================
   DOM & CANVAS
================================= */

const $ = id => document.getElementById(id);

const canvas = document.querySelector('canvas');

if (!canvas) {
  throw new Error('Canvas element not found.');
}

const ctx = canvas.getContext('2d');

if (!ctx) {
  throw new Error('Canvas 2D context is not supported.');
}

const W = 360;
const H = 330;
const GOAL = 20;

/* =================================
   COLOR PALETTE
================================= */

const palette = {
  outline: '#244b24',
  deep: '#315d2b',
  mid: '#5d8b35',
  light: '#b8d75a',
  cream: '#e4ef9b'
};

/* =================================
   FIVE COLOR THEMES
================================= */

const themes = [
  {
    name: 'SWAMP',
    page: '#244b35',
    dot: '#6f9953',
    shell: '#d8d5c8',
    shellLight: '#eeecdf',
    shellShadow: '#aaa99d',
    screen: '#a8c51c',
    screenDark: '#244b24',
    screenMid: '#547a32',
    screenLight: '#d5e66a',
    screenNight: '#344d43',
    waterDay: '#91b33e',
    waterNight: '#263f39',
    waterDetail: '#b5d35c',
    waterReed: '#527c35',
    waterEdge: '#d6e77a',
    outline: '#244b24',
    deep: '#315d2b',
    mid: '#5d8b35',
    light: '#b8d75a',
    cream: '#e4ef9b'
  },
  {
    name: 'OCEAN',
    page: '#183e55',
    dot: '#4d91a8',
    shell: '#c8d8d9',
    shellLight: '#e8f0ed',
    shellShadow: '#91a9ad',
    screen: '#8fc9c4',
    screenDark: '#174d59',
    screenMid: '#397e83',
    screenLight: '#d2f0d8',
    screenNight: '#183f50',
    waterDay: '#438e9a',
    waterNight: '#183f50',
    waterDetail: '#82c5c5',
    waterReed: '#397a70',
    waterEdge: '#c2ece0',
    outline: '#174d59',
    deep: '#286879',
    mid: '#4c9b9a',
    light: '#a8d9bf',
    cream: '#e0f1ce'
  },
  {
    name: 'SUNSET',
    page: '#633d36',
    dot: '#d58a5c',
    shell: '#e2cbb7',
    shellLight: '#f5e5d2',
    shellShadow: '#b99a84',
    screen: '#e7a85e',
    screenDark: '#633b2c',
    screenMid: '#a75c3c',
    screenLight: '#ffe0a0',
    screenNight: '#563b45',
    waterDay: '#c97848',
    waterNight: '#563b45',
    waterDetail: '#f0b66d',
    waterReed: '#8c583e',
    waterEdge: '#ffda91',
    outline: '#633b2c',
    deep: '#8b4b34',
    mid: '#c47745',
    light: '#f0b66d',
    cream: '#ffe2a3'
  },
  {
    name: 'LAVENDER',
    page: '#40365e',
    dot: '#9585c6',
    shell: '#d4cde3',
    shellLight: '#eee9f5',
    shellShadow: '#aaa0c2',
    screen: '#b9a8df',
    screenDark: '#40345f',
    screenMid: '#7563a3',
    screenLight: '#eee2ff',
    screenNight: '#302c4d',
    waterDay: '#8174b5',
    waterNight: '#302c4d',
    waterDetail: '#b9a8df',
    waterReed: '#62568e',
    waterEdge: '#e5d5ff',
    outline: '#40345f',
    deep: '#594b83',
    mid: '#8979ba',
    light: '#c2b1e8',
    cream: '#f0e5ff'
  },
  {
    name: 'BERRY',
    page: '#583746',
    dot: '#c47d91',
    shell: '#e0cbd0',
    shellLight: '#f5e8e8',
    shellShadow: '#b99ba4',
    screen: '#e2a0a6',
    screenDark: '#623746',
    screenMid: '#a75b70',
    screenLight: '#ffe0cf',
    screenNight: '#4b3045',
    waterDay: '#b96f7e',
    waterNight: '#4b3045',
    waterDetail: '#e6a3a5',
    waterReed: '#8f5368',
    waterEdge: '#ffd2c4',
    outline: '#623746',
    deep: '#81465b',
    mid: '#bd7181',
    light: '#e5a2a6',
    cream: '#ffe0cf'
  }
];

let themeIndex = 0;
let currentTheme = themes[0];
let themeSelecting = false;
let themeDirectionLock = 0;

/* =================================
   APPLY THEME
================================= */

function applyTheme(index, announce = false) {
  themeIndex = (index + themes.length) % themes.length;
  currentTheme = themes[themeIndex];

  const root = document.documentElement;

  const vars = {
    '--page': currentTheme.page,
    '--dot': currentTheme.dot,
    '--shell': currentTheme.shell,
    '--shell-light': currentTheme.shellLight,
    '--shell-shadow': currentTheme.shellShadow,
    '--screen': currentTheme.screen,
    '--screen-dark': currentTheme.screenDark,
    '--screen-mid': currentTheme.screenMid,
    '--screen-light': currentTheme.screenLight,
    '--screen-night': currentTheme.screenNight,
    '--water-day': currentTheme.waterDay,
    '--water-night': currentTheme.waterNight
  };

  Object.entries(vars).forEach(([name, value]) => {
    root.style.setProperty(name, value);
  });

  document.body.style.backgroundColor = currentTheme.page;

  document.body.style.backgroundImage =
    `radial-gradient(circle, ${currentTheme.dot} 2px, transparent 2.5px)`;

  document.body.style.backgroundSize = '22px 22px';

  const screen = $('screen');

  if (screen) {
    screen.style.setProperty('--screen', currentTheme.screen);
    screen.style.setProperty('--screen-dark', currentTheme.screenDark);
    screen.style.setProperty('--screen-mid', currentTheme.screenMid);
    screen.style.setProperty('--screen-light', currentTheme.screenLight);
    screen.style.setProperty('--screen-night', currentTheme.screenNight);
  }

  palette.outline = currentTheme.outline;
  palette.deep = currentTheme.deep;
  palette.mid = currentTheme.mid;
  palette.light = currentTheme.light;
  palette.cream = currentTheme.cream;

  if (announce) {
    setToast(`THEME ${themeIndex + 1}/5 ${currentTheme.name}`);
  }
}

function stepTheme(direction) {
  if (!themeSelecting || !direction) return;

  applyTheme(themeIndex + direction, true);

  tone(direction > 0 ? 620 : 480, .06);
}

/* =================================
   THEME SELECTOR
================================= */

function toggleThemeSelector() {
  themeSelecting = !themeSelecting;

  themeDirectionLock = 0;
  keys.clear();
  target = null;

  centerStick();

  if (themeSelecting) {
    $('timerLabel').textContent = 'CHOOSE THEME';

    setToast('MOVE L/R TO CHANGE THEME');

    tone(520, .08);

  } else {
    $('timerLabel').textContent =
      dark ? 'BLACKOUT' : 'DAYLIGHT';

    setToast(`SET · ${currentTheme.name}`);

    tone(760, .1);
  }
}

function exitThemeSelector() {
  if (!themeSelecting) return;

  themeSelecting = false;
  themeDirectionLock = 0;

  keys.clear();
  target = null;

  centerStick();

  $('timerLabel').textContent =
    dark ? 'BLACKOUT' : 'DAYLIGHT';

  setToast(`SET · ${currentTheme.name}`);

  tone(760, .1);
}

/* =================================
   GAME DATA
================================= */

const swimmerColors = [
  '#d7e77a',
  '#e7c85e',
  '#a9d58a',
  '#e5a96a',
  '#c5d58b',
  '#e7df8c'
];

const startSpots = [
  [42, 48],
  [174, 62],
  [302, 52],
  [63, 270],
  [205, 285],
  [310, 232],
  [28, 158],
  [330, 145]
];

const entrySpots = [
  [22, 22],
  [180, 20],
  [338, 24],
  [340, 160],
  [338, 300],
  [180, 310],
  [22, 305],
  [18, 160]
];

/* =================================
   GAME STATE
================================= */

let mode = 'ready';

let chain = [];
let swimmers = [];

let caught = 0;
let score = 0;
let elapsed = 0;
let last = 0;

let target = null;

let stickPointer = null;
let stickX = 0;
let stickY = 0;

let keys = new Set();

let dark = false;

let ripples = [];
let particles = [];

let flash = 0;
let bombFlash = 0;

let entrants = 0;
let nextEntry = 0;

let soundOn = true;
let audioContext = null;

const stick = $('stick');
const knob = $('knob');
const music = $('backgroundMusic');

/* =================================
   BOMB SYSTEM
================================= */

let bombs = [];

let nextBombSpawn = 0;

const MAX_BOMBS = 2;
const BOMB_SPAWN_MIN = 7;
const BOMB_SPAWN_MAX = 12;

function makeBomb(x, y) {
  return {
    x,
    y,

    tx: x,
    ty: y,

    wait: .3 + Math.random() * .5,

    speed: 35 + Math.random() * 15,

    phase: Math.random() * 6.28
  };
}

function spawnBomb() {
  if (
    bombs.length >= MAX_BOMBS ||
    mode !== 'play'
  ) return false;

  const head = chain[0];

  let spots = entrySpots.filter(([x, y]) =>
    Math.hypot(x - head.x, y - head.y) > 105 &&
    swimmers.every(s =>
      Math.hypot(x - s.x, y - s.y) > 30
    ) &&
    bombs.every(b =>
      Math.hypot(x - b.x, y - b.y) > 40
    )
  );

  if (!spots.length) {
    spots = entrySpots.filter(([x, y]) =>
      Math.hypot(x - head.x, y - head.y) > 75
    );
  }

  if (!spots.length) return false;

  const [x, y] =
    spots[Math.floor(Math.random() * spots.length)];

  bombs.push(makeBomb(x, y));

  if (dark) {
    ripples.push({ x, y, age: 0 });
  }

  tone(180, .12, 'square', .025);

  setToast('BOMB IN THE WATER!');

  return true;
}

function updateBombs(dt) {
  for (const b of bombs) {
    b.phase += dt * 4;

    const dx = b.tx - b.x;
    const dy = b.ty - b.y;

    const distance = Math.hypot(dx, dy);

    if (distance > .5) {
      const step = Math.min(
        distance,
        dt * b.speed
      );

      b.x += dx / distance * step;
      b.y += dy / distance * step;

    } else if ((b.wait -= dt) <= 0) {
      const choices = [
        [32, 0],
        [-32, 0],
        [0, 32],
        [0, -32],
        [24, 24],
        [-24, -24]
      ]
        .map(([x, y]) => ({
          x: b.x + x,
          y: b.y + y
        }))
        .filter(p =>
          p.x > 18 &&
          p.x < W - 18 &&
          p.y > 18 &&
          p.y < H - 18
        );

      if (choices.length) {
        const p =
          choices[Math.floor(Math.random() * choices.length)];

        b.tx = p.x;
        b.ty = p.y;
      }

      b.wait = .3 + Math.random() * .5;
    }
  }
}

function addBombBurst(x, y) {
  for (let i = 0; i < 24; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 35 + Math.random() * 110;

    particles.push({
      x,
      y,

      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,

      life: .35 + Math.random() * .4,
      max: .75,

      size: 2 + Math.random() * 3,

      color: Math.random() > .5
        ? '#ff5544'
        : '#ffcc55'
    });
  }
}

/* =================================
   AUDIO SYSTEM
================================= */

function tone(
  freq = 440,
  duration = .08,
  type = 'square',
  volume = .035
) {
  if (!soundOn) return;

  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    audioContext ||= new AudioContextClass();

    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {});
    }

    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.type = type;

    osc.frequency.setValueAtTime(
      freq,
      audioContext.currentTime
    );

    gain.gain.setValueAtTime(
      volume,
      audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      .001,
      audioContext.currentTime + duration
    );

    osc.connect(gain);
    gain.connect(audioContext.destination);

    osc.start();
    osc.stop(audioContext.currentTime + duration);

  } catch (e) {
    console.warn('Audio error:', e);
  }
}

function sfx(name) {
  if (!soundOn) return;

  if (name === 'start') {
    tone(440, .07);
    setTimeout(() => tone(660, .1), 75);

  } else if (name === 'catch') {
    tone(660, .06);
    setTimeout(() => tone(880, .08), 55);
    setTimeout(() => tone(1100, .12), 110);

  } else if (name === 'miss') {
    tone(150, .13, 'triangle');

  } else if (name === 'pause') {
    tone(330, .08);

  } else if (name === 'win') {
    [523, 659, 784, 1047].forEach((n, i) => {
      setTimeout(() => tone(n, .16), i * 115);
    });

  } else if (name === 'night') {
    tone(220, .35, 'sine', .025);

  } else if (name === 'splash') {
    tone(290, .07, 'triangle', .02);

  } else if (name === 'bomb') {
    tone(130, .25, 'sawtooth', .06);
    setTimeout(() => tone(75, .3, 'triangle', .05), 90);
  }
}

function playMusic() {
  if (!soundOn || !music) return;

  music.play().catch(() => {});
}

function stopMusic() {
  if (music) {
    music.pause();
  }
}

/* =================================
   HUD
================================= */

function setToast(text) {
  const el = $('toast');

  if (!el) return;

  el.textContent = text;

  el.classList.remove('show');

  void el.offsetWidth;

  el.classList.add('show');
}

function syncHud() {
  $('score').textContent =
    String(score).padStart(5, '0');

  $('caught').textContent =
    String(caught).padStart(2, '0') + ' / 20';

  $('progressFill').style.width =
    (caught / GOAL * 100) + '%';

  $('screenLevel').textContent =
    'LV ' + String(Math.floor(caught / 5) + 1).padStart(2, '0');
}

/* =================================
   DAY / NIGHT SYSTEM
================================= */

function syncLights() {
  const cycle = 20;
  const t = elapsed % cycle;

  const next = t >= 12;

  if (next !== dark) {
    dark = next;

    ripples = [];

    sfx('night');

    setToast(dark ? 'NIGHT FALLS' : 'SUNRISE!');

    $('screen').classList.toggle('night', dark);

    $('timerLabel').textContent =
      dark ? 'BLACKOUT' : 'DAYLIGHT';
  }

  const left = Math.ceil(
    dark ? cycle - t : 12 - t
  );

  $('end').textContent =
    (dark ? 'NIGHT · ' : 'DAY · ') + left + 's';
}

/* =================================
   SWIMMERS
================================= */

function makeSwimmer(x, y, i) {
  return {
    x,
    y,

    tx: x,
    ty: y,

    wait: (i % 4) * .12,

    color: swimmerColors[i % swimmerColors.length],

    speed: 45 + Math.max(0, i - 7) * 3.5,

    phase: Math.random() * 6.28
  };
}

/* =================================
   JOYSTICK
================================= */

function centerStick() {
  stickPointer = null;

  stickX = 0;
  stickY = 0;

  if (knob) {
    knob.style.transform = 'translate(0px, 0px)';
  }
}

/* =================================
   RESET GAME
================================= */

function reset() {
  themeSelecting = false;
  themeDirectionLock = 0;

  chain = Array.from({ length: 4 }, (_, i) => ({
    x: 178 - i * 12,
    y: 164
  }));

  caught = 0;
  score = 0;
  elapsed = 0;

  dark = false;

  ripples = [];
  particles = [];

  flash = 0;
  bombFlash = 0;

  // Reset all bombs.
  bombs = [];

  nextBombSpawn =
    5 + Math.random() * 5;

  target = null;

  keys.clear();

  swimmers = startSpots.map(([x, y], i) =>
    makeSwimmer(x, y, i)
  );

  entrants = swimmers.length;
  nextEntry = 0;

  $('screen').classList.remove('night');

  $('timerLabel').textContent = 'DAYLIGHT';

  $('end').textContent = 'DAY · 12s';

  syncHud();

  syncLights();

  centerStick();
}

/* =================================
   GAME STATES
================================= */

function setMode(next) {
  mode = next;

  const cover = $('cover');

  cover.hidden = next === 'play';

  $('pause').disabled = next !== 'play';
  $('catchBtn').disabled = next !== 'play';

  $('powerLed').classList.toggle(
    'active',
    next === 'play'
  );

  centerStick();

  target = null;
  keys.clear();

  if (next === 'paused') {
    $('title').innerHTML = 'GAME<br>PAUSED';

    $('info').textContent =
      'Take a breath. The swamp will wait for you.';

    $('start').textContent = 'RESUME';
  }

  if (next === 'won') {
    $('title').innerHTML = 'YOU DID<br>IT!';

    $('info').textContent =
      'All 20 swimmers caught in ' +
      Math.ceil(elapsed) +
      ' seconds. King of the swamp!';

    $('start').textContent = 'PLAY AGAIN';
  }

  if (next === 'ready') {
    $('title').innerHTML = 'GATOR<br>CHASE';

    $('info').textContent =
      'A little swamp. Twenty slippery swimmers. One hungry gator.';

    $('start').textContent = 'START GAME';
  }
}

/* =================================
   START / RESTART
================================= */

function startGame() {
  if (themeSelecting) {
    exitThemeSelector();
    return;
  }

  themeDirectionLock = 0;

  centerStick();

  target = null;
  keys.clear();

  if (mode !== 'paused') {
    reset();
  }

  setMode('play');

  $('timerLabel').textContent =
    dark ? 'BLACKOUT' : 'DAYLIGHT';

  sfx('start');

  playMusic();
}

/* =================================
   PAUSE / RESUME
================================= */

function pauseGame() {
  if (themeSelecting) {
    exitThemeSelector();
  }

  if (mode === 'play') {
    themeSelecting = false;
    themeDirectionLock = 0;

    setMode('paused');

    sfx('pause');

  } else if (mode === 'paused') {
    themeSelecting = false;
    themeDirectionLock = 0;

    setMode('play');

    sfx('start');

    playMusic();
  }
}

/* =================================
   PARTICLE EFFECTS
================================= */

function addBurst(x, y, success) {
  const count = success ? 18 : 7;

  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;

    const v = success
      ? 35 + Math.random() * 95
      : 18 + Math.random() * 35;

    particles.push({
      x,
      y,

      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,

      life: .45 + Math.random() * .45,
      max: .9,

      size: success
        ? 2 + Math.random() * 3
        : 2,

      color: success
        ? '#e6ef9a'
        : '#d2e18a'
    });
  }
}

/* =================================
   CATCH MECHANIC + BOMB PENALTY
================================= */

function catchTarget() {
  if (
    mode !== 'play' ||
    themeSelecting ||
    flash > 0
  ) return;

  const tip = chain[0];

  if (!tip) return;

  let nearestSwimmer = null;
  let swimmerRange = 34;

  let nearestBomb = null;
  let bombRange = 34;

  // Find nearest swimmer.
  for (const s of swimmers) {
    const d = Math.hypot(
      s.x - tip.x,
      s.y - tip.y
    );

    if (d < swimmerRange) {
      nearestSwimmer = s;
      swimmerRange = d;
    }
  }

  // Find nearest bomb.
  for (const b of bombs) {
    const d = Math.hypot(
      b.x - tip.x,
      b.y - tip.y
    );

    if (d < bombRange) {
      nearestBomb = b;
      bombRange = d;
    }
  }

  // Bomb takes priority if it is closer.
  if (
    nearestBomb &&
    (
      !nearestSwimmer ||
      bombRange <= swimmerRange
    )
  ) {
    bombs = bombs.filter(b => b !== nearestBomb);

    const lostPoints = Math.floor(score * .5);

    score = Math.max(0, score - lostPoints);

    flash = .35;
    bombFlash = .35;

    addBombBurst(nearestBomb.x, nearestBomb.y);

    sfx('bomb');

    syncHud();

    setToast(`BOOM! -${lostPoints} POINTS`);

    return;
  }

  // No swimmer found.
  if (!nearestSwimmer) {
    flash = .25;

    addBurst(tip.x, tip.y, false);

    sfx('miss');

    setToast('TOO FAR!');

    return;
  }

  // Normal swimmer caught.
  swimmers = swimmers.filter(
    s => s !== nearestSwimmer
  );

  flash = .25;

  addBurst(tip.x, tip.y, true);

  caught++;
  score += 100;

  // Add one body segment.
  chain.push({
    ...chain[chain.length - 1]
  });

  syncHud();

  sfx('catch');

  setToast('+100');

  if (swimmers.length < 8) {
    nextEntry = elapsed + 1.2;
  }

  if (caught >= GOAL) {
    caught = GOAL;

    syncHud();

    sfx('win');

    setToast('ALL 20 CAUGHT!');

    setMode('won');
  }
}

/* =================================
   SPAWN NEW SWIMMERS
================================= */

function replenish() {
  if (
    entrants >= GOAL ||
    swimmers.length >= 8 ||
    elapsed < nextEntry ||
    mode !== 'play'
  ) return;

  const head = chain[0];

  let spots = entrySpots.filter(([x, y]) =>
    Math.hypot(x - head.x, y - head.y) > 125 &&
    swimmers.every(s =>
      Math.hypot(x - s.x, y - s.y) > 34
    )
  );

  if (!spots.length) {
    spots = entrySpots.filter(([x, y]) =>
      Math.hypot(x - head.x, y - head.y) > 90
    );
  }

  if (!spots.length) return;

  const [x, y] =
    spots[Math.floor(Math.random() * spots.length)];

  swimmers.push(
    makeSwimmer(x, y, entrants)
  );

  entrants++;

  if (dark) {
    ripples.push({
      x,
      y,
      age: 0
    });
  }

  nextEntry = elapsed + 1.4;

  sfx('splash');
}

/* =================================
   GAME UPDATE
================================= */

function tick(dt) {
  if (
    mode !== 'play' ||
    themeSelecting
  ) return;

  elapsed += dt;

  syncLights();

  flash = Math.max(0, flash - dt);
  bombFlash = Math.max(0, bombFlash - dt);

  const tip = chain[0];

  if (!tip) return;

  /* MOVEMENT INPUT */

  let dx =
    Number(
      keys.has('ArrowRight') ||
      keys.has('d')
    ) -
    Number(
      keys.has('ArrowLeft') ||
      keys.has('a')
    );

  let dy =
    Number(
      keys.has('ArrowDown') ||
      keys.has('s')
    ) -
    Number(
      keys.has('ArrowUp') ||
      keys.has('w')
    );

  let speed = 112;

  if (stickPointer !== null) {
    dx = stickX;
    dy = stickY;

    speed *= Math.min(
      1,
      Math.hypot(dx, dy)
    );

  } else if (!dx && !dy && target) {
    dx = target.x - tip.x;
    dy = target.y - tip.y;

    speed = Math.min(
      speed,
      Math.hypot(dx, dy) / Math.max(dt, .001)
    );
  }

  const len = Math.hypot(dx, dy);

  if (len > .02) {
    tip.x = Math.max(
      15,
      Math.min(
        W - 15,
        tip.x + dx / len * speed * dt
      )
    );

    tip.y = Math.max(
      15,
      Math.min(
        H - 15,
        tip.y + dy / len * speed * dt
      )
    );
  }

  /* GATOR BODY FOLLOW */

  for (let i = 1; i < chain.length; i++) {
    const p = chain[i - 1];
    const q = chain[i];

    const d = Math.hypot(
      p.x - q.x,
      p.y - q.y
    );

    if (d > 12) {
      q.x = p.x + (q.x - p.x) * 12 / d;
      q.y = p.y + (q.y - p.y) * 12 / d;
    }
  }

  /* SWIMMER MOVEMENT */

  for (const s of swimmers) {
    s.phase += dt * 3;

    const x = s.tx - s.x;
    const y = s.ty - s.y;

    const d = Math.hypot(x, y);

    if (d > .5) {
      const step = Math.min(
        d,
        dt * s.speed
      );

      s.x += x / d * step;
      s.y += y / d * step;

    } else if ((s.wait -= dt) <= 0) {
      const choices = [
        [28, 0],
        [-28, 0],
        [0, 28],
        [0, -28]
      ]
        .map(([a, b]) => ({
          x: s.x + a,
          y: s.y + b
        }))
        .filter(p =>
          p.x > 15 &&
          p.x < W - 15 &&
          p.y > 15 &&
          p.y < H - 15
        );

      choices.sort((a, b) =>
        Math.hypot(b.x - tip.x, b.y - tip.y) -
        Math.hypot(a.x - tip.x, a.y - tip.y)
      );

      const maxChoices = Math.min(
        choices.length,
        3
      );

      const p = maxChoices
        ? choices[
            Math.floor(Math.random() * maxChoices)
          ]
        : null;

      if (p) {
        if (dark) {
          ripples.push({
            x: s.x,
            y: s.y,
            age: 0
          });
        }

        s.tx = p.x;
        s.ty = p.y;
      }

      s.wait = .12 + Math.random() * .16;
    }
  }

  /* SPAWN SWIMMERS */

  replenish();

  /* SPAWN BOMBS */

  if (
    elapsed >= nextBombSpawn &&
    bombs.length < MAX_BOMBS
  ) {
    const spawned = spawnBomb();

    nextBombSpawn =
      elapsed +
      BOMB_SPAWN_MIN +
      Math.random() * (
        BOMB_SPAWN_MAX - BOMB_SPAWN_MIN
      );
  }

  /* BOMB MOVEMENT */

  updateBombs(dt);

  /* RIPPLES */

  ripples.forEach(r => {
    r.age += dt;
  });

  ripples = ripples.filter(r =>
    r.age < 1.2
  );

  /* PARTICLES */

  particles.forEach(p => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    p.vy += 28 * dt;

    p.life -= dt;
  });

  particles = particles.filter(p =>
    p.life > 0
  );
}

/* =================================
   PIXEL SPRITES
================================= */

function pixelSprite(rows, x, y, scale, colors) {
  const left = Math.round(
    x - rows[0].length * scale / 2
  );

  const top = Math.round(
    y - rows.length * scale / 2
  );

  rows.forEach((row, yy) => {
    [...row].forEach((ch, xx) => {
      if (ch === '.') return;

      ctx.fillStyle =
        colors[ch] || palette.deep;

      ctx.fillRect(
        left + xx * scale,
        top + yy * scale,
        scale,
        scale
      );
    });
  });
}

const gator = [
  '..ooo.......',
  '.oeeoooooo..',
  'ogebllllllo.',
  'ogggggggglgo',
  'ogggggggglgo',
  'ogebllllllo.',
  '.oeeoooooo..',
  '..ooo.......'
];

const swimmer = [
  '..cccc..',
  '.cccccc.',
  'cccccccc',
  '.ssssss.',
  '.sbsbss.',
  '..ssss..',
  '.oowwoo.',
  'oo....oo'
];

const bombSprite = [
  '....ff....',
  '...f..f...',
  '....ff....',
  '..oooooo..',
  '.obbbbbbo.',
  'obbbbbbbbo',
  'obbbbbbbbo',
  '.obbbbbbo.',
  '..oooooo..',
  '...oooo...'
];

/* =================================
   WATER ENVIRONMENT
================================= */

function drawWater() {
  ctx.fillStyle = dark
    ? currentTheme.waterNight
    : currentTheme.waterDay;

  ctx.fillRect(0, 0, W, H);

  // Water texture.
  for (let y = 10; y < H; y += 22) {
    for (let x = 8; x < W; x += 29) {
      const drift =
        Math.sin(elapsed * .8 + y * .04 + x) * 3;

      ctx.fillStyle = dark
        ? currentTheme.waterNight
        : currentTheme.waterDetail;

      ctx.fillRect(
        x + drift,
        y,
        7,
        2
      );

      ctx.fillRect(
        x + drift + 8,
        y - 2,
        4,
        2
      );
    }
  }

  // Reeds.
  for (const [x, y] of [
    [18, 34],
    [326, 48],
    [28, 286],
    [328, 278],
    [80, 20],
    [274, 306]
  ]) {
    ctx.fillStyle = currentTheme.waterReed;

    ctx.fillRect(x, y, 5, 3);
    ctx.fillRect(x + 3, y - 3, 5, 3);
    ctx.fillRect(x + 6, y, 4, 3);
  }

  // Border.
  ctx.strokeStyle = currentTheme.waterEdge;
  ctx.lineWidth = 2;

  ctx.strokeRect(
    3,
    3,
    W - 6,
    H - 6
  );
}

/* =================================
   RENDER GAME
================================= */

function draw() {
  if (
    canvas.width !== W ||
    canvas.height !== H
  ) {
    canvas.width = W;
    canvas.height = H;
  }

  ctx.imageSmoothingEnabled = false;

  drawWater();

  /* LIGHT EFFECTS */

  for (let i = 0; i < 12; i++) {
    const x = (
      i * 71 +
      Math.sin(elapsed * .55 + i * 2) * 17 +
      W
    ) % W;

    const y = (
      i * 43 +
      Math.cos(elapsed * .4 + i) * 13 +
      H
    ) % H;

    if (dark) {
      ctx.fillStyle =
        `rgba(218,238,132,${.25 + .45 * (
          .5 + .5 * Math.sin(elapsed * 3 + i)
        )})`;

      ctx.fillRect(x, y, 2, 2);

    } else if (i % 3 === 0) {
      ctx.fillStyle = '#d9e88988';

      ctx.fillRect(x, y, 2, 1);
    }
  }

  /* RIPPLES */

  for (const r of ripples) {
    const radius = 5 + r.age * 24;

    const alpha = Math.max(
      0,
      1 - r.age / 1.2
    );

    ctx.strokeStyle = dark
      ? `rgba(203,229,144,${alpha * .8})`
      : `rgba(220,240,150,${alpha * .65})`;

    ctx.lineWidth = 1.5;

    ctx.beginPath();

    ctx.ellipse(
      r.x,
      r.y,
      radius,
      radius * .48,
      0,
      0,
      Math.PI * 2
    );

    ctx.stroke();

    ctx.beginPath();

    ctx.ellipse(
      r.x,
      r.y,
      radius * .55,
      radius * .27,
      0,
      0,
      Math.PI * 2
    );

    ctx.stroke();
  }

  /* SWIMMERS */

  for (const s of swimmers) {
    if (
      dark &&
      Math.hypot(
        s.x - chain[0].x,
        s.y - chain[0].y
      ) > 30
    ) {
      continue;
    }

    const bob = Math.sin(s.phase) * 1.5;

    pixelSprite(
      swimmer,
      s.x,
      s.y + bob,
      3,
      {
        c: s.color,
        s: '#e7d69a',
        b: '#203a2a',
        o: palette.deep,
        w: '#dbe99b'
      }
    );
  }

  /* BOMBS */

  for (const b of bombs) {
    if (
      dark &&
      Math.hypot(
        b.x - chain[0].x,
        b.y - chain[0].y
      ) > 30
    ) {
      continue;
    }

    const bob = Math.sin(b.phase) * 1.5;

    // Bomb body.
    pixelSprite(
      bombSprite,
      b.x,
      b.y + bob,
      3,
      {
        o: '#171717',
        b: '#292929',
        f: '#ff5544'
      }
    );

    // Flashing fuse spark.
    if (Math.sin(b.phase * 3) > -.2) {
      ctx.fillStyle = '#ffe45c';

      ctx.fillRect(
        Math.round(b.x + 7),
        Math.round(b.y - 18 + bob),
        4,
        4
      );

      ctx.fillStyle = '#ff7444';

      ctx.fillRect(
        Math.round(b.x + 10),
        Math.round(b.y - 22 + bob),
        2,
        2
      );
    }
  }

  /* CATCH RANGE */

  const tip = chain[0];

  ctx.strokeStyle = dark
    ? '#dbe99b'
    : '#e8ed9b';

  ctx.setLineDash([2, 4]);

  ctx.lineWidth = 1.5;

  ctx.beginPath();

  ctx.arc(
    tip.x,
    tip.y,
    34,
    0,
    Math.PI * 2
  );

  ctx.stroke();

  ctx.setLineDash([]);

  /* GATOR BODY */

  for (
    let i = chain.length - 1;
    i >= 0;
    i--
  ) {
    const p = chain[i];

    const q =
      chain[i + 1] ||
      chain[i - 1] || {
        x: p.x - 1,
        y: p.y
      };

    ctx.save();

    ctx.translate(
      Math.round(p.x),
      Math.round(p.y)
    );

    ctx.rotate(
      Math.round(
        Math.atan2(
          p.y - q.y,
          p.x - q.x
        ) / (Math.PI / 2)
      ) * Math.PI / 2
    );

    const body = i === chain.length - 1
      ? [
          '..oo..',
          '.oggo.',
          'ogllgo',
          '.oggo.',
          '..oo..'
        ]
      : [
          '.oooo.',
          'ogllgo',
          'oggggo',
          'ogllgo',
          '.oooo.'
        ];

    pixelSprite(
      i === 0 ? gator : body,
      0,
      0,
      3,
      {
        o: palette.outline,
        g: palette.mid,
        l: palette.light,
        e: palette.cream,
        b: palette.deep
      }
    );

    ctx.restore();
  }

  /* PARTICLES */

  for (const p of particles) {
    ctx.globalAlpha = Math.max(
      0,
      p.life / p.max
    );

    ctx.fillStyle = p.color;

    ctx.fillRect(
      p.x,
      p.y,
      p.size,
      p.size
    );
  }

  ctx.globalAlpha = 1;

  /* BOMB FLASH */

  if (bombFlash > 0) {
    ctx.fillStyle = '#ff4433';

    ctx.globalAlpha = bombFlash * .65;

    ctx.fillRect(0, 0, W, H);

    ctx.globalAlpha = 1;
  }

  /* NORMAL CATCH FLASH */

  else if (flash > 0) {
    ctx.fillStyle = '#f0f5b4';

    ctx.globalAlpha = flash * 1.5;

    ctx.fillRect(0, 0, W, H);

    ctx.globalAlpha = 1;
  }
}

/* =================================
   ANIMATION LOOP
================================= */

function frame(t) {
  const dt = Math.min(
    .04,
    (t - last) / 1000 || 0
  );

  last = t;

  tick(dt);
  draw();

  requestAnimationFrame(frame);
}

/* =================================
   POINTER MOVEMENT
================================= */

function aim(e) {
  const b = canvas.getBoundingClientRect();

  if (!b.width || !b.height) return;

  target = {
    x: (e.clientX - b.left) * W / b.width,
    y: (e.clientY - b.top) * H / b.height
  };
}

canvas.addEventListener('pointerdown', e => {
  if (
    mode !== 'play' ||
    themeSelecting
  ) return;

  e.preventDefault();

  canvas.setPointerCapture(e.pointerId);

  aim(e);
});

canvas.addEventListener('pointermove', e => {
  if (
    canvas.hasPointerCapture(e.pointerId) &&
    mode === 'play' &&
    !themeSelecting
  ) {
    aim(e);
  }
});

canvas.addEventListener('pointerup', e => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    canvas.releasePointerCapture(e.pointerId);
  }

  target = null;
});

canvas.addEventListener('pointercancel', () => {
  target = null;
});

/* =================================
   ANALOG JOYSTICK
================================= */

function moveStick(e) {
  if (e.pointerId !== stickPointer) return;

  const rect = stick.getBoundingClientRect();

  if (!rect.width || !rect.height) return;

  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  let dx =
    e.clientX - rect.left - centerX;

  let dy =
    e.clientY - rect.top - centerY;

  const maxDistance = rect.width * .30;

  const distance = Math.hypot(dx, dy);

  if (distance > maxDistance) {
    dx = dx / distance * maxDistance;
    dy = dy / distance * maxDistance;
  }

  stickX = dx / maxDistance;
  stickY = dy / maxDistance;

  /* THEME SELECTOR ONLY USES LEFT / RIGHT */

  if (themeSelecting) {
    const horizontal =
      Math.abs(stickX) > .48 &&
      Math.abs(stickX) > Math.abs(stickY);

    if (!horizontal) {
      themeDirectionLock = 0;

    } else {
      const direction =
        stickX > 0 ? 1 : -1;

      if (themeDirectionLock === 0) {
        stepTheme(direction);

        themeDirectionLock = direction;
      }
    }
  }

  knob.style.transform =
    `translate(${dx}px, ${dy}px)`;
}

stick.addEventListener('pointerdown', e => {
  if (
    (mode !== 'play' && !themeSelecting) ||
    stickPointer !== null
  ) {
    return;
  }

  e.preventDefault();

  target = null;

  stickPointer = e.pointerId;

  stick.setPointerCapture(e.pointerId);

  moveStick(e);
});

stick.addEventListener('pointermove', moveStick);

[
  'pointerup',
  'pointercancel',
  'lostpointercapture'
].forEach(eventName => {
  stick.addEventListener(eventName, e => {
    if (e.pointerId === stickPointer) {
      centerStick();
    }
  });
});

/* =================================
   START BUTTON HANDLING
================================= */

$('start').addEventListener('click', () => {
  startGame();
});

$('startBtn').addEventListener('click', () => {
  if (themeSelecting) {
    exitThemeSelector();
    return;
  }

  if (
    mode === 'ready' ||
    mode === 'won' ||
    mode === 'paused'
  ) {
    startGame();

  } else {
    setToast('GAME IN PROGRESS');
  }
});

/* =================================
   PAUSE BUTTONS
================================= */

$('pause').addEventListener('click', pauseGame);
$('pauseB').addEventListener('click', pauseGame);

/* =================================
   CATCH BUTTON
================================= */

$('catchBtn').addEventListener('pointerdown', e => {
  if (e.button === 0) {
    e.preventDefault();
    catchTarget();
  }
});

$('catchBtn').addEventListener('click', e => {
  if (e.detail === 0) {
    catchTarget();
  }
});

/* =================================
   SELECT BUTTON
================================= */

$('selectBtn').addEventListener(
  'click',
  toggleThemeSelector
);

/* =================================
   SOUND TOGGLE
================================= */

function toggleSound() {
  soundOn = !soundOn;

  $('soundToggle').classList.toggle(
    'muted',
    !soundOn
  );

  $('soundToggle').textContent =
    soundOn ? '♫' : '♪';

  if (!soundOn) {
    stopMusic();

  } else {
    if (mode === 'play') {
      playMusic();
    }

    tone(660, .08);
  }

  setToast(
    soundOn ? 'SOUND ON' : 'SOUND OFF'
  );
}

$('soundToggle').addEventListener(
  'click',
  toggleSound
);

/* =================================
   KEYBOARD SUPPORT
================================= */

function normalizeKey(key) {
  return key.length === 1
    ? key.toLowerCase()
    : key;
}

window.addEventListener('keydown', e => {
  const key = normalizeKey(e.key);

  /* THEME SELECTOR MODE */

  if (themeSelecting) {
    if (
      key === 'ArrowLeft' ||
      key === 'a'
    ) {
      e.preventDefault();

      stepTheme(-1);

      return;
    }

    if (
      key === 'ArrowRight' ||
      key === 'd'
    ) {
      e.preventDefault();

      stepTheme(1);

      return;
    }

    if (key === 'Enter') {
      e.preventDefault();

      exitThemeSelector();

      return;
    }

    if (key === 'Escape') {
      e.preventDefault();

      exitThemeSelector();

      return;
    }

    return;
  }

  /* PREVENT PAGE SCROLL */

  if ([
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    ' '
  ].includes(key)) {
    e.preventDefault();
  }

  /* START / RESUME */

  if (
    key === 'Enter' &&
    !e.repeat &&
    (
      mode === 'ready' ||
      mode === 'paused' ||
      mode === 'won'
    )
  ) {
    startGame();

    return;
  }

  /* PAUSE */

  if (
    key === 'Escape' ||
    key === 'p'
  ) {
    if (!e.repeat) {
      pauseGame();
    }

    return;
  }

  /* CATCH */

  if (key === ' ') {
    if (!e.repeat) {
      catchTarget();
    }

    return;
  }

  /* MOVEMENT */

  keys.add(key);
});

window.addEventListener('keyup', e => {
  keys.delete(normalizeKey(e.key));
});

/* =================================
   CLEAR INPUT WHEN WINDOW LOSES FOCUS
================================= */

window.addEventListener('blur', () => {
  keys.clear();

  target = null;

  centerStick();
});

/* =================================
   AUTO PAUSE WHEN TAB IS HIDDEN
================================= */

document.addEventListener('visibilitychange', () => {
  if (
    document.hidden &&
    mode === 'play'
  ) {
    pauseGame();
  }
});

/* =================================
   INITIALIZE
================================= */

applyTheme(0);

reset();

setMode('ready');

if (music) {
  music.loop = true;
}

requestAnimationFrame(frame);