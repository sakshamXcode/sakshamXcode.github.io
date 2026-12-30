/* The live toy. He stands on the bottom edge of the browser window and dances. The menu at the top says what happens to him (SHOWS):
   mj      : just him, from side to side, to his own song. This is what every visit starts with
   friends : guests of the kind "dance" (guests.js) come with their song, and only then the mirror ball comes down
   scare   : something builds up, and then a dragon, a crocodile or a guest of the kind "pass" is there
   throw   : he picks something up and throws it at whoever is looking. A click on him does that in every show
             jelly: simulated blobs, stick to the screen, wobble, slide off slowly, the mouse can wipe them. hammer: cracks the glass, the screen goes red and buzzes
   chill   : coffee, juggling, air guitar
   mix     : all of it in random order
   Nothing here blocks the page: scrolling and links keep working underneath. */
(() => {
const D = window.MINI, PR = window.PROPS, Q = new URLSearchParams(location.search), manual = Q.has('manual');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const calmPage = () => { if (page.style.transform || page.style.left) page.style.transform = page.style.left = page.style.top = '' };
const page = document.querySelector('main'), cv = document.getElementById('toy'), cx = cv.getContext('2d'), poke = document.getElementById('poke');
const sheets = [...Array(D.n)].map(() => new Image()), props = {}; for (const k in PR) props[k] = new Image();
const VER = new URL(document.currentScript.src).search;   // ?v=4 in index.html: count it up when moves or scripts change, so nobody gets new code with old pictures
const get = (i, s) => i.src ? i.wait : (i.src = 'assets/' + s + '.webp' + VER, i.wait = new Promise(ok => { i.onload = i.onerror = ok }));   // pictures are fetched when a show needs them
const getMoves = names => Promise.all([...new Set(names.flatMap(c => D.clips[c].map(f => f[0])))].map(n => get(sheets[n], 'mini' + n))), getProps = re => Promise.all(Object.keys(PR).filter(k => re.test(k)).map(k => get(props[k], k)));
D.clips.look = D.clips.bored.slice(28, 56);          // a glance to the left, one to the right
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }, out = (t, p = 3) => 1 - Math.pow(1 - clamp(t, 0, 1), p), rnd = (a, b) => a + Math.random() * (b - a);
let W, H, dpr, S;                                   // S = size of the toy on this screen
const fit = () => { dpr = Math.min(devicePixelRatio || 1, 1.75); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; S = (+Q.get('size') || clamp(Math.min(H * .285, W * .37), 125, 270)) / 318; jelly && jelly.fit(); CLUB.fit() };

/* ------------------------------------------------------------------ jelly: metaballs on the GPU */
const NB = 60, FS = `precision highp float;uniform vec2 R;uniform float T,F;uniform vec3 B[${NB}];uniform vec3 C1,C2;
float hs(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=gl_FragCoord.xy/R.y;float f=0.;vec2 g=vec2(0.);
 for(int i=0;i<${NB};i++){vec2 d=p-B[i].xy;float r=B[i].z,q=dot(d,d)+1e-5,v=r*r/q;f+=v*v;g+=-4.*v*v*d/q;}
 float a=smoothstep(1.,1.10,f);if(f<.62){gl_FragColor=vec4(0.);return;}
 float e=exp(-.55*max(f-1.,0.)),h=1.-e;vec2 dh=.55*e*g*step(1.,f);
 vec2 s=vec2(p.x,p.y+F);float k=.004;vec2 rp=vec2(ns(s*5.+vec2(k*5.,0.))-ns(s*5.-vec2(k*5.,0.)),ns(s*5.+vec2(0.,k*5.))-ns(s*5.-vec2(0.,k*5.)))/(2.*k);
 vec2 r2=vec2(ns(s*13.+3.+vec2(k*13.,0.))-ns(s*13.+3.-vec2(k*13.,0.)),ns(s*13.+3.+vec2(0.,k*13.))-ns(s*13.+3.-vec2(0.,k*13.)))/(2.*k);
 vec3 n=normalize(vec3(-dh*.085-rp*.105*h-r2*.016*h,1.));
 vec3 rf=reflect(vec3(0.,0.,-1.),n);
 float box=smoothstep(.10,.16,rf.x+.62)*smoothstep(.10,.16,-.16-rf.x+.10)*smoothstep(.06,.12,rf.y-.26)*smoothstep(.06,.12,.80-rf.y);
 float sp=pow(max(dot(n,normalize(vec3(.38,.52,.76))),0.),90.);
 float back=max(dot(n.xy,normalize(vec2(.5,-.8))),0.);
 vec3 c=mix(C1,C2,.18+.62*h*(.55+.45*ns(s*2.3+7.)));c*=mix(.55,1.,smoothstep(0.,.30,h));c+=C1*back*.75;
 vec2 cell=floor(s*8.),u=fract(s*8.)-.5;float rr=hs(cell+.5);if(rr>.55){vec2 o=(vec2(hs(cell+1.7),hs(cell+4.1))-.5)*.6;float b=length(u-o),z=.05+.09*hs(cell+9.);c+=(smoothstep(z,z-.03,b)*.10+smoothstep(.022,0.,abs(b-z))*.16+smoothstep(.03,0.,length(u-o-vec2(-.35,.35)*z))*.5)*h;}
 float al=a*(.80+.14*h);vec3 col=c*al+vec3(1.)*(box*.62+sp*.8)*a;float sh=(1.-a)*smoothstep(.62,1.,f)*.20;
 gl_FragColor=vec4(col,max(al,min(1.,(box*.62+sp*.8)*a))+sh);}`;
const jelly = (() => {
  const c = document.getElementById('goo'), gl = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: manual }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o };
  const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(P, n), uR = U('R'), uT = U('T'), uF = U('F'), uB = U('B'), u1 = U('C1'), u2 = U('C2'), buf = new Float32Array(NB * 3);
  const COL = { red: [[1, .16, .34], [.80, .0, .13]], orange: [[1, .55, .08], [.96, .28, .0]], lime: [[.62, .96, .16], [.25, .72, .04]] };
  let bl = [], t = 0, on = false, slid = 0, last = null;
  const o = {
    get on() { return on }, get cover() { return on ? clamp(1.05 - slid, 0, 1) * Math.min(1, t * 9) : 0 }, fit() { const k = Math.min(1, 900 / Math.max(W, H)); c.width = Math.round(W * k); c.height = Math.round(H * k); gl.viewport(0, 0, c.width, c.height) },
    splat(px, py, flavour) {                         // px,py in window pixels
      const A = W / H, x0 = px / H, y0 = 1 - py / H, n = NB - 14, cols = Math.max(3, Math.round(Math.sqrt(n * A))), rows = Math.max(3, Math.floor(n / cols)); bl = []; t = 0; slid = 0; on = true; c.hidden = false;
      const cw = (A + .10) / cols, ch = 1.10 / rows, R0 = .66 * Math.sqrt(cw * ch), lane = [...Array(cols)].map(() => rnd(.55, 1.25));
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = -.05 + (i + .5 + rnd(-.24, .24)) * cw, y = -.05 + (j + .5 + rnd(-.24, .24)) * ch; bl.push({ x: x0, y: y0, tx: x, ty: y, r: R0 * rnd(.86, 1.16), d: Math.hypot(x - x0, y - y0), v: lane[i] * rnd(.88, 1.12), w: rnd(0, 6.3), wait: rnd(.75, 1.25), ox: 0, oy: 0, vx: 0, vy: 0, s: 0 }) }
      while (bl.length < NB) { const x = rnd(0, A), y = rnd(.25, 1.02); bl.push({ x: x0, y: y0, tx: x, ty: y, r: rnd(.022, .046), d: Math.hypot(x - x0, y - y0), v: rnd(.30, .62), w: rnd(0, 6.3), wait: rnd(1.6, 2.8), ox: 0, oy: 0, vx: 0, vy: 0, s: 0, small: 1 }) }
      gl.uniform3fv(u1, COL[flavour][0]); gl.uniform3fv(u2, COL[flavour][1]);
    },
    wipe(px, py, dx, dy) { if (!on) return; const x = px / H, y = 1 - py / H; for (const b of bl) { const ex = b.x - x, ey = b.y - y, q = Math.hypot(ex, ey), r = b.r + .05; if (q < r) { const k = 1 - q / r; b.vx += dx / H * 9 * k; b.vy -= dy / H * 9 * k; if (Math.abs(dx) + Math.abs(dy) > 3) b.r *= 1 - .035 * k } } },
    step(dt) {
      if (!on) return; t += dt; let left = 0;
      for (let i = 0; i < NB; i++) {
        const b = bl[i], k = t - b.d * .10, e = k <= 0 ? 0 : 1 - Math.exp(-11 * k) * Math.cos(15 * k);     // shoots outwards, overshoots, settles
        const run = ease((t - b.wait) / 1.8); b.s += dt * .235 * b.v * run * (1 + .45 * Math.sin(t * 1.7 + b.w)) * (1 + .22 * Math.max(0, t - 3));
        b.vx *= Math.exp(-3.5 * dt); b.vy *= Math.exp(-3.5 * dt); b.ox += b.vx * dt; b.oy += b.vy * dt;
        const wob = Math.exp(-1.6 * t) * .012 + .0022; b.x = lerp(b.sx ?? (b.sx = b.x), b.tx, e) + b.ox + Math.sin(t * 9 + b.w) * wob; b.y = lerp(b.sy ?? (b.sy = b.y), b.ty, e) + b.oy - b.s + Math.cos(t * 8 + b.w) * wob;
        const rr = b.r * (.35 + .65 * clamp(e, 0, 1.12)) * (b.small && t > 5 ? clamp(1 - (t - 5) / 2.5, 0, 1) : 1); buf[i * 3] = b.x; buf[i * 3 + 1] = b.y; buf[i * 3 + 2] = Math.max(1e-4, rr); if (b.y > -b.r * 1.3 && rr > .01) left++;
      }
      slid += dt * .235 * ease((t - 1) / 1.8) * (1 + .22 * Math.max(0, t - 3)); gl.uniform2f(uR, c.width, c.height); gl.uniform1f(uT, t); gl.uniform1f(uF, slid); gl.uniform3fv(uB, buf); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!left || t > 12) { on = false; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); c.hidden = true }
    }
  }; return o
})();
if (jelly) addEventListener('pointermove', e => { if (jelly.on) jelly.wipe(e.clientX, e.clientY, e.movementX || 0, e.movementY || 0) }, { passive: true });

/* ------------------------------------------------------------------ hammer: cracked glass and a red, buzzing screen */
let hit = null; const noise = document.createElement('canvas'); noise.width = 192; noise.height = 108; const nx = noise.getContext('2d'); let nT = 0;
const grain = () => { const d = nx.createImageData(192, 108); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random(); const w = v > .93; d.data[i] = w ? 255 : 90 * v; d.data[i + 1] = w ? 170 : 0; d.data[i + 2] = w ? 140 : 0; d.data[i + 3] = w ? 150 : 95 * v } nx.putImageData(d, 0, 0) };
function smash(x, y) {
  const n = 19, rays = [], a0 = rnd(0, 6.28), rad = [0, .045, .10, .19, .33, .56, .95, 1.7].map(v => v * Math.max(W, H) * .8);
  for (let i = 0; i < n; i++) { const a = a0 + (i + rnd(-.32, .32)) * 6.283 / n; rays.push(rad.map((r, j) => { const b = a + (j ? rnd(-.09, .09) / Math.sqrt(j) : 0), q = r * rnd(.88, 1.12); return [x + Math.cos(b) * q, y + Math.sin(b) * q] })) }
  const cells = []; for (let i = 0; i < n; i++) for (let j = 0; j < rad.length - 1; j++) { const p = rays[i], q = rays[(i + 1) % n], poly = j ? [p[j], p[j + 1], q[j + 1], q[j]] : [p[0], p[1], q[1]], mx = poly.reduce((s, v) => s + v[0], 0) / poly.length, my = poly.reduce((s, v) => s + v[1], 0) / poly.length; if (mx < -200 || mx > W + 200 || my < -200 || my > H + 200) continue; cells.push({ poly, mx, my, j, a: rnd(.02, j < 2 ? .42 : .17), ring: Math.random() < (j < 4 ? .85 : .5), vx: rnd(-50, 50) + (mx - x) * .12, vy: rnd(-90, 40), w: rnd(-1.6, 1.6), d: rnd(0, .35) + Math.hypot(mx - x, my - y) / Math.max(W, H) * .25 }) }
  hit = { t: 0, x, y, cells, say: ['BONK!', 'OUCH!', '404: SCREEN'][bonks++ % 3] }; grain();
}
let bonks = 0;
function drawHit(dt) {
  const h = hit; h.t += dt; const t = h.t, grow = out(t / .10, 2), FALL = 2.75, max = Math.hypot(W, H);
  // the page itself rattles
  const b = t < 1.75 ? (t < .12 ? 1.6 : 1) * Math.exp(-1.15 * t) : 0; if (b > .02) { if (CLUB.a > .02) { page.style.left = rnd(-9, 9) * b + 'px'; page.style.top = rnd(-8, 8) * b + 'px' } else page.style.transform = `translate(${rnd(-9, 9) * b}px,${rnd(-8, 8) * b}px) rotate(${rnd(-.35, .35) * b}deg)` } else calmPage();
  // red. It comes up once, breathes slowly and fades: the buzz is movement and grain, never a strobe
  const red = ease(t / .07) * (1 - ease((t - 1.65) / .7)); if (red > 0) {
    nT += dt; if (nT > (manual ? .19 : .045)) { nT = 0; grain() }
    const j = () => rnd(-5, 5) * b, g = cx.createRadialGradient(h.x, h.y, 0, h.x, h.y, max * .75), k = red * (.92 + .08 * Math.sin(t * 9)); g.addColorStop(0, `rgba(255,30,10,${.74 * k})`); g.addColorStop(.55, `rgba(232,4,10,${.86 * k})`); g.addColorStop(1, `rgba(96,0,6,${.96 * k})`);
    cx.fillStyle = g; cx.fillRect(0, 0, W, H); cx.globalAlpha = red; cx.imageSmoothingEnabled = false; cx.drawImage(noise, 0, 0, W, H); cx.imageSmoothingEnabled = true;
    cx.fillStyle = 'rgba(60,0,0,.16)'; const o = (t * 60) % 6; for (let y = -6 + o; y < H; y += 6) cx.fillRect(0, y, W, 2.4);
    for (let i = 0; i < 5; i++) { const y = ((i * .23 + t * (.35 + i * .11)) % 1) * H; cx.fillStyle = i % 2 ? 'rgba(255,120,90,.18)' : 'rgba(80,0,0,.22)'; cx.fillRect(j() * 4, y, W, 6 + i * 5) }
    // live wires: jagged lines running across the screen
    cx.lineJoin = 'miter'; for (let i = 0; i < 5; i++) { const y0 = H * (.12 + i * .2) + Math.sin(t * (3 + i) + i * 2) * H * .05, am = (10 + 26 * b) * (i % 2 ? .7 : 1.2); cx.beginPath(); for (let x = -20; x < W + 40; x += 18 + 10 * (i % 3)) cx.lineTo(x, y0 + rnd(-am, am) * (Math.random() < .12 ? 2.6 : 1)); cx.strokeStyle = 'rgba(255,60,40,.55)'; cx.lineWidth = 9; cx.stroke(); cx.strokeStyle = 'rgba(255,214,190,.95)'; cx.lineWidth = 2.4; cx.stroke() }
    cx.font = '900 100px Un'; const fs = Math.min(H * .27, W * .84 / cx.measureText(h.say).width * 100), s = t < .22 ? lerp(1.9, 1, out(t / .22)) : 1; cx.save(); cx.translate(W / 2 + j() * 1.6, H * .42 + j() * 1.6); cx.rotate(-.05); cx.scale(s, s); cx.font = `900 ${fs}px Un`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.globalAlpha = red * ease(t / .08);
    cx.lineWidth = fs * .16; cx.strokeStyle = '#17150f'; cx.strokeText(h.say, fs * .035, fs * .05); cx.strokeText(h.say, 0, 0); cx.fillStyle = 'rgba(0,240,255,.75)'; cx.fillText(h.say, -5 - 6 * b, 0); cx.fillStyle = '#fff6e2'; cx.fillText(h.say, 0, 0); cx.restore(); cx.globalAlpha = 1
  }
  // glass
  let alive = false; const R = grow * max * 1.3; cx.lineJoin = 'round';
  for (const c of h.cells) {
    const f = Math.max(0, t - FALL - c.d), dy = c.vy * f + 1500 * f * f, al = 1 - ease((f - .25) / .55); if (al <= 0 || c.my + dy > H + 400) continue; alive = true; if (Math.hypot(c.mx - h.x, c.my - h.y) > R) continue;
    cx.save(); cx.translate(c.mx + c.vx * f, c.my + dy); cx.rotate(c.w * f); cx.translate(-c.mx, -c.my); cx.globalAlpha = al; cx.beginPath(); c.poly.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath(); cx.fillStyle = `rgba(228,241,255,${c.a + .34 * ease(f * 6)})`; cx.fill();
    const P = c.poly; cx.beginPath(); if (f > 0) { P.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath() } else { cx.moveTo(P[0][0], P[0][1]); cx.lineTo(P[1][0], P[1][1]); if (c.ring) cx.lineTo(P[2][0], P[2][1]) }
    cx.strokeStyle = 'rgba(20,16,12,.55)'; cx.lineWidth = c.j < 3 ? 5 : 4; cx.stroke(); cx.strokeStyle = 'rgba(255,255,255,.95)'; cx.lineWidth = c.j < 3 ? 2.8 : 2.1; cx.translate(-1.2, -1.2); cx.stroke(); cx.restore()
  }
  if (!alive && t > FALL) { hit = null; calmPage() }
}

/* ------------------------------------------------------------------ the toy himself */
const FPS = D.fps, len = c => D.clips[c].length / FPS, G = D.ground; let me = { x: 0, dy: 0, clip: 'pop', t: 0, flip: 1, hold: null }, plan = [], dir = 1, thrown = 0, fly = null, falling = null, bubble = null, dragon = null, croc = null;
const hop = () => 104 * S;
const queue = (clip, o = {}) => plan.push({ clip: D.clips[clip] ? clip : 'pop', ...o }), say = (txt, t = 1.6) => bubble = { t: 0, txt, end: t }, gooey = () => jelly && jelly.on, busy = () => fly || hit || gooey() || dragon || croc || me.away || GUESTS.on('pass');
const ready = c => !!D.clips[c]?.every(f => sheets[f[0]].complete && sheets[f[0]].naturalWidth);
/* The shows. Each one is a chain of scenes, every scene a piece of one song. moves and props are the pictures it needs, next() gives the next scene */
const deck = make => { let d = [], last; return () => { if (!d.length) { d = make().sort(() => Math.random() - .5); if (d.length > 1 && d[0] === last) d.push(d.shift()) } return last = d.shift() } };
const one = a => a[Math.floor(Math.random() * a.length)], ids = kind => GUESTS.list.filter(g => g.kind === kind).map(g => g.id);
const nextFriend = deck(() => ids('dance')), nextFright = deck(() => ['dragon', 'croc', ...ids('pass')]), nextThrow = deck(() => ['jelly-red', 'hammer', 'jelly-lime', 'hammer', 'jelly-orange']), nextGag = deck(() => ['guitar', 'juggle', 'coffee', 'moon', 'guitar', 'juggle']);
const MJ = ['pop', 'strut', 'glide', 'kick', 'whirl', 'toe', 'lean', 'moon', 'star', 'disco'], THROW = ['pick', 'throw', 'laugh', 'oops', 'bored'], solo = (from = 0, bars = 24) => ({ name: 'mj', song: 'groove', from, bars });
const party = id => { const song = GUESTS.list.find(g => g.id === id)?.song || 'club', own = visits[id] = (visits[id] || 0) + 1; return song !== 'club' && own % 2 ? { name: song, song, from: 0, bars: song === 'groove' ? 16 : SOUND.SONGS[song].bars, guest: id } : { name: 'club', song: 'club', from: 4, bars: 20, guest: id } }, visits = {};   // every second visit to the club song
const SHOWS = {
  mj: { name: 'MJ dance', moves: MJ, next: () => solo() },
  friends: { name: 'Dance with friends', moves: [...MJ, 'twist', 'swing', 'spin', 'pump', 'lunge', 'wave', 'roof', 'kuthua', 'kuthub', 'kuthuc', 'whistle', 'duck'], songs: ['kuthu', 'club'], guests: 'dance', next: n => n % 2 ? solo(one([0, 16]), 4) : party(nextFriend()) },
  scare: { name: 'Scare him', moves: [...MJ, ...THROW, 'panic', 'climb', 'duck'], props: /^croc|^d/, songs: ['club'], guests: 'pass', next: n => ({ name: 'scare', song: 'club', ...(n ? { from: 4, bars: 8 } : { from: 6, bars: 6 }) }) },   // the build-up of the club song, and what comes is no party
  throw: { name: 'Throw things at me', moves: [...MJ, ...THROW], props: /^jelly|^hammer/, next: () => ({ ...solo(), name: 'throw' }) },
  chill: { name: 'Chill time', moves: ['twist', 'swing', 'spin', 'moon', 'guitar', 'juggle', 'coffee'], songs: ['club'], next: () => ({ name: 'chill', song: 'club', from: 24, bars: 8 }) },
  mix: { name: 'Surprise me', next: () => { const k = nextShow(), q = SHOWS[k].next(k === 'scare' ? 1 : 0); return q.song === 'groove' ? { ...q, from: one([0, 8]), bars: 8 } : q } }
}, nextShow = deck(() => ['mj', 'friends', 'scare', 'throw', 'chill']);
{ const all = ['mj', 'friends', 'scare', 'throw', 'chill'].map(k => SHOWS[k]); Object.assign(SHOWS.mix, { moves: [...new Set(all.flatMap(s => s.moves))], props: /./, songs: ['kuthu', 'club'], guests: /./ }) }
const fetchShow = k => { const s = SHOWS[k]; return Promise.all([getMoves(s.moves), s.props && getProps(s.props), ...(s.songs || []).map(n => SOUND.fetch(n)), ...GUESTS.list.filter(g => s.guests && g.kind.match(s.guests)).map(g => GUESTS.load(g.id))]).catch(() => {}) };
let show = 'mj', scenes = 0, trouble = false, phrase = [], lastMove = '', starred = false, quiet = 0;
const nextScene = SOUND.pick = () => SHOWS[show].next(scenes++);
function onScene() { trouble = starred = false; phrase = []; GUESTS.bye('dance'); const q = SOUND.scene; if (q.guest) GUESTS.load(q.guest).then(() => { if (SOUND.scene === q && GUESTS.ready(q.guest)) GUESTS.come(q.guest, stage) }) }
const cutTo = q => SOUND.cut(q).then(() => { if (!me.dy && !(cur && /panic|climb/.test(cur.clip)) && !plan.some(p => p.up)) { plan = []; cur = null; me.hold = null } onScene() });   // whatever he was doing stops, only the crocodile finishes its bite
function choose(k) {
  show = k; scenes = 0; quiet = clock - 1.5; GUESTS.bye(); label(); if (k === 'friends' && ready('whistle')) { plan = plan.filter(p => p.up); queue('whistle') }
  const slow = setTimeout(() => show === k && say('one moment…', 1.6), 600); return fetchShow(k).then(() => { clearTimeout(slow); return show === k && cutTo(nextScene()) })
}
function prank(n) {
  thrown++; if (n === 'croc') { if (!ready('climb')) return; queue('panic', { croc: 1, dur: 2.9 }); queue('climb', { up: 1 }); return }
  if (n === 'dragon') { if (ready('duck') && !GUESTS.on('pass')) callDragon(); return }
  if (GUESTS.list.some(g => g.id === n)) { if (GUESTS.ready(n)) GUESTS.come(n, stage); return }
  queue('pick', { grab: n }); queue('throw'); for (let i = 0; i < 4; i++) queue(n === 'hammer' ? 'oops' : 'laugh')
}
function think() {                                                   // what next?
  const q = SOUND.scene, m = 95 * S; if (me.away) return queue('pop');
  if (want) { want = false; prank(click || nextThrow()); click = ''; if (plan.length) return }
  ({ club, scare, kuthu, chill, throw: pitch }[q.name] || mj)(m, SOUND.beat, q)
}
/* his own dance. Figures of four bars, eight moves of two beats each. s = the direction he sets off in, k = less way on narrow windows */
const WAY = 162, FIG = {
  verse: [['pop', 'pop', 'strut+', 'strut+', 'glide+', 'glide+', 'whirl', 'toe+'], ['strut+', 'strut+', 'kick+', 'pop', 'moon-', 'moon-', 'moon-', 'whirl'], ['pop', 'kick+', 'pop', 'kick-', 'glide+', 'glide+', 'glide+', 'toe+'], ['strut+', 'strut+', 'strut+', 'whirl', 'pop', 'moon-', 'moon-', 'toe-']],
  chorus: [['star', 'kick+', 'kick-', 'whirl', 'moon+', 'moon+', 'moon+', 'toe+'], ['whirl', 'disco+', 'glide+', 'glide+', 'kick+', 'disco-', 'glide-', 'glide-'], ['star', 'disco+', 'moon-', 'moon-', 'whirl', 'kick-', 'pop', 'toe-']],
  stop: [['lean+4', 'pop', 'lean-4', 'pop', 'whirl'], ['pop', 'pop', 'lean+4', 'whirl', 'toe+', 'kick+', 'pop']]
}, lastFig = {}, step = m => ({ strut: WAY, glide: 150, moon: 198 }[m.replace(/\W.*/, '')] || 0) * (m.includes('-') ? -1 : m.includes('+') ? 1 : 0), beats = m => m.includes('4') ? 4 : 2;
function mj(m, beat, q) {
  if (!phrase.length) {
    const bar = SOUND.bar % 24, kind = q.name === 'scare' || bar < 7.9 ? 'verse' : bar > 15.9 && bar < 19.9 ? 'stop' : 'chorus', free = [me.x - m, W - m - me.x], left = 16 - Math.round(beat / 2) * 2 % 16; let best = null;
    for (const fig of [...FIG[kind].filter(f => f !== lastFig[kind]).sort(() => Math.random() - .5), ['strut+', 'strut+', 'pop', 'kick+', 'glide+', 'pop', 'whirl', 'toe+']]) for (const s of [1, -1]) {   // the first figure that fits between here and the edges of the window, towards the emptier side
      const f = fig.slice(); while (f.length > 1 && f.reduce((a, c) => a + beats(c), 0) > left) f.shift();   // after an interruption he joins in where the music is
      let x = 0, lo = 0, hi = 0; for (const c of f) { x += step(c) * s * S; lo = Math.min(lo, x); hi = Math.max(hi, x) } const k = clamp(Math.min(1, lo ? free[0] / -lo : 1, hi ? free[1] / hi : 1), 0, 1), v = Math.min(k, .8) + (x * (free[1] - free[0]) > 0 ? .1 : 0);
      if (!best || v > best.v + 1e-6) best = { v, k, s, f, fig }
    }
    lastFig[kind] = best.fig; phrase = best.f.map(c => [c, best.s, best.k])
  }
  const [c, s, k] = phrase.shift(), n = c.replace(/\W.*/, ''), d = (c.includes('-') ? -1 : 1) * s, way = step(c) * s * k * S;
  if (n === 'moon') queue('moon', { flip: -d, slide: way / len('moon') }); else queue(n, { flip: d, slide: way, even: true, ...(beats(c) > 2 ? { dur: 2 } : {}) })
}
function scare(m, beat, q) {                                         // he feels it coming
  const bar = SOUND.bar; if (bar > 7.9 && !trouble && !busy()) { trouble = true; prank(nextFright()); if (plan.length) return }
  if (bar > 6.4 && bar < 7.4) return queue('look'); if (trouble && !busy() && Math.random() < .5) return queue('oops'); mj(m, beat, q)
}
function pitch(m, beat, q) { if (!busy() && clock - quiet > 3) return prank(nextThrow()); mj(m, beat, q) }
const walkTo = (x, beats) => { const n = Math.max(1, Math.round(beats / 2)), step = clamp((x - me.x) / 2 / n, -hop() * 1.6, hop() * 1.6); queue(steps++ % 2 ? 'twist' : 'swing', { hops: 1, step }) };
function chill(m, beat, q) {
  if (steps++ % 3 < 1) return stroll(m); const g = nextGag(), left = q.bars * 4 - beat;
  if (g === 'coffee') return left > 9 ? queue('coffee') : stroll(m); if (g === 'moon') { if (me.x < W / 2) return stroll(m); queue('moon', { slide: -330 * S }); return queue('spin') }
  const f = Math.random() < .5 ? 1 : -1; for (let i = 0; i < (g === 'juggle' ? 4 : 2); i++) queue(g, { flip: g === 'juggle' ? 1 : f })
}
function stroll(m) {                                                 // across the window and moonwalk back
  if (dir > 0) { if (me.x + 4 * hop() > W - m) { dir = -1; queue('spin'); return } const c = Math.floor(steps++ / 2) % 2 ? 'swing' : 'twist'; queue(c, { hops: 1 }) }
  else { if (me.x < m + 60 * S) { dir = 1; queue('spin'); return } queue('moon', { slide: -330 * S }) }
}
function phrases(moves, wide) {                                      // the same step to the left, to the right, back, and something to finish
  if (!phrase.length) { let k; do k = one(moves); while (k === lastMove); lastMove = k; const s = me.x > W / 2 ? -1 : 1; phrase = [[k, 1, s], [k, -1, s], [k, 1, -s], [Math.random() < .5 ? 'spin' : k, -1, 0]] }
  const [c, flip, s] = phrase.shift(); queue(c, c === 'twist' || c === 'swing' ? { hops: 1, step: s * hop() } : { flip, slide: s * Math.min(70 * S, W * wide) })
}
function club(m, beat, q) {
  const bar = SOUND.bar; if (bar < 7.9) return bar > 6.9 ? queue('roof') : walkTo(W / 2, (7 - bar) * 4);
  if (!starred) { starred = true; phrase = []; return queue('star') } phrases(['pump', 'disco', 'lunge', 'wave', 'roof', 'twist', 'swing'], .06)
}
function kuthu(m, beat, q) {
  if (beat < 7.5) return Math.abs(me.x - W / 2) > 30 * S && beat < 6 ? walkTo(W / 2, 6 - beat) : queue('whistle');
  if (beat > q.bars * 4 - 2.6) return queue('star'); phrases(['kuthua', 'kuthub', 'kuthuc', 'kuthua', 'kuthub', 'kuthuc', 'pump'], .05)
}
let click = '';
let steps = 0, want = false, cur = null;
function advance(dt) {
  if (!cur) {
    if (!plan.length) think(); if (!plan.length) queue('pop'); cur = plan.shift(); me.clip = cur.clip; me.t = 0; me.flip = cur.flip || 1; me.dy = 0; cur.x0 = me.x; if (cur.croc) croc = { t: 0, x: me.x }; if (cur.up) SOUND.play('hup'); cur.rate = 1;
    const n = SOUND.time, l = cur.dur || len(cur.clip), B = SOUND.BEAT * 2; let e = Math.round((n + l) / B) * B; if (e - n < l * .62) e += B; cur.rate = l / (e - n)   // every move ends exactly on a beat, so his feet land in time
  }
  me.t += dt * cur.rate; const T = me.t, L = cur.dur || len(cur.clip); me.u = T / L;
  if (cur.hops) { const h = .4, i = Math.min(1, Math.floor(T / h)), u = clamp(T / h - i, 0, 1); me.x = cur.x0 + (cur.step ?? hop()) * (i + ease((u - .35) / .65)) }
  if (cur.slide) me.x = cur.x0 + (cur.clip === 'moon' ? cur.slide * Math.min(T, L) : cur.slide * (cur.even ? Math.min(1, T / L) : ease(T / L)));
  if (cur.grab && T > .36) me.hold = cur.grab;
  if (cur.croc) me.dy = T < .95 ? 0 : 420 * S * Math.pow(clamp((T - .95) / .62, 0, 1), 1.7);
  if (cur.clip === 'throw' && T > .50 && me.hold) { const [hx, hy] = hand(); launch(me.hold, hx, hy); me.hold = null }
  if (T >= L - 1e-6) { if (cur.hops) me.x = cur.x0 + 2 * (cur.step ?? hop()); if (cur.slide) me.x = cur.x0 + cur.slide * (cur.clip === 'moon' ? L : 1); if (cur.up) say('phew.', 1.5); cur = null }
}
/* the crocodile: up from under the window, one bite, and down again with him */
const CU = 122, sparks = [];
function drawCroc(dt) {
  const c = croc; c.t += dt * (cur && cur.croc ? cur.rate : 1); const T = c.t; if (T > 2.9) { croc = null; return }
  const rise = out(T / .42, 2.4), y = H + 300 * S * (1 - rise) + 26 * S + me.dy, open = T < .42 ? 6 : T < .56 ? Math.round(lerp(6, 1, (T - .42) / .14)) : 1 + (T < .95 && Math.sin(T * 40) > .3 ? 1 : 0), shake = T > .5 && T < .95 ? Math.sin(T * 55) * 7 * S : 0;
  if (!c.bit && T > .52) { c.bit = 1; SOUND.play('chomp'); for (let i = 0; i < 10; i++) sparks.push({ k: 'bit', x: c.x + rnd(-70, 70) * S, y: H - rnd(60, 150) * S, vx: rnd(-260, 260) * S, vy: rnd(-520, -160) * S, g: 1300 * S, r: rnd(3, 7) * S, t: 0, d: .8 }) }
  if (!c.glub && T > 1.15) { c.glub = 1; SOUND.play('glub') } if (T > 1.3 && T < 2.5 && Math.random() < dt * 26) sparks.push({ k: 'bub', x: c.x + rnd(-70, 70) * S, y: H + 10, vx: rnd(-14, 14), vy: rnd(-190, -90) * S, g: 0, r: rnd(5, 17) * S, t: 0, d: rnd(.7, 1.3) });
  prop('croc-' + open, c.x + shake, y, CU * 3.94 * S, shake * .004)
}
/* the dragon: a head and a chain of rings that follow the same wavy path, lowest right above him */
const DU = 118, RINGS = 32, GAP = .60, ringK = i => lerp(1.04, .44, Math.pow(i / RINGS, 1.5)) * (i ? 1 : .96), OFF = [.35]; for (let i = 1; i <= RINGS; i++) OFF[i] = OFF[i - 1] + GAP * (ringK(i - 1) + ringK(i)) / 2;   // smaller rings sit closer together
function callDragon() { const right = me.x > W * .5; dragon = { t: 0, right, v: Math.max(W * .42, 560 * S), a: Math.min(H * rnd(.10, .14), W * .15), w: 0, h: 0, x: -1.6 * DU * S, max: (OFF[RINGS] + 3) * DU * S }; dragon.w = Math.max(rnd(.85, 1.1) * W * .62, dragon.a * 9); SOUND.play('roar') }
function drawDragon(dt) {
  const d = dragon, U = DU * S; d.t += dt; d.x += d.v * dt; const mx = d.right ? W - me.x : me.x; if (!d.ducked && d.x > mx - d.v * 1.05) { d.ducked = 1; d.m = mx; if (!croc && !(cur && /panic|climb|throw/.test(cur.clip))) { plan = [{ clip: 'duck', dur: 3.25 }]; cur = null; me.hold = null } }
  if (d.m === undefined) d.g = mx; const low = H - 330 * S - 58 * S, Y = x => low - d.a + d.a * Math.cos((x - (d.m ?? d.g)) / d.w * 6.283) + Math.sin(x / 90 + d.t * 3) * 3 * S;
  if (d.x - d.max > W) { dragon = null; say('was that a dragon?', 2); return }
  cx.save(); if (d.right) { cx.translate(W, 0); cx.scale(-1, 1) }
  const chain = []; for (let i = 0, x = d.x; i <= RINGS; i++) { const st = (OFF[i] - (i ? OFF[i - 1] : 0)) * U, a = Math.atan2(Y(x) - Y(x - st), st); x -= st * Math.cos(a); chain.push([x, Y(x), Math.atan2(Y(x + 9) - Y(x - 9), 18)]) } const at2 = i => chain[i];   // measured along the curve, so the rings never drift apart
  for (let i = RINGS; i >= 0; i--) { const [x, y, r] = at2(i); if (x < -2 * U || x > W + 2 * U) continue; const z = 3.36 * U * ringK(i); if (i === RINGS) prop('dtail', x, y, z, r, 1, 1, .72, .5); else prop(i === 4 || i === 17 ? 'dleg' : 'dseg', x, y, z, r, 1, 1, .5, .515) }
  const hx = d.x, hy = Y(hx), hr = Math.atan2(Y(hx + 14) - Y(hx - 14), 28), near = Math.abs(hx - mx) < 300 * S, m = near ? 2 : Math.sin(d.t * 5) > .2 ? 1 : 0; prop('dhead-' + m, hx, hy, 3.36 * U * 1.06, hr, 1, 1, .40, .53); cx.restore();
  if (Math.random() < dt * 34) { const j = rnd(0, RINGS) | 0, [x, y] = at2(j); sparks.push({ k: 'star', x: d.right ? W - x : x, y: y + rnd(-40, 60) * S, vx: rnd(-30, 30), vy: rnd(10, 70), g: 40, r: rnd(4, 11) * S + 2, t: 0, d: rnd(.6, 1.2) }) }
}
function drawSparks(dt) {
  for (let i = sparks.length; i--;) {
    const p = sparks[i]; p.t += dt; if (p.t > p.d) { sparks.splice(i, 1); continue } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const u = p.t / p.d; cx.globalAlpha = Math.min(1, 2.4 * (1 - u));
    if (p.k === 'bub') { cx.beginPath(); cx.arc(p.x + Math.sin(p.t * 9 + p.r) * 4, p.y, p.r, 0, 7); cx.fillStyle = 'rgba(150,215,240,.55)'; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = '#17150f'; cx.stroke(); cx.beginPath(); cx.arc(p.x - p.r * .35 + Math.sin(p.t * 9 + p.r) * 4, p.y - p.r * .35, p.r * .22, 0, 7); cx.fillStyle = '#fff'; cx.fill() }
    else if (p.k === 'heart') { const r = p.r * Math.min(1, u * 5); cx.save(); cx.translate(p.x + Math.sin(p.t * 3 + p.r) * 8, p.y); cx.rotate(Math.sin(p.t * 2.4 + p.r) * .25); cx.beginPath(); cx.moveTo(0, r * .95); cx.bezierCurveTo(-r * 1.7, -r * .25, -r * .75, -r * 1.25, 0, -r * .45); cx.bezierCurveTo(r * .75, -r * 1.25, r * 1.7, -r * .25, 0, r * .95); cx.fillStyle = p.c || '#ff3d74'; cx.fill(); cx.lineWidth = Math.max(1.5, r * .14); cx.strokeStyle = '#fff'; cx.stroke(); cx.restore() }
    else if (p.k === 'petal') { cx.save(); cx.translate(p.x + Math.sin(p.t * 2.2 + p.r) * 18, p.y); cx.rotate(p.t * 2 + p.r); cx.scale(1, .35 + .65 * Math.abs(Math.cos(p.t * 3.1 + p.r))); cx.beginPath(); cx.ellipse(0, 0, p.r, p.r * .62, 0, 0, 7); cx.fillStyle = p.c || '#ff9d1c'; cx.fill(); cx.restore() }
    else if (p.k === 'bit') { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.t * 9 + p.r); cx.fillStyle = '#2f55a8'; cx.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); cx.restore() }
    else { const r = p.r * Math.sin(Math.PI * Math.min(1, u * 1.1 + .1)); cx.beginPath(); for (let k = 0; k < 8; k++) { const q = k % 2 ? r * .28 : r, a = k * .7854; cx.lineTo(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q) } cx.closePath(); cx.fillStyle = '#ffd34d'; cx.fill() }
  } cx.globalAlpha = 1
}
const at = (x, y) => [me.x + (x - G[0]) * S, H - 3 + me.dy + (y - G[1]) * S];
const frameNo = () => { const n = D.clips[me.clip].length; let t = me.t; if (me.clip === 'panic') return Math.floor(t * FPS) % n; if (me.clip === 'duck' && t > 1.1) t = t < 2.4 ? 1.1 + (t - 1.1) % .65 : t - .65; if (me.clip === 'lean' && cur?.dur) t = t < .5 ? t : t < cur.dur - .5 ? .5 : t - cur.dur + 1; return Math.min(n - 1, Math.floor(t * FPS)) };
const hand = () => { const h = D.hands[me.clip][frameNo()]; return at(h[0], h[1]) };
function prop(n, x, y, size, rot, sx = 1, sy = 1, gx = .5, gy = .5, a = 1) { const i = props[n], b = PR[n]; if (!i.complete || !i.naturalWidth) return; cx.save(); cx.globalAlpha = a; cx.translate(x, y); cx.rotate(rot); cx.scale(sx, sy); cx.drawImage(i, (b[0] - gx) * size, (b[1] - gy) * size, b[2] * size, b[3] * size); cx.restore() }
function drawHeld(T) {
  const [hx, hy] = hand(); if (me.hold === 'hammer') { const r = me.clip === 'pick' ? lerp(1.5, .15, ease((T - .4) / .35)) : T < .4 ? lerp(.15, -.75, out(T / .34)) : lerp(-.75, .5, (T - .4) / .12); prop('hammer-side', hx, hy, 330 * S, r, 1, 1, .5, .655) } else { const w = Math.sin(performance.now() / 45) * .05; prop(me.hold, hx, hy - 16 * S, 190 * S, 0, 1 + w, 1 - w, .5, .66) }
}
/* what a guest may see and use. past(s): what he was doing s seconds ago */
const HIST = [], litAt = []; let clock = 0;
const stage = {
  get cx() { return cx }, get W() { return W }, get H() { return H }, get S() { return S }, get me() { return me }, get floor() { return H - 3 }, get beat() { return SOUND.beat }, get beats() { return SOUND.scene.bars * 4 }, get club() { return CLUB.a || 0 }, dt: 0, sparks,
  past(s) { for (let i = HIST.length; i--;) if (HIST[i].t <= clock - s) return HIST[i]; return HIST[0] }, say, sound: n => SOUND.play(n), clamp, lerp, ease, rnd,
  get scene() { return SOUND.scene }, take(on) { me.away = on; if (on) { plan = []; cur = null; me.hold = null; bubble = null } },   // take(true): the guest draws him too, for dances where they touch
  duck(d = 3) { if (!me.away && !croc && !(cur && /panic|climb|throw/.test(cur.clip))) { plan = [{ clip: 'duck', dur: d }]; cur = null; me.hold = null } },
  lit(x) { litAt.push(x) }, sprite: (id, clip, u, x, y, h) => GUESTS.sprite(cx, S, id, clip, u, x, y, h),
  shadow(x, up = 0, k = 1) { cx.save(); cx.translate(x, H - 5); cx.scale(k, .13 * k); const g = cx.createRadialGradient(0, 0, 0, 0, 0, 105 * S), a = .5 - .28 * clamp(up / 60, 0, 1); g.addColorStop(0, `rgba(40,24,0,${a})`); g.addColorStop(1, 'rgba(40,24,0,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 105 * S, 0, 7); cx.fill(); cx.restore() }
};
function clubLight() {                                               // red, green and blue light from both sides on everybody who dances
  const lit = CLUB.a || 0; if (lit < .02) return; const h = SOUND.beat / 2, q = h - Math.floor(h), c3 = LOOK[SOUND.scene.name]?.c || LOOK.club.c, mixc = i => c3[(Math.floor(h) + i) % 3].map((v, k) => Math.round(lerp(v, c3[(Math.floor(h) + i + 1) % 3][k], ease(q * 2.2)))), xs = [me.x, ...litAt].sort((a, b) => a - b), r = Math.min(95 * S, ...xs.slice(1).map((x, i) => Math.max(30 * S, (x - xs[i]) / 2)));
  cx.save(); cx.globalCompositeOperation = 'source-atop'; const g = cx.createLinearGradient(0, 0, W, 0), at = (x, c) => g.addColorStop(clamp(x / W, 0, 1), c); xs.forEach((x, i) => { at(x - r, `rgba(${mixc(i)},${.42 * lit})`); at(x - r * .16, `rgba(10,8,30,${.12 * lit})`); at(x + r, `rgba(${mixc(i + 1)},${.42 * lit})`) }); cx.fillStyle = g; cx.fillRect(0, H - 480 * S, W, 480 * S); cx.restore()
}
function drawToy(dt) {
  if (!ready(me.clip)) me.clip = 'pop'; if (!ready(me.clip)) return; const f = D.clips[me.clip][frameNo()], [x, y] = at(f[5], f[6]), s = sheets[f[0]], T = me.t;
  const lift = clamp((G[1] - f[6] - f[4]) / 60, 0, 1); cx.save(); cx.globalAlpha = me.away || me.dy || me.clip === 'climb' && T < 2.3 ? 0 : 1; cx.translate(me.x, H - 5); cx.scale(1, .13); const sg = cx.createRadialGradient(0, 0, 0, 0, 0, 105 * S); sg.addColorStop(0, `rgba(40,24,0,${.5 - .28 * lift})`); sg.addColorStop(1, 'rgba(40,24,0,0)'); cx.fillStyle = sg; cx.beginPath(); cx.arc(0, 0, 105 * S, 0, 7); cx.fill(); cx.restore();
  const cocked = me.hold && me.clip === 'throw' && T > .10 && T < .42; if (cocked) drawHeld(T);
  GUESTS.draw(stage, 'back'); if (s.complete && !me.away) { cx.save(); if (me.flip < 0) { cx.translate(2 * me.x, 0); cx.scale(-1, 1) } cx.drawImage(s, f[1], f[2], f[3], f[4], x, y, f[3] * S, f[4] * S); cx.restore() }
  GUESTS.draw(stage, 'front'); clubLight();
  if (me.hold && !cocked) drawHeld(T);
  if (bubble) { const b = bubble; b.t += dt; const t = b.t, txt = b.txt ? (t < .1 ? '' : b.txt) : t < .5 ? '' : t < 1.4 ? 'so bored…' : t < 3.05 ? '. . .'.slice(0, 1 + 2 * (Math.floor(t * 3) % 3)) : '!'; if (t > (b.end || 4)) bubble = null; else if (txt) { const fs = clamp(30 * S, 17, 24), tw = 84 * S; let py = H - 326 * S; cx.font = `700 ${txt === '!' ? fs * 1.6 : fs}px Sg`; const w = Math.max(fs * 2.4, cx.measureText(txt).width + fs * 1.5), h = fs * 2.1, room = [me.x - tw - w - 8, W - me.x - tw - w - 8], side = room[1] > 0 && me.x < W * .62 || room[1] >= room[0] ? 1 : -1, px = clamp(side > 0 ? me.x + tw : me.x - tw - w, 8, Math.max(8, W - w - 8)), q = side > 0 ? px : px + w; if (Math.max(...room) < 0) py -= 44 * S;   // no room beside him: a little higher, above his head
    cx.fillStyle = '#17150f'; cx.beginPath(); cx.roundRect(px - 3, py - h / 2 - 3, w + 6, h + 6, h / 2); cx.fill(); cx.beginPath(); cx.arc(q - 2 * side, py + h * .62, 8 * S + 3, 0, 7); cx.arc(q - 14 * S * side, py + h * .95, 5 * S + 3, 0, 7); cx.fill(); cx.fillStyle = txt === '!' ? '#ffd34d' : '#fff'; cx.beginPath(); cx.roundRect(px, py - h / 2, w, h, h / 2); cx.fill(); cx.beginPath(); cx.arc(q - 2 * side, py + h * .62, 8 * S, 0, 7); cx.fill(); cx.beginPath(); cx.arc(q - 14 * S * side, py + h * .95, 5 * S, 0, 7); cx.fill(); cx.fillStyle = '#17150f'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(txt, px + w / 2, py + 1) } }
}
function launch(n, x, y) { SOUND.play('throw'); fly = { n, t: 0, x, y, tx: W * rnd(.44, .56), ty: H * rnd(.38, .46), d: n === 'hammer' ? .66 : .56, s0: (n === 'hammer' ? 330 : 190) * S, s1: n === 'hammer' ? Math.max(W * .75, H) * 2.1 : Math.max(W * .62, H * .9) * 1.45 } }
function drawFly(dt) {
  const f = fly; f.t += dt; const one = (u, a) => { u = clamp(u, 0, 1); const sz = f.s0 * Math.pow(f.s1 / f.s0, Math.pow(u, 1.55)), w = (sz - f.s0) / (f.s1 - f.s0), k = .45 * u + .55 * w, x = lerp(f.x, f.tx, k), y = lerp(f.y, f.ty, k) - Math.sin(Math.PI * Math.min(1, u * 1.15)) * H * .20 * (1 - w); if (f.n === 'hammer') { const i = Math.floor(lerp(-23, 1.99, u)); prop('hammer-' + String(((i % 12) + 12) % 12).padStart(2, '0'), x, y, sz, 0, 1, 1, .5, u > .9 ? .36 : .5, a) } else { const q = Math.sin(f.t * 38) * .10; prop(f.n, x, y, sz, u * 5.4, 1 + q, 1 - q, .5, .52, a) } };
  const u = f.t / f.d; if (u > .25) one(u - .055, .28); one(u, 1);
  if (u >= 1) { fly = null; SOUND.play(f.n === 'hammer' ? 'smash' : 'splat'); if (f.n === 'hammer') { smash(f.tx, f.ty); falling = { t: 0, x: f.tx, y: f.ty, s: Math.min(W, H) * 1.5 } } else jelly ? jelly.splat(f.tx, f.ty, f.n.slice(6)) : 0 }
}
function drawFalling(dt) { const f = falling; f.t += dt; const t = f.t, y = f.y - 260 * t + 1500 * t * t, s = f.s * (1 - .35 * Math.min(1, t)); if (y - s * .4 > H) { falling = null; return } prop('hammer-side', f.x + 210 * t, y, s, t * 2.4) }

/* ------------------------------------------------------------------ run */
fit(); addEventListener('resize', fit); me.x = Math.min(W * .16, 260); let lastT = 0;
/* the light belongs to the friends: three colours, and how fast the beams move. Without a friend there is no mirror ball and the page stays bright */
const LOOK = { club: { c: [[255, 30, 50], [30, 240, 90], [50, 90, 255]], v: 1 }, kuthu: { c: [[255, 150, 10], [255, 40, 110], [40, 220, 110]], v: 1.3 }, groove: { c: [[255, 190, 40], [230, 50, 200], [40, 120, 255]], v: .8 } };
let night = false; function lights(dt) {                             // when the drop comes, the mirror ball is already down
  const q = SOUND.scene, b = SOUND.beat, left = q.bars * 4 - b, bar = SOUND.bar; let a = 0, ball = 0;
  if (q.guest && !calm) { if (q.name === 'club') { ball = bar > 6 && left > .5 ? 1 : 0; a = left < .8 ? 0 : bar >= 8 ? 1 : bar > 6 && bar < 7.75 ? .30 * (bar - 6) / 1.75 : 0 } else { ball = left > 2 ? 1 : 0; a = b > 3 && left > 1.5 ? 1 : 0 } }
  CLUB.draw(dt, a, ball, b, me.x, LOOK[q.name] || LOOK.club); const n = CLUB.a > .45; if (n !== night) document.documentElement.classList.toggle('night', night = n)   // the text turns white while it is dark
}
function tick(dt) {
  dt = Math.min(dt, .05); if (window.ASKING && ASKING()) return; const live = !calm || SOUND.on || show !== 'mj'; if (busy()) quiet = clock; if (live && SOUND.step(dt)) onScene(); if (live || want || cur && /pick|throw|panic|climb|duck/.test(cur.clip) || fly || dragon) advance(dt); else { me.clip = 'bored'; me.t = 0 }
  me.x = clamp(me.x, 40 * S, W - 40 * S); cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); lights(dt); clock += dt; stage.dt = dt; litAt.length = 0; HIST.push({ t: clock, x: me.x, clip: me.clip, u: me.u || 0, flip: me.flip }); if (HIST.length > 120) HIST.shift(); GUESTS.step(stage); drawToy(dt); GUESTS.draw(stage, 'sky'); if (dragon) drawDragon(dt); if (croc) drawCroc(dt); if (sparks.length) drawSparks(dt); if (fly) drawFly(dt); if (hit) drawHit(dt); if (falling) drawFalling(dt); if (jelly) { jelly.step(dt); SOUND.muffle(jelly.cover) }
  poke.style.transform = `translate(${me.x - 62 * S}px,${H - 300 * S + me.dy}px)`; poke.style.width = 124 * S + 'px'; poke.style.height = 296 * S + 'px'
}
if (!manual) requestAnimationFrame(function f(t) { tick((t - lastT) / 1000); lastT = t; requestAnimationFrame(f) });
/* the menu at the top */
const pickBtn = document.getElementById('show'), menu = document.getElementById('shows'), items = [...menu.querySelectorAll('button')];
function label() { pickBtn.querySelector('b').textContent = SHOWS[show].name; pickBtn.querySelector('i').className = 'pic ' + show; items.forEach(b => b.setAttribute('aria-checked', b.value === show)) } label();
const open = on => { if (on === !menu.hidden) return; menu.hidden = !on; pickBtn.setAttribute('aria-expanded', on); if (on) { (items.find(b => b.value === show) || items[0]).focus({ preventScroll: true }) } };
pickBtn.onclick = () => open(menu.hidden); items.forEach(b => { b.onpointerenter = b.onfocus = () => fetchShow(b.value); b.onclick = () => { open(false); pickBtn.focus({ preventScroll: true }); choose(b.value) } });                      // what somebody points at is already on its way
menu.onkeydown = e => { const i = items.indexOf(document.activeElement), n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 }[e.key]; if (n !== undefined) { e.preventDefault(); items.at(n % items.length).focus() } else if (e.key === 'Escape') { open(false); pickBtn.focus() } else if (e.key === 'Tab') open(false) };
addEventListener('pointerdown', e => { if (!menu.hidden && !e.target.closest('#shows,#show')) open(false) });
const provoke = () => { if (!me.away && !GUESTS.on('pass') && ready('throw') && !fly && !hit && !dragon && !croc && !(cur && /pick|throw|panic|climb|duck/.test(cur.clip)) && !plan.some(p => p.grab || p.croc)) { want = true; plan = []; bubble = null; if (cur && /laugh|oops|bored|look|lean|guitar|juggle|coffee/.test(cur.clip)) cur = null } };
poke.onclick = e => { const a = e && e.clientX && document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest('a,main button')).find(Boolean); a ? a.click() : provoke() };
const script = (x, list) => { me.x = x; cur = null; want = false; plan = list.map(o => typeof o === 'string' ? { clip: o } : o) };
getMoves(MJ); addEventListener('load', () => setTimeout(() => { getMoves(THROW); getProps(SHOWS.throw.props) }, 300));   // first his dance, then what a click on him needs
window.TOY = { tick, SHOWS, choose, fetchShow, prank(n) { return fetchShow('mix').then(() => { plan = []; cur = null; prank(n) }) }, hello(music) { cur = null; scenes = 0; SOUND.cut(nextScene()); onScene(); plan = music ? [{ clip: 'whirl' }, { clip: 'toe' }] : [{ clip: 'bored', dur: 1.3 }]; if (!music) setTimeout(() => say('fine.', 1.8), 60); const g = Q.get('guest'), k = Q.get('show'); if (g) this.play(g); else if (SHOWS[k]) choose(k) },
  /* play('frogs'), play('bats'): this guest now. ?guest=<id> does the same when the page opens, ?show=<name> opens with another show */
  /* react('yes'|'no'|'strike', 'words'): the scenes of the page (play.js) tell him what the visitor just did */
  react(k, txt) { if (txt) say(txt, 1.8); const c = { yes: 'star', no: 'oops', strike: 'kick' }[k]; if (!c || calm && !SOUND.on || !ready(c) || busy() || me.hold || cur && /pick|throw|panic|climb|duck/.test(cur.clip) || plan.some(p => p.grab || p.croc || p.up)) return; phrase = []; plan = [{ clip: c, flip: me.flip }]; cur = null; bubble = txt ? bubble : null },
  play(id) { const g = GUESTS.list.find(g => g.id === id); if (!g) return Promise.reject(Error('no guest ' + id)); show = g.kind === 'pass' ? 'scare' : 'friends'; scenes = 1; label(); return Promise.all([fetchShow(show), GUESTS.load(id)]).then(() => cutTo(g.kind === 'pass' ? { name: 'scare', song: 'club', from: 8, bars: 4 } : party(id))).then(() => { if (g.kind === 'pass') { trouble = true; setTimeout(() => GUESTS.come(id, stage), 900) } }) }, get clipId() { return cur }, script, get S() { return S }, get left() { return plan.length + (cur ? 1 : 0) }, smash, jelly, stage, get state() { return { show, scene: SOUND.scene.name, beat: +SOUND.beat.toFixed(1), away: !!me.away, guests: GUESTS.here.map(g => g.id).join(), x: Math.round(me.x), clip: me.clip, hold: me.hold, fly: !!fly, croc: !!croc, dragon: !!dragon, y: Math.round(me.dy), light: +(CLUB.a || 0).toFixed(2), hit: hit && +hit.t.toFixed(2), goo: !!(jelly && jelly.on), thrown } }, throwNow(n) { click = { jelly: 'jelly-red' }[n] || n || ''; provoke() } };
})();
