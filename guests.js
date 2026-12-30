/* Guests: creatures that drop in and dance with him. Each one is a few files in guests/ (<id>.js how it behaves, <id>.art.js and <id>.webp its pictures) and one line in guests/list.js.
   Nothing is loaded before its turn comes, so the list can grow for ever.
   dance guests get a whole scene (list.js says with which song: club, love or kuthu); pass guests rush through in a few seconds.
   A guest file calls GUESTS.add('<id>', { start(g, w), step(g, w), back(g, w), front(g, w), sky(g, w) }).
     g   its own state: g.t seconds since it came, g.leave seconds since it was asked to go (0 while it may stay), set g.done = true when it is out of sight
     w   the stage, see stage() in mini.js. back is drawn behind him, front before him, sky on top of everything */
window.GUESTS = (() => {
  const Q = new URLSearchParams(location.search), only = Q.get('guest'), list = (window.GUESTLIST || []).filter(g => !only || g.id === only), defs = {}, art = {}, sheet = {}, wait = {}, here = [];
  const script = src => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => no(Error(src)); document.head.append(e) });
  const load = id => wait[id] ??= Promise.all([script(`guests/${id}.js`), script(`guests/${id}.art.js`).then(() => Promise.all([...Array(art[id].n).keys()].map(n => new Promise((ok, no) => { const i = (sheet[id] ??= [])[n] = new Image(); i.onload = () => i.decode().then(ok, ok); i.onerror = no; i.src = `guests/${id}${n ? '-' + n : ''}.webp` }))))]).then(() => { defs[id].ready = true }).catch(e => { console.warn('guest stayed at home', id, e); if (defs[id]) defs[id].ready = false });
  // the newest guest first, then everybody else in a new order each time round
  const line = kind => { let q = [], first = true; const all = list.filter(g => g.kind === kind).map(g => g.id); return { peek() { if (!q.length) { q = first ? all.slice(0, 1).concat(all.slice(1).sort(() => Math.random() - .5)) : all.slice().sort(() => Math.random() - .5); first = false } return q[0] }, next() { const id = this.peek(); q.shift(); return id } } };
  const lines = { pass: line('pass') }, warm = kind => { const id = lines[kind].peek(); if (id) load(id) };
  const safe = (g, f, w) => { const fn = defs[g.id][f]; if (!fn) return; const c = w.cx; c.save(); try { fn.call(defs[g.id], g, w) } catch (e) { console.error('guest ' + g.id, e); g.done = true } c.restore() };
  const o = {
    list, art(id, a) { art[id] = a }, add(id, d) { defs[id] = d }, clips: id => art[id].clips, load, ready: id => !!defs[id]?.ready, warm() { warm('pass') },
    get here() { return here }, on(kind) { return here.some(g => g.kind === kind) },
    invite(kind, w, stay) { const id = lines[kind].peek(); if (!id || o.on(kind)) return false; if (!defs[id]?.ready) { load(id); return false } lines[kind].next(); o.come(id, w, stay); setTimeout(() => warm(kind), 4000); return true },
    come(id, w, stay = 0) { const g = { id, kind: list.find(l => l.id === id)?.kind || 'dance', t: 0, leave: 0, stay, seed: Math.random() }; here.push(g); safe(g, 'start', w) },
    bye(kind) { for (const g of here) if (!kind || g.kind === kind) g.leave ||= 1e-6 },
    step(w) { for (const g of here) { g.t += w.dt; if (g.leave) g.leave += w.dt; else if (g.stay && g.t > g.stay) g.leave = 1e-6; safe(g, 'step', w); if (g.leave > 9 || g.t > 70) g.done = true } for (let i = here.length; i--;) if (here[i].done) here.splice(i, 1) },
    draw(w, layer) { for (const g of here) safe(g, layer, w) },
    // one picture of a guest, feet on (x, y); h.mid = true puts the middle of the picture there instead (for things that fly)
    sprite(cx, S, id, clip, u, x, y, h = {}) {
      const a = art[id], f = a.clips[(h.skin || '') + clip] || a.clips[clip], n = f.length, k = f[Math.min(n - 1, Math.max(0, Math.floor((h.loop === false ? Math.min(u, .999) : u - Math.floor(u)) * n)))], s = S * (h.scale ?? 1) / a.k, gx = h.mid ? a.size[0] / 2 : a.ground[0], gy = h.mid ? a.size[1] / 2 : a.ground[1];
      cx.save(); if (h.alpha !== undefined) cx.globalAlpha = h.alpha; cx.translate(x, y); if (h.rot) cx.rotate(h.rot); cx.scale((h.flip ? -1 : 1) * (h.sx ?? 1), h.sy ?? 1); cx.drawImage(sheet[id][k[0]], k[1], k[2], k[3], k[4], (k[5] - gx) * s, (k[6] - gy) * s, k[3] * s, k[4] * s); cx.restore()
    }
  };
  if (list.length) document.readyState === 'complete' ? o.warm() : addEventListener('load', () => setTimeout(o.warm, 600));
  return o
})();
