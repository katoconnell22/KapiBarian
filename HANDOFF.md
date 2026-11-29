# KapiBarian · Handoff notes for continuing the build

_Updated 24 Nov 2026 (afternoon): round 3 after the class presentations. Game 3 is now a truth trial, Game 2 questions are battle turns, the village was rebuilt, replays change, bonds (สายสัมพันธ์), a Thai/English switch, a new menu and quiet error handling. **Read section 2d first**; it overrides older descriptions of Games 2 and 3 below._

Read this first, and paste it into your AI coding tool (Claude Code, Cursor, etc.) as context before asking it to change anything.

## 1. What this is

KapiBarian is the final group project for **Learning About Learning (5606309)**. It is a 3D, mobile landscape web game for **Thai students in Grades 7 to 8 (ม.1 to ม.2)** that trains **PISA 2018 reading literacy** through three mini games, each mapped to one PISA process:

| Game | PISA process | Idea (from the storyboard) |
|---|---|---|
| Game 1 | **Locate information** | In a village where 70% of residents are elderly, find *which villager said what*. The answer is always an exact word match (no paraphrase). Characters: ยายยูซุ, ปู่โมจิ, แม่มะนาว, น้องบิงซู, พี่บารมี. Questions Q1 to Q9 are already written in `game/data.js`. |
| Game 2 | **Understand** | The agent gets a super suit and teams up with heroes to bust fake news about a 5,000 baht handout. |
| Game 3 | **Evaluate and reflect** | Villains Bunnelius and Bunnybot attack the data centres. The player judges sources and claims. |

Story frame: a capybara agent works at **Anti-Fraud Org**. Boss **Mr. Monkey** (a very tall baboon) sends him on a mission to หมู่บ้านบึงคาปี้. The **storyboard** is the final story. The **game doc** (in `references/`) is the idea and pedagogy behind it. Where they disagree, follow the storyboard.

All in game text is **Thai**.

## 2. What is built so far

**The whole game is playable from start to finish** (updated 24 Nov 2026). Every scene below works, logs playtest data and saves progress.

1. **Menu** (`index.html`): loading art background, Start button (เริ่มเล่น / เล่นต่อ) that jumps to the next unfinished scene, plus a scene list. `index.html#data` shows the playtest data table with CSV copy (now with Game 1, 2 and 3 columns). Tapping the KapiBarian logo 5 times turns on developer mode (section 2a).
2. **Scene 1, office opening** (`s1.html` + `s1.js`): ID card, boss briefing, free walk, laptop POV (mission email, reading goal question, guidebook), then the lift. Unchanged from the first handoff.
3. **Cutscene, bus ride** (`bus.html` + `bus.js`): the route 70 bus ride. Its end card now goes to `s2.html?arrive=1`.
4. **Scene 2 + Game 1, Locate** (`s2.html` + `s2.js`, content from `data.js`):
   * Arrival cutscene at หมู่บ้านบึงคาปี้ (storyboard S3 to S4), then the village with ยายยูซุ, ปู่โมจิ, แม่มะนาว, น้องบิงซู and พี่บารมี.
   * Loop from the game doc: listen to everyone first, the question stays pinned with the quoted phrases, walk to the speaker and confirm. Correct shows the compare view with matching words highlighted. Wrong climbs the hint ladder (h1 from the wrong character, h2 a strategy, h3 the reveal). Exact word match only.
   * Q1 teaches "slicing the question". Round 1 is Q1 to Q4, then a voice message cutscene, then Round 2 is Q5 to Q9 with longer texts and near misses. Q9 needs 2 picks.
   * Ending: thanks and reputation (storyboard S5 to S6), the anti fraud rules unlock, then a report with a "ไปเกม 2" button.
   * URL params: `?arrive=1` (from the bus), `?skip=1` (straight into Game 1).
5. **Game 2, Understand: ทีมฮีโร่ปราบข่าวลวง** (`g2.html` + `g2.js`, content in `g2data.js`):
   * **Set in the CITY, not the village** (user decision). The village is for Game 1 only.
   * Opens **inside Mr. Monkey's office** (user decision): the boss congratulates the agent, the super suit comes off its stand, the fake 5,000 baht message arrives on the phone, then a wipe to the city and the super GPS.
   * The agent flies around the city in the suit (with a cape). **ยายยูซุ (visiting the city) is the first victim**, then 2 random city citizens unlock: ยายอ๊บ (frog) and ยายเต่า (turtle).
   * Each citizen holds one part of the message and needs one suit power, which are the doc's 3 heroes: TH (picture / text and image), LR (link reading), EL (voice clip / evidence). The Game 1 villagers give H1 hints over the suit radio (มะนาว, บิงซู, โมจิ).
   * Each mission: read the power's manual, then the adaptive L1 to L3 items from the doc (multiple choice, two tier "answer + reason", and one card ordering item). The start level comes from the Game 1 score; later heroes start from the previous hero's stars. Wrong answers go down a level, H1 then H2 hints, compare view.
   * Finale: everyone thanks the agent, then the **boss stage** is a report to Mr. Monkey on a PC: B1 (combine the evidence, multiple choice) and B2 (pick and order 3 of 6 cards, bonus for the right order).
   * Cliffhanger: บันนี่บอท hacks the screen, then the report with "ไปเกม 3".
6. **Game 3, Evaluate and reflect: The Bunnybot Attack** (`g3.html` + `g3.js`, content in `g3data.js`), built from the official doc `references/KapiBarian_Game3_System.pdf`:
   * Intro (storyboard p9 to 11): in the HQ office the screens glitch, **Bunnelius** (small white bunny in a purple coat with a monocle) appears LIVE. **Bunnybot** (giant robot bunny) crashes into the city plaza and hacks 3 data centres (purple domes). Back at HQ the boss briefs the agent, then a rules card.
   * The agent flies to each data centre in order: **A Bank (easy, Q1 to Q3)**, **B Hospital (medium, Q4 to Q6)**, **C Central data centre (hard, Q7 to Q9)**. Each is a battle of 3 questions in one card: evidence tabs on the left, question on the right, Bunnybot's taunt on top, HP bars for both sides.
   * Correct answer: pick a weapon. **Evidence Blaster** 40 damage. **Logic Sniper** 60 damage, but you must also pick the evidence that supports the answer (wrong evidence misses). **Truth Shield** 25 damage and halves the next HP loss. Streak multiplier: 2 in a row without hints ×1.5, 3+ ×2. Using a hint halves that question's damage.
   * Wrong answer: lose 15 HP, streak resets, ปู่ชัย gives a hint, one more try. A second wrong answer shows the answer and highlights the evidence.
   * Clearing a data centre turns its dome teal and gives an Evidence Crystal. With 3 crystals the final boss opens at the plaza: Q10 with only 2 hint tokens. Correct fires the **Final Truth Cannon** (WIN: "MISSION COMPLETE, TRUTH WINS!"). HP 0 or failing Q10 gives LOST ("REVIEW EVIDENCE, TRY AGAIN").
   * Report: learning score per skill (credibility, conflicting info, evidence), kept separate from the battle score, plus a review of every missed question.

Flow: `index.html` → `s1.html` → `bus.html` → `s2.html` (Game 1) → `g2.html` → `g3.html` → menu.

Live previews (owner only, can be shared from the page): Toom's build https://claude.ai/artifact/DM2vnL2ELb5nVM1hvFMUSn · Kat's copy with round 3 https://claude.ai/artifact/KY4zhQsRVigMhvDHyfmpzP

### 2d. Round 3 changes (24 Nov, after the presentations)

Why: in class, most groups' games ended up as "read a text, pick A/B/C". Teacher feedback asked for more growth mindset, zero prior knowledge, "a guesser should NOT win", no reward for speed, more wow, and a game kids want to replay. Kat and the team chose to keep Game 1 and rework Games 2 and 3, inspired by Persona and Danganronpa (mechanics only; our own look, palette and characters).

| Area | What changed | PISA link |
|---|---|---|
| **Game 3** (`g3.js`, `trial.js`, `g3trial.js`) | The multiple-choice battle is replaced by a **truth trial (ศาลความจริง)**. Each data centre is a short case of steps: **debate** (Bunnybot's lines slide in; load an evidence bullet and fire it at the glowing words it disproves; true or merely suspicious lines are misses), **sort** (proven vs only a claim; old / latest / no evidence), **omission** (tap every part of the full notice that was cut), **compose** (order story cards; trap cards mixed in). Misses cost ♥; at 0 you get 3 back plus a hint (no fail state, no timer). Final boss = a debate on the report + a closing verdict, then the cannon. | Assess credibility, detect and handle conflict, evaluate omission, reflect with a bounded conclusion. Every target is tied to a named source (`ev` key in the `[[B:...]]` markup). |
| **Game 2** (`g2.js`) | Each item is a **battle turn** against a "เงาความเข้าใจผิด" (misreading). Pick the power's answer (skill), then **aim**: tap the manual chunk that supports it (or give the reason for two-tier items). Answer + support = **WEAK!** (1 MORE on a first try), answer only = **HIT**, wrong = **BLOCK** + hint. Each hero ends with an **ALL-OUT ATTACK** splash. The adaptive L1 to L3 engine and logging are unchanged. | Understanding needs the answer *and* the evidence in the text, so guessing doesn't win. |
| **Replays** (`g1gen.js`) | Game 1 replays use **generated questions**: phrases copied word for word from one villager's speech, unique to that villager, cut at clause boundaries; Round 2 prefers near misses; hints are generated in the same ladder. First play stays authored (tutorial + story). Games 2 and 3 reshuffle options, lines, bullets and cards. Logs mark generated questions (`gen`, `phrase`). | Fresh Locate practice every run without unchecked content. |
| **Bonds** (`confidant.js`) | สายสัมพันธ์ with villagers, ปู่ชัย and Mr. Monkey rank up from **effort**: listening to everyone, reading a manual fully, trying again after a miss, using a hint then succeeding. Never speed. Rank-up card on screen, 💞 list on the menu, logged as `bond`. | Growth mindset (teacher feedback). |
| **Village** (`s2.js`) | Rebuilt as a lake town (Zootopia-style mix of old and new): lake with moving water, jumping fish, ducks, lily pads, pier, Thai stilt houses, market with string lights, modern east side, veggie garden, ย่านจิ๋ว tiny houses. Villagers have activities (ปู่โมจิ fishes on the pier, แม่มะนาว arranges fruit, น้องบิงซู on a bench with phone and kite). **พี่บารมี works inside the bank**: walk through the door (interior at x=90). Busy residents: frog gardener, cat sweeping, owl with newspaper, turtle sunbathing. | Same Game 1 loop. |
| **Menu** (`index.html`) | Mission planner: tap any line to jump (office, bus, village, Game 1/2/3), เริ่มใหม่ทั้งหมด (two taps), ไทย / EN switch, 💞 bonds. Settings in every scene has the language switch and a back-to-menu button. | |
| **English demo** (`i18n.js`, `i18n_en.js`) | All text is still written in Thai. In English mode text is swapped as it reaches the screen (dialogue, DOM, 3D signs). Game 1's English is written so every quoted phrase appears word for word in the English speech. Generated replays stay Thai-only. | |
| **Errors** (`boot.js`) | Fonts are packed in `assets/fonts.json` (no Google Fonts). Tab icon `assets/icon.png`. Models retry, then are skipped. Uncaught errors never show; a scene that can't load shows "แตะเพื่อลองใหม่". | |
| Polish | Bus wheels roll forward (pivot on the axle). Sky dome + clouds (`skyAndClouds` in `world.js`). Sticky-note quest card. Softer wording on misses. | |

**Translation workflow:** add new on-screen Thai text as usual. To find untranslated text, play in English mode and run `[...window.__i18nMissing]` in the browser console, then add entries to `EXACT` (whole strings) or `PATTERNS` (with `{0}` slots) in `i18n_en.js`. Missing entries just stay Thai.

**Test hooks:** `window.__s2.shot([x,y,z],[lx,ly,lz])` / `.free()` move the camera, `.enterBank()` / `.exitBank()`, `.QS` = this run's questions. `window.__g3.CASES` = trial content, `window.__g3.trial`. A headless auto-solver for the trial was used in testing (see git history notes).

### 2a. Developer mode (for reviewing, hidden from students)

* Turn on: tap the menu logo 5 times, or open any page with `?dev=1`. Turn off: `?dev=0` or the button in the panel.
* A purple **DEV** button sits at the top centre of every page. It lists every scene and jump point (`?jump=...`), plus tools: unlock all scenes, reset progress, clear playtest logs (tap twice to confirm), turn dev mode off.
* Jump points: s1 `boss`, `pc`, `lift`. s2 `q1` to `q9`, `round2`, `ending`, `report`. g2 `TH`, `LR`, `EL`, `finale`, `b1`, `b2`, `hack`, `report`. g3 `A`, `B`, `C`, `final`, `win`, `lost`. `?skip=1` skips a scene's intro.
* Runs played in dev mode are tagged `dev: 1` and left out of the `#data` table.
* **When you add a scene or jump, add it to `JUMPS` in `dev.js`.**

### 2b. Decisions the user made (do not undo)

* The storyboard is the final story. The game docs are pedagogy. Where they disagree, the storyboard wins.
* Game 1 is in the village. Game 2 and Game 3 are in the city.
* Game 2 opens in the boss's office, not outside. ยายยูซุ is Game 2's first victim, then random city citizens.
* Game 3 follows the official Game 3 doc (an older Claude draft of Game 3 questions is superseded).

### 2c. Gaps in the Game 3 doc that Claude filled (not yet confirmed by the team)

* "Grandpa Chai" is ปู่ชัย and gives the hints over the radio (H1, then H2).
* Which evidence counts as correct for the Logic Sniper (in `g3data.js`, field `ev`): Q1 B, Q2 A, Q3 C, Q4 A, Q5 A, Q6 C, Q7 A, Q8 B, Q9 B, Q10 the report.
* After 2 wrong answers the answer is shown and the game moves on.
* Support / Normal / Challenge modes (from the last 3 answers) only change ปู่ชัย's help and Bunnybot's lines. In Support mode ปู่ชัย's first hint shows automatically and does not count as a hint.
* Bunnybot's HP cannot go below 100 before the final, so the Final Truth Cannon (100) always lands the last hit.
* In data centre A, sources C and D only appear from Q3 (the call back to ข้าวปั้น).

### 2e. Rounds 4 and 5 (24 Nov, Kat's playtest feedback)
- **Font:** the UI font is now Mitr, packed in `assets/fonts.json` under the family name `Mali` (so no CSS changed). Body text is still Sarabun.
- **Losing:** Game 1 has 4 hearts per question round and Game 2 has 3 per hero quest. At zero, an in-game sad cutscene plays (`gloom()` in `ui.js`: grey world, rain, worried villagers) and only that round restarts (Game 1 replays use generated questions in Thai). Note: the team's Game 1-2 doc says the story always continues; losing in Games 1 and 2 was Kat's call.
- **Game 3 now follows the team doc** (Game 3 Content + Screen-by-Screen spec): Q1 to Q10 word for word from `g3data.js`, weapons (Blaster 40, Logic Sniper 60 with a proof step, Truth Shield 25 + halves next hit), HP 100 for all of Game 3 (−15 per mistake, 0 = LOST ending and Game 3 restarts), streak ×1.5 / ×2, hints halve damage, 2 hint tokens in the final, crystals per data centre, Grandpa Chai's reading brief before each centre, Support / Challenge modes (Challenge = proof step for every weapon). Code: `battle3.js`. The proof step asks the player to tap the clause in the evidence that contains the doc's key words (`mark` in `g3data.js`; for Q1 to Q3 any clause of the right source counts). The old truth trial (`trial.js`, `g3trial.js`) is no longer used.
- **Binder book:** `bookHTML()` in `ui.js` is shared. Game 1 guidebook (`openBook` in `s2.js`), Game 2 handbook (`readManual` in `g2.js`, with the word hunt) and Game 3 evidence (`reader` in `trial.js`).
- **Game 1 questions:** exact quotes, as the team doc requires (matching meaning is Game 2's skill).
- **Game 2:** phone mockup of the fake message, step strip (① answer ② prove it), ghost hand on the first turn, answer choices rebalanced so the longest is not the answer.
- **Game 3 look:** sky fight with full body Kapi and a boss size Bunnybot.
- **Sound:** `sfx.voice(kind)` gives capybara chirps, monkey hoots, robot beeps and bunny squeaks. Calm music everywhere except Game 3 (tense).
- **Residents:** office and village residents greet once, then give one tip, then stop.
- **Bonds:** hidden from players (still logged).

### 2f. Rounds 7 to 10 (24 and 25 Nov)
- **Look (round 7):** Thai shophouse style, close up camera on whoever you talk to (`faceShot` in `s2.js`), chunkier Gen Alpha UI (`style.css`: warm vignette, big buttons, face in the quest panel).
- **Game 1 (round 8, Scarlett's fixes):** bigger prompts, solid colliders, ducks stay off the dock, bigger houses, a bank you walk into, "ย่านจิ๋ว" shows a mouse and crops instead of a label, Mama Manao cooks inside her house (`ROOMS` in `s2.js`). Round 2 is now an IELTS style matching card (`startBoard`/`openBoard`/`submitBoard`).
- **City (round 9):** new `city.js` (`thaiCity()`) gives Games 2 and 3 a proportional Thai city: shophouse rows, towers, skytrain, ring road traffic that stops near the player, tuk-tuks, vendor carts. Game 2: right part plus 2 others to choose from, bigger word hunt prompts.
- **Bus:** `busmodel.js` is shared, so the arrival bus in Game 1 matches the bus cutscene.
- **Reachability:** every person and door in the village was checked with a walk test (`window.__s2.blocked`). Mama Manao's door had an extra invisible wall; it is now a box around the house body only.
- **Guidebook hidden** in Game 1 (button hidden in `s1.js` and `s2.js`; code kept). Hints now say "go back and listen". The opening phone still has the "get the guidebook" task, and vocab cards have nowhere to be viewed again.
- **Game 1 story:** Grandma Yuzu fills in a **police/bank report** (ใบแจ้งเหตุ) that needs each witness's exact words and name, so Phi Baramee can freeze her account. After round 1 she hands it to Baramee (account frozen), then the fake Khao Pan voice arrives (report 2 = the matching card). At the end report 2 goes to Baramee, who freezes the scammer's account. Losing: "the report had words that didn't match".

### 2g. Proposed pivot for Games 2 and 3 (NOT built, waiting for the team)
Inspired by another team's card game and the judges' comments (no speed reward, no score/timers/coins/XP, a guesser must not win, assume zero prior knowledge, more growth mindset).
- Games 2 and 3 become **card battles against bad reading habits**, Bunnybot's minions: **Skimmer** (skips lines), **Jumper** (jumps to conclusions), **Rumor Starter** (claims with no source); Bunnybot is the final boss.
- Cards are pieces of the text: 🗡️ **Strike** = tap the exact line, 🔗 **Chain** = link two lines into a meaning, ⚖️ **Verdict** = the conclusion, plus a **Source** card (who wrote it, can you trust it).
- Game 2 (Understand) = Strike + Chain vs Skimmer and Jumper. Game 3 (Evaluate and reflect) = adds Verdict and Source vs Rumor Starter and Bunnybot.
- A guesser cannot win: Verdict is locked until the supporting Strike and Chain cards are played; a wrong line makes the enemy reveal its trap.
- Growth mindset: losing gives a **Lesson card** (the enemy's trick as a tip you keep) and "not yet" wording.
- First battle teaches one card at a time. City, characters and story stay. This would replace zin's Game 3 Trial Battle V2.
- Open questions: drop Game 1's orange score and hearts too? Write a one page design for the team first, or build Game 2 straight away?

### 2h. Game 2 v2 (25 Nov, built): "Follow the message trail"
- **Story:** opens in Mr. Monkey's office. The fake 5,000 baht message arrives, then a **case board** (`caseboard.js`, also meant for Game 3) shows the 3 tricks (fake photo, link, voice), Grandma Yuzu at the bus stop and 2 unknown people. Monkey plants Mr. Sompong's account (from Game 1).
- **City:** a bus stop on the south road with the route 70 bus parked (`busmodel.js`), and a phone repair kiosk next to it with a shady capybara in a cap (`SHADY` in `g2.js`). He turns his back when Kapi is close; nobody mentions him. He is the Game 3 reveal.
- **Order follows the forward chain:** Yuzu (photo, bus stop) → Grandma Op (link, market) → Grandma Tao (voice, south lane). Each one says who sent her the message, which unlocks the next person (`TRAIL` in `g2.js`).
- **Each rescue:** close-up, read the power manual (word hunt kept), phone glitches, Kapi is pulled into the phone, **battle** (`phonebattle.js`): ATTACK (pick the card that explains the claim) then PROOF (tap the manual part that proves it); two-tier items get a COMBO reason card; order items are a combo chain. Navy/teal/magenta, angled UI, CRITICAL cut-in, HP bars. Losing all 3 HP plays the sad cutscene and replays that person's battle.
- **Each virus drops** a 🐰 bunny signature and a piece of a phone number (099 / 555 / 0123, fictional). The board fills in with red string after each rescue.
- **Ending:** grandmas thank you at the plaza, the office board shows the full number, report (B1, B2 kept), Bunnybot hacks every screen, **blackout** and "to be continued: Game 3". No stars or score shown to players (still logged).
- Dev jumps: `g2.html?dev=1&jump=TH|LR|EL|finale|b1|b2|hack|report`.

### 2i. Game 3 plan (agreed direction, not built)
Detective case. Starts in the dark office straight after the blackout: Monkey closes the blinds, lamp on the same board, Kapi gets the detective hat and coat, darker UI. Three new fraud reports around the city, each a different claim type (fake expert at the pharmacy, too good to be true at the noodle shop, fake bank SMS vs the real notice at the bank). Each case: witness, zoom into the evidence, tap what is suspicious, decide, get a fingerprint (the 🐰 number, Mr. Sompong's account, sent from the repair shop). Board: connect the fingerprints, reveal the shady capybara at the bus stop kiosk is Mr. Sompong controlling Bunnybot. About 5 minutes.

### 2j. Game 3 v2 (25 Nov, built): "Detective Kapi" (PISA Evaluate and reflect)
- Files: `g3.js` (engine copied from Game 2), `g3cases.js` (all case text, easy for the team to edit), `detective.js` (evidence desk), `caseboard.js` (board, `cls: 'noir'` = dark green felt). Old trial battle kept as `g3_trial_old.js` (not loaded).
- Flow: night office (mess level 2), Mr. Monkey closes the blinds, case board, Kapi gets a trench coat and fedora, walks out via the lift. Evening city.
- Three cases at booths: pharmacy (owl, fake expert, credibility), noodle shop (duck, too good to be true, purpose and fact vs opinion), Kapi Bank (cat, SMS vs real notice, conflicting sources). Each: witness, inspect (tap suspicious lines, harmless lines explain why), judge (wrong = hint), fingerprint (the detail matching the board: 🐰 number, Mr. Sompong's account, sent near the route 70 bus stop).
- Board: deduce where the fingerprints point, then the reveal at the phone repair kiosk: cap off, Mr. Sompong, Bunnybot drops in and powers down when the evidence is presented. Ending: money returned, bus home, pick a "detective rule" (reflect, no wrong answer), report.
- Dev jumps: `g3.html?dev=1&jump=pharm|noodle|bank|board|reveal|end|report`.

## 3. How to run it

The game loads models with `fetch`, so it **must be served over http**. Opening the html file directly will not work.

```bash
cd game
python3 -m http.server 8000
# open http://localhost:8000/index.html
# phone on the same wifi: http://<your-computer-ip>:8000/index.html
```

* `game/` uses a **local copy of three.js** (`game/vendor/`), so it works offline.
* `web_build/` is the copy that was published online. It loads three.js from the jsDelivr CDN. Anything you change in `game/` needs copying to `web_build/` with the importmap swapped (see section 7).
* Test in Chrome devtools with a landscape phone size such as **844 x 390**.
* No build step and no npm. Plain ES modules.

## 4. File map (`game/`)

| File | What it does |
|---|---|
| `index.html` | Menu (Start only) and the `#data` playtest export. |
| `s1.html`, `s1.js` | Scene 1. One big module: renderer, toon builders (`solid`, `cyl`, `canvasTex`, `decal`), office layout, characters, POIs, camera, phases, the laptop POV pages and logging. |
| `bus.html`, `bus.js` | Bus cutscene. Add `?k=0.5` to the URL to freeze the timeline at 50% for screenshots. |
| `world.js` | Shared engine: `toon()` cel material, `gradTex`, `preload()` and `place()` for Kenney models, `colliders`, `loadCapy()` / `makeCapy(look)` / `animateCapy()`, `hat()`, `signBoard()`. |
| `monkey.js` | `makeBaboon()` (Mr. Monkey, procedural, 3.2 units tall) and `animateMonkey()`. |
| `critters.js` | `makeCritter(kind)` for fish, duck, cat, turtle, owl and frog (original low poly designs) and `animateCritter()`. |
| `portrait.js` | Renders cached bust portraits of 3D characters for the dialogue. Moods: neutral, happy, worried, surprised, think (2D face overlays). |
| `ui.js` | `createUI()` returns `say` (visual novel dialogue), `modal`, `toast`, `quest`, `wipeIn`/`wipeOut` (circle wipe), `setCast` and `openSettings`. `createControls()` builds the joystick, action and jump buttons. |
| `sfx.js` | Synthesized WebAudio sounds (blip, click, pop, good, bad, whoosh, type, step), plus settings for sound and big text. |
| `style.css` | All UI styling for mobile landscape. |
| `data.js` | **Verified Game 1 content**: `SPEECH` (round 1 and 2 lines per character, each tagged), `QUESTIONS` Q1 to Q9 (quoted phrases, answers, hint ladder, near misses, word cards), `CARDS`, `RULES`. Use this for Game 1. |
| `s2.html`, `s2.js` | Scene 2 arrival + Game 1 (village). |
| `g2.html`, `g2.js`, `g2data.js` | Game 2 (city). `g2data.js` has the message, the 3 heroes (manual, items L1 to L3, words), the word cards `G2CARDS` and the boss stage `BOSS`. |
| `g3.html`, `g3.js`, `g3data.js` | Game 3 (city battle). `g3data.js` has `MISSIONS` (sources + Q1 to Q9 with options, answer, why, taunt, hints, evidence), `FINAL` (Q10), `RULES` (HP, damage numbers), `WEAPONS`, `MODE_LINES`. Change the numbers in `RULES` to rebalance. |
| `dev.js` | Developer mode panel and the list of jump points (`JUMPS`). |
| `trial.js`, `g3trial.js` | Game 3 truth trial UI (debate, sort, omission, compose) and its content (`CASES` A, B, C, F). Weak points are `[like this]`, targets `[[B:like this]]` where B is the evidence key. |
| `g1gen.js` | Game 1 replay question generator (exact-wording phrases from `SPEECH`). |
| `confidant.js` | Bonds (สายสัมพันธ์): `bond(id, reason, img, log)`, `bonds()`. |
| `i18n.js`, `i18n_en.js` | Thai/English switch and the English dictionary. |
| `boot.js` | Loaded first by every page: fonts from `assets/fonts.json`, tab icon, quiet error guard. |
| `game.js` | An older village prototype of Game 1. Not linked from the menu and superseded by `s2.js`. Not copied to `web_build/`. |
| `render_loading.html` | Offline renderer used to make `assets/loading.png`. |
| `ptest.html`, `lineup.html`, `styletest.html` | Test pages (portraits, character lineup, style test). |
| `assets/` | Models as `.json` (see below), textures, `capybara.json`, `loading.png`. |
| `vendor/` | three.js r170 plus GLTFLoader. |

### 2k. Learning design pass (adaptive, worked examples, vocab, metacognition)
- `level.js`: each game saves its first try ratio to localStorage `kapi_level` (`g1`, `g2`, `g3`, plus `prev_*`). Next game reads it: under 0.5 = level 1 (more support), 0.8+ = level 3 (less), else 2. `?lv=1|2|3` forces it. `growthHTML()` draws "My growth" in every report (start vs end of this game, and vs last play) plus the support level.
- Game 2 (`phonebattle.js`, `o.level`): L1 WEAK labels always on, 15 dmg, Focus 3, no erase phase unless the player is perfect so far; L2 20 dmg; L3 25 dmg and WEAK only after a miss. Floor 1 turn 1 is a worked example (Kapi plays it, thinking aloud, not scored).
- Game 3 (`detective.js`, `level`): L1 focus 7, one fewer clue needed, glow after 2 misses; L3 focus 4, glow after 4. First case: the detective circles clue 1 thinking aloud, then hands over. Before each verdict: confidence check (sure / not sure / guessing); not sure or guessing makes the notebook glow for a reread; report shows calibration. Noodle case has a second question about form (why the warning is tiny), via `judge2`.
- `vocab.js`: tap a dotted word in Game 1 speeches, Game 2 chat and Game 3 documents to see its meaning (Thai mode only; capture phase so the line is not tapped).
- Text: Game 1 quotes are exact with near miss distractors; Game 2 clip names the club; answer lengths rebalanced in Games 2 and 3 (correct answer is often the shortest); bank SMS clue is now the "service point" at the phone repair shop.

### 2l. Round of 25 Nov (evening): hearts back, Game 2 opening + dive, battle UI, case board, Game 3 redesign
- Game 1: hearts are back (4, "before the scammer calls back"). The first miss on a question is free (hint); repeat misses cost a heart; 0 hearts plays the "scam wins" cutscene and replays that part with fresh questions. Running out of hearts caps the Game 1 ratio at 0.49 so Game 2 gives more support. Play again goes to the Game 1 arrival (s2.html?arrive=1), not the office.
- Game 2 opening: no lift walk. Mr. Monkey throws his office window open, Kapi leaps out, flies over the city (speed lines) and lands at the bus stop (impact ring, "BOOM!", screen shake). `st.flyY` overrides hover during the flight.
- Phone Dive: Persona-style cut-in "PHONE DIVE!", camera over Kapi's shoulder, flip and head-first dive while shrinking, camera follows into the screen (`diveFx.lockCam`), then a data tunnel.
- Battle UI v6 (`#pb.v6`): left = a real phone (status bar, group header, bubbles, own messages green, system lines as grey chips); right = virus action card (what the virus DOES: twist / shield / fog / ultimate, with on-screen fx), 3-step tracker, question, skills (2x2), answers, Kapi HP + Focus, radio. Trust bar removed. No answer colouring: hints are questions first, the skill is only revealed after 2 wrong skill picks (1 at level 1); connect hints tag only one line after 2 misses.
- Game 2 ending: firewall has no bunny; Bunnybot appears only in the final hack as the real character (shared model in `bunnybot.js`), named "???" (Kapi doesn't know who it is). One report step (bossB2) to keep Game 2 near 5 minutes. Report slot CSS fixed (was inheriting Game 1's tiny slot size).
- Case board: messier cork board (faded map, newspaper clipping, scraps, coffee rings, numbered stickies, tape on photos, sagging strings with shadows).
- Game 3: ominous opening (the boss says nothing, closes the blinds), robot unnamed until Sompong calls it; no walking through desks (cut to the lift). Readable how-to. Desk restyled as a top-down detective desk under one lamp (paper sheet, mug, pen, scraps). Clear question card while judging. Longer evidence with more tempting harmless lines; each case now has two questions (verdict, then best reason) via `C.judges`, so guessing is much less likely to pass. Bunnybot (unnamed) taunts in each case, pushing the wrong answer. New showdown (`SHOWDOWN` in g3cases.js): Bunnybot repeats 3 claims; pick the one piece of case evidence that disproves each; 3 lives, then it reboots; each hit shuts down a system.
- Not yet re-tested after the last edits: full autoplay of Game 2 battle (g4) and Game 3 pharmacy case (g3t). English sweep was clean on the changed scenes.

### 2w. Checkpoint v5: Kapi's desk in a glass booth (26 Nov)
* **Story fix:** in the 3D scene there is now a real glass booth (sign ด่านตรวจ, CCTV camera on the roof). Mr. Monkey says he'll guard the cage and the door and to talk on the intercom, walks over to the cage, and the booth door slides shut. So the intercom makes sense, and it sets up the finale (Kapi can't see the real boss).
* **Desk look:** Kapi's own desk in our toon style: rainy window behind, pastel CRT monitor with tape labels and stickers and a little capybara figurine on top, KAPI mug, yuzu ball, snack, pen, village photo on the window.
* **Instructions** are on a pinned sticky note with the checklist (Card A, Card B, File).
* **Mr. Monkey talks from a video intercom** on the wall: its screen shows his face and the light glows while he talks (static when quiet), and his speech bubble has his name tag and a tail pointing at the intercom.
* **Queue:** 4 portrait slots ("Tonight") instead of 1/12. Only Yuzu is shown; the rest are "?".
* **Stamp:** rubber stamp on a red ink pad, grey until both cards are read. The file is a folder on the desk.

### 2af. Montage on the CCTV + glow only in case 1 (26 Nov)
* The tired montage now happens inside the booth: the rest of the queue flicks past on the CCTV screen one face at a time, each getting a quick REAL or CLONE stamp (clones go to the cage), speeding up as it goes.
* The yellow glow and "tap to read" tags only show in case 1 (the worked example). From case 2 on, players find the papers themselves.

### 2ae. Clearer tap targets + a real intercom panel (26 Nov)
* Fixed: the tap areas were shifted left of the cards (an old CSS transform from an earlier booth version was still applied). They now sit exactly on the cards and folder.
* Unread cards and the folder glow yellow with a "tap to read" tag; once read they get a green tick. The folder is bigger, brighter and moved into plain view; the mug moved back.
* The boss's line now comes out of a little intercom device (his face on its screen, speaker grille, light, sound waves while he talks; static when he's quiet), with the speech bubble's tail pointing at it. Kapi's own thoughts use a dashed thought bubble with his face instead.

### 2ad. Game 3 cases 3 and 4 + the montage (26 Nov)
* **Case 3, Baramee the bank teller (purpose and proof).** Clone A shows a chat screenshot "he" sent at 21:52 tonight from 096-555-7777: urgent, move everything to a "safe account" in Mr. Bunny M.'s name, don't tell anyone. Real B has the bank's notice from August (no transfers by chat, no such thing as a safe account). Our file has his registered number 081-234-1234 and the 21:47 lockdown, so a message at 21:52 can't be from the real one. **The boss is asleep:** opening papers only gets snoring; he only wakes up with a hint after a mistake. Proof must be evidence that clashes with a trusted source (the number, the time, the safe account), not just the pushy tone.
* **Montage:** the boss, exhausted, goes inside for coffee; the rest of the queue goes by fast (some to the safe room, some to the cage); Kapi is falling asleep.
* **Case 4, the finale: two Mr. Monkeys (conflicting sources).** The fake arrives first with a memo dated tomorrow (27 Nov) telling Kapi to stamp everyone REAL and "don't ask anyone", with a typed signature. Then the real boss walks out of HQ with his coffee, holding the HQ order from 21:45 (never stamp without checking, the boss never gives orders by note). Our file: he always signs a handwritten circled "M." and always says "if in doubt, ask".
* **Kapi's inner monologue:** in the finale there is no boss on the intercom. Each paper opens a thought of Kapi's that stops halfway, and the player picks how it ends (2 options; a wrong pick is crossed out, no heart lost). Notes can now have `who: 'me'` and `choose` / `ok`.
* Case objects can set `open`, `proofLine` and `hintWho` (who speaks at the start, at the proof step, and in hints). `solo` stages the finale (fake first, the real one walks out of HQ later). Dev jump: `g3.html?jump=cp&cpcase=2` starts at Baramee.
* Still to do: the ending (cage static points to Game 4, growth report, save progress).

### 2ac. Why the clones line up: the lockdown (26 Nov)
New scene `lockdown()` between the briefing and the checkpoint (dev jump `g3.html?jump=lock`):
1. The boss locks every bank account and phone in the village. Anyone who wants their life back has to verify at HQ tonight. Kapi gets it: "without our stamp, everything they stole is useless".
2. A phone lock screen pops up and buzzes: urgent notice from Anti-Fraud Org, everything is locked, get a REAL stamp at HQ to unlock.
3. In town, the purple clones get the same message, all turn to the camera, and Bunnelius's hologram sends them: "Get those REAL stamps, and everything they own will be ours!"
4. Half an hour later, in the rain, Kapi and the boss have set up the booth (CCTV, stamp, firewall cage). "Hear that? Footsteps. They're coming." Then the checkpoint starts.

### 2ab. Papers look like paper (26 Nov)
Every opened paper now has paper grain, a soft stacked shadow, a folded corner and a strip of tape. Each kind has its own look: the news printout has a red masthead, a blurry reader photo and a printed web address footer; the market schedule is lined paper with a red margin, punched holes, a green market stamp and the market head's signature (Somsri); our record file is a manila sheet with punched holes and a paperclip; the ID cards are rounded plastic cards with a photo (shiny hologram vs crumpled with a crease and a coffee ring).

### 2aa. Game 3 case 2: Mama Manao (26 Nov)
* **Game 3 is now 4 cases** (agreed): Yuzu (who wrote it), Manao (content and form), Baramee (purpose and proof), then the fake Mr. Monkey finale (conflicting sources). Platoo is dropped (he can appear in the montage).
* **Story rule:** the clones were made tonight. They only have their copied face, what Bunnelius scraped from public posts, and papers faked tonight. The real person's papers come from trusted places and have a history.
* **Manao** (the morning market curry seller from Game 1, who spread the scam warning at the market). Clone B holds a clickbait article posted 20 minutes ago (anonymous admin, question headline, anonymous neighbour, reader poll, "no link found" in tiny print, sponsored by BUNNY FIX) and accuses the real one. Real A holds the market stall schedule signed by the market head (stall open 5 to 10 every day, opened every day this week). Our file: she cooks from 3am, fixes her phone at Uncle Tom's in the market.
* **Help fades:** the boss now only asks questions ("who wrote this and when was it posted?", "read to the last line") instead of giving answers. Any of 5 lines count as proof (posted 20 minutes ago, the 7am claim, the anonymous neighbour, the tiny-print hedge, the sponsor). The headline and the poll don't.
* **Code:** `checkpoint()` now loops over `CP_CASES`; each case object holds its looks, paper kinds, papers, boss notes, hints and story lines. `booth3.setCase()` swaps the papers on the desk. Dev jump: `g3.html?jump=cp&cpcase=1` starts at Manao.
* While a paper is open, the boss's line moves to a column on the left so the paper gets the full height.

### 2z. Booth v7: the desk is 3D, in the Game 1 look (26 Nov)
The v6 2D desk copied That's Not My Neighbor's dark ink style, which didn't match KapiBarian. Now:
* **`booth3` in g3.js** builds the inside of the booth in 3D at x 320 with the same toon materials as Kapi's office in Game 1: cream wall with teal trim and bunting, pinboard, a little rainy window, a caramel desk, a cream CRT monitor with a capybara figurine on top, desk lamp, plant, KAPI mug (Kenney mug), a yuzu (orange), a manila folder, the rubber stamp on an open ink pad, a wall intercom whose light glows while the boss talks.
* **The CRT screen is a live render target**: a second camera at the booth window films the two Yuzus every frame, with CCTV scanlines, CAM 01, REC and A and B drawn on top.
* **The cards slide out of the slot** onto the desk. Tappable things get a soft yellow halo underneath. The stamp is grey until both cards are read, then bobs; it lifts when armed.
* **Tapping**: the HTML overlay has invisible buttons that follow the 3D objects every frame (projected bounding boxes), so all the game logic stayed the same.
* **Cards on top are Game 1 style** (cream, white border, soft shadow, Mali): the task note top left, lives top right, the boss's line bottom left (moves to the top while a paper is open), and the paper itself.

### 2y. Booth v6: front-on like That's Not My Neighbor (26 Nov)
* One heavy CRT in the middle. Its screen is a real hole in the page: the 3D game shows through it from Kapi's seat, so the two Yuzus are seen standing at the booth window in the rain (camera set in `pov()`, using `setViewOffset` so the 3D view fits the hole). CCTV overlay: scanlines, CAM 01, REC, A and B over their heads.
* No lanyards any more. The cards slide out of a slot under the monitor onto the desk, each with an A or B tag, glowing yellow until read, then ticked.
* Everything is an object with ink outlines and a muted night palette: pinned note on the wall (tonight 1/4, the task, the checklist ticked in pen), wall intercom with a light that blinks while the boss talks, a folder rack on the right with our file, a lives plate, a mug, and the rubber stamp on its ink pad at the right of the desk.
* The boss's lines are a subtitle strip along the bottom of the CRT with his face and name. While a paper is open, the strip moves to the bottom of the screen so he can read along with you.
* Removed: all floating pills, chips and tap tags.

### 2x. Booth polish (26 Nov)
* Cards hang on a lanyard with a metal clip on each person's shirt, and pulse with a yellow glow while unread. Once read they get a green tick (still tappable to reread). The file folder glows the same way and has a sheet poking out.
* Desk: wood grain, a green stitched blotter under the stamp and file. Stamp: wooden knob and handle, brass band, red label, on an open tin ink pad. Grey and still until both cards are read, then it bobs with a red glow.

### 2v. Phone fixes + all games open (26 Nov)
* **All three games are open on the menu** for testing (`index.html`: `locked = s => false`; the old rule is in the comment next to it).
* **Short phone screens** (the Claude app viewer in landscape is about 750 x 310): a `@media (max-height:380px)` block at the end of style.css. Dialogue name tags no longer cover the first line, and the mission card, HUD, joystick, buttons, arrow and the office to-do list are all smaller. To-do tasks no longer squash.
* **English:** the default name now shows as Kapi, and translation patterns are matched most specific first (a catch-all like "{0}!" was beating full sentences, which is why "My name is คาปี้ พร้อมลุยแล้ว" showed up half Thai).

### 2u. Checkpoint booth v4 (26 Nov, after playtest)
* **Look:** same lamp-lit wooden desk style as the detective desk (mug, crumpled paper, paperclip). The CCTV monitor shows **close-ups of both faces**, each holding their card up under the chin. Top bar: title, queue counter (1/12), hearts, and checkmarks for Card A, Card B and File.
* **Boss comments only when you open a paper.** Tap a card or the file: it slides onto the screen and the boss reads it with you in the bubble on the right (tap for his next line). Opening it again repeats his lines so players can reread.
* **The CLONE stamp is locked** (grey) until both cards have been read, then it lights up and bobs.
* **Removed:** the notebook and the "which of the 4 questions" popup (too much to read). Kept one proof step: after tapping the clone's face, their card opens and you tap the line that gives them away. A coin flip can get the face right but not the proof.
* **Story:** the boss gets more tired as the night goes on (he yawns at the end of Yuzu). That is why his help fades in later cases. The tired montage is about him, not Kapi.

### 2t. Checkpoint UI v2: the booth (26 Nov)
The desk with five panels was too confusing, so the case now happens inside a dark booth (That's Not My Neighbor style):
* **CCTV monitor in the middle** shows both people side by side (A and B), each wearing their card as a badge on the chest. Rain and scanlines on the screen.
* **Our file** is a folder on the left. The **notebook** is a small button (opens the 4 questions only if asked). The big red **CLONE** button is on the right.
* **The boss talks over the intercom**: one subtitle line at a time at the bottom, and only the paper he is reading zooms onto the screen, with the lines he means underlined.
* **The player's turn is three moments, one at a time**: tap a badge (or the file) to read it and tap the proving line, then a "Why does this line catch the clone?" popup with the 4 questions as big buttons, then press CLONE and tap the face.
* Fixed: the "(name) thinks" label did not translate in English.
* Case data now keeps each paper separately: `CP_YUZU.docs.A / B / F`, and each `think` step can set `zoom` and `hl`.

### 2s. No double monkey (26 Nov)
While a character's portrait is on screen, their 3D model is hidden behind it (`obj` on `ui.setCast`, done with render layers so scenes that hide a model themselves are not undone). Wired for the boss in Games 1 to 3. Skipped for cutscenes that use the `clear` VN style.

### 2r. Game 3 rebuilt as THE CHECKPOINT (first case only, 26 Nov)
The old detective cases now only run with `?old=1`. The new flow after the blinds close:
1. **Briefing** (`briefing()` in g3.js): clones want our REAL stamp to steal people's identities, "eyes won't help, only reading will". The boss's notebook = the Evaluate checklist: Who wrote it? When? Why? What's the proof?
2. **Checkpoint** (`checkpoint()`): night, rain, queue at the HQ door, firewall cage on the left, the door glows green for the safe room. The desk covers the bottom two thirds: the two people on the left, their papers plus our office file in the middle, the notebook on the right.
3. **Case 1, Grandma Yuzu (worked example, "who wrote it?")**: two Yuzus, a shiny card made by BUNNY FIX and an old crumpled card from the Village Office, plus our file. Differences are outlined first without saying which is right, then the boss's inner monologue appears as thought bubbles, underlining each line as he reads it. Then the player taps the line, picks the question and stamps CLONE.
4. **Right/wrong**: first mistake on a step = the boss stops time with a hint, no cost. Later mistakes cost a heart. A second wrong stamp plays the consequence (the real Yuzu caged, the clone gets the wristband, a bank alert "account accessed from a new device"), then rewinds. Out of hearts: Bunnelius thanks you for the free accounts, hearts refill.
5. Ends on a "to be continued" card.
* Dev jump: `g3.html?jump=cp`. Case data lives in `CP_YUZU` so the next cases can copy its shape (docs HTML with `.ln` lines and `data-k` keys, `think` steps with `hl`, `proof`, `reason`, `clone`, `hint`).
* Planned next (agreed): case 2 Platoo (when, conflicting texts, boss half thinks and you finish), case 3 Manao (fake news article, about 200 words), case 4 Baramee (two money messages), a tired Kapi montage through the rest of the queue, the fake Mr. Monkey finale where the player builds Kapi's own inner monologue, then the caged clones' static points the way to Game 4.

### 2q. Bunny easter eggs + kiosk move (26 Nov)
Small hints that someone evil (Bunnelius) has been around all along. None of them are explained in game.
* **Game 1 (village):** Yuzu and Moji mention that someone sent grandma a cute bunny picture that morning. Also a bunny shaped cloud, bitten carrots in the field, a paw print trail, a bunny topiary, and a pink bunny sticker on Baramee's counter phone.
* **Game 2 (city):** the repair kiosk now stands on its own just left of the coffee shop row (x 3.75, clear of the building) and faces the plaza, so the shady guy is shown from the front. It has a BUNNY FIX billboard and a carrot keychain on his phone. The voice clip waveform has bunny ears, and a tiny bunny flickers in the phone status bar during the battle.
* **Game 3 (office, messy):** Kapi's employee of the month photo is peeling (more after the TOOOM thump). The fish's frame hangs crooked with an innocent bunny photo behind it. Also crumpled papers, falling streamers, paw prints, a half eaten carrot on Kapi's desk, a security camera with a red light, the boss nameplate tilted with a TOOOM sticky note, a deflated balloon with bunny ears, and nibbled plant leaves.
* **Guidebook:** after Game 2, an angry bunny doodle ("TOOOM?") appears in the margin.
* Fixed: the shady kiosk guy had disappeared (a comment had swallowed a line, so his rotation was broken).

### 2p. Polish round (25 Nov, 23:30)
- Own icon set (`icons.js`, flat SVG in the palette) replaces emojis in the Game 2 battle (virus badges, moves, weapons, manual, skill tags), the suit transformation (suit, gloves, boots, cape, power stars) and the guidebook (book, words, rules, manual, how). `icon(key)` returns inline SVG; data in g2battle.js now stores icon keys.
- Guidebook: new "rules" tab with the Game 1 anti-scam rules; the weapon manual tab and later reading tips only appear once that game is reached (current page or `kapi_progress`); no PISA labels shown to players.
- Phone Dive is back in front of the grandmas: Yuzu's phone powers up (pulsing rings, a light beam to Kapi, orbiting sparks), Kapi rises and spirals into the screen while shrinking (sparkle trail), white flash and shockwave knock Yuzu over, the camera follows into the screen, then the data tunnel. The camera picks the side with nobody in the way.
- Window exit moved to the free strip of window right of the boss's desk (the desk sits in front of the main window), standing case board hidden for that shot; Mr. Monkey no longer clips into furniture. Handshake shot is wider.
- Mr. Monkey's tail is now a smooth curled tube (monkey.js), in all games.

### 2o. Game 3 pivot, part 1: the new opening (25 Nov, late)
Game 3 is being redesigned from scratch. Only the opening is done; after the briefing the old detective flow still runs so the game stays playable.
- `bunnelius.js`: the new villain Bunnelius, a realistic white-and-brown rabbit (long brown ears, pink inside, brown patch over one eye) with a streamer headset and a purple cape. Cast id `bun` in g3.
- Scene 1, late night at Kapi's own desk: his pink laptop (same as Game 1, canvas screen `LAP.draw('work'|'glitch'|'live')`). The screen glitches, the room flickers, "LIVE" appears, the camera dives into the laptop.
- Scene 2, `liveStream()`: full-screen "BUNNELIUS TV" inside the pink laptop bezel: LIVE tag, viewer count climbing, villagers' panicked chat, subtitles (tap to continue), zoom-ins on the big lines. Script from the storyboard (MUHAHAHA, I am Bunnelius, you destroyed my virus, I'll summon Bunnybot to steal everyone's data and destroy your HQ, a gift for the village, feel my wrath), ending in `thump()`: TOOOM! with motion lines, dust puffs and a quake.
- Scene 3 (updated): `CLONE_CAST` = everyone Kapi knows, one clone each: the 5 village capybaras, the fish, cat, duck, frog, turtle, the mouse (scaled up) and Mr. Monkey ("Is that... me!?"). Originally:
- Scene 3, `cloneScene()`: a night square stage (`CS`, far from the city): Moji, Yuzu, Baramee, Manao and Bingsu face a giant flickering hologram of Bunnelius; a purple scan beam sweeps them; a purple-tinted clone phases in beside each, then rows of clones pop in; Bunnelius laughs "Clones!"; every clone turns to the camera at once, then they scatter into town. Closing line: who can tell who's real now? (this is the hook for Evaluate: telling real from fake).
- Scene 4: back at the desk, the phone rings: "Kapi... come to my office. Now." Then the existing ominous blinds scene.
- The boss's briefing is intentionally a placeholder line "( บทบรีฟของบอส: รอใส่ )" (search `TODO (story)` in g3.js). Everything after it (case board, detective cases, Sompong, showdown) is the OLD Game 3 and will be replaced once the new prompt is decided.

### 2n. Round of 25 Nov (night): guidebook, suit transformation, clearer Game 2, dive stage, bank fixes
- Guidebook (`guidebook.js`): one book for the whole adventure (HUD "📒 คู่มือ" in Games 1 to 3). Every Game 1 word card and every dotted word the player taps (any game) is compiled with the sentence it came from and which game. Tabs: words, the Game 2 weapon manual, and reading strategies for Locate / Understand / Evaluate. Stored in localStorage `kapi_book`; s1 (new adventure) resets it.
- Game 2 opening (storyboard): handshake with Mr. Monkey by the employee of the month frames ("the whole province knows us... more phone calls, get back to work!"), the super suit on display in a glass case with a spotlight, "its power changes with how well you work" (stars = adaptive level from Game 1), then a full-screen transformation (`transformSeq`: rays, spinning silhouette, 4 suit parts slam in, SUPER KAPI! title). Kapi now starts straight in front of the window, so the leap hits nothing; the flight stays above the rooftops.
- Phone Dive: a dedicated dive stage (`DS`, far from the city): a giant glowing copy of Grandma's phone on a neon grid; Kapi shrinks while the camera sinks with him (the phone towers over him), runs, dives head first into the screen, the camera follows through, then the data tunnel.
- Game 2 battle, now ~6 turns (2 per floor), shorter chats, unambiguous questions (connect turns say exactly which two lines to find). Before each floor: villain intro with its moves and the weapon that beats each one. "📖 คู่มือ" button in the battle opens the full move/weapon table. Weapons always show a "beats ⟨icon⟩" tag. Dramatic hits: hit stop, slashes, big damage numbers, CRITICAL tag; getting hit: red flash, screen crack, heavy shake, Kapi card blinks. Virus card collapses after step 1 so answers are never cut off.
- Game 2 story: losing a fight no longer shows Bunnybot (the virus laughs instead). The kiosk cut now clearly shows the capybara in the cap at the phone repair shop answering, then hiding his face, with a "Meanwhile · phone repair shop" caption.
- Game 1 bank and kitchen: floors raised 1.5 cm above the ground (no more flicker), rugs above that; walls, queue rope and plant are solid colliders.
- Game 3: a repeat clue line (same clue already noted) is now circled too, with no penalty.
- The capybara in the cap now stands behind the repair kiosk counter (was clipping into it) in Games 2 and 3.
- Window exit: Mr. Monkey shouts "wait for me!", jumps on Kapi's back and rides along over the city (`st.rider` tracks him each frame), tumbles off on landing, then heads back to the office. Side camera along the window wall so the desk no longer hides Kapi.

### 2m. In progress / next up (picked up from where this round stopped)
Testing still owed for this round:
- Re-run the Game 2 battle autoplay (`/tmp/g4.py "g2.html?jump=dive&lv=1|2|3"`) after the v6 UI and the async skill wheel; check the worked example (floor 1, turn 1) still plays itself and hands over.
- Re-run the Game 3 pharmacy case (`/tmp/g3t.py "g3.html?jump=pharm"`): worked example, two questions per case (`C.judges`), Bunnybot taunt, fingerprint. `/tmp/cold.py` for the focus meter.
- Full English sweep of all three games (`/tmp/enrun.py`), especially the new showdown and battle strings.
- Look again at: the first frame of the Game 2 flight (camera can flash white before the city shot), whether the Phone Dive close-up is ever blocked by Op and Tao, and whether Bunnybot's taunt bubble covers a clue line in Game 3 (it hides after 6 s).

Planned but not built yet:
- Game 3 report: add the showdown result (wrong picks against Bunnybot) and include it in the Game 3 ratio for the growth report.
- Game 3 "prove it" step (optional): after a correct verdict, tap the circled clue that supports it, so the reason is tied to the document.
- Game 3 balance: if it still feels easier than Games 1 and 2 in playtests, lengthen the documents further (more harmless but tempting lines) or raise `need` per case.
- Bunnybot presence: consider one live interference per case (a planted fake line that glitches into the evidence and must be spotted), in addition to the taunt.
- Game 2 length: time a full play; if still over ~5 min, trim pop-out dialogue or the finale board.
- Course deliverables (not code): playtest with at least 3 people (log what they said and what you changed), player instructions, the 3-5 page rationale (PISA mapping + learning theories: scaffolding/ZPD, worked examples, cognitive load, growth mindset, SDT, metacognition, adaptive levels), team contribution declaration.

## 5. Art direction (keep this consistent)

* **Look:** Lil Gator Game style. Flat, bright, two step toon shading (`MeshToonMaterial` with `gradTex` from `world.js`). **No outlines.** Chibi proportions.
* **Palette** (stay inside it; avoid too much orange overall):

  | Name | Hex | Name | Hex |
  |---|---|---|---|
  | cream | `#FBF3E4` | ink (text) | `#3B2A20` |
  | yuzu | `#F4A72C` | yuzu dark | `#E8862E` |
  | maple | `#D9603B` | meadow | `#8DBF5A` |
  | pine | `#3F7A4F` | teal | `#7FCFC4` |
  | river | `#2F6F8F` | sakura | `#F2A7BE` |
  | caramel | `#C98A55` | highlight | `#FFE08A` |
  | glitch purple | `#8B5CF6` | | |

  Glitch purple is **for the villains only**.
* **Scene moods:** office = very corporate but cheerful (cream, teal, peach). Village = warm and rustic. City (Games 2 and 3) = bright, with purple glitch only where the villains are (hack waves, hacked domes, Bunnybot).
* **Fonts:** Mali (headings, UI) and Sarabun (body), from Google Fonts.
* **Characters:**
  * The capybara agent is the provided `Capybara_Agent.glb`, recoloured in code.
  * All other characters are original procedural designs.
  * The fish's water helmet is only *inspired* by fishbowl characters. Do not copy any existing character (no Megamind or Minion likeness).
* **Assets:** Kenney packs (CC0), recoloured per swatch with the scripts in `tools/`.

## 6. Technical gotchas (important)

* **Models are stored as JSON**, `{"glb": "<base64>"}`, next to each `.glb`. This is because the publishing host blocks `data:` URLs and won't serve `.glb`. `world.js` fetches the `.json`, decodes it and parses it. To add a model: copy the `.glb` into `game/assets/<pack>/`, then run `python3 tools/glb2b64.py game/assets/<pack>`. Load it with the `.glb` path (it is mapped automatically).
* Kenney textures live in `assets/<pack>/Textures/colormap.png` (external file, keep it next to the models).
* GLTFLoader turns spaces in node names into underscores (`"Arm R"` becomes `"Arm_R"`). The code checks both.
* The capybara faces **+z** at `rotation.y = 0`.
* Collision: circles `{x,z,r}` and boxes `{box:[x0,x1,z0,z1]}` in `colliders` (world.js). The player radius in Scene 1 is `PR = 0.42`. Keep aisles at least about 2 units wide so the player never gets trapped.
* Saved in localStorage:
  * `kapi_progress`: which scenes are done (`s1`, `bus`, `s2`, `g1`, `g2`, `g3`).
  * `kapi_name`: the agent name.
  * `kapi_prefs`: sound and big text settings.
  * `kapi_logs`: playtest events per run (last 50 runs).
  * `kapi_dev`: developer mode on.
* **Playtest logging** (for the learning evaluation): Scene 1 logs `id_done`, `boss_reached`, `pc_open`, `email_done` (read time, scroll depth), `goal_done` (attempts, wrong answers), `guide_done`, `crew_hi` and `scene_end`. Every game also logs per question in `results`: Game 1 (attempts, hints, time), Game 2 (level, first try, attempts, hints, time, plus hero stars and boss attempts), Game 3 (mode, first answer, attempts, hints, weapon, evidence pick, damage, HP lost, time, plus final HP). Keep this in anything new; it is the data for the learning evaluation.
* Thai typewriter text uses `Intl.Segmenter` so graphemes don't break.
* Mobile first, landscape only (a rotate prompt shows in portrait).

## 7. Publishing to the web build

Run `python3 tools/build_web.py` from the project root. It copies `game/` to `web_build/` and swaps the importmap in every page listed in `PAGES` to the CDN. **Add any new page to `PAGES`.** Afterwards delete `web_build/game.js` (old prototype, not needed).

The CDN importmap it writes:

```html
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
```

`web_build/` can be hosted on any static host (GitHub Pages, Netlify, Vercel) as it is.

## 8. Tools (`tools/`, Python)

| Script | Use |
|---|---|
| `glb2b64.py` | Convert `.glb` into the `.json` wrapper (required for every new model). |
| `recolour.py`, `autumn.py`, `roofvar.py`, `wallvar.py`, `sat.py` | Recolour Kenney colormaps per swatch into palette variants. |
| `csp_server.py` | Local server that imitates the publishing host's security rules: `python3 tools/csp_server.py game 8770`. |
| `multi.py`, `shot.py`, `grab.py` | Playwright screenshot and test scripts (need Chrome and `pip install playwright`). |
| `build_data.py`, `make_datajs.py` | Built `data.js` from the game doc. |
| `build_web.py` | Rebuilds `web_build/` from `game/` (section 7). |

## 9. What to build next

Deadline: **Friday 27 Nov 2026**. All scenes exist, so what is left is review, polish and playtesting.

0. **Decide on the card battle pivot (section 2g)** before more work on Games 2 and 3.
1. **Team review of the new Game 3 trial content** in `g3trial.js` (section 2d). The older Logic Sniper mapping in section 2c and the weapon numbers no longer apply. Check each debate's target, the evidence key it needs, and the "miss" explanations.
2. **Read through all Thai text** in `data.js`, `g2data.js`, `g3trial.js` with the team (typos, tone for Grades 7 to 8).
3. **Playtest with students** on real phones (landscape). Collect `index.html#data` CSV from each device after the session. Watch whether students read the evidence before firing in Game 3 (log events `step_miss`, `hint`, `refill`).
4. **English demo check**: switch to EN and play once; add anything still in Thai via `window.__i18nMissing`.
5. **Results backend** (later, when hosted on GitHub Pages): Google Sheets + Apps Script, sending the same log objects that go to `kapi_logs`. Not built yet by choice.
6. The friend's low poly assets can replace procedural ones (keep them low poly, textures 1024px or less, GLB → run `tools/glb2b64.py`).

How we have been working: one scene at a time from the storyboard plus the game docs, testing each step at 844 x 390 in headless Chrome (Playwright) before moving on. Keep the same UI components (`ui.say` for dialogue, `ui.modal` for cards, circle wipes between scenes, `ui.quest` for the GPS panel) so everything feels like one game.

Useful test hooks: each game exposes `window.__s2`, `window.__g2`, `window.__g3` (state, UI and main functions) so a script can jump around. `ui.next()` advances dialogue.

## 10. Folder contents of this zip

| Path | Contents |
|---|---|
| `game/` | Full source (local three.js), runs offline. |
| `web_build/` | The published copy (CDN three.js). |
| `tools/` | Python helper scripts. |
| `source_assets/` | Original `Capybara_Agent.glb` and all Kenney packs (CC0): car kit, city kit suburban, fantasy town kit, food kit, mini forest, UI packs. |
| `references/` | Storyboard, game doc, the Game 3 system doc (`KapiBarian_Game3_System.pdf`), PISA reading literacy paper and the style reference images. |

## 2ag. Game 3 v2: PISA Evaluate cases, question + evidence, chase montage (26 Nov)
- Both people now hold the SAME kind of paper (ID cards, news stories, bank SMS, HQ orders). The real one has a harmless oddity (expired card, old photo, typo "ค่ะะ", coffee stain), so looks never give it away.
- Tells come from source, purpose or a clash with a trusted source. Lengths: Yuzu ~200 words, Manao ~330, Baramee ~300, finale ~380.
- After stamping: a PISA-style 4-option question with traps (newer, more shares, has a stamp, sounds official). Each wrong option has its own feedback line (`qwhy`). Then evidence: two papers side by side, tap one line from each that clash (`C.vs`, `C.pairs`). Old single "proof" tap is gone.
- Montage: the queue goes past in pairs on the CCTV (REAL / CLONE marks). The last clone runs; the boss chases it into the dark; purple taser flash; silence. Finale: two Mr. Monkeys walk back out of the dark (`fromDark`).
- Other fixes: monkey stays visible while talking (Games 1 to 3), blinds walk is in front of the desk, Kapi hidden during blinds, no traffic in Game 3, Baramee chat bubbles use `.cbub`.
- Test: /tmp/cp7.py <startCase> [ph|mac] [en].

## 2ah. Story fix: no tired boss, Baramee's clone runs (26 Nov)
- The boss is no longer tired. He helps less each case because Kapi is getting better ("try this one yourself, I'll watch the cage").
- Cage rule said once during setup: the CLONE stamp is wired to the firewall cage, which zaps the clone frozen and pulls it in. Caught clones now fly into the cage instead of teleporting.
- Case 3: Baramee's clone tears free before the cage can pull it in and runs down the street (z -12.4). The boss chases it with the zapper (`runaway()`).
- Then "one hour later": Kapi checks the rest of the queue alone in the montage (pairs, REAL / CLONE marks).
- Finale: two Mr. Monkeys walk back out of the dark carrying the frozen Baramee clone and push it into the cage. Each claims he caught it.
- Finale CCTV: monkeys stand at z -14.6; ccCam raised with near plane 1.7 so the booth sign doesn't block their faces.

## 2ai. Losing, adaptive retries, new cutscenes, phone layout (26 Nov)
- Stars: every case starts with 3. Every wrong pick (face, question, evidence) costs a star and shows a hint. A second wrong face also plays the "real one gets caged" scene.
- 0 stars = `failScene()`: blackout, Bunnelius hijacks the CCTV, the real one is pulled into the cage, the clone walks into the safe room, bank alerts drain the village, then an emergency firewall reset. The case restarts.
- Retries (`tries[id]`, `cpVariant()`): try 1 = second version of the case (`CP_ALT`) with sides swapped; try 2 = first version swapped; try 3 = second version. Answer order is shuffled on every retry. `cpSwapAB()` swaps every lone A/B label in the texts; i18n has the swapped English too.
- Help goes up per fail: rule card about the last mistake (`lastErr`) → (2+) orange frames on the lines worth comparing and only 3 options → (3+) worked example notes, then a 2-option transfer question (`C.transfer`). Help goes down: if the last case was clean on the first try, boss notes are dropped.
- Logs: `cp_miss`, `cp_fail`, `cp_case` (with tries); `st.results` has `tries` and `help` for the growth report.
- Runaway (`runaway()`): alarm in the booth, clone bolts off the CCTV, dashes past the boss, Kapi says he'll handle the rest, tracking camera chase with a knocked-over sign, wide shot with Kapi in the booth and a purple flash.
- Return (`comeBack()`): fog and a flickering street lamp, low camera, the two Mr. Monkeys revealed one at a time, then they drag the frozen clone into the cage and Kapi stands up.
- Boss walks around the queue and booth (`pathTo` waypoints); lockdown positions spread so the boss and Kapi don't overlap.
- Phone: lock-screen phone turns sideways above the dialogue; Game 2 phone pop-up scrolls inside; Game 2 board strings lighter; Game 1 computer dock and meter fixed; walk hint hidden during dialogue.

## 2aj. Game 3 logic, flow, overlaps, ending (27 Nov)
- Logic: second versions now share the same facts as the first (Yuzu's real card is always the expired 2018 one). One way of losing: every wrong pick costs a star + hint; the old "second wrong face" scene is gone. Retry lines say what happened ("swapped places" vs "new papers"). The boss explains the 3 stars once; the star counter pulses when it refills each case.
- Flow: first evidence step has a boss line explaining pairs; evidence columns are labelled (clone's paper / other paper); the montage is labelled as a time skip.
- Cage: clones shrink into data figures on a 15-slot ring grid (`toCage`, `cageIn`, `SLOTS`), so nothing stands inside anything.
- Paths: boss walks a corridor at z -14.4 (between window and queue) and stands at (-1.3, -16.9), clear of the cage; the runaway starts left of the queue; the queue hides before the return.
- Test mode: `g3.html?jump=cp&ovl=1` logs every character overlap (and anyone inside the booth or cage) to `window.__ovl`, with the dialogue line on screen. Last full runs: 0 overlaps.
- Ending: cage flickers, purple signal to the edge of the city, one-frame CCTV glimpse of the tiny real Bunnelius in a dark room ("...they've forgotten me", no portrait), Kapi asks, Mr. Monkey: "...I know him. Back to HQ." Then `cpReport()`: per-case result, traps met, growth, a rule to keep, "next: Game 4".
- Noted for later: adaptiveness as one level that moves case by case and carries between games (level.js already has `levelFrom`/LEVEL); Manao case rework so it is about identity.

## 2ak. Game 4 started: the flashback (27 Nov)
- New page `g4.html` / `g4.js` (in the menu as "เกม 4 · ไดอารี่ของบันนีเลียส"). So far only the flashback, then a "coming next" box.
- Flashback in a "memory" look (sepia filter, letterbox bars, title cards `#memory`):
  1. HQ, years ago: young Bunnelius (no cape, teal agency scarf, scale 0.34) at his little cockpit desk under the photo wall; Mr. Monkey steps out of the lift and hangs his employee of the month frame.
  2. Village set (x 70): big shade tree, bench, Yuzu's stilt house. He teaches Yuzu her phone; Manao brings a carrot (he nibbles it). A red scam virus bursts out of the phone; he jumps in, zaps it with his teal zapper, the blast throws him into the tree; cartoon stars.
  3. HQ at night, rain: bandaged, he peeks out of the lift; Mr. Monkey says "...sorry, Bunny... for now... someone has to do your work..." and hangs the fish's frame over his. Close-up: ears drop. He only heard half.
  4. HQ front door (x -70), rain: he walks out with his things in a spotted cloth on a stick (Tom and Jerry style), looks back, the door slams, he hops away down the path. Card: "...the last day anyone saw him at HQ".
- Test: `/tmp/fb.py` records the whole flashback.
- (27 Nov, later) The flashback is now told by Mr. Monkey: `present()` (HQ, the night Game 3 ends: Kapi asks about the tiny bunny, "I've never told anyone... but you should know") → `flashback()` with his narration lines (cast `tell`, no portrait) → `after()` ("I think that's why he's doing all this, he thinks I abandoned him... I've tried to find him but all I found was this", hands over the diary, "I can't bring myself to read it, will you?").
- Scene 3 changed: weeks later, daytime party. Mr. Monkey hangs the fish's photo over Bunnelius's while the fish bounces with confetti; "As for Bunny... while he recovers—" is drowned out by the fish's cheering. Cut to Bunnelius at his cubicle, bandaged: ears drop, he takes off his agency scarf and leaves it on the desk. Then the night exit with the bindle.
- The wide office camera (-3.6, 3.0, 0.6 → -8.6, 1.4, 0.7) is the one that sees the photo wall without partitions in the way.
- (27 Nov) Diary page 1 + tree cutscene. `readPage(PAGES.p1)` (`#diary`): the page never names the place; step 1 pick the place (map + 4 options, each wrong one has its own reason), step 2 tap the 2 lines that together prove it (`need`), orange frames after 2 wrong tries. Then `toTheTree()`: night village, Kapi runs to the bench, a memory flash of Yuzu laughing, page 2 glows in a hollow of the tree. Dev jump `g4.html?jump=p1`.
- (27 Nov) Diary page 2 + market cutscene. Page 2: the AI starts praising him ("AI praises me every day, it must understand me"); place = stall 12 (curry smell at 5am + the one who gave him carrots; two valid line pairs via `need: [[..],[..]]`); then an `extra` question: why did he trust the AI? (answer: it praised him when he felt forgotten) with the lesson that praise doesn't mean someone understands you or means well. `toTheMarket()`: market set at (VX-7, VZ+7) with stalls 10/11/12, memory flash of him setting up the scam alert app for every stall, page 3 glows under Manao's counter. Dev jump `?jump=p2`.
- (27 Nov) Diary page 3 + the hideout. `theCall()`: Kapi phones Mr. Monkey about the half memo, he sends the full one. Page 3 has the cropped memo pasted in ("...the fish will work in place of Bunnelius..."); `memo` step: what did the full memo mean (traps: fired forever / fish is better / doesn't want him back), then tap 2 lines the AI cut off (any 2 of m1 "while he recovers", m3 "temporary", m4 "his place always waits"). Then where: BUNNY FIX kiosk (his name on the sign + phone repair shop opposite the coffee shop; the Game 2 easter egg). `toTheKiosk()`: city plaza set (CX 0, CZ 70), hollow kiosk with purple screens; through the window: the giant avatar on the big screen and the tiny real Bunnelius in front of it; he turns: "Who's there!?" Kapi: "I'm not here to catch you, I came to talk." Dev jump `?jump=p3`. Next: the conversation/confrontation and the ending.

## 2al. Game 3 rework: open window booth, no lives, Mr. Monkey coach (27 Nov)
- Booth: back wall has an open interview window; the people outside are rendered by `ccCam` (y 1.45 → look 1.3; boss case 2.35 → 2.2). While that view renders, Kapi and the booth shell (`cpStage.kiosk`) are hidden, so near plane is 0.3 and faces are no longer clipped. Small CAM monitor on the desk corner holds the hijack overlays (`booth3.tv`). Glass pane slid to the far left so its edge never crosses a person.
- No lives. Losing only comes from a wrong stamp (`failScene`, then retry with the variant case and `support = 2`).
- Reading is free: papers can be opened in any order, notes auto advance, nothing forces A, B, file.
- Coach (`coach`): Mr. Monkey on the intercom notices and gets louder (vol 1 to 4, red "shouting into the intercom" bubble at 3+). Signals: rush (stamp with nothing read), no file, half read (at most 2 stamp blocks per case), idle, wrong reason (nudge → strategy → 2 options left → flashing model), repeat trap ("Again!"), wrong evidence (says which half was right → orange frames → flashing pair). Support level 0 to 2 moves per case and is saved in `localStorage.kapi_coach`; in the finale the voice is Kapi's own thinking.
- Evidence must prove the chosen answer (strict pairs per case and version).
- Runaway ends with a wipe straight back in the booth; montage has a clock 23:05 → 00:40 and the queue shrinks.
- Report: per case who / why / evidence (first try, after a hint, with help), "Mr. Monkey noticed..." notes, traps met, help level start → end.
- Test hooks: `#booth[data-cs]` = case index while the desk is live. Scripts: `/tmp/cp15.py <case> [ph|mac] [en]` full run with `?ovl=1`, `/tmp/lose.py` rush, idle, no file warnings, wrong stamp, retry.
- (27 Nov, later) Fixes: capybaras missing their left paw (`hideBag` used to hide 'Strap holding paw', which is the only left paw; it now stays and pivots with the left arm, world.js). Manao evidence also accepts the fake renewal link line (f_3). The finale monkeys start out of sight so they no longer pop in before the fog scene. Mr. Monkey (A) now carries Baramee's frozen clone in both arms (`hold()` in `comeBack`), then tosses it in the cage. Dev: `g3.html?jump=cp&cpcase=3&carry=1` tests the carry.

## 2am. Final check pass on the friend's 27 Nov build (28 Nov)
Played every scene with bots on phone (750x312) and laptop, Thai and English, all right and with mistakes. No page errors.
- **Game 4 adaptive coach + report (new):** support 0 to 2 carries over from Game 3 (`localStorage.kapi_coach`, else `kapi_level`). High support crosses out one wrong option at the start (in the AI rounds the AI's own version always stays, it is the lesson); misses bring Mr. Monkey radio hints, orange frames, then a flashing answer. Support moves after each task. Logs to `kapi_logs` (scene g4) with time per part (`part` events: story, note, ai, ending), saves `kapi_progress.g4`, `kapi_level.g4`. End report like Game 3's (`.g4rep`). Test: `g4.html?sup=0|1|2`, `?jump=gp|ai`.
- **Bunnelius is female everywhere** (user decision): Game 4 Thai uses เธอ, young Bunnelius says หนู/ค่ะ; Game 3's last line is "...ผมรู้จักเธอ"; English uses she/her.
- **Grandpa Mochi:** Kapi first meets him in Game 4, so he is out of the Game 3 queue, montage and clone crowd, and Game 1's report credits the AI voice rule to Bingsu and Baramee.
- **New Kapi model** now also in the loading art and the icon (`render_loading.html` re-rendered).
- Game 2 reads Game 1's score from the real number of Game 1 results (was /9).
- Game 3 report has the same three buttons as Games 1 and 2 (replay, menu, Game 4).
- English: about 240 new lines (Game 4 all of it, Game 2 battle talk, Game 1 tutor, Game 3 tutor). Game 3 Tips are translated before keyword marking. Game 1's full speech paragraph is translated part by part.
- Docs: target players are Grades 7 to 8 (ม.1 to ม.2).
- Bot test kit: `/tmp/play/drive.py <url> <bot.js> <tag> [--mac] [--en] [--mode right|mix]`, bots `g1.js g2.js g3.js g4.js s1.js` (+ `common.js`). Test hooks: `window.__cpC` (Game 3 case), `window.__g4P`, `window.__g4R` (Game 4 page/round).
- **Playtest tracking (28 Nov):** `game/tracker.js` sends each finished scene (`track(E)` in every `saveLog`) and any scene left halfway (`trackLive`, on pagehide, status `quit`) to a Google Apps Script Web app. URL and default class code live in `game/config.js` (empty = nothing sent). `?class=CODE` on any link is remembered per device. A random `kapi_pid` per device joins one player's scenes. Script and setup: `tracking/Code.gs`, `tracking/README.md` (tabs Sessions, Answers, Events, Summary). Kapi now speaks gender neutral (ฉัน, no ครับ) everywhere.

## 28 Nov (round after the friend's 28 Nov build)
- **Tracker:** `game/config.js` TRACK_URL is now the live Apps Script Web app. Nothing is sent in dev mode.
- **Menu button** (☰ เมนู, top left) on every page but the title screen, with a "leave the game?" check (`ui.js`, `#menuBtn`, `#leaveAsk`).
- **Title screen:** bigger logo and game rows, each game shows its Thai name with the English name under it.
- **Game 4:** the fish photo is in the Employee of the Month frame; the fishing scene is a new lakeside set (pier, boat, ducks, stilt houses) with Grandpa Moji sitting and fishing (dev jump `g4.html?jump=pier`); the kiosk now stands in a Game 2 style city block (city group at x 0, z 120).
- **Report book** (`reportbook.js`, `reportface.js`): replaces every end-of-game report. Tabs 1 to 4 plus 5 (overall: skill stars, best at, practise next, total time and words). Opens from the title screen too (📒 สมุดรายงาน). Saved in localStorage `kapi_report`. Kapi's face per tab is rendered from the 3D model (g2 to g4 in the suit, overall with a medal), mood follows the stars. Skills follow the game labels: Locate = G1, Understand = G2 + G4, Evaluate = G3.
- **Game 2 battle panel:** bigger skill buttons and text, the connect step has a "tap 2 chat lines" hint, fits 844×390 phones.
- **Still waiting:** the new game name, and the new super-suit model (swap into `reportface.js` SUIT / the suit builders, then `python3 tools/glb2b64.py game/assets`).

## 28 Nov (afternoon): new super suit model
* Kat's suit model `capybara_superhero_v2.glb` is now `game/assets/kapi_hero.glb` (+ `.json`, made with `tools/glb2b64.py`).
* `world.js`: `loadCapy()` also loads it; `makeCapy({ ..., hero: true })` builds it with `makeKapiHero()` (toon shading, black outline shells kept, sized to Kapi's height x1.1, shoes on pivots so the feet swing).
* `hero: true` is set on the Game 2 `SUIT` (g2.js) and the report book `SUIT` (reportface.js), so the suit stand, the transform, Kapi in the city and in battle, dialogue faces and report book faces all use it. The report book no longer adds its own cape/star to the suit (the model has them).
* Game 3's detective coat and fedora are a different look and were left as they were.
* Tracking already sends `lang` (th or en) in the Sessions tab.

## 28 Nov (evening): Game 4 world + Mr. Monkey fixes
* New `game/village.js`: the Game 1 village (copied from s2.js: lake, pier, houses, hot spring, market, gate). Game 4 builds it with `buildVillage()`, so the big tree scene, the market and Grandpa Moji's pier are the real Game 1 places. Game 1 still has its own copy in s2.js: change both if you edit the village.
* Game 4 city scenes: the HQ door is now at the foot of the Anti-Fraud Org tower in the city; BUNNY FIX has real shophouses behind it and lanterns; both use Game 3's evening lighting (`night(on, rain, city)`).
* Mr. Monkey: removed the hip filler block on his bottom; surprised face only raises his brows (portrait.js); in Game 3 the booth CCTV is hidden from the window view and the booth lamp moves above him, so nothing sits on his face.
* Game 3 stamp: the whole stamp + ink pad is now the tap area (`stampHit` in g3.js).

## 28 Nov (night): report book redesign
* `game/reportbook.js` redrawn as a scrapbook: squared paper, Kapi polaroid, a result sticker (เยี่ยมมาก!/ดีมาก!/สู้ ๆ นะ!), a strip of counts (first try, with help, missed, time), big emoji sticker cards stamped ✅ 🔁 ❌, and doodles.
* The right page is never empty: before a card is tapped it shows 🌟 what went well, 🎯 what to practise (with each card's tip), 💡 one thing to try, and Mr. Monkey's line. Tapping a card shows that task; "กลับไปหน้าสรุป" goes back.
* Tab 5 has a "Smart Reader" certificate with the player's name, total counts and one row per reading skill.
* Same data as before (saveReport in each game), so nothing else changed. English strings are in i18n_en.js.

## 28 Nov (night): music
* Tracks are in `game/assets/music/` (mono 80 kbps). `sfx.js` has `music(name)` (loops, cross-fades, the built-in tune goes quiet) and `sting(name)` (one-off, dips the track). Use them as `ui.sfx.music('village')`, `ui.sfx.music(null)`, `ui.sfx.sting('defeat')`.
* Where each plays: menu loading · office (s1) opening · bus ride bus · Game 1 village, bank inside the bank, ending celebration · Game 2 office opening, suit-up suit (from 0:03), out of the window flying, city = built-in tune, dive phone_dive then inside_the_phone, boss's last turn critical_attack, losing a fight defeat, finale celebration, hack livestream · Game 3 LIVE takeover livestream, clones clone, checkpoint rain (75 s loop cut from the livestream), booth inside_the_booth, tiny Bunnelius on the TV shrinking, report celebration · Game 4 present/office rain, flashback flashback, pier village, BUNNY FIX scheme_bunny, arrest + report celebration, snow leopard livestream.
* No city track was given, so the city keeps the game's own light tune. Add `assets/music/city.mp3` and call `ui.sfx.music('city')` in startExplore() of g2.js and g3.js to use one.

## 29 Nov: playtest iteration (HANDOFF_ITERATION.md)
Everything in "Must do" 1 to 7 is built, plus three extra asks from Kat: a full Thai/English pass, a simple how-to card at the start of every game, and a much shorter mission email. Not done: "Ask Kat first" (mission locks) and "Nice to have".

**Controls (`ui.js`)**
* Input mode: `body.in-touch` (phones, tablets) or `body.in-keys` (laptops). It starts from `matchMedia('(pointer: coarse)')` and then follows what the player uses: a finger on the screen switches to touch, a WASD or arrow key switches to keys. `INPUT`, `setInput()`, `walkText()`, `talkText()` are exported.
* Touch: joystick (bigger invisible hit area) + a big talk button (💬 + label, 108 px, 92 px on short phones). Laptop: no joystick or jump button, a small key legend bottom left (`#keyhelp`), the talk button shows "E".
* Tap-to-walk is gone in s1, s2, g2, g3. Tapping the person or door you stand next to still talks (`tapTalk()`).
* "Buttons sometimes don't work": the talk and jump buttons fire on `pointerdown`, and a second finger's tap (while the thumb holds the joystick) is turned into a click when the browser drops it (global fallback at the top of `ui.js`). The joystick lets go when a dialogue opens.
* The orange off-screen arrow no longer sits on the mission card, HUD or mini map (`clearOfHud()`).

**How-to cards:** `ui.howTo({ game, title, goal, steps: [[icon, bold, small]], note, walk })`. `walk: true` adds the move/talk row for this device. Shown in s1 before the first walk, Game 1 after the arrival (and on replays), Game 2 after the intro (and `?skip=1`), Game 3 when Kapi first sits in the booth, Game 4 before the first note. Settings has a "📖 วิธีเล่น" button that opens the last card again.

**Scene 1:** the laptop email is 3 lines (ที่ไหน / เกิดอะไร / งานของเรา) with no news clipping. The goal question still points at the "งานของเรา" line.

**Game 1 (`s2.js`, `g1gen.js`, `data.js`)**
* `HEARTS = 5` (was 4), first miss on a question still free. Hearts now show on the quest card (they were hidden, so players lost them without noticing).
* Quest card says "หาคำที่ตรงกันทุกคำ ไม่ใช่แค่ความหมายคล้าย"; the how-to card has a ✅/❌ example of exact words vs similar meaning.
* Mini map (`MM()`, `#mmap`, top right): village, lake, bank, Manao's house, Kapi's arrow and each villager's face (pulsing orange = not heard yet, tick = heard). People inside buildings are drawn at the door.
* B4 now reads “ถ้าไม่แน่ใจ ... อย่าโทรกลับเบอร์ที่โทรเข้ามา” (two anchors; it was too easy to mix up with B3 "เบอร์ที่โทรมา").
* R1-x are generated replay questions (the id is just the position). About 1 in 10 had no word unique to the answer (e.g. "บนเว็บไซต์ทางการ" vs Bingsu's "ไม่ใช่เว็บไซต์ทางการ", only "บน" differs). The generator now requires at least one word nobody else says.
* Bug fixed on the way: with 5 hearts the old hidden score line threw `RangeError` and the question card never drew (so the Q1 tutorial chips were missing).

**Game 2 phone battle (`phonebattle.js`):** step dots ①②③ in the info panel + a yellow "ขั้น n/3" badge on the question line; on the whole first floor (after Kapi's worked example) a non-blocking spotlight lights what to use next and the radio says the step once. Checked at 750x400.

**Dialogue:** "◀ ย้อน" next to Auto steps back one line (Backspace on a keyboard). Only within the current conversation.

**End screens:** `starReveal()` in `reportbook.js` shows 1 to 3 big stars (same `starsFor()` rule) before the report book opens, for all four games.

**Tracking:** Game 1 sends `misses` as a number (`wrong_who` keeps the names) and `level` in `scene_end` (1 easy card = most help, 3 hard). `Code.gs` turns any misses value into a number and reads `class` from either place. The class code is saved by `boot.js` on every page, so `index.html?class=M1-3` now survives the move to the next page (it used to be lost, which is why the column was empty). Kat must paste `Code.gs` and deploy a new version (tracking/README.md).

**Translations:** ~90 new English lines. A static scan plus bots that played every scene (phone and laptop, Thai and English, right answers, mistakes and losing) found: the step labels in the battle info panel, B2 hints, the November calendar, two battle lines that kept Thai words, attribute text (alt/aria/title) inside new content (fixed in `i18n.js`), and two English names for the village ("Bueng Kapi" → "Kapi Lake" everywhere). Generated replays and the vocab popups stay Thai-only by design. `g4.js` still has dead code (pages p1 to p3, `toTheTree`, `toTheMarket`, `theCall`) that is not translated because it never runs. Also fixed: `?lang=en` / `?lang=th` on a link now really sets the language (it was in the setup notes but not built), "Grandma Op/Tao" vs "Grandma Frog/Turtle" now use one name each, and the report card titles "AI รอบ n" in Game 4.

**Test kit:** `tools/playtest_bots/` (README inside): `drive.py` + `bot.js` autoplay every scene and list untranslated text, `scan_i18n.mjs` is the static scan, `add_i18n.py` adds English lines from a JSON file. Last full runs: 0 missing English lines and 0 page errors in all 7 pages.
