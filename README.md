# Feed the still.

**Unofficial concept by Lakshay Jain.** Not affiliated with or endorsed by Naso Profumi. Design proposal only: no checkout, no login, no tracking. Official shop: https://www.nasoprofumi.com/

A copper attar still, the deg and bhapka kind. Put in what you love to smell (rose, khus, first rain, 18 in all), the vapour runs down the bamboo, and about four seconds later a real Naso perfume that lists it comes out, with its notes and a link to its page. Add a second thing to narrow it down.

Perfume names and notes are as listed on the shop's product pages on 27 December 2026 (`src/data.js`). Oil colours are my own.

Three.js with my own geometry, shaders and sounds, no photos. Type: Rakkas, Anek and Yatra One (SIL Open Font License 1.1).

- `src/` is the source. `npm install && npm run build` writes `index.html` and `assets/` to the repo root, which GitHub Pages serves.
- `tools/play.py` uses the whole page with a mouse, finger and keyboard; `tools/check.py` checks load size, frame times and the plain version; `tools/pics.py` redraws the tray pictures.
- Add `?still` for the plain version shown for reduced motion or no graphics card, `?3d` to force the 3D.

Contact: jlakshay05@gmail.com
