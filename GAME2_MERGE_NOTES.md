# Game 2 changes for merging into Kat's build

Base: "KapiBarian (2).zip" (25 Nov). Copy the files listed under "Game 2 files" over hers.
Shared files: changes listed by hand so her Claude can apply them.

## Game 2 files changed
- `game/phonebattle.js` (and `web_build/phonebattle.js`, identical): the in-battle 📖 manual panel used class `card`,
  which also matched the skewed attack-card style `#pb .card` in style.css, so it rendered tilted and squashed.
  It now uses class `mcard` with its own small style block injected from phonebattle.js (id `pbManCss`).

- `game/g2.js` (and `web_build/g2.js`): the case board shows only ยายยูซุ (the two "??? ยังไม่รู้ว่าเป็นใคร" photos are gone).
  `boardItems()` pins just her photo; `boardStrings()` ties her to the 🐰 number at the end instead of chaining ยายอ๊บ → ยายเต่า.
  ยายอ๊บ and ยายเต่า still stand with her in the city (no change there).

- `game/phonebattle.js`: monster-battle style layout for the virus fight. The root gets class `mb`. Virus name and HP panel (with numbers) at
  top-left of the fight side, Kapi's name/HP/FOCUS panel bottom-right, the radio bubble beside it, and a command box along the
  bottom: question bar on top, 2x2 grid of skills / answers, and an info panel (step + skill in use, `#pbInfo`).
  New elements: `#pbVhpN`, `#pbHpN`, `.pb-box`, `#pbInfo`. All CSS is injected from phonebattle.js (style id `pbMbCss`).

- `game/g2.js`: the battle radio helper is Mr. Monkey instead of น้องบิงซู (`createPhoneBattle({... radio: bossImg, radioName: 'Mr. Monkey (วิทยุ)', radioVoice: 'monkey'})`).
- `game/phonebattle.js`: radio shows the speaker's name, plays `sfx.voice(radioVoice)` and uses bigger text (14px).
  Tutorial spotlight `spot(targets, arrowAt)` / `spotOff()`: dims everything except the targets and the radio, with a pulsing
  ring and a bouncing hand. Used on floor 1: the "read" button, each step of Kapi's worked example (virus move → skill →
  question → answer), and the player's first turn (virus move + skills, then the chat lines to tap). Demo radio lines were
  rewritten as Mr. Monkey talking ("ดูก่อนนะ! ...").

- `game/phonebattle.js`: tutorial pauses. `spot(targets, arrowAt, onTap)` / `spotTap()` hold each step until the player taps
  (a blinking "แตะเพื่อไปต่อ ▶" shows in Mr. Monkey's box). Kapi's worked example now waits for a tap before each move
  (virus move → skill → question → answer), and the "ตาเธอแล้ว!" handover line waits too. No auto-advance timers remain in the tutorial.

- `game/phonebattle.js`: the player's first real question (connect the chat lines, "posted today") has no spotlight now.
  Only Kapi's worked example is guided; the `tut()` spot calls in `wheel()` and `connect()` were removed.

- 2026-11-27 `game/phonebattle.js`: **virus intro talk.** New `villainTalk(F, k)` runs before the move card: a dimmed screen,
  a big CSS virus (spiky, angry eyes, floor icon) and a speech bubble with 3 villain lines, one tap per line ("แตะเพื่อไปต่อ ▶"),
  robot voice. Lines live in `VTALK` (per floor) or can be overridden with `F.talk` in g2battle.js.
- 2026-11-27 `game/phonebattle.js`: Mr. Monkey's radio text is bigger (17px, name 13px, face 46px, box 56% wide).
  Bottom row is swapped: Kapi's HP card is on the left, the radio on the right.
- 2026-11-27 `game/g2.js` `arenaFx`: battle camera reframed so Kapi is visible above the bottom UI. Kapi stands left
  of centre facing the virus (`player.position (AR.x-0.9, 0, AR.z-0.5)`, `rotation.y 1.2`); the virus floats top-right
  at (4.6, 1.35, -2.6) and the hit/die bursts and lunge were moved to match.

- 2026-11-27 `game/g2.js` `finale()`: removed the boss report-writing step (`bossB2`, "สรุปรายงานส่งผม 3 ส่วน") and the
  scrapped mysterious-number plot: no 099-555-0123 pieces on the board (`st.pieces` stays empty), no "call this number" /
  repair-stall phone scene, boss line and board caption reworded. Finale is now: board → Bunnybot hack → results screen.
  (`bossB2` and the dev jumps `?jump=b1|b2` are left in the file but unused by the story.)

- 2026-11-27 `game/g2.js` arena: **3 different viruses.** One 3D body per floor, shown by `arenaFx.setFloor`:
  TH purple spiky ball, LR green crystal with orbiting chain links, EL red dodecahedron "speaker" with sound rings + gold crown (boss).
  `g2battle.js` floor colours: TH #8B5CF6, LR #22B573, EL #E8484E. The 2D virus in the intro talk also changes shape per floor (`.vt-k0/1/2`).
- 2026-11-27 `game/g2.js` arena: **Pokémon camera.** Over Kapi's shoulder: Kapi big, seen from behind, bottom-left; virus small, top-right.
  Positions in `const VP = { x: 7, y: 1.6, z: -2, kx: 0.5, kz: 4.5 }`, camera (0, 1.6, 7.5) → look (2, -0.5, -3), solved for 844x390.
  (Replaces the earlier "Kapi visible" reframe of the same day.)
- 2026-11-27 `game/phonebattle.js`: Mr. Monkey's box moved under the chat phone (bottom-left, fixed, `--rh` 96px; chat bottom raised to fit);
  Kapi's HP card sits bottom-right above the command box.
- 2026-11-27 **three powers only:** "สรุปใจความ / Sum Up" (`final`) removed from `SKILLS`, the manual and the results screen.
  The boss floor's 2nd turn is now a Paraphrase (twist) turn about the ministry notice ("ไม่เคยส่งคลิปเสียงขอข้อมูลผ่านแชท").
  ALL-OUT ATTACK banner now plays on the boss's last turn.
- 2026-11-27 floor 1 chat: the grey system line "ข้อมูลรูป: ถ่ายเมื่อ 15 มี.ค. 2565" is now a message from หลานต้น
  ("รูปนี้ผมเคยเห็นในข่าวตั้งแต่ 15 มี.ค. 2565 แล้วนะ"); the Connect question, hint and lesson were reworded to match.
- **English (i18n_en.js, shared, NOT edited):** the new Thai lines above (villain talk lines, หลานต้น's photo line, the new boss
  paraphrase question/options/lesson, the new banner text) have no English yet; in EN mode they show in Thai.

- 2026-11-27 `game/phonebattle.js` bug fix: in Kapi's worked example, tapping "continue" very fast froze the tutorial
  (the skill buttons weren't drawn yet). The demo now waits for the buttons.

- 2026-11-27 `game/g2.js` **employee-of-the-month opening** (`eotmOpening()`, runs first in `intro()`): camera on the EOTM frame,
  Mr. Monkey announces Kapi as employee of the month, Kapi's photo flies from his paw and slaps onto the snow leopard frame.
  Done with a temporary leopard-only copy of the frame (`eotmFrame` imported from eotm.js, not edited) that is removed on the slap,
  revealing the existing taped-over frame (leopard still peeking out). Then the old handshake cutscene plays.
- 2026-11-27 `game/g2.js` **suit item-get** (`suitItemGet()`): while Mr. Monkey introduces the suit, a white-outlined suit image
  with spinning light rays and "✨ ชุดซูเปอร์สูท ✨" pops up top-centre in front of everything (CSS injected, id itemGetCss);
  removed right before the transformation sequence.

## Game 1 changes (made here, NOT Game 2 files — merge these too)
- `game/s2.js` + `game/data.js`: **ปู่โมจิ (Grandpa) removed from Game 1.** `IDS` is now manao/bingsu/barami; his model,
  fishing rod/bob are hidden and `NPC.moji` is deleted after setup; his arrival-tour stop and ending/lose lines are gone
  (his "rabbit" line now goes to แม่มะนาว, his "without the officer" line to ยายยูซุ). All "4 people / 4 questions" counts use
  `IDS.length` / `R1N = 3`. The story still mentions ปู่ in แม่มะนาว's speech (he answered the call), he just isn't someone you find.
- `game/data.js` QUESTIONS: Q1 (Grandpa's answer) removed; Q2 is now the tutorial question. Report row B2 (Grandpa's line)
  replaced with แม่มะนาว's "มีคนพยายามเข้าใช้บัญชีจากต่างประเทศ". Grandpa's keys removed from the `h1` hint maps.
- `game/s2.js` **adaptive report**: `reportLevel()` reads round 1 (locating) first-try results: 3/3 → hard (all 5 rows, hints after
  the 3rd send), 2/3 → mid (4 rows, hints after the 2nd), 0-1 → easy (3 rows, hints after the 1st wrong send). Mr. Sompong row B5 is
  always included (Game 3 needs it). Grandma says how many rows and why; level is logged (`report_level`, `board_start`) and kept
  after a lost round. Replay (generated) runs make 3 + 4 questions instead of 4 + 4. End screen totals use the real number of questions.

## Shared files changed
- None so far.

## Merge 2026-11-27: friend's Game 3 + Game 4 (from KapiBarian_code.zip)
No file was changed on both sides, so this was a straight combine, with no hand-merging.
- Taken from her build: city.js, g3.js, i18n.js, i18n_en.js, index.html, style.css, ui.js, world.js, g4.html, g4.js, HANDOFF.md, README.md, tools/build_web.py.
- Kept from ours (Game 1 + Game 2 work): data.js, s2.js, g2.js, g2battle.js, phonebattle.js, eotm.js usage.
- Checked: Game 1 and Game 2 played through after the merge; Game 3 and Game 4 run with no errors up to their puzzles.
- Still open: the new Thai lines in Games 1 and 2 have no English in i18n_en.js yet (they show in Thai in English mode).

## 27 Nov (after merge)
- Game 2: the number 099-555-0123 on the locked "source" door after the last floor is gone (door now shows 🐰). Dead number-piece code removed from g2.js (piece fields, numHTML, board item). Files: phonebattle.js, g2.js.
- Game 3 (her file g3.js): tapping the stamp now makes Kapi's paw reach in from the bottom-right, grab the stamp and follow the mouse/finger; the arm stretches (and thins) when the pointer goes far. Tapping a face slams it down there. New helper stampReach() near meImg; used in the face-pick step. CSS is injected from JS (no style.css change).

## 27 Nov: new Kapi model (capybara_agent.obj)
- Converted to assets/kapi_agent.glb + .json (17k triangles after dropping the *_contour outline shells; the game draws its own ink outline). Converter keeps vertex colours; colours for parts without them are stand-ins until capybara_agent.mtl arrives.
- world.js: makeCapy({ kapi: true, ... }) builds Kapi from the new model (feet split off so they swing; waddle instead of arm swing). polo/trim recolour the jacket/cuffs, so the Game 2 suit and Game 3 detective coat still work. Villagers keep the old capybara model.
- kapi: true added where Kapi appears: s1, s2, bus, g2, g3, g4 (players, portraits, figurines, the employee-of-the-month photo, both SUIT looks).
- Mr. Monkey: waiting for monkey_agent.obj (the zip only had the .mtl).

## 27 Nov: Game 2 style tutorial in every game
- New shared file tutor.js: tutor({targets, arrow, text, who, img, pos}) dims the screen, lights the targets, rings + finger on the arrow target, shows a message card, waits for a tap. CSS is injected from JS.
- Game 1 (s2.js): first question walks through 3 steps (tap the quote words, go find the speaker, chunk mode in the speech window). Each plays once; the old toasts stay as reminders.
- Game 3 (g3.js): first booth case: the two cards, our file, then the stamp and the faces on the monitor (Mr. Monkey on the card).
- Game 4 (g4.js): first diary page: the page, the question and map, then the proof lines + confirm button.

## 27 Nov: Game 3 tips + Game 4 redesign
- Game 3 (g3.js): Mr. Monkey's hints after a wrong answer (wrong reason, wrong evidence pair, the rule card after a wrong stamp) show a "💡 Tips" label, and key words (who issued it, our file, evidence, quoted words...) are highlighted. List in TIP_KW.
- Game 4 (g4.js, index.html title "ตามหาบันนีเลียส"): new flow. Story (kept) -> Mr. Monkey: find Grandpa Moji -> Grandma Yuzu's fridge note, solved with the old diary mechanic (tap place, prove with 2 lines) -> pier cutscene: Grandpa tells about her employee code AF-04-17 and her Gen AI company "บันนีชิลด์ AI" -> 2 quick rounds "AI vs the real text" (PDPA summary; her own privacy promise vs the AI rewrite): tap the twisted words, pick what the real text means; each round reveals where AF-04-17 messages come from -> BUNNY FIX kiosk -> arrest (PDPA). Jumps: ?jump=gp, ?jump=ai. Old diary pages/tree/market scenes are still in the file but no longer called.

## Dev menu: Game 4 (27 Nov)
- game/dev.js: added a "เกม 4 · ตามหาบันนีเลียส" group to JUMPS (start, ?jump=gp, ?jump=ai, ?jump=kiosk). "ปลดล็อกทุกฉาก" now also sets g4:true. Shared file: dev.js.

## Game 3 stamp fixes (27 Nov, evening)
- Bug: the CCTV monitor showed the two people mirrored (person A appeared on the right half, but the left half was A's tap target), so stamping the face of the clone could cage the other one while still counting as correct. Fixed by standing A on the left (x 2.88) and B on the right (x 1.62) in the queue and in the montage. Card A, monitor left and person A now all match.
- Stamping now lands on the CARDS on the desk (tap card A or B), not the faces on the monitor. The stamp leaves a red "ตัวปลอม" ink mark on that card (booth3.ink, cleared each case). Tutorial and task text updated.
- The 2D SVG arm was replaced by a 3D paw: Kapi's arm (navy sleeve, gold cuff, fur arm) comes in from the bottom-right, grabs the real 3D stamp, follows the mouse or finger over the desk (kept inside the desk area) and stretches when far. stampReach() in g3.js; style.css has a few new #booth.v7.pick-face lines.
- Files: g3.js, style.css (shared).

## Game 4 rounds made obvious (27 Nov, night)
- The user asked to make Game 4's Understand goal more obvious and less tedious. The "tap the twisted words" step is gone. The AI's changed words are now marked in red from the start, with an "AI เปลี่ยนความหมาย" tag.
- Each round is now one task: pick what the REAL text means (the right paraphrase). One wrong option is always the AI's version. Picking it says "นั่นคือสิ่งที่ AI เขียน ไม่ใช่ต้นฉบับ!" plus a 💡 Tips line.
- After the right answer, a green "📌 จำไว้:" one-line takeaway appears (round 1: the PDPA consent rule; round 2: collect only what's needed, use it only as promised), and the code piece lights up.
- Texts are shortened to 2 lines each, and the tutorial is down to 2 steps. Only g4.js changed.

## Game 4 new ending cutscene (27 Nov, night)
- Replaces the old "Kapi alone peeks into BUNNY FIX" ending. The whole thing is a cutscene, run after the 2 AI rounds:
  1. talkToBoss(): at HQ, Kapi tells Mr. Monkey the code leads to BUNNY FIX. Mr. Monkey says they go together and he has called the police.
  2. toTheKiosk(): Kapi and Mr. Monkey walk up together. A woman is locking the shop. She is a flat 2D cut-out from the user's photo (game/assets/disguise.png). Mr. Monkey spots AF-04-17 on her wristband.
  3. reveal(): Kapi's super power "สแกนความจริง" fires a beam and a scan ring, the disguise glitches, then splits down the middle and swings open like a robot shell. Bunnelius is inside and hops out.
  4. arrest(): the PDPA talk, then a police car arrives with flashing red and blue lights. Two capybara officers in caps read the charge and cuff her, she gets in the car, and it drives off. Mr. Monkey and Kapi close it out.
- Dev menu: the "kiosk" jump is now labelled "ตอนจบ: คุยกับบอส + เปิดโปงร่างปลอม + ตำรวจจับ" and starts at the HQ talk.
- Files: g4.js, dev.js (shared), new assets/disguise.png.

## Game 4 cliffhanger (27 Nov, night)
- After the arrest, the police car turns and drives off while the camera pulls far back over the plaza. Then it swings to the dark edge of the plaza, where คุณหิมะ the snow leopard is watching. He is the old employee of the month, whose photo Kapi's was taped over in Game 2. He's a flat 2D cut-out (game/assets/snowleopard.png) that brightens as the camera closes in.
- A new sfx.suspense() sting plays (in sfx.js, which is shared). He says three lines about the stolen employee-of-the-month spot, knowing Kapi's personal data, and revenge.
- Then the screen fades to black: "โปรดติดตามตอนต่อไป..." with "ระวังข้อมูลส่วนตัวของคุณให้ดี · To be continued... beware of your privacy" under it. The "ภารกิจสำเร็จ" card shows on top of the black screen.
- Files: g4.js, sfx.js (shared), new assets/snowleopard.png.

## Game 4 ending: disguise removed (27 Nov, night)
- At the user's request, the human disguise plot is gone: no woman, no truth-scan power, no robot shell, and assets/disguise.png was deleted.
- Now Kapi and Mr. Monkey walk up to BUNNY FIX together. Mr. Monkey says "look in the window", and the camera peeks in at the tiny bunny in front of the giant avatar screen. She turns round, hops out of the door, and faces them.
- The arrest, the police car and the snow leopard cliffhanger are unchanged. At HQ Mr. Monkey no longer tells Kapi to bring the suit. The dev label is now "ตอนจบ: คุยกับบอส + จับบันนีเลียส + คุณหิมะ".
- Files: g4.js, dev.js (shared).

## Game 4 polish (27 Nov, night)
- The office in Game 4 now has Kapi's photo taped over the snow leopard's employee of the month frame, the same as in Game 2 (buildOffice gets kapi + kapiName). In the flashback (memory on), a plain leopard frame is swapped in, because Kapi wasn't there yet.
- In the HQ talk before BUNNY FIX, Mr. Monkey and Kapi stand clear of the photo wall, so the frame is in shot.
- The cliffhanger snow leopard now stands across the street from BUNNY FIX, in the dark by the closed coffee shop. The camera pulls back and then swings over to him.
- Files: g4.js only.

## Game 3 back to the doppelganger framing (27 Nov, night)
- The user didn't want Game 3 to read as a detective game. The normal play path was already the clone checkpoint (intro, then briefing, lockdown, checkpoint). The "detective" feel came from the labels and the shortcuts, so those changed:
  - The name is now "เกม 3 · ด่านตรวจตัวปลอม" with the 👥 icon, in the menu, g3.html, the end of Game 2 and the dev menu.
  - The rule card is "💡 Tips กฎจับตัวปลอม". The end report is "ปิดด่าน! เจ้าหน้าที่คาปี้", with "กฎจับตัวปลอมของฉัน" and first/last person instead of first/last case. EN strings were added to i18n_en.js.
  - The dev menu's Game 3 row now has only: start, the village lockdown (?jump=lock), and the checkpoint (?jump=cp). The old detective cases are still in the code (?old=1 / old jumps) but not in the menu.
  - ?skip=1 now goes straight to the clone checkpoint instead of the old detective street.
- Files: g3.js, dev.js, index.html, g3.html, g2.js, i18n_en.js (all shared).

## Game 3: put the stamp back (27 Nov, night)
- While Kapi holds the stamp, the label over the ink pad reads "แตะแท่นหมึก = วางตราคืน". Tapping the pad carries the stamp back and sets it down (stampReach().putBack()), and the player is back to reading. Tapping the stamp again picks it up again.
- The stamp's tap target now follows the ink pad (booth3.pad), not the stamp, so it stays put while the stamp is in the paw.
- Files: g3.js, style.css.

## Game 3: removed the duplicate lockdown scene (27 Nov, night)
- The "lock down the whole village" scene (phones buzzing, clones getting the message, "half an hour later..." at the booth) repeated what the opening already tells. It is gone: the briefing ("ตาช่วยไม่ได้หรอก ต้องอ่าน") now goes straight to the checkpoint.
- Removed lockdown() and the ?jump=lock dev jump in g3.js, and the "บอสล็อกบัญชีทั้งหมู่บ้าน" button in dev.js.
- Files: g3.js, dev.js.

## 28 Nov: friend's build "KapiBarian_28Nov (1).zip" is the new base
- Checked against KapiBarian_merged_2026-11-27.zip: all our 27 Nov changes are in her build; nothing lost.
- Done her TODO_FOR_FRIEND.md + HANDOFF_2_REPORT_BOOK.md lists (see HANDOFF.md "28 Nov"). Tracker URL set in config.js.
- Preview v34. Zip: builds/KapiBarian_2026-11-28.zip.
