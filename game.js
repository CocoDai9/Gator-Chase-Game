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
function start() { if (mode !== 'paused')
    reset(); state('play'); by('hint').textContent = ''; }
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
function oval(x, y, rx, ry, color) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
function draw() {
    let rect = canvas.getBoundingClientRect(), dpi = Math.min(devicePixelRatio || 1, 2), w = Math.round(rect.width * dpi), h = Math.round(rect.height * dpi);
    if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
    }
    c.setTransform(w / W, 0, 0, h / H, 0, 0);
    c.fillStyle = dark ? '#102b39' : '#92d7c1';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = dark ? '#193644' : '#80cbb5';
    c.lineWidth = 1;
    c.beginPath();
    for (let x = 0; x < W; x += 30) {
        c.moveTo(x, 0);
        c.lineTo(x, H);
    }
    for (let y = 0; y < H; y += 30) {
        c.moveTo(0, y);
        c.lineTo(W, y);
    }
    c.stroke();
    for (const [x, y] of [[12, 18], [30, 11], [338, 365], [355, 350], [9, 250], [275, 12]]) {
        oval(x, y, 11, 7, dark ? '#28525a' : '#67b588');
        c.fillStyle = dark ? '#102b39' : '#92d7c1';
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 12, y);
        c.lineTo(x + 10, y - 4);
        c.fill();
    }
    if (dark)
        drawRipples();
    for (const r of runners) {
        if (dark && Math.hypot(r.x - chain[0].x, r.y - chain[0].y) > 24)
            continue;
        oval(r.x, r.y + 6, 11, 4, '#65b8a7');
        oval(r.x, r.y, 8, 9, '#3b5c53');
        oval(r.x, r.y, 6.5, 7, '#ffdcaa');
        oval(r.x, r.y - 4, 8, 5, r.color);
        oval(r.x - 2, r.y + 1, 1, 1, '#24493c');
        oval(r.x + 3, r.y + 1, 1, 1, '#24493c');
    }
    const body = chain, tip = chain[0];
    c.strokeStyle = '#ffe798';
    c.lineWidth = 2;
    c.setLineDash([4, 4]);
    c.beginPath();
    c.arc(tip.x, tip.y, 35, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    for (let i = body.length - 1; i >= 0; i--) {
        const p = body[i], q = body[i + 1] || body[i - 1];
        c.save();
        c.translate(p.x, p.y);
        c.rotate(Math.atan2(p.y - q.y, p.x - q.x));
        if (!i) {
            oval(1, 0, 15, 10, '#234e3f');
            oval(3, 0, 14, 8, '#70ad50');
            for (const sy of [-7, 7]) {
                oval(-2, sy, 4, 4, '#ffe9a7');
                oval(-1, sy, 2, 2, '#203e35');
            }
            oval(13, -3, 1.3, 1.3, '#254635');
            oval(13, 3, 1.3, 1.3, '#254635');
        }
        else {
            let s = i === body.length - 1 ? 6 : 10;
            oval(0, 0, s + 2, s, '#30694b');
            oval(0, -1, s, s - 2, '#77b557');
            oval(0, -2, 3, 2, '#407f45');
        }
        c.restore();
    }
    if (flash > 0 && burst) {
        c.strokeStyle = burst.hit ? '#fff7bf' : '#f6eee3';
        c.beginPath();
        c.arc(burst.x, burst.y, 35 * (1 - flash / .32), 0, Math.PI * 2);
        c.stroke();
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
