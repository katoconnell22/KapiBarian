# Handoff 2: Report book, Game 2 battle panel, new suit (28 Nov)

This is a second list, on top of TODO_FOR_FRIEND.md. Do that list first or alongside, both are needed.
Reference pictures from Kat are in the `handoff2_refs/` folder. The file names below point to them.

## Summary of what Kat wants

1. Replace every end of game report with a **report book** that kids can understand.
2. The book gets a **new tab each time a game is finished**, and a **5th tab with overall results** after Game 4.
3. The book can also be opened from the **main menu**.
4. Each tab shows **Kapi's face**, which changes as the story goes on (normal, super suit, and so on).
5. **Game 2 battle panel**: too much blank space, fix the layout and make text bigger.
6. **New super suit fit**: Kat is sending a new model zip. Swap it in.

---

## 1. The report book

### What it should look like
* `1_cookbook_tabs.png` is the main reference. An open book: a grid of items on the left page, the selected item big on the right page, numbered tabs down the right edge (1, 2, 3...). Locked tabs/items are grey silhouettes with a "?".
* `2_binder_pals.png` and `3_task_book.png` are style references: hand drawn doodles, stickers, tape, a notebook paper feel, handwritten looking headings.
* Keep the cosy cream paper, rounded corners, soft colours. Big friendly text. Very few words per item.

### Tabs
| Tab | Unlocks when | Shows |
|---|---|---|
| 1 | Game 1 finished | Game 1 results |
| 2 | Game 2 finished | Game 2 results |
| 3 | Game 3 finished | Game 3 results |
| 4 | Game 4 finished | Game 4 results |
| 5 (overall) | Game 4 finished | All 4 games together |

* A tab that is not unlocked yet shows as a grey tab with a lock or "?" (like the silhouettes in the cookbook picture).
* When a game ends, open the book straight onto the new tab, with a small "new tab!" pop or sticker animation.

### Inside each game tab (keep it simple for kids)
* **Left page**: Kapi's face for that game at the top (see section 2), the game name in Thai and English, and stars (1 to 3).
* Below that, a grid of small cards, one per question or task in that game. Each card is a picture or icon with a ✓ (got it first try), a ↺ (got it after help) or a ✗ (missed).
* **Right page**: tap a card to see it big: the question in one line, what the player answered, the right answer, and one short tip from Mr. Monkey.
* Avoid percentages and long paragraphs. Use stars, ticks and short sentences.

### Tab 5: overall results
* Kapi in the full super suit.
* One line per reading skill (the 3 PISA processes) with a bar of stars: Find information (Game 1), Understand (Game 2), Evaluate and reflect (Games 3 and 4).
* "Best at" and "practise next" with one sentence each.
* Total time played and number of words collected.

### Where the data comes from (already saved, no new tracking needed)
* Each game already saves its results in localStorage `kapi_logs` (a list, one entry per finished game). Look at `saveLog()` in each game for the fields: `game/s2.js` (Game 1), `game/g2.js` line 1167, `game/g3.js`, `game/g4.js` line 968.
* Finished games are in localStorage `kapi_progress` (`g1`, `g2`, `g3`, `g4` true or false).
* Use the **latest** log for each game when the player replays.

### Which code to replace
* The current reports are the `showReport()` functions:
  * Game 1: `game/s2.js` line 1067
  * Game 2: `game/g2.js` line 1149
  * Game 3: `game/g3.js` line 669
  * Game 4: `game/g4.js` line 958
* Best way: make one new file `game/reportbook.js` with `openReportBook(ui, tab)`. Each `showReport()` saves its log as now, then calls `openReportBook(ui, 'g2')` (and so on). Keep the existing buttons (play again, menu, next game) at the bottom of the right page.
* The guidebook (`game/guidebook.js`, `openGuide`) already draws a two page book with tabs using `bookHTML()` from `game/ui.js`. Reuse that as the starting point.

### Main menu button
* On the start screen (`game/index.html`), add a button "สมุดรายงาน / Report book" that opens the book. If no game is finished yet, show the book with all tabs locked and a line "เล่นเกม 1 ให้จบเพื่อเปิดหน้าแรก / Finish Game 1 to open the first page".

---

## 2. Kapi's face on the tabs

* Reference: `6_kapi_face_style.png`. Kapi standing, front view, round and cute, clean outline.
* Use the real 3D Kapi model rendered as a picture. The game already does this for dialogue faces: `portrait({ kapi: true }, { side: 'L', mood: 'happy', key: 'me' })` in `game/portrait.js`.
* Different look per tab:
  * Tab 1: plain Kapi (`makeCapy({ kapi: true })`)
  * Tab 2: Kapi in the super suit (the `SUIT` look in `game/g2.js` line 221)
  * Tab 3: super suit with the phone (Phone Dive)
  * Tab 4: super suit, proud pose
  * Tab 5: full super suit with a medal or star
* Mood follows the result: `happy` for 3 stars, `neutral` for 2, `worried` for 1. These moods already exist in `portrait()`.

---

## 3. Game 2 battle panel (too much blank space)

* Pictures: `4_game2_blank_space_a.png` (pick the weapon) and `5_game2_blank_space_b.png` (tap 2 lines to connect).
* Code: `game/phonebattle.js` (used in Game 2) and its CSS in `game/style.css`.
* Problems:
  * The weapon cards are wide and mostly empty. The title, icon and description float far apart.
  * In the connect step the whole white area is empty except one small button, and the chat lines to tap are not visible inside the panel.
  * The dark box on the right ("ขั้น 2/3") is large with small text.
* Wanted:
  * Make the cards smaller and tighter: icon on the left, name and description stacked next to it, all vertically centred.
  * Make the text bigger: card name about 26px, description about 20px, step box text about 22px.
  * In the connect step, show the chat lines to tap inside the panel (or shrink the panel so the chat behind it is visible), and centre the Connect button under them.
  * Lower the panel height so it only takes the space it needs.
* Check it in Thai and English, on a laptop screen and on an iPad size screen.

---

## 4. New super suit fit

* Kat changed the fit of the super suit and is sending a new model zip separately. Ask her for it if you don't have it.
* Kapi's model is `game/assets/kapi_agent.glb` (set in `game/world.js` line 77). The game loads the `.json` version of each model.
* Steps:
  1. Put the new `.glb` from Kat's zip into `game/assets/` (replace the old file if it is the same model, or add a new file and change the path in `world.js`).
  2. Make the `.json` copy: `python3 tools/glb2b64.py game/assets` (this writes a `.json` next to each `.glb`).
  3. The suit colours are set in `game/g2.js` line 221 (`SUIT`). If the new model already has the suit built in, check those colours still look right or remove the recolouring.
  4. Check every place the suit shows: Game 2 suit stand and the item get card, the transform scene, Games 3 and 4, and the new report book faces.
  5. Re-render the loading picture and icon if Kapi's look changed (`render_loading.html`, see HANDOFF.md).

---

## When finished
1. Add English for all new text in `game/i18n_en.js`.
2. Play all 4 games to the end in Thai and English and check the book opens on the right tab each time, and tab 5 appears after Game 4.
3. Clear localStorage and check the menu book shows everything locked.
4. Build (`python3 tools/build_web.py && rm -f web_build/game.js`), commit, and add a short note to HANDOFF.md.
