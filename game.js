'use strict';
const by = id => document.getElementById(id), canvas = document.querySelector('canvas'), c = canvas.getContext('2d');
const W = 360, H = 390, catchGoal = 20, colors = ['#ff985f', '#ed767a', '#af9ade', '#ffcc64', '#80a7ea', '#f29bc2'];
let chain, runners, count, mode = 'ready', target = null, keys = new Set(), flash = 0, elapsed = 0, last = 0, burst = null;
const stick = by('stick'), knob = by('knob');
let stickPointer = null, stickX = 0, stickY = 0;
function centerStick() {
    stickPointer = null;
    stickX = stickY = 0;
    knob.style.transform = '';
}
function moveStick(event) {
    if (event.pointerId !== stickPointer)
        return;
    const bounds = stick.getBoundingClientRect();
    const radius = (bounds.width - knob.offsetWidth) / 2;
    const x = (event.clientX - bounds.left - bounds.width / 2) / radius;
    const y = (event.clientY - bounds.top - bounds.height / 2) / radius;
    const scale = Math.max(1, Math.hypot(x, y));
    stickX = x / scale;
    stickY = y / scale;
    knob.style.transform = 'translate(' + stickX * radius + 'px,' + stickY * radius + 'px)';
}
stick.onpointerdown = event => {
    if (mode !== 'play' || stickPointer !== null)
        return;
    target = null;
    stickPointer = event.pointerId;
    stick.setPointerCapture(stickPointer);
    moveStick(event);
};
stick.onpointermove = moveStick;
stick.onpointerup = stick.onpointercancel = stick.onlostpointercapture = event => {
    if (event.pointerId === stickPointer)
        centerStick();
};
const daylightSeconds = 10, nightSeconds = 8;
let dark = false, ripples = [];
function phaseTime() { return elapsed % (daylightSeconds + nightSeconds); }
function syncLights() {
    const time = phaseTime();
    const nextDark = time >= daylightSeconds;
    if (dark !== nextDark) {
        dark = nextDark;
        ripples = [];
    }
    const remaining = Math.ceil((dark ? daylightSeconds + nightSeconds : daylightSeconds) - time);
    const label = dark ? 'Blackout · ' + remaining + 's' : 'Lights out in ' + remaining + 's';
    if (by('end').textContent !== label)
        by('end').textContent = label;
    canvas.parentElement.classList.toggle('night', dark);
}
function drawRipples() {
    c.save();
    for (const r of ripples) {
        const age = elapsed - r.start;
        c.strokeStyle = 'rgba(150,230,232,' + (1 - age) * 0.75 + ')';
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(r.x, r.y, 4 + age * 13, 2 + age * 7, 0, 0, Math.PI * 2);
        c.stroke();
    }
    c.restore();
}
const startingSpots = [[44, 50], [175, 72], [290, 62], [65, 306], [203, 335], [310, 266], [28, 172], [332, 159]];
const entrySpots = [[24, 24], [174, 24], [324, 24], [336, 174], [336, 354], [186, 366], [36, 366], [24, 204]];
let entrants, nextEntry;
function swimmer(x, y, index) {
    const arrival = Math.max(0, index - startingSpots.length + 1);
    const speed = 63 + 4 * arrival;
    return { x, y, tx: x, ty: y, wait: (index % 4) * .08, color: colors[index % colors.length], speed };
}
function replenish() {
    if (entrants >= catchGoal + 1 || runners.length >= startingSpots.length || elapsed < nextEntry)
        return;
    const head = chain[0];
    const distant = entrySpots.filter(([x, y]) => Math.hypot(x - head.x, y - head.y) >= 145);
    const open = distant.filter(([x, y]) => runners.every(r => Math.hypot(x - r.x, y - r.y) > 36));
    const options = open.length ? open : distant;
    const [x, y] = options[Math.floor(Math.random() * options.length)];
    runners.push(swimmer(x, y, entrants++));
    if (dark)
        ripples.push({ x, y, start: elapsed });
    nextEntry = elapsed + 1.5;
}
function reset() {
    dark = false;
    ripples = [];
    chain = Array.from({ length: 4 }, (_, i) => ({ x: 178 - i * 13, y: 190 }));
    count = 0;
    target = null;
    keys.clear();
    elapsed = 0;
    flash = 0;
    burst = null;
    runners = startingSpots.map(([x, y], i) => swimmer(x, y, i));
    entrants = runners.length;
    nextEntry = 0;
    update();
    syncLights();
}
function update() { by('score').textContent = 'Caught ' + count + ' / ' + catchGoal; }
function state(next) {
    mode = next;
    syncLights();
    centerStick();
    target = null;
    keys.clear();
    by('cover').hidden = next === 'play';
    by('pause').disabled = next !== 'play';
    by('catchBtn').disabled = next !== 'play';
    if (next === 'paused' || next === 'won') {
        by('title').textContent = next === 'won' ? 'You caught all 20!' : 'Paused';
        by('info').textContent = next === 'won' ? 'One swimmer got away! You caught the other 20 in ' + Math.ceil(elapsed) + ' seconds.' : 'Ready to get back in the pond?';
        by('start').textContent = next === 'won' ? 'Play again' : 'Resume';
    }
}
function start() {
    if (mode !== 'paused') {
        reset();
    }
    state('play');
    by('hint').textContent = '';
}
function grab() {
    if (mode !== 'play' || flash > 0)
        return;
    const tip = chain[0];
    let nearest = null, range = 35;
    for (const r of runners) {
        const d = Math.hypot(r.x - tip.x, r.y - tip.y);
        if (d <= range) {
            nearest = r;
            range = d;
        }
    }
    flash = .28;
    burst = { x: tip.x, y: tip.y, hit: !!nearest };
    if (!nearest) {
        by('hint').textContent = 'Move closer. Catch a swimmer inside the ring.';
        return;
    }
    if (runners.length === startingSpots.length)
        nextEntry = elapsed + 1.5;
    runners = runners.filter(r => r !== nearest);
    count++;
    chain.push({ ...chain[chain.length - 1] });
    update();
    by('hint').textContent = 'Caught! Your tail grew.';
    if (count === catchGoal)
        state('won');
}
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
function tick(dt) {
    elapsed += dt;
    syncLights();
    flash = Math.max(0, flash - dt);
    const tip = chain[0];
    let dx = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft')), dy = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
    let maxStep = 126 * dt;
    if (stickPointer !== null) {
        dx = stickX;
        dy = stickY;
        maxStep *= Math.hypot(dx, dy);
    }
    else if (!dx && !dy && target) {
        dx = target.x - tip.x;
        dy = target.y - tip.y;
        maxStep = Math.min(maxStep, Math.hypot(dx, dy));
    }
    const len = Math.hypot(dx, dy);
    if (len) {
        const step = maxStep;
        tip.x = clamp(tip.x + dx / len * step, 16, W - 16);
        tip.y = clamp(tip.y + dy / len * step, 16, H - 16);
    }
    for (let i = 1; i < chain.length; i++) {
        const p = chain[i - 1], q = chain[i], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d > 13) {
            q.x = p.x + (q.x - p.x) * 13 / d;
            q.y = p.y + (q.y - p.y) * 13 / d;
        }
    }
    for (const r of runners) {
        const x = r.tx - r.x, y = r.ty - r.y, d = Math.hypot(x, y);
        if (d > 0.01) {
            const step = Math.min(d, dt * r.speed);
            r.x += x / d * step;
            r.y += y / d * step;
        }
        else if ((r.wait -= dt) <= 0) {
            const choices = [[30, 0], [-30, 0], [0, 30], [0, -30]].map(([a, b]) => ({ x: r.x + a, y: r.y + b })).filter(p => p.x > 15 && p.x < W - 15 && p.y > 15 && p.y < H - 15);
            const rating = p => Math.min(130, Math.hypot(p.x - tip.x, p.y - tip.y)) + Math.random() * 42;
            const dest = choices.map(p => ({ ...p, v: rating(p) })).sort((a, b) => b.v - a.v)[0];
            if (dest) {
                if (dark)
                    ripples.push({ x: r.x, y: r.y, start: elapsed });
                r.tx = dest.x;
                r.ty = dest.y;
            }
            r.wait = .15;
        }
    }
    replenish();
    if (dark)
        ripples = ripples.filter(r => elapsed - r.start < 1);
}

// Sprites are drawn on a 180 × 195 framebuffer and enlarged without smoothing.
const pixelColors = {
    o: '#173b36', g: '#529b50', l: '#a4d467', e: '#fff1bf',
    b: '#203344', s: '#ffd28b', w: '#d3f5db'
};
const gatorSprite = [
    '..ooo.......',
    '.oeeoooooo..',
    'ogebllllllo.',
    'ogggggggglgo',
    'ogggggggglgo',
    'ogebllllllo.',
    '.oeeoooooo..',
    '..ooo.......'
];
const swimmerSprite = [
    '..cccc..',
    '.cccccc.',
    'cccccccc',
    '.ssssss.',
    '.sbsbss.',
    '..ssss..',
    '.oowwoo.',
    'oo....oo'
];
function sprite(rows, x, y, colors) {
    const left = Math.round(x - rows[0].length / 2);
    const top = Math.round(y - rows.length / 2);
    rows.forEach((row, sy) => {
        [...row].forEach((key, sx) => {
            if (key === '.') return;
            c.fillStyle = colors[key];
            c.fillRect(left + sx, top + sy, 1, 1);
        });
    });
}
function draw() {
    if (canvas.width !== W / 2 || canvas.height !== H / 2) {
        canvas.width = W / 2;
        canvas.height = H / 2;
    }
    c.imageSmoothingEnabled = false;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = dark ? '#142735' : '#7fb9a0';
    c.fillRect(0, 0, W / 2, H / 2);
    // Small offset wave tiles evoke handheld-era water.
    for (let y = 6; y < H / 2; y += 15) {
        for (let x = 4; x < W / 2; x += 22) {
            const offset = (Math.floor(y / 15) % 2) * 7;
            c.fillStyle = dark ? '#1d3945' : '#97c9a9';
            c.fillRect(x + offset, y, 5, 1);
            c.fillRect(x + offset + 5, y - 1, 3, 1);
        }
    }
    c.fillStyle = dark ? '#29464b' : '#376953';
    c.fillRect(0, 0, 3, H / 2);
    c.fillRect(W / 2 - 3, 0, 3, H / 2);
    c.fillRect(0, 0, W / 2, 3);
    c.fillRect(0, H / 2 - 3, W / 2, 3);
    for (const [x, y] of [[9, 13], [160, 174], [12, 124], [139, 12]]) {
        sprite(['..gg..', '.gllgg', 'gllllg', '.gg.gg'], x, y, pixelColors);
    }
    if (dark) {
        c.save();
        c.scale(.5, .5);
        drawRipples();
        c.restore();
    }
    for (const r of runners) {
        if (dark && Math.hypot(r.x - chain[0].x, r.y - chain[0].y) > 24) continue;
        sprite(swimmerSprite, r.x / 2, r.y / 2, {...pixelColors, c: r.color});
    }
    const tip = chain[0];
    // A dotted circular catch boundary keeps the original 35-unit range.
    c.fillStyle = '#ffe49a';
    for (let i = 0; i < 24; i++) {
        const angle = i * Math.PI / 12;
        c.fillRect(Math.round((tip.x + Math.cos(angle) * 35) / 2),
            Math.round((tip.y + Math.sin(angle) * 35) / 2), 1, 1);
    }
    for (let i = chain.length - 1; i >= 0; i--) {
        const p = chain[i], q = chain[i + 1] || chain[i - 1];
        c.save();
        c.translate(Math.round(p.x / 2), Math.round(p.y / 2));
        // Four crisp orientations avoid blurred diagonal sprite edges.
        c.rotate(Math.round(Math.atan2(p.y - q.y, p.x - q.x) / (Math.PI / 2)) * Math.PI / 2);
        const body = i === chain.length - 1
            ? ['..oo..', '.oggo.', 'ogllgo', '.oggo.', '..oo..']
            : ['.oooo.', 'ogllgo', 'oggggo', 'ogllgo', '.oooo.'];
        sprite(i === 0 ? gatorSprite : body, 0, 0, pixelColors);
        c.restore();
    }
    if (flash > 0 && burst) {
        c.fillStyle = burst.hit ? '#fff1bf' : '#edb080';
        const size = Math.round(4 + (1 - flash / .28) * 15);
        for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
            c.fillRect(Math.round(burst.x / 2 + dx * size), Math.round(burst.y / 2 + dy * size), 2, 2);
        }
    }
}
function frame(t) { if (mode === 'play')
    tick(Math.min(.05, (t - last) / 1000)); last = t; draw(); requestAnimationFrame(frame); }
function aim(e) { const b = canvas.getBoundingClientRect(); target = { x: (e.clientX - b.left) * W / b.width, y: (e.clientY - b.top) * H / b.height }; }
canvas.onpointerdown = e => { if (mode === 'play') {
    canvas.setPointerCapture(e.pointerId);
    aim(e);
} };
canvas.onpointermove = e => { if (canvas.hasPointerCapture(e.pointerId))
    aim(e); };
canvas.onlostpointercapture = () => target = null;
by('start').onclick = start;
by('pause').onclick = () => state('paused');
by('catchBtn').onpointerdown = e => { if (e.button === 0)
    grab(); };
by('catchBtn').onclick = e => { if (e.detail === 0)
    grab(); };
onkeydown = e => { if (mode !== 'play')
    return; if (e.key.startsWith('Arrow')) {
    keys.add(e.key);
    e.preventDefault();
} if (e.code === 'Space') {
    e.preventDefault();
    if (!e.repeat)
        grab();
} };
onkeyup = e => keys.delete(e.key);
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play')
    state('paused'); });
reset();
requestAnimationFrame(frame);

// Try on page load, then retry on interaction if autoplay was blocked.
const backgroundMusic = by('backgroundMusic');
function playBackgroundMusic() {
    if (!backgroundMusic.paused) return;
    backgroundMusic.play().then(() => {
        document.removeEventListener('pointerdown', playBackgroundMusic);
        document.removeEventListener('keydown', playBackgroundMusic);
    }).catch(error => {
        if (error.name !== 'NotAllowedError') {
            console.warn('Background music could not start.', error);
        }
    });
}
document.addEventListener('pointerdown', playBackgroundMusic);
document.addEventListener('keydown', playBackgroundMusic);
playBackgroundMusic();
