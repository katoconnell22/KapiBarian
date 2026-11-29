# Handoff: iteration after playtest (29 Nov)

Read HANDOFF.md first for how the project works. This file is the to-do list from the first playtest (2 surveys, 5 tracked players, Ben's feedback).

## Status (29 Nov, evening): done
All of "Must do" 1 to 7 is built and tested with bots on a 844x390 / 750x400 / 667x375 phone (touch) and a 1280x720 laptop, in Thai and English. Details are in HANDOFF.md, section "29 Nov: playtest iteration". Kat's extra asks are done too: full Thai/English sweep, a how-to-play card at the start of every game, and a 3-line mission email.

Still open:
* **Ask Kat first** (mission locks): not built. Everything stays open, as agreed before.
* **Nice to have**: not started.
* **Real phone test**: the "buttons sometimes don't work" fix (pointerdown + second-finger tap fallback) was tested with emulated touch only. Please try it on a real phone in landscape: hold the joystick with the left thumb and press Talk / dialogue / card buttons with the right.
* **Kat:** paste the new `tracking/Code.gs` into Apps Script and deploy a new version (tracking/README.md has the steps). Give each class a link ending in `?class=CODE`.
* Item 4 (phone battle): cheap fixes are in. Still worth watching one student play floor 1 to see if it is clear now.

## Setup
1. Run: `cd game && python3 -m http.server 8000`, open `http://localhost:8000/index.html`.
2. Jump to a game: `s2.html` (Game 1), `g2.html`, `g3.html`, `g4.html`. Add `?lang=en` for English.
3. Syntax check a file: `node --input-type=module --check < game/FILE.js`.
4. Build for the live site: `python3 tools/build_web.py && rm -f web_build/game.js && rm -rf docs && cp -r web_build docs && touch docs/.nojekyll`.
5. Never add a `// comment` in the middle of a line of code (it deletes the rest). Use `/* */`.
6. Any new Thai text the player sees needs an English line in `game/i18n_en.js`.
7. Do not edit `docs/` or `web_build/` by hand; they are copies made by the build.

## Must do (in this order)

### 1. Controls (biggest complaint: controls rated 1/5)
* **Phone/tablet:** joystick only. Remove tap to walk.
* **Laptop/desktop:** no joystick. Walk with WASD and arrow keys. Clicking still works for buttons and talking.
* Where:
  * Joystick and buttons: `createControls()` in `game/ui.js` (line ~166).
  * Tap to walk: the `canvas.addEventListener('pointerdown', ...)` handler in `s1.js` (~132), `s2.js` (~601), `g2.js` (~385), `g3.js` (~338). Keep the part that taps NPCs/doors to interact if possible; remove only the "walk to where I tapped".
  * Detect touch with `matchMedia('(pointer: coarse)').matches` and hide the joystick when false.
* Make the action/talk button bigger and clearly labelled on phones. One player had buttons that "sometimes don't work": test on a real phone in landscape.

### 2. Wrong language
* Some text shows in the wrong language. Kat will send screenshots. Do a pass: play every game with `?lang=en` and look for Thai, then play in Thai and look for English.
* Missing English: add to `EXACT` (whole strings) or `PATTERNS` (strings with names/numbers) in `game/i18n_en.js`.
* In the browser console, `window.__i18nMissing` lists strings that had no translation.

### 3. Game 1 is too long and too hard (avg 17 min, one player 28 min, many hearts lost, players got lost)
* Add a guide marker (arrow or glowing ring) to the villager you have not talked to yet, or show villager icons on a mini map.
* Say clearly in the instructions that the answer must match the **exact words** (one player thought "similar meaning").
* Make hearts kinder: `st.hearts = 4` in `s2.js` (~848); the rules are explained around line ~993. Consider 5 hearts or only losing a heart on the 3rd miss.
* Hardest items in the data: B4, R1-3, R1-6 (board round). Check their wording.

### 4. Explain the phone battle (one player "confused in the phone battle")
* Make the first turn a guided turn: point at the virus move, then the skill that beats it, then the chat line. Code: `game/phonebattle.js`.

### 5. Back button in dialogue (Ben skipped lines by accident)
* Add a small "back" button to the dialogue box that shows the previous line. Code: `ui.say()` in `game/ui.js`.

### 6. Stars at the end of each game
* Show 1 to 3 stars on the end screen (the report book already has stars: reuse `stars()` in `game/reportbook.js`).

### 7. Tracking sheet bugs
* `tracking/Code.gs` and `game/tracker.js`:
  * Game 1 "misses" column shows junk like `barami0` (a string is being added to a number). Count wrong answers as a number.
  * `class` is always empty: the teacher link needs `?class=...`. Document it in tracking/README.md.
  * Game 1 never fills `help_level`.
* After changing Code.gs, Kat must paste it into Apps Script and **Deploy > Manage deployments > Edit > New version**.

## Ask Kat first
* **Lock missions** until the previous one is done? (Ben picked Kapi Lake first.) Earlier we said no progress check. If yes: in `game/index.html`, disable a game button unless `kapi_progress` has the previous game.

## Nice to have (only if time)
* Sprint button and dust puffs at Kapi's feet.
* Office computer: zoom into the screen instead of a floating window (`s1.js`).
* Collect items around the village to decorate Kapi.
* Top down camera like Overcooked with see-through roofs (big job, may slow phones).

## Data summary (for the report)
* Surveys: 2 students (M.3 phone, M.2 computer). Both answered the transfer scam question correctly with evidence. Student 1: all games fun 5/5, confidence up to 5/5. Student 2: controls 1/5, lost in the village, Game 1 fun 2/5, still liked REAL/CLONE best.
* Play data: Game 1 17 min avg, 73% first try; Game 2 7 min, 80%; Game 3 11 min, 67%; Game 4 5.5 min, 100% (1 play). Many quits in the first minute on small phones.

## When done
Zip the whole `KapiBarian` folder and send it back to Kat. Do not push.
