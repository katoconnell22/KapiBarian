# KapiBarian: what is left to do (28 Nov)

Read HANDOFF.md first for how the project works. This file lists only the refinements that are not finished yet.

## How to run and build

1. Run a local server from the `game/` folder, for example `cd game && python3 -m http.server 8000`, then open `http://localhost:8000/index.html`.
2. Add `?dev=1` (or the JUMP links in index.html) to jump straight into a game.
3. Build the web version with `python3 tools/build_web.py && rm -f web_build/game.js`.
4. Check a file for syntax errors with `node --input-type=module --check < game/FILE.js`.
5. Never put a `// comment` in the middle of a line of code. It deletes the rest of the line. Use `/* comment */` instead.
6. Any new Thai text that players see needs an English line in `game/i18n_en.js` (EXACT for whole strings, PATTERNS for strings with names or numbers).

## Already done in this round (saved, not yet playtested much)

1. New Mr. Monkey from the friend's drawing (`assets/monkey_agent.glb`). Code is `makeMonkeyAgent()` in `game/monkey.js`. The old baboon is kept as a fallback if the model fails to load. Arms and legs are cut from the model so he can walk and raise his arms.
2. Game 2 suit preview now sits in its own card (`#itemget` in style.css) so the monkey no longer covers it.
3. Random powers removed. The transform shows only the suit and "พลังพิเศษ: PHONE DIVE 📱".
4. Guidebook button hidden in Game 1 (s2.js) and Game 2 (g2.js). It first appears in Game 3 (Phone Dive). Words are still collected in the background.
5. City cars no longer crash: in `game/city.js` each car keeps a gap to the car in front and slows down.
6. Playtest tracker (Apps Script) in `tracking/`. See tracking/README.md. Put the web app URL in `game/config.js` (TRACK_URL).

Please play through Games 2, 3 and 4 once to check the new monkey looks right everywhere: Game 2 riding and landing, Game 3 the zapper, carrying Kapis and the clones, Game 4 walking, and the office scene (s1).

## Still to do

### 1. Game 4 fish frame (employee of the month)
* Kat's words: "the fish frame is lazy, it should be the same as the one in game 2".
* Why it looks lazy: `game/g4.js` line 137 builds `fishFace` from one blue stretched sphere, so the fish in the frame is just a blob.
* Game 2 (`game/g2.js` around line 930, `eotmOpening`) uses a real picture (`assets/eotm_leopard.jpg`) and hangs the frame on the office wall slot `OFFICE.EOTM.kapi`, sized to fit.
* Fix: give the fish a proper face. Easiest is `build: () => makeCritter('fish')` (from `critters.js`, this was already done in `g3_trial_old.js` line 226), or a drawn fish picture like the leopard jpg. Then place the frame the same way Game 2 does (on the wall slot, same size `w: 0.82`, same angle), so both frames match.

### 2. Game 4 fishing scene layout
* Kat's words: "make it so the layout is nice like in game 1".
* Game 1 village is built in `game/s2.js`. Copy its feel: characters spread out with room to walk between them, props (plants, crates, lanterns) around the edges instead of in the middle, a clear path for Kapi, and a camera that shows the whole area from a slight angle.
* Ask Kat for a screenshot of what bothers her if unsure. She sent screenshots on 28 Nov.

### 3. Game 4 finding Bunnelius (kiosk scene)
* Kat's words: "for the scene where we find the bunny, use the city layout like game 2".
* Call `thaiCity(scene, { keep: [...], player, extras: true })` from `game/city.js` the same way `g2.js` line 240 does. `keep` lists empty boxes `[x1, x2, z1, z2]` where no building is placed. Put the kiosk and Bunnelius inside one of those boxes, and remove the old kiosk backdrop.

### 4. Menu button always visible
* There is no menu button yet. Add a small fixed button (top corner) to every game page (s1, s2, g2, g3, g4 html) that goes to `index.html`. Ask "ออกจากเกม? / Leave the game?" first, so nobody taps it by mistake.
* When a game is finished, save it in localStorage `kapi_progress` (for example `{g1:true, g2:true}`). Games 3 and 4 already save `kapi_progress.g3` / `.g4` in their reports; Game 2 and Game 3 use `saveProgress()`, s1 also saves. Check Game 1 (s2.js) saves `g1: true` when it ends. Then the start screen can show a tick next to each finished game.
* No progress check inside a game (do not block anyone from playing).

### 5. Title screen (index.html / start screen)
* Make the titles bigger.
* Change the name from "KapiBarian" to a new name. **Kat has not chosen the name yet, ask her.** Change it in `index.html` (also the `<title>`), the loading screen and README.
* Show the 4 game names in Thai and English on the start screen. Use the names from each game's title card (look in s2.js, g2.js, g3.js, g4.js for the opening title), Thai on top, English underneath.

## When you finish
1. Add English for any new text in i18n_en.js.
2. Play each game once in Thai and once in English (`?lang=en`).
3. Build, commit, and add a short note to HANDOFF.md.

---
**28 Nov status:** all items above are done except the rename (waiting for the name) and the new super-suit model (waiting for the zip). See HANDOFF.md "28 Nov".
