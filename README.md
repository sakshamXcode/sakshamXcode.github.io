# sakshamxcode.github.io

My page, with a 3D toy of me living on the bottom edge of your browser window. He begs for music and then he dances, all the time. A menu at the top decides what else happens to him.

**See it (sound on):** https://sakshamxcode.github.io

- **MJ dance** is what every visit starts with: just him, with struts, kicks, side glides, a moonwalk, a double spin, a toe stand and a lean that should not be possible.
- **Dance with friends:** his friends the frogs hop in, in lungis and shades, and copy his steps. A mirror ball comes down and fills the page with light. It sweeps and never strobes, and the text turns white so you can keep reading.
- **Scare him:** the music builds up, he looks around, and then a dragon, a swarm of bats or a crocodile is there. The crocodile drags him under the window. He climbs back up.
- **Throw things at me:** jelly covers the screen, sticks and slides off. It is a WebGL shader with 60 simulated blobs, and the mouse can push them. The hammer cracks the glass and turns the screen red. Clicking him does the same at any time.
- **Chill time:** filter coffee, juggling, air guitar. **Surprise me:** everything, in random order.
- **Music:** three original songs, written in Python for this page: a funky one for his own dance, a club track, and kuthu, the street drums of South India. He follows them bar by bar, so every move ends on a beat.
- Links and scrolling keep working underneath. "Music: off" keeps it quiet, and the lights stay off if your system asks for reduced motion.

No framework and no build step: `index.html` is the page, `mini.js` is the toy, `club.js` is the light show, `sound.js` is the music and the sound effects, `guests.js` lets the guests in, and `assets/` holds his sprites, rendered in Blender. Every guest is a few small files in `guests/`, loaded only when somebody picks a show that needs it.

Run it locally with `python -m http.server` and open http://localhost:8000.

Fonts: Unbounded and Space Grotesk, both under the SIL Open Font License.
