# sakshamxcode.github.io

My page, with a 3D toy of me living on the bottom edge of your browser window. He begs for music, dances to it, gets bored and throws things at your screen. Friends drop in to dance with him, and no two visits are the same.

**See it (sound on):** https://sakshamxcode.github.io

- **Music:** three original songs, written in Python for this page: club, a slow dance, and kuthu, the street drums of South India. He follows them bar by bar, so every move ends on a beat.
- **Guests:** a girl robot who asks him for a slow dance, his friends the frogs who dance kuthu with him in lungis and shades, and a swarm of bats. The list keeps growing.
- **In between** he strolls, juggles jelly, plays air guitar and pulls himself a filter coffee. The order is random and he never stands still.
- **Club:** when the beat drops, a mirror ball comes down and fills the page with red, green and blue light. It sweeps and never strobes, and the text turns white so you can keep reading.
- **Jelly** covers the screen, sticks and slides off. It is a WebGL shader with 60 simulated blobs, and the mouse can push them.
- **Hammer** cracks the glass and turns the screen red.
- **Crocodile** drags him under the window. He climbs back up. **Dragon** flies over his head.
- Links and scrolling keep working underneath. "Pranks: off" and "Music: off" stop him, and the lights stay off if your system asks for reduced motion.

No framework and no build step: `index.html` is the page, `mini.js` is the toy, `club.js` is the light show, `sound.js` is the music and the sound effects, `guests.js` lets the guests in, and `assets/` holds his sprites, rendered in Blender. Every guest is a few small files in `guests/`, loaded only when its turn comes.

Run it locally with `python -m http.server` and open http://localhost:8000.

Fonts: Unbounded and Space Grotesk, both under the SIL Open Font License.
