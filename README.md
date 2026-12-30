# sakshamxcode.github.io

My page, with a 3D toy of me living on the bottom edge of your browser window. He dances, gets bored and throws things at your screen.

**See it:** https://sakshamxcode.github.io

- **Jelly** covers the screen, sticks and slides off. It is a WebGL shader with 60 simulated blobs, and the mouse can push them.
- **Hammer** cracks the glass and turns the screen red.
- Links and scrolling keep working underneath. "He throws: off" stops him, and he stands still if your system asks for reduced motion.

No framework and no build step: `index.html` is the page, `mini.js` is the toy, and `assets/` holds his sprites, rendered in Blender.

Run it locally with `python -m http.server` and open http://localhost:8000.

Fonts: Unbounded and Space Grotesk, both under the SIL Open Font License.
