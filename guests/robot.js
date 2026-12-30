// The girl robot and the slow dance. In the duo clips he is in the picture too, so his own picture rests (w.take) and they really hold each other.
SOUND.fx('robot', (t, { tone }) => [659, 880, 1175, 1568].forEach((f, i) => tone(t + i * .11, 'sine', f, f * 1.01, .006, .15, .28)));
SOUND.fx('kiss', (t, { tone, hiss }) => { hiss(t, 'bandpass', 2400, 900, 5, .01, .5, .06); tone(t + .05, 'sine', 900, 1900, .01, .20, .09) });
GUESTS.add('robot', {
  // beat it starts on, clip, beats one round takes, held together?
  plan: [[8, 'offer', 4, 1], [12, 'sway', 2, 1], [20, 'twirl', 2, 1], [24, 'sway', 2, 1], [30, 'dip', 6, 1], [36, 'sway', 2, 1], [39, 'cheek', 4, 1], [43, 'blow', 2, 0]],
  start(g, w) { g.side = w.me.x > w.W * .5 ? -1 : 1; g.x = g.side > 0 ? w.W + 150 * w.S : -150 * w.S; w.sound('robot') },
  step(g, w) {
    const b = g.leave ? 99 : w.beat, gap = 173 * w.S * g.side, now = this.plan.findLast(p => b >= p[0]);
    if (!g.held && b < 8) { const d = w.me.x + gap - g.x, v = 320 * w.S * w.dt; g.mode = Math.abs(d) > 4 && b < 7.5 ? 'walk' : 'shy'; g.x += w.clamp(d, -v, v); if (!g.hi && b > 4) { g.hi = 1; w.say('oh. hello…', 1.7) } return }
    if (b < 43 && now) { if (!g.held) { g.held = 1; w.take(true) } if (now[1] === 'sway') { const v = 64 * w.S * w.dt; w.me.x += w.clamp(w.W / 2 - gap / 2 - w.me.x, -v, v) } g.x += (w.me.x + gap - g.x) * Math.min(1, w.dt * 6); g.mode = 'duo';   // they glide to the middle of the floor
      g.p = now }
    else { if (g.held) { g.held = 0; w.take(false) } if (b < 45) { g.mode = 'blow'; g.p = now } else { g.mode = 'out'; g.x += g.side * 330 * w.S * w.dt; if (!g.bye && Math.abs(g.x - w.me.x) > 330 * w.S) { g.bye = 1; w.say('we have a connection.', 2.6) } if (g.x < -170 * w.S || g.x > w.W + 170 * w.S) g.done = true } }
    if (g.held && g.p[1] === 'cheek' && b > 40.7 && !g.k) { g.k = 1; w.sound('kiss'); for (let i = 0; i < 14; i++) this.love(g, w, 1) }
    if (g.held && Math.random() < w.dt * (g.p[1] === 'dip' ? 7 : 2.2)) this.love(g, w)
  },
  love(g, w, burst) { w.sparks.push({ k: 'heart', x: w.me.x + g.side * w.rnd(-40, 200) * w.S, y: w.floor - w.rnd(190, 330) * w.S, vx: w.rnd(-26, 26) * (burst ? 4 : 1), vy: -w.rnd(50, 110) * (burst ? 1.7 : 1), g: 0, r: w.rnd(6, 15) * w.S + 2, c: w.rnd(0, 1) < .5 ? '#ff3d74' : '#ff8fb0', t: 0, d: w.rnd(1.6, 2.8) }) },
  back(g, w) {
    if (g.mode === 'duo') { const [at, clip, len] = g.p, u = (w.beat - at) / len, x = w.me.x + g.side * 86.5 * w.S; w.shadow(w.me.x, 0, 1); w.shadow(g.x, 0, .95); w.sprite('robot', clip, u, x, w.floor, { flip: g.side < 0, loop: len === 2 }); w.lit(g.x); return }
    let clip = g.mode, u = w.beat / 2, flip = g.side < 0; if (clip === 'out') { clip = 'walk'; flip = !flip } if (clip === 'walk') u = w.beat / 1; if (clip === 'blow') u = (w.beat - 43) / 2; const him = w.past(.1); if (clip === 'shy' && him.clip === 'duck') { clip = 'duck'; u = Math.min(.95, him.u * 3) }
    w.shadow(g.x, 0, .95); w.sprite('robot', clip, u, g.x, w.floor, { flip }); w.lit(g.x)
  }
});
