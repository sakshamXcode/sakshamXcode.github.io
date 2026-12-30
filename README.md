# sakshamxcode.github.io

My page, with a 3D toy of me living on the bottom edge of your browser window. He begs for music, dances to it, gets bored and throws things at your screen.

**See it (sound on):** https://sakshamxcode.github.io

- **Music:** an original loop, written in Python for this page. He follows it bar by bar, so every move ends on a beat.
- **Club:** when the beat drops, a mirror ball comes down and fills the page with red, green and blue light. It sweeps and never strobes, and the text turns white so you can keep reading.
- **Jelly** covers the screen, sticks and slides off. It is a WebGL shader with 60 simulated blobs, and the mouse can push them.
- **Hammer** cracks the glass and turns the screen red.
- **Crocodile** drags him under the window. He climbs back up. **Dragon** flies over his head.
- Links and scrolling keep working underneath. "Pranks: off" and "Music: off" stop him, and the lights stay off if your system asks for reduced motion.

No framework and no build step: `index.html` is the page, `mini.js` is the toy, `club.js` is the light show, `sound.js` is the music and the sound effects, and `assets/` holds his sprites, rendered in Blender.

Run it locally with `python -m http.server` and open http://localhost:8000.

Fonts: Unbounded and Space Grotesk, both under the SIL Open Font License.
