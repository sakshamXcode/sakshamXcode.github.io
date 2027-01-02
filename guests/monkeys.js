// Monkeys: swing in by the tail, use his head as a trampoline, one on every beat, and then do all his steps with far too much energy. Leapfrog over him, headspins, and suddenly the battery is empty
SOUND.fx('monkeys', (t, { tone }) => { for (const [d, f, l] of [[0, 1, .09], [.15, 1.05, .09], [.34, 1.7, .07], [.45, 1.85, .07], [.56, 2.0, .10]]) { tone(t + d, 'triangle', 330 * f, 520 * f, .015, .26, l); tone(t + d, 'sawtooth', 330 * f, 500 * f, .015, .05, l) } });
SOUND.fx('monkeys_boing', (t, { tone }) => { tone(t, 'sine', 150, 620, .004, .34, .26); for (let i = 0; i < 5; i++) tone(t + .05 + i * .05, 'triangle', 300 + 70 * i, 420 + 70 * i, .004, .13 - .02 * i, .04) });
SOUND.fx('monkeys_flop', (t, { tone, hiss }) => { for (let i = 0; i < 4; i++) { tone(t + i * .14, 'triangle', 620 - 60 * i, 170, .01, .12, .22); tone(t + .24 + i * .14, 'sine', 120, 55, .004, .30, .14) } for (const d of [1.0, 1.5]) hiss(t + d, 'bandpass', 700, 1500, 1.2, .12, .22, .16) });
GUESTS.add('monkeys', {
  TAIL: 455, HEAD: 385, BALL: 95,   // in his own pixels: from the hook of the tail to the feet, how high his hair is, half a rolled up monkey
  MOVES: { twist: 'wild', swing: 'wild', moon: 'wild', wave: 'wild', strut: 'wild', glide: 'wild', kuthua: 'wild', kuthub: 'kick', kick: 'kick', disco: 'kick', kuthuc: 'jack', pump: 'jack', star: 'jack', roof: 'jack', toe: 'jack', spin: 'head', whirl: 'head', duck: 'duck', panic: 'duck', oops: 'duck' },
  start(g, w) {
    const b = Math.ceil(w.beat + .3); g.b = w.beat; g.flat = Math.round(w.beats * .61);
    g.m = [0, 1, 2, 3].map(i => ({ i, side: i % 2 ? 1 : -1, far: i > 1 ? 345 : 196, k: [1, .95, .9, .66][i], skin: ['', 'sun_', 'pink_', ''][i], at: b + i, v: i === 3 ? 2 : 1 }))
  },
  once(g, k, on, f) { if (!g[k] && on) { g[k] = 1; f() } },
  // when he is jumped on, he goes down a little and comes up again
  hit(g, w) { g.pressed = g.t; w.sound('monkeys_boing'); for (let i = 0; i < 7; i++) w.sparks.push({ k: 'star', x: w.me.x + w.rnd(-60, 60) * w.S, y: w.floor - (this.HEAD + w.rnd(-5, 30)) * w.S, vx: w.rnd(-260, 260) * w.S, vy: w.rnd(-330, -60) * w.S, g: 900 * w.S, r: w.rnd(8, 16) * w.S, t: 0, d: w.rnd(.35, .6) }) },
  step(g, w) {
    const S = w.S; if (g.leave) g.b += w.dt / .42; else g.b = w.beat; const b = g.b, end = g.leave / .42;
    for (const m of g.m) if (!g.leave && !m.hit && b >= m.at + 3) { m.hit = 1; this.hit(g, w) }
    const last = g.m[3].at + 3;
    if (g.leave) { this.once(g, 'x1', true, () => w.sound('monkeys')); this.once(g, 'x2', end > 2.4, () => this.hit(g, w)); this.once(g, 'x3', end > 2.9, () => w.say('not again!', 1.5)); if (end > 5.4) g.done = true }
    else {
      this.once(g, 'a', b > g.m[0].at, () => w.sound('monkeys')); this.once(g, 'c', b > g.m[0].at + 3.2, () => w.say('hey!', .9)); this.once(g, 'd', b > last + .4, () => w.say('my hair!', 1.5));
      this.once(g, 'e', b > 14.6, () => w.say('show-offs!', 1.5)); this.once(g, 'f', b > g.flat, () => w.sound('monkeys_flop')); this.once(g, 'h', b > g.flat + 2, () => w.say('tired already?', 1.6));
      if (b > 20 && Math.floor((b - 4) / 8) !== g.n && (b < g.flat - 2 || b > g.flat + 5.5)) { g.n = Math.floor((b - 4) / 8); w.sound('monkeys') }
    }
    const t = (g.t - (g.pressed ?? -9)) / .34; if (t < 1) { w.me.dy = (t < .35 ? 15 * Math.sin(t / .35 * Math.PI) : -17 * Math.sin((t - .35) / .65 * Math.PI)) * S || .01; g.down = 1 } else if (g.down) { g.down = 0; w.me.dy = 0 }
    if (g.done) w.me.dy = 0
  },
  light(g, w, x) { if ([w.me.x, ...g.lit].every(o => Math.abs(o - x) > 84 * w.S)) { g.lit.push(x); w.lit(x) } },
  // on the floor they stand behind him, so that no tail is ever across his face. In the air (g.air) they are in front
  put(g, w, m, clip, u, x, up = 0, h = {}) { if (g.air) return; m.x = x; w.shadow(x, up, .85 * m.k); w.sprite('monkeys', clip, u, x, w.floor + 3 * w.S - up, { skin: m.skin, scale: m.k, flip: m.side > 0, ...h }); if (up < 200 * w.S) this.light(g, w, x) },
  // rolled up: from (x0, y0) to (x1, y1) with a bow of that height, y counted from the floor upwards
  ball(g, w, m, q, x0, y0, x1, y1, bow, turns) { if (g.air) w.sprite('monkeys', 'roll', q * turns, w.lerp(x0, x1, q), w.floor - w.lerp(y0, y1, q) - bow * 4 * q * (1 - q), { skin: m.skin, scale: m.k, flip: m.side > 0, mid: true }); else if (y1 < 200 * w.S) w.shadow(x1, 60 * (1 - q), .85 * m.k) },
  // on the tail, r is how far it has swung
  hang(g, w, m, px, r) { const L = this.TAIL * w.S * m.k; if (g.air) w.sprite('monkeys', 'hang', g.t * 2, px - Math.sin(r) * L, -12 * w.S + Math.cos(r) * L, { skin: m.skin, scale: m.k, rot: r }) },
  boing(g, w, m) { if (g.air) w.sprite('monkeys', 'land', 0, w.me.x, w.floor - this.HEAD * w.S + w.me.dy, { skin: m.skin, scale: m.k, flip: m.side > 0 }) },
  back(g, w) { g.air = false; g.lit = []; if (w.me.dy) w.shadow(w.me.x); this.draw(g, w) }, front(g, w) { g.air = true; this.draw(g, w) },
  draw(g, w) {
    const S = w.S, b = g.b, me = w.me, edge = x => w.clamp(x, 52 * S, w.W - 52 * S), body = 263 * S;
    for (const i of [2, 3, 0, 1]) {
      const m = g.m[i], R = this.BALL * S * m.k, top = this.HEAD * S + R, reach = Math.sin(.35) * body * m.k, high = w.floor + 12 * S - Math.cos(.35) * body * m.k; if (g.leave) { this.exit(g, w, m, g.leave / .42, R, top, reach, high); continue }
      const t = b - m.at; if (t < 0) continue;
      if (t < 2) { this.hang(g, w, m, me.x + m.side * reach, -m.side * w.lerp(1.8, -.35, .5 - .5 * Math.cos(Math.PI * t / 2))); continue }   // through the window on the tail
      if (t < 3) { this.ball(g, w, m, t - 2, me.x, high, me.x, top, 0, 1); continue }
      if (t < 3.3) { this.boing(g, w, m); continue }
      let slot = edge(me.x + m.side * m.far * S);
      if (t < 5) { this.ball(g, w, m, (t - 3.3) / 1.7, me.x, top, slot, R, 150 * S, 2); continue }
      if (t < 6.3) { this.put(g, w, m, 'land', (t - 5) / 1.3, slot, 0, { loop: false }); continue }
      // leapfrog over him: the two beside him, twelve beats later the two outside, in the end all four. They change places for good
      const e = Math.floor((b - 14) / 12), at = 14 + e * 12, p = b - at - (i % 2) * .3, mine = e >= 0 && (e > 2 || e % 2 === (i > 1 ? 1 : 0)) && at < w.beats - 5 && (at < g.flat - 3 || at > g.flat + 6);
      if (mine && p >= 0 && m.e !== e) { m.e = e; m.side *= -1 } slot = edge(me.x + m.side * m.far * S);
      if (mine && p >= 0 && p < 2) { this.ball(g, w, m, p / 2, edge(me.x - m.side * m.far * S), R, slot, R, ((i % 2 ? 560 : 430) + (i > 1 && e > 2 ? 110 : 0)) * S, 2); continue }
      if (mine && p >= 2 && p < 3) { this.put(g, w, m, 'land', p - 2, slot, 0, { loop: false }); continue }
      // out of breath. They fall over like skittles, pant, and are up again as if nothing had happened
      const f = b - g.flat - .35 * i, up_ = 5.6 - .35 * i; if (f > 0 && f < up_ + 1.2) {
        const far = edge(slot + m.side * (i > 1 ? 210 : 30) * S), x = w.lerp(slot, far, w.ease(f / .7)), flip = m.side < 0;
        if (f < .7) this.put(g, w, m, 'land', .99, x, 0, { rot: (flip ? -1 : 1) * 1.35 * (f / .7) ** 2, flip }); else if (f < up_) this.put(g, w, m, 'flop', g.t * 1.6 + i * .3, x, 0, { flip }); else this.put(g, w, m, 'land', (f - up_) / 1.2, w.lerp(far, slot, w.ease(f - up_)), 0, { loop: false });
        continue
      }
      // his step, only more of it. The smallest one does everything twice as fast
      const him = w.past(.05 + .05 * i), clip = this.MOVES[him.clip] || 'pound'; let u = b * m.v / (/wild|kick/.test(clip) ? 2 : 1), up = 0; if (clip === 'duck') u = Math.min(.95, him.u * 3);
      if (/wild|jack/.test(clip)) up = Math.sin(Math.PI * Math.max(0, ((b * m.v) % 1 - .21) / .79)) * (i === 3 ? 70 : 34) * S; if (clip === 'head') u = b * .75;
      if (g.air && up > 20 * S && Math.random() < w.dt * 3) for (const d of [-1, 1]) w.sparks.push({ k: 'bub', x: slot + d * 50 * S * m.k, y: w.floor - up - 190 * S * m.k, vx: d * w.rnd(60, 190) * S, vy: -w.rnd(120, 260) * S, g: 900 * S, r: w.rnd(4, 7) * S, t: 0, d: .55 });   // sweat
      this.put(g, w, m, clip, u, slot, up)
    }
  },
  // up to the edge of the window, tail round it, and out they swing. The smallest one takes the way over his head
  exit(g, w, m, end, R, top, reach, high) {
    const S = w.S, t = end - (m.i === 3 ? 1.1 : .35 * m.i), s = m.side; m.x0 ??= m.x ?? -999; const x = m.x0; if (x < -900) return;
    if (t < 0) this.put(g, w, m, 'pound', g.b * m.v, x);
    else if (m.i === 3) { if (t < 1.3) this.ball(g, w, m, t / 1.3, x, R, w.me.x, top, 150 * S, 2); else if (t < 1.6) this.boing(g, w, m); else if (t < 3.5) this.ball(g, w, m, (t - 1.6) / 1.9, w.me.x, top, w.me.x + s * 120 * S, w.H + 160 * S, 60 * S, 3) }
    else if (t < 1.4) this.ball(g, w, m, t / 1.4, x, R, x, high, 40 * S, 2); else if (t < 3.4) this.hang(g, w, m, x - s * reach, w.lerp(-s * .35, -s * 1.9, ((t - 1.4) / 2) ** 2))
  }
});
