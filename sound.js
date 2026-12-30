/* Sound for the live toy. Browsers allow no sound before a click, so nothing plays until a button is pressed.
   Three original songs: groove, what he dances to all the time (src/songs.py, 116 bpm: 8 bars of verse, 8 of chorus, 4 with almost nothing, 4 of chorus),
   club (src/music.py, 125 bpm: 4 bars of groove, 4 of build-up, 16 of club, 8 of groove) and kuthu (src/songs.py). The last two are fetched when a show needs them.
   The show is a chain of scenes, each a piece of one song: { song, from, bars }. The clock of the show runs with and without sound,
   so everybody keeps dancing in time when the music is off. Everything he throws gets its own sound, made here from noise and oscillators. */
window.SOUND = (() => {
  const VOL = .75, PAD = .5, SONGS = { club: { beat: .48, bars: 32, src: 'assets/music.js', get: () => window.MUSIC }, groove: { beat: 60 / 116, bars: 24, src: 'assets/song-groove.js', get: () => window.SONGS.groove }, kuthu: { beat: .40, bars: 16, src: 'assets/song-kuthu.js', get: () => window.SONGS.kuthu } };
  let ctx, voice, music, muf, out, fx, on = false, noise, cover = -1, clock = 0, seg = { song: 'groove', from: 0, bars: 24, name: 'mj' }, t0 = 0, next = null, pick = null;
  const btn = document.getElementById('mu'), label = t => { btn.setAttribute('aria-pressed', on); btn.textContent = t || (on ? 'Music: on' : 'Music: off') }, now = () => on ? ctx.currentTime - (ctx.outputLatency || 0) : clock, span = q => q.bars * 4 * SONGS[q.song].beat;
  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
    muf = ctx.createBiquadFilter(); muf.type = 'lowpass'; muf.frequency.value = 20000; music = ctx.createGain(); music.gain.value = 0; music.connect(muf).connect(out); fx = ctx.createGain(); fx.gain.value = .5; fx.connect(out);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  // the mp3s travel inside scripts: download managers grab every .mp3 before the page can play it
  const load = n => SONGS[n].file ??= new Promise((ok, no) => { const e = document.createElement('script'); e.src = SONGS[n].src; e.onload = ok; e.onerror = () => { SONGS[n].file = null; no(Error('not loaded')) }; document.head.append(e) });
  const ready = n => SONGS[n].wait ??= load(n).then(() => { const b = atob(SONGS[n].get()), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return ctx.decodeAudioData(a.buffer) }).then(b => { SONGS[n].buf = b }).catch(e => { SONGS[n].wait = null; throw e });
  function sing(q, when, pos = 0) {                                    // play one scene from second pos; the voice before it fades out under it
    const S = SONGS[q.song], bar = 4 * S.beat, s = ctx.createBufferSource(), g = ctx.createGain(); hush(when, .22); s.buffer = S.buf; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + S.bars * bar; s.connect(g).connect(music); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(1, when + (pos ? .2 : .012)); s.start(when, PAD + q.from * bar + pos); voice = { s, g }
  }
  function hush(when, d) { if (!voice) return; const { s, g } = voice; g.gain.setValueAtTime(1, when); g.gain.linearRampToValueAtTime(0, when + d); s.stop(when + d + .05); voice = null }
  async function start() {
    if (on) return; if (!ctx) build(); ctx.resume(); label('Loading…');
    try { await ready(seg.song) } catch (e) { console.warn('music did not load', e); label('No sound here'); return }
    if (!SONGS[seg.song].buf) await ready(seg.song); const pos = Math.max(0, clock - t0) % span(seg), go = ctx.currentTime + .06; next = null; on = true; t0 = go - pos; music.gain.cancelScheduledValues(0); music.gain.setValueAtTime(VOL, go); sing(seg, go, pos); label(); for (const n in SONGS) if (SONGS[n].file || n === 'groove') ready(n).catch(() => {})
  }
  function stop() { const t = ctx.currentTime, pos = now() - t0; hush(t, .25); on = false; next = null; clock = t0 = 0; clock = Math.max(0, pos); label() }
  function cut(q) { next = null; if (on && SONGS[q.song].buf) { seg = q; t0 = ctx.currentTime + .05; sing(q, t0) } else if (!on) { seg = q; t0 = clock } else return ready(q.song).then(() => cut(q)); return Promise.resolve() }   // resolves when the new scene is on
  function step(dt) {                                                // called for every picture; asks for the next scene just before this one ends
    if (!on) clock += dt; const end = t0 + span(seg);
    if (on && !next && ctx.currentTime > end - .35) { next = pick ? pick() : seg; if (!SONGS[next.song].buf) { ready(next.song).catch(() => {}); next = SONGS.groove.buf ? { song: 'groove', from: 0, bars: 8, name: 'mj' } : { ...seg, guest: null } } sing(next, Math.max(end, ctx.currentTime + .01)) }
    if (now() >= end) { seg = next || (pick ? pick() : seg); next = null; t0 = end; return true }
  }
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
  Object.assign(FX, {
    bats: t => { hiss(t, 'bandpass', 500, 2400, .8, .5, .5, 1.6); for (let i = 0; i < 34; i++) { const d = Math.random() * 3.4, f = 2600 + Math.random() * 2600; tone(t + d, 'sine', f, f * (1.2 + Math.random() * .5), .004, .06 + Math.random() * .07, .05); if (i < 26) hiss(t + d, 'lowpass', 900, 260, 1, .012, .30, .06) } }
  });
  return {
    start, step, cut, SONGS, set pick(f) { pick = f }, pickNow: () => pick(), preload: () => load('groove').catch(() => {}), fetch: n => on ? ready(n) : load(n), has: n => !on || !!SONGS[n].buf,
    get BEAT() { return SONGS[seg.song].beat }, get scene() { return seg }, get time() { return now() - t0 }, get beat() { return Math.max(0, now() - t0) / SONGS[seg.song].beat }, get bar() { return seg.from + this.beat / 4 }, get on() { return on }, get ctx() { return ctx }, get out() { return out },
    play(n) { if (on && FX[n]) FX[n](ctx.currentTime + .005) }, fx(n, f) { FX[n] = t => f(t, { tone, hiss }) },   // guests may bring their own sounds
    muffle(c) { if (!on || Math.abs(c - cover) < .01) return; cover = c; muf.frequency.setTargetAtTime(320 * Math.pow(20000 / 320, 1 - c), ctx.currentTime, .05) }   // jelly on the screen: the music sounds like it is under it
  }
})();
