// His friends the frogs, in lungi and shades. He whistles, they hop in from both sides, and every frog copies what he did a moment ago, so his steps run through the row
SOUND.fx('ribbit', (t, { tone }) => { for (const [d, f] of [[0, 1], [.17, 1.16], [.62, 1.3], [.79, 1.5]]) for (let i = 0; i < 6; i++) tone(t + d + i * .021, 'sawtooth', 210 * f + i * 14, 150 * f + i * 18, .003, .22, .016) });
GUESTS.add('frogs', {
  start(g, w) { const n = w.W < 620 * w.S ? 2 : 3; g.f = []; for (const side of [-1, 1]) for (let i = 0; i < n; i++) g.f.push({ side, i, skin: ['', 'blue_', 'gold_'][(i + (side > 0 ? 1 : 0)) % 3], k: [1, .87, .76][i], at: 1.5 + i * .8 + (side > 0 ? .4 : 0) }) },
  step(g, w) {
    if (g.leave > 2.6) g.done = true; const b = g.leave ? 99 : w.beat; if (!g.a && b > 1.6) { g.a = 1; w.sound('ribbit') } if (!g.b && b > 8 && b < 20) { g.b = 1; w.say('my people!', 1.8) } if (b > (g.next || 26) && b < 60) { g.next = b + w.rnd(9, 16); w.sound('ribbit') }
    if (!g.leave && b > 8 && Math.random() < w.dt * (b > w.beats - 5 ? 60 : 9)) w.sparks.push({ k: 'petal', x: w.rnd(0, w.W), y: -12, vx: w.rnd(-20, 20), vy: w.rnd(70, 150), g: 46, r: w.rnd(6, 12) * (.5 + w.S * .7), c: ['#ff9d1c', '#ffc531', '#ff6a13', '#ff4d8d'][Math.floor(w.rnd(0, 4))], t: 0, d: w.rnd(2.4, 3.6) })
  },
  front(g, w) {
    for (const f of [...g.f].reverse()) {
      const him = w.past(.04 + .065 * f.i), place = him.x + f.side * (168 + 114 * f.i) * w.S, off = f.side > 0 ? w.W + 90 * w.S : -90 * w.S, b = w.beat;
      let u = him.u, clip = { twist: 'hop', swing: 'hop', moon: 'hop', kuthua: 'ka', kuthub: 'kb', kuthuc: 'kc', pump: 'kc', roof: 'kc', star: 'hop', lunge: 'ka', disco: 'ka', wave: 'ka', whistle: 'whistle', strut: 'hop', glide: 'hop', kick: 'kb', whirl: 'spin', spin: 'spin', duck: 'duck', panic: 'duck' }[him.clip] || 'ka', x = place, k = g.leave ? w.clamp((g.leave - .15 * (2 - f.i)) / 2, 0, 1) : 1 - w.clamp((b - f.at) / 5, 0, 1);
      if (k > 0) { const n = 5, q = k * n, j = Math.floor(q), a = w.ease(w.clamp((q - j - .25) / .75, 0, 1)); x = w.lerp(place, off, Math.min(1, (j + a) / n)); clip = 'hop'; u = b / 2 } else if (clip === 'hop') u = b / 2 - .03 * f.i;
      if (clip === 'duck') u = Math.min(.95, him.u * 3); const flip = him.flip < 0; w.shadow(x, 0, .68 * f.k); w.sprite('frogs', clip, u, x, w.floor + 5 * w.S, { skin: f.skin, scale: f.k * 1.28, flip }); w.lit(x)
    }
  }
});
