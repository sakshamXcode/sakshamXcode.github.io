// Penguins: slide in on their bellies, bump into each other and into him, then follow him in a conga line, along the very path he took. The smallest one is always wrong
SOUND.fx('penguins', (t, { tone }) => { for (const [d, f] of [[0, 1], [.02, 1.26], [.16, 1.12], [.18, 1.5]]) { tone(t + d, 'sawtooth', 300 * f, 235 * f, .012, .12, .10); tone(t + d, 'square', 152 * f, 120 * f, .012, .06, .10) } });
SOUND.fx('penguins_slide', (t, { tone, hiss }) => { hiss(t, 'bandpass', 2600, 700, .9, .12, .30, .75); tone(t + 1.0, 'sine', 190, 90, .004, .5, .14); tone(t + 1.05, 'sawtooth', 420, 300, .01, .10, .09) });
GUESTS.add('penguins', {
  start(g, w) {
    const n = w.W < 620 ? 4 : 6; g.side = w.me.x > w.W / 2 ? -1 : 1; g.slack = 110 * w.S; g.L = w.me.x + g.side * g.slack; g.s = 0; g.path = [{ s: 0, x: g.L, f: -g.side }]; g.hits = []; g.b = 0;
    g.p = [...Array(n)].map((_, i) => ({ i, last: i === n - 1, skin: ['', 'gold_', 'pink_'][i % 3], k: i === n - 1 ? .64 : 1 - .035 * i, off: (35 + 126 * i - (i === n - 1 ? 14 : 0)) * w.S, at: 1 + i * 1.5 + (i === n - 1 ? 1.2 : 0) }))
  },
  // the line remembers where he went: a spot so many pixels back along his path
  spot(g, off) {
    const s = g.s - off, P = g.path, a0 = P[0]; if (s <= a0.s) return [a0.x + g.side * (a0.s - s), -g.side];
    for (let i = P.length; --i > 0;) if (P[i - 1].s <= s) { const a = P[i - 1], b = P[i]; return [a.x + (b.x - a.x) * Math.min(1, (s - a.s) / (b.s - a.s || 1)), b.f] } return [a0.x, a0.f]
  },
  snow(w, x, dir, n) { for (let i = 0; i < n; i++) w.sparks.push({ k: 'petal', x: x + w.rnd(-30, 30) * w.S, y: w.floor - w.rnd(4, 26) * w.S, vx: dir * w.rnd(20, 190) * w.S, vy: w.rnd(-330, -90) * w.S, g: 760 * w.S, r: w.rnd(5, 11) * w.S, c: ['#ffffff', '#c9ecff', '#8fd3ff'][i % 3], t: 0, d: w.rnd(.4, .8) }) },
  // club light only on those who stand free, or its edges would draw stripes on his face
  light(g, w, x) { if ([w.me.x, ...g.lit].every(o => Math.abs(o - x) > 84 * w.S)) { g.lit.push(x); w.lit(x) } },
  step(g, w) {
    g.lit = []; if (g.leave) { g.b += w.dt * 2; if (g.leave > 3.7) g.done = true; if (!g.bye && g.leave > .9) { g.bye = 1; w.say('that way!', 1.5) } return }
    const x = w.me.x, l = w.clamp(g.L, x - g.slack, x + g.slack), d = l - g.L, b = g.b = w.beat, all = g.p[g.p.length - 1].at + 9.5;   // small steps on the spot do not pull the line
    if (Math.abs(d) > .3) { g.s += Math.abs(d); g.L = l; g.path.push({ s: g.s, x: l, f: w.me.clip === 'moon' ? w.me.flip : Math.sign(d) }); while (g.path.length > 2 && g.path[1].s < g.s - 1000 * w.S) g.path.shift() }
    for (const q of g.p) { if (!q.in && b > q.at) { q.in = 1; w.sound('penguins_slide') } if (!q.hit && b > q.at + 2 && !q.last) { q.hit = 1; g.hits.push({ i: q.i, t: g.t }); if (q.i === 0) w.say('oof!', 1.1) } }
    const o = g.p[g.p.length - 1]; if (!g.wrong && b > o.at + 3) { g.wrong = 1; w.say('other way!', 1.6) } if (!g.go && b > all) { g.go = 1; w.say('conga!', 1.6) }
    if (b > all && Math.floor((b - 2.8) / 8) !== g.honk) { g.honk = Math.floor((b - 2.8) / 8); w.sound('penguins') }
  },
  back(g, w) {
    const S = w.S, b = g.b, out = side => side > 0 ? w.W + 170 * S : -170 * S;
    for (const q of [...g.p].reverse()) {
      if (!q.in) continue; const him = w.past(.08 + .09 * q.i); let [x, f] = this.spot(g, q.off), clip = b % 4 < 2 ? 'conga' : 'kick', u = b / 2, rot = 0, belly = false;
      if (g.leave) {                                                 // down on the belly and off they shoot. The little one notices last
        q.x0 ??= q.x ?? x; g.way ??= this.spot(g, 0)[1]; const t = g.leave - (q.last ? 1.75 : .13 * q.i), d = q.belly ? 0 : .34; x = q.x0; f = g.way;
        if (t < 0) { if (q.last) { clip = 'look'; u = g.leave / 1.5 } if (q.belly) { clip = 'slide'; u = g.t * 3 } }
        else if (t < d) { clip = 'up'; u = .99 * (1 - t / d) }
        else { const k = Math.min(1, (t - d) / 1.35); if (k >= 1) continue; clip = 'slide'; u = g.t * 3; x = w.lerp(x, out(f), k * k * (1.6 - .6 * k)); if (Math.random() < w.dt * 30) this.snow(w, x - f * 60 * S, -f, 1) }
        w.shadow(x, 0, .8 * q.k); w.sprite('penguins', clip, u, x, w.floor + 3 * S, { skin: q.skin, scale: q.k, flip: f < 0 }); this.light(g, w, x); continue
      }
      const t = b - q.at, from = out(g.side), me = w.me.x, far = w.clamp(me - g.side * 215 * S, 55 * S, w.W - 55 * S);
      if (q.last && t < 8.5) {                                       // too much speed: past everybody, looks round, runs back to the end
        f = -g.side; if (t < 2.6) { x = w.lerp(from, far, 1 - Math.pow(1 - t / 2.6, 2)); clip = 'slide'; u = g.t * 3; belly = true; if (Math.random() < w.dt * 26) this.snow(w, x, g.side, 1) }
        else if (t < 3.5) { x = far; clip = 'up'; u = Math.min(.99, (t - 2.6) / .9) } else if (t < 5.5) { x = far; clip = 'look'; u = (t - 3.5) / 2 }
        else { const k = w.ease((t - 5.5) / 3), y = x; x = w.lerp(far, y, k); f = Math.sign(y - far) || f; clip = 'conga'; u = b * 1.5 }
      } else if (t < 2) { x = w.lerp(from, x, 1 - Math.pow(1 - t / 2, 1.7)); f = -g.side; clip = 'slide'; u = g.t * 3; belly = true; if (Math.random() < w.dt * 26) this.snow(w, x, g.side, 1) }
      else if (t < 3) { clip = 'up'; u = Math.min(.99, t - 2) }
      else if (q.last && b % 16 < 3.2 && b > q.at + 12) { const p = b % 16; if (p < .6) { clip = 'up'; u = .99 * (1 - p / .6) } else if (p < 2.2) { clip = 'slide'; u = g.t * 3; belly = true } else { clip = 'up'; u = Math.min(.99, p - 2.2) } }   // that kick was too much for the little one
      else if (/^(whirl|spin)$/.test(him.clip)) { clip = 'spin'; u = Math.min(.99, him.u) }
      else if (/^(star|toe|roof|laugh)$/.test(him.clip)) clip = 'cheer';
      else if (/^(duck|panic|oops)$/.test(him.clip)) { clip = 'duck'; u = Math.min(.95, him.u * 3) }
      else if (him.clip === 'lean') { clip = 'conga'; u = 0; f = him.flip; rot = f * .42 * w.ease(him.u * 4) * w.ease((1 - him.u) * 4) }
      for (const h of g.hits) { const s = g.t - h.t - .05 * (h.i - q.i); if (h.i > q.i && s > 0 && s < 1) { const j = Math.exp(-5 * s) * Math.sin(13 * s); x -= g.side * 34 * S * j; rot -= g.side * .22 * j } }
      q.x = x; q.belly = belly; w.shadow(x, 0, .8 * q.k); w.sprite('penguins', clip, u, x, w.floor + 3 * S, { skin: q.skin, scale: q.k, flip: f < 0, rot }); this.light(g, w, x)
    }
  }
});
