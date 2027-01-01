// T-rex: every stomp throws him into the air, long before it is there. It roars in his face, hears the beat, wants to clap, and its arms are too short
SOUND.fx('trex_stomp', (t, { tone, hiss }) => { tone(t, 'sine', 92, 34, .004, 1.1, .30); hiss(t, 'lowpass', 420, 90, 1, .004, .8, .20) });
SOUND.fx('trex', (t, { tone, hiss }) => { for (const [f, v] of [[150, .34], [203, .22], [88, .40]]) { tone(t, 'sawtooth', f * .7, f * 1.25, .10, v, .22); tone(t + .28, 'sawtooth', f * 1.25, f * .55, .03, v, .85) } hiss(t, 'bandpass', 500, 1300, .9, .18, .9, .25); hiss(t + .30, 'bandpass', 1300, 320, .9, .05, 1, .85) });
SOUND.fx('trex_miss', (t, { tone, hiss }) => { hiss(t, 'bandpass', 900, 2600, 1.4, .05, .5, .08); tone(t + .07, 'sine', 620, 400, .01, .16, .09) });
SOUND.fx('trex_sad', (t, { tone }) => { tone(t, 'triangle', 330, 290, .04, .34, .22); tone(t + .30, 'triangle', 262, 170, .04, .34, .50) });
GUESTS.add('trex', {
  // everything is counted in beats of .48 seconds: it stands at 4, roars at 5, claps from 7.5, gives up at 11, and is gone at 14.4
  start(g, w) { g.side = w.me.x > w.W / 2 ? -1 : 1; g.o = w.beat % 1; g.b = g.o; g.hop = -9; g.n = 0; g.from = g.side > 0 ? w.W + 230 * w.S : -230 * w.S; g.x = g.from },
  spot(g, w) { return w.clamp(w.me.x + g.side * (g.b < 7.2 ? 255 : 300) * w.S, 70 * w.S, w.W - 70 * w.S) },   // close for the roar, a step back for the clapping
  dust(w, x, n, v) { for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1; w.sparks.push({ k: 'petal', x: x + d * w.rnd(10, 70) * w.S, y: w.floor - w.rnd(0, 12) * w.S, vx: d * w.rnd(40, 240) * w.S * v, vy: -w.rnd(60, 250) * w.S * v, g: 620 * w.S, r: w.rnd(6, 14) * w.S, c: ['#d9b98a', '#f1dcb6', '#b98f5c'][i % 3], t: 0, d: w.rnd(.4, .8) }) } },
  stomp(g, w, near) { g.hop = g.b; g.high = (20 + 34 * near) * w.S; w.sound('trex_stomp'); this.dust(w, g.x, 10, .6 + .5 * near) },
  once(g, k, at, f) { if (!g[k] && !g.leave && g.b >= at) { g[k] = 1; f() } },
  step(g, w) {
    g.b = g.o + g.t / .48; if (g.leave && g.b < 12) { g.o += 12 - g.b; g.b = 12 }   // somebody picked another show: it goes at once
    const b = g.b, S = w.S, me = w.me; if (b >= 14.4) { me.dy = 0; g.done = true; return }
    if (b < 4) { const j = Math.floor(b), a = w.ease((b - j - .25) / .75); g.x = w.lerp(g.from, this.spot(g, w), (j + a) / 4) }        // it only moves while a foot is in the air
    else if (b < 11.9) g.x += (this.spot(g, w) - g.x) * Math.min(1, w.dt * 8);
    else { const q = w.clamp((b - 12.2) / 2.1, 0, 1); g.x0 ??= g.x; g.x = w.lerp(g.x0, g.from, q * q * (1.5 - .5 * q)) }
    const n = Math.floor(b); if (n !== g.n) { g.n = n; if (n < 5) this.stomp(g, w, n / 4) } const m = Math.floor(b * 2); if (b > 12.4 && m !== g.m) { g.m = m; this.stomp(g, w, .5 - .2 * (b - 12.4)) }
    this.once(g, 'what', 1.15, () => w.say('what was that?', .9)); this.once(g, 'down', 3.5, () => w.duck(2.9)); this.once(g, 'loud', 4.9, () => w.sound('trex'));
    for (const k of [8, 9, 10]) this.once(g, 'miss' + k, k, () => w.sound('trex_miss'));
    this.once(g, 'close', 9.8, () => w.say('so close!', 1)); this.once(g, 'sigh', 11.1, () => w.sound('trex_sad')); this.once(g, 'aw', 12.9, () => w.say('I liked it!', 1.4));
    if (b > 5 && b < 7) { me.x = w.clamp(me.x - g.side * 62 * S * w.dt, 62 * S, w.W - 62 * S); if (Math.random() < w.dt * 46) { const r = w.rnd(.7, 1.2); w.sparks.push({ k: 'bub', x: g.x - g.side * 150 * S, y: w.floor - w.rnd(215, 285) * S, vx: -g.side * 620 * S * r, vy: w.rnd(-90, 60) * S, g: 260 * S, r: w.rnd(3, 9) * S, t: 0, d: w.rnd(.35, .6) }) } }   // the wind of the roar pushes him back, and it spits
    const h = (b - g.hop) / .62; me.dy = b > 5 && b < 7 ? -Math.abs(Math.sin(g.t * 34)) * 5 * S : h >= 0 && h < 1 ? -g.high * 4 * h * (1 - h) : 0
  },
  back(g, w) {
    const b = g.b, S = w.S; let clip = 'walk', u = b / 2, f = -g.side, sx = 1, loop = true;
    if (b >= 12.2) { u = b; const q = w.clamp((b - 12.2) / .35, 0, 1); sx = Math.max(.12, Math.abs(1 - 2 * q)); if (q > .5) f = g.side }   // turns round and runs
    else if (b >= 11) { clip = 'sad'; u = (b - 11) / 1.2; loop = false } else if (b >= 7.5) { clip = 'clap'; u = (b - .21) / 2 }
    else if (b >= 7) { clip = 'wind'; u = .5 - (b - 7); loop = false } else if (b >= 5) { clip = 'roar'; u = (b - 5) / 1.2 } else if (b >= 4.25) { clip = 'wind'; u = (b - 4.25) / .75; loop = false }
    if (w.me.dy) w.shadow(w.me.x, 30, 1); w.shadow(g.x, 0, 1.4);
    w.sprite('trex', clip, u, g.x + (clip === 'roar' ? Math.sin(g.t * 47) * 3 * S : 0), w.floor + 4 * S, { scale: 1.25, flip: f < 0, sx, loop }); w.lit(g.x)
  }
});
