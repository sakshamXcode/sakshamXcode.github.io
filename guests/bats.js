// Bats: pour out of the top corner, circle him like a storm, then fly straight at the viewer
GUESTS.add('bats', {
  start(g, w) {
    g.dir = w.me.x > w.W / 2 ? 1 : -1; g.b = []; const n = w.W < 600 ? 22 : 34; w.sound('bats'); w.duck(3.1);
    for (let i = 0; i < n; i++) g.b.push({ d: i * (1.25 / n) + w.rnd(0, .12), a: w.rnd(0, 6.28), v: w.rnd(4.2, 5.6), rx: w.rnd(.65, 1.35), h: w.rnd(60, 390), k: w.rnd(.16, .34), f: w.rnd(0, 1), out: 2.45 + w.rnd(0, .85), tx: w.rnd(-.15, 1.15), ty: w.rnd(-.25, .75), big: w.rnd(1.1, 2.6) }); g.end = 4.9
  },
  step(g, w) { if (g.t > g.end) g.done = true; if (!g.said && g.t > 4.1) { g.said = 1; w.say('are they gone?', 1.5) } },
  draw(g, w, front) {
    const c = [w.me.x, w.floor], P = [];
    for (const b of g.b) {
      const t = g.t - b.d; if (t < 0) continue; const T = g.t - b.out, a = b.a + g.dir * b.v * t, near = Math.sin(a), rx = 235 * w.S * b.rx, in_ = w.ease(w.clamp(t / .95, 0, 1)); let x = c[0] + Math.cos(a) * rx, y = c[1] - (b.h + 40 * near + 30 * Math.sin(t * 7 + b.f * 6)) * w.S, k = b.k * (1 + .38 * near), rot = -Math.sin(a) * .35 * g.dir;
      const sx = w.W * (g.dir > 0 ? 1.08 : -.08), sy = -.12 * w.H; x = w.lerp(sx + b.f * 160 * g.dir, x, in_); y = w.lerp(sy + b.a * 14, y, in_) - Math.sin(Math.PI * in_) * 60 * w.S; k *= w.lerp(.55, 1, in_);
      let al = 1, fr = near > 0; if (T > 0) { const q = Math.min(1, T / .95), e = q * q; x = w.lerp(x, b.tx * w.W, w.ease(q)); y = w.lerp(y, b.ty * w.H, w.ease(q)); k = w.lerp(k, b.big * Math.max(w.W, w.H) / 900 / w.S, e * q); al = 1 - w.clamp((q - .78) / .22, 0, 1); fr = true; if (al <= 0) continue; rot *= 1 - q }
      if (fr === front) P.push([k, x, y, rot, al, t * (T > 0 ? 3.4 : 4.6) + b.f])
    }
    P.sort((p, q) => p[0] - q[0]); for (const [k, x, y, rot, al, u] of P) w.sprite('bats', 'fly', u, x, y, { mid: true, scale: k, rot, alpha: al })
  },
  back(g, w) { this.draw(g, w, false) }, sky(g, w) { this.draw(g, w, true) }
});
