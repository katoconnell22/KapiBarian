# Playtest bots and translation tools (29 Nov round)

Helpers used to check the 29 Nov round. Not part of the game; nothing here is copied to `web_build/`.

Setup once: `pip install playwright && python3 -m playwright install chromium` and, for the scan, `npm i acorn acorn-walk` in this folder.
Serve the game first: `cd game && python3 -m http.server 8765`.

| File | What it does |
|---|---|
| `drive.py` | Opens a page in headless Chrome, taps through loading, dialogue, cards and tutorials, takes screenshots every N steps into `shots/`, and writes `shots/res_<tag>.json`. With `--en` it lists every Thai text still on screen plus `window.__i18nMissing`; without it, it lists English text shown in Thai mode. |
| `bot.js` | Per-page autoplay used by `drive.py --bot bot.js`: Scene 1 laptop, Game 1 listening/questions/report card, Game 2 phone battle, Game 3 booth (read, stamp, question, evidence), Game 4 diary and AI rounds. It makes one mistake per task to show hints. `--init "window.__botLose=1"` makes it lose (hearts, battle, wrong stamp). |
| `scan_i18n.mjs` | Static scan: every Thai string in the loaded modules, checked against `i18n_en.js` with the game's own lookup rules. Noisy (template pieces, dead code), so use it to find candidates and `drive.py --en` to confirm. |
| `add_i18n.py` | Adds `{"exact": {...}, "patterns": [[...]]}` from a JSON file to `game/i18n_en.js`, skipping keys that already exist. |

Examples:
```
python3 drive.py "http://localhost:8765/s2.html?arrive=1" g1en --en --touch --iters 300 --bot bot.js
python3 drive.py "http://localhost:8765/g3.html?skip=1" g3lose --en --touch --iters 300 --bot bot.js --init "window.__botLose=1"
python3 drive.py "http://localhost:8765/g2.html" g2th --touch --vp 750x400 --iters 340 --bot bot.js
node scan_i18n.mjs ../../game
```
Note: runs without `?dev=1` would send rows to the live tracking sheet if the machine can reach Google. Add `?dev=1` (or empty `TRACK_URL`) when testing on a normal network.
