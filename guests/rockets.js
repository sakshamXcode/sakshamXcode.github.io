// New Year rockets shoot up on the drop. The little one goes pfft, so he rides it, and the year appears in stars (WOW! from February to November)
SOUND.fx('rockets', (t, { tone, hiss }) => { hiss(t, 'bandpass', 500, 3800, 1.3, .08, .34, .6); tone(t, 'sine', 480, 1900, .05, .1, .62) });
SOUND.fx('starburst', (t, { tone, hiss }) => { tone(t, 'sine', 125, 46, .006, .5, .34); for (let i = 0; i < 11; i++) hiss(t + .2 + Math.random() * .8, 'highpass', 3600, 5200, .8, .003, .1, .035) });
SOUND.fx('fuse', (t, { hiss }) => hiss(t, 'highpass', 3200, 5600, .7, .06, .1, 1.5));
SOUND.fx('pfft', (t, { tone, hiss }) => { hiss(t, 'bandpass', 1900, 320, 1, .01, .5, .32); tone(t + .1, 'triangle', 340, 120, .02, .22, .5) });
GUESTS.add('rockets', (({ sin, cos, abs, min, max, sign, atan2, exp }) => ({
  font: { 0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717', W: '55775', O: '75557', '!': '22202' },
  pal: [['#ffb81f', '#ffe9a0'], ['#ff3f66', '#ffc23a'], ['#2fc0ff', '#ffe28a'], ['#4fdc66', '#ffd34d']],
  start(g, { S, W }) {
    g.B = []; g.D = []; g.n = 0;
    g.r = [[222, .8, ''], [-165, 1, 'red_'], [352, 1, 'red_'], [-300, .92, ''], [480, .92, '']].filter(o => (abs(o[0]) + 45) * S < W / 2).map(([off, k, skin], i) => ({ i, off, k, skin, x: off < 0 ? (off + 75) * S : W + (off - 132) * S, y: 0, st: 'home', q: i ? [15 + i, 37 + i] : [17.6] }))
  },
  burst(g, w, r) {
    w.sound('starburst'); const R = w.clamp(min(w.W, w.H * .9) * .36, 130, 270), p = [], n = g.n++;
    for (let i = 0; i < 56; i++) { const a = i * .1122, k = i % 4 > 2 ? 1 : 0, v = R * (k ? w.rnd(.25, .5) : n % 2 ? .55 + .5 * abs(cos(a * 2.5)) : w.rnd(.65, 1.05)); p.push([cos(a) * v, sin(a) * v, k, w.rnd(.6, 1.2)]) }
    g.B.push({ x: r.x, y: w.floor - r.y - 130 * w.S, R, p, c: this.pal[n % 4], t: 0 })
  },
  trail({ sparks, rnd, S, dt, floor }, x, up, n = dt * 55) { for (; rnd(0, 1) < n; n--) sparks.push({ k: 'star', x: x + rnd(-9, 9) * S, y: floor - up, vx: rnd(-90, 90) * S, vy: rnd(30, 130) * S, g: 90, r: rnd(5, 12) * S + 2, t: 0, d: rnd(.4, .8) }) },
  go(w, x) { w.sound('rockets'); this.trail(w, x, 30 * w.S, 16) },
  mode(g, w, m) { g.m = m; g.m0 = w.beat | 0; w.take(!!m); if (m === 'light') w.sound('fuse') },
  digits(g, { S, W, H, floor }) { // beside him, or above his head on a phone
    const d = new Date, m = d.getMonth(), wide = W / 2 - 430 * S > .37 * H, u = wide ? H * .048 : min(W * .06, H * .026); g.s = m % 11 ? 'WOW!' : d.getFullYear() + (m ? 1 : 0) + '';
    g.D = [...g.s].map((ch, i) => { const p = [], j = i - 1.5; [...this.font[ch]].forEach((o, y) => { for (let x = 0; x < 3; x++) if (o & 4 >> x) p.push([(x - 1) * u, (y - 2) * u]) }); return { x: W / 2 + j * 4.1 * u + (wide ? sign(j) * 430 * S : 0), y: wide ? H * .8 : floor - 385 * S - 2.5 * u, u, p, t: 0, i } })
  },
  step(g, w) {
    const { beat: b, S, W, H, me, dt, floor, lerp, ease, clamp } = w, h = g.r[0], l = b | 0;
    g.B = g.B.filter(B => (B.t += dt) < 1.8); for (const d of g.D) if (d.t) d.t += dt;
    if (g.leave) return this.bye(g, w);
    if (!g.m && b % 2 < .4 && !me.hold && !me.dy && !/pan|cli|du|th|pi/.test(me.clip)) { if (l === 10) this.mode(g, w, 'light'); if (!g.l2 && l > 53 && l < 59) { g.l2 = l; for (const r of g.r) if (r.i) r.q = [l + 4 + r.i * .5]; this.mode(g, w, 'light'); w.say('one more try!') } }
    const q = b - g.m0, k = min(1, q / 4);
    if (g.m === 'light') {
      const v = 170 * S * dt; me.x += clamp(clamp(me.x, 150 * S, W - 290 * S) - me.x, -v, v); h.x = me.x + 222 * S;
      if (k === 1) if (g.l2) { this.mode(g, w, 'ride'); g.x = g.x0 = h.x - 103 * S; this.digits(g, w); this.go(w, g.x) } else { me.x -= 19 * S; this.mode(g, w); w.say('3, 2, 1…', 1.1) }
    } else if (g.m === 'ride') { // out on the right, back in from the left
      if (q < 2) { g.x = lerp(g.x0, W + 230 * S, q * q / 4); g.y = floor - 130 * S * ease(q / 2) } else { g.x = lerp(-230 * S, W + 230 * S, (q - 2) / 3.7); g.y = min(floor, g.D[0].y + 190 * S) - 26 * S * sin(q * 3.14); for (const d of g.D) if (g.x > d.x + 60 * S) d.t ||= .01 }
      g.rot = -.2 * sin(q * 1.57); this.trail(w, g.x - 120 * S, floor - g.y + 55 * S); if (q >= 6) { this.mode(g, w, 'home'); me.x = W / 2 }
    } else if (g.m) { g.x = lerp(W * .84, W / 2, ease(k)) + sin(q * 1.57) * 22 * S * (1 - k); g.y = lerp(-30 * S, floor, 1 - (1 - k) ** 1.35); if (k === 1) { h.x = me.x + 108 * S; this.mode(g, w); w.say(g.s[0] > 'A' ? 'again!' : `happy ${g.s}!`, 2.6) } }
    for (const r of g.r) {
      if (r === h && g.m) continue; const L = r.q[0], home = clamp(w.past(.05 * r.i).x + r.off * S, 45 * S, W - 45 * S), d = home - r.x;
      if (r.st === 'home') { // it moves while it is in the air
        const v = S * dt * (90 + 950 * max(0, sin((b % 1 - .3) * 4.48))); r.x += clamp(d * min(1, dt * 6), -v, v); r.far = abs(d) > 45 * S; r.lit = L - b < 3.5;
        if (b >= L) { r.q.shift(); r.lit = false; if (r === h) { r.sad = b + 5.5; w.sound('pfft'); w.say('aww, little one…', 2) } else { const v = L > 30 && L < 50, f = r.i < 3 ? .13 : .32; Object.assign(r, { st: 'up', b0: b, x0: r.x, tx: W * (r.off < 0 !== v ? f : 1 - f), y0: floor - H * (r.i % 2 ? .36 : .18) - 150 * S }); this.go(w, r.x) } }
      } else if (r.st === 'up') {
        const p = min(1, (b - r.b0) / 1.6), k = p * (.35 + .65 * p), x = r.x, y = r.y; r.x = lerp(r.x0, r.tx, k * k); r.y = r.y0 * k; r.rot = atan2(r.x - x, r.y - y + 1); this.trail(w, r.x, r.y + 30 * S);
        if (p === 1) { this.burst(g, w, r); r.st = b < 50 ? 'down' : 'out'; r.b0 = b + 1.2; r.x0 = r.x }
      } else if (r.st === 'down') { const p = clamp((b - r.b0) / 7.5, 0, 1); r.x = lerp(r.x0, home, ease(p)) + sin(b * .785 + r.i) * 34 * S * (1 - p); r.y = r.y0 * (1 - p) ** 1.15; if (p === 1) r.st = 'home' }
    }
  },
  bye(g, w) { // all leave through the ceiling, the little one last
    const { S, H } = w; let n = 0;
    if (!g.end) { g.end = 1; if (g.m) this.mode(g, w); for (const r of [...g.r].reverse()) if (r.st !== 'out') Object.assign(r, { st: 'bye', y0: r.y, lit: true, d: .2 + .2 * n++ }) }
    for (const r of g.r) { const T = g.leave - r.d; if (r.st !== 'bye' || T < 0) continue; if (!r.go) { r.go = 1; this.go(w, r.x) } r.y = r.y0 + H * 1.9 * T * T; r.rot = cos(T * 16) * .2; this.trail(w, r.x, r.y + 30 * S); if (r.y > H * (r.i ? 1.1 : .6)) { r.st = 'out'; if (!r.i) this.burst(g, w, r) } }
    g.done = g.leave > 1 && !g.B[0] && g.r.every(r => r.st === 'out')
  },
  front(g, w) {
    const { S, floor } = w, b = g.leave ? g.t * 2 : w.beat, x = w.me.x + 222 * S;
    for (const r of [...g.r].reverse()) {
      if (!/home|bye/.test(r.st) || r.y > 2 || !r.i && g.m) continue; const him = w.past(.05 + .05 * r.i); let clip = r.far || /tw|sw|sp|mo|st|ro|pu/.test(him.clip) ? 'hop' : 'swing', u = b / 2 - .02 * r.i;
      if (r.lit) { clip = 'lit'; u = g.t * 2.6 } else if (b < r.sad) { clip = 'sad'; u = b / 4 } else if (/du|pan/.test(him.clip)) { clip = 'duck'; u = min(.95, him.u * 3) }
      w.shadow(r.x, 0, .62 * r.k); w.sprite('rockets', clip, u, r.x, floor + 2 * S, { skin: r.skin, scale: r.k, flip: r.off < 0 }); w.lit(r.x)
    }
    if (g.m === 'light') { w.shadow(w.me.x); w.shadow(x, 0, .5); w.sprite('rockets', 'light', (b - g.m0) / 4, x - 103 * S, floor, { loop: false }); w.lit(x) }
  },
  star(c, x, y, r) { for (let k = 0; k < 8; k++) { const q = k % 2 ? r * .36 : r, a = k * .7854; c[k ? 'lineTo' : 'moveTo'](x + sin(a) * q, y - cos(a) * q) } c.closePath() },
  sky(g, w) {
    const { cx: c, beat: b, ease, floor } = w;
    for (const { t, R, x, y, p, c: col } of g.B) { // a soft slow glow, then stars with short tails
      const at = (p, t) => { const d = 1 - exp(-2.7 * t); return [x + p[0] * d, y + p[1] * d + .2 * R * t * t] }, l = c.createRadialGradient(x, y, 0, x, y, R);
      l.addColorStop(0, col[0]); l.addColorStop(1, col[0] + '00'); c.globalAlpha = .28 * ease(t * 3) * (1 - ease((t - .3) / 1.5)); c.fillStyle = l; c.fillRect(x - R, y - R, 2 * R, 2 * R); c.globalAlpha = min(1, t * 7) * (1 - ease(t - .8)); c.lineWidth = R * .014;
      for (const k of [0, 1]) { const P = p.filter(p => p[2] === k); c.strokeStyle = c.fillStyle = col[k]; c.beginPath(); for (const p of P) { c.moveTo(...at(p, max(0, t - .13))); c.lineTo(...at(p, t)) } c.stroke(); c.beginPath(); for (const p of P) this.star(c, ...at(p, t), R * .052 * p[3]); c.fill() }
    }
    for (const d of g.D) if (d.t) { const o = ease(d.t * 2); c.globalAlpha = o * (1 - ease(g.leave)); c.beginPath(); d.p.forEach((p, i) => this.star(c, d.x + p[0] * o, d.y + p[1] * o, d.u * (.52 + .06 * sin(d.t * 4 + i * 1.7)))); c.lineWidth = d.u * .16; c.strokeStyle = '#2a1233'; c.stroke(); c.fillStyle = d.i % 2 ? '#ff7a2b' : '#ffc531'; c.fill() }
    c.globalAlpha = 1;
    for (const r of g.r) { const o = { skin: r.skin, scale: r.k }, y = floor - r.y; if (r.st === 'up' || r.st === 'bye' && r.y > 2) w.sprite('rockets', 'up', g.t * 5, r.x, y, { ...o, rot: r.rot }); if (r.st === 'down' && b > r.b0) w.sprite('rockets', 'float', b / 2 + r.i * .2, r.x, y, o) }
    if (g.m === 'ride') w.sprite('rockets', 'ride', b * .75, g.x, g.y, { rot: g.rot }); if (g.m === 'home') w.sprite('rockets', 'home', b / 2, g.x, g.y, { flip: true })
  }
}))(Math));
