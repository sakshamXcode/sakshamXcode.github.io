/* Sound for the live toy. Browsers allow no sound before a click, so nothing plays until a button is pressed.
   The tune is an original loop (src/music.py, 125 bpm): 4 bars of groove, 4 of build-up, 16 of club, 8 of groove. Everything he throws gets its own sound, made here from noise and oscillators. */
window.SOUND = (() => {
  const VOL = .75, BEAT = .48, BAR = 4 * BEAT, LOOP = 32 * BAR, PAD = .5; let ctx, src, music, muf, out, fx, t0 = 0, on = false, buf = null, noise, cover = -1;
  const btn = document.getElementById('mu'), label = t => { btn.setAttribute('aria-pressed', on); btn.textContent = t || (on ? 'Music: on' : 'Music: off') };
  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
    muf = ctx.createBiquadFilter(); muf.type = 'lowpass'; muf.frequency.value = 20000; music = ctx.createGain(); music.gain.value = 0; music.connect(muf).connect(out); fx = ctx.createGain(); fx.gain.value = .5; fx.connect(out);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  // the mp3 travels inside a script: download managers grab every .mp3 before the page can play it
  let loading; const load = () => loading ??= new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'assets/music.js'; e.onload = ok; e.onerror = () => { loading = null; no(Error('not loaded')) }; document.head.append(e) });
  async function start(bar = 0) {
    if (!ctx) build(); ctx.resume(); label('Loading…');
    try { if (!buf) { await load(); const b = atob(window.MUSIC), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); buf = await ctx.decodeAudioData(a.buffer); window.MUSIC = null } } catch (e) { console.warn('music did not load', e); label('No sound here'); return }
    on = true; src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = PAD; src.loopEnd = PAD + LOOP; src.connect(music); const go = ctx.currentTime + .06; t0 = go - bar * BAR; src.start(go, PAD + bar * BAR); music.gain.cancelScheduledValues(0); music.gain.setValueAtTime(0, go); music.gain.linearRampToValueAtTime(VOL, go + .25); label()
  }
  function stop() { on = false; const t = ctx.currentTime, s = src; music.gain.cancelScheduledValues(0); music.gain.setTargetAtTime(0, t, .08); s.stop(t + .5); label() }
  btn.onclick = () => on ? stop() : btn.textContent === 'Loading…' ? 0 : start();
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume() });
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d) };
  function hiss(t, type, f1, f2, q, a, v, d) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(g, t, a, v, d); s.connect(f).connect(g).connect(fx); s.start(t, Math.random()); s.stop(t + a + d + .05) }
  function tone(t, type, f1, f2, a, v, d) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(g, t, a, v, d); o.connect(g).connect(fx); o.start(t); o.stop(t + a + d + .05); return o }
  const FX = {
    throw: t => hiss(t, 'bandpass', 400, 2600, 1.2, .22, .5, .30),
    splat: t => { hiss(t, 'lowpass', 3200, 180, 3, .008, 1.1, .38); tone(t, 'sine', 210, 55, .008, .9, .30); for (let i = 0; i < 6; i++) tone(t + .14 + i * .075 + Math.random() * .04, 'sine', 260 + Math.random() * 260, 620 + Math.random() * 500, .012, .22 - i * .02, .06) },
    chomp: t => { hiss(t, 'lowpass', 900, 120, 2, .003, 1.4, .16); tone(t, 'square', 190, 70, .002, .5, .09); hiss(t + .05, 'highpass', 2600, 1500, .8, .002, .5, .09); tone(t - .0, 'sawtooth', 58, 44, .08, .30, .9) },
    glub: t => { hiss(t, 'lowpass', 1400, 240, 1.5, .05, .8, .55); for (let i = 0; i < 12; i++) tone(t + .3 + i * .1 + Math.random() * .06, 'sine', 180 + Math.random() * 240, 520 + Math.random() * 500, .012, .22, .07) },
    hup: t => { tone(t, 'triangle', 190, 340, .03, .30, .13); tone(t + .55, 'triangle', 240, 520, .03, .34, .16) },
    roar: t => { const o = tone(t, 'sawtooth', 96, 58, .22, .55, 1.5), l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = 23; a.gain.value = 22; l.connect(a).connect(o.frequency); l.start(t); l.stop(t + 1.9); hiss(t, 'bandpass', 380, 900, 1.1, .3, .9, 1.5); hiss(t + .2, 'lowpass', 500, 260, 1, .6, .7, 2.6) },
    smash: t => {
      tone(t, 'sine', 150, 38, .004, 1.3, .45); hiss(t, 'highpass', 1800, 5200, .7, .003, .9, .42); for (let i = 0; i < 14; i++) tone(t + .02 + Math.random() * .4, 'sine', 2200 + Math.random() * 4200, 2100 + Math.random() * 4000, .002, .13, .10 + Math.random() * .25);
      const o = tone(t + .05, 'sawtooth', 62, 55, .05, .42, 1.75), l = ctx.createOscillator(), a = ctx.createGain(); l.type = 'square'; l.frequency.value = 27; a.gain.value = 16; l.connect(a).connect(o.frequency); l.start(t); l.stop(t + 1.9);
      music.gain.cancelScheduledValues(t); music.gain.setTargetAtTime(.05, t, .02); music.gain.setTargetAtTime(VOL, t + 1.5, .35);
      for (let i = 0; i < 12; i++) tone(t + 2.8 + Math.random() * .9, 'sine', 2600 + Math.random() * 3800, 2500 + Math.random() * 3000, .002, .07, .08 + Math.random() * .2)
    }
  };
  return {
    BEAT, BAR, LOOP, start, preload: () => load().catch(() => {}), get bar() { return ((this.time % LOOP) + LOOP) % LOOP / BAR }, get lap() { return Math.floor(this.time / LOOP) }, get on() { return on }, get ctx() { return ctx }, get out() { return out }, get time() { return ctx.currentTime - t0 - (ctx.outputLatency || 0) },
    play(n) { if (on) FX[n](ctx.currentTime + .005) },
    muffle(c) { if (!on || Math.abs(c - cover) < .01) return; cover = c; muf.frequency.setTargetAtTime(320 * Math.pow(20000 / 320, 1 - c), ctx.currentTime, .05) }   // jelly on the screen: the music sounds like it is under it
  }
})();
