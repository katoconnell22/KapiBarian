# Playtest tracking (Google Sheets)

Every time a player finishes a scene, or leaves one halfway, the game sends what they did to a Google Sheet.

## What gets saved

| Tab | One row per | Main columns |
|---|---|---|
| Sessions | scene played | name, class, scene, minutes, finished or quit, help level, first try %, misses, hints, help at start and end, time per part |
| Answers | question or task | which item, right first try, misses, hints, seconds |
| Events | logged action | seconds from start, what happened (reading, wrong picks, hints, parts) |
| Summary | (formulas) | per player, per scene, who quit where, hardest questions |

Each device gets a random player id, so one student's scenes join up even if they type a different name. Test runs (dev mode) are never sent. Runs started from a dev jump link are marked `test = 1` and left out of the Summary.

## Setup (about 5 minutes)

1. Make a new Google Sheet. Open **Extensions > Apps Script**.
2. Delete what is there, paste in all of `Code.gs`, and save.
3. Pick `setup` in the function list and press **Run**. Allow the permissions it asks for. The 4 tabs appear in the Sheet.
4. Optional: run `testWrite` to see one sample row in each tab, then delete those rows.
5. Press **Deploy > New deployment**. Type: **Web app**. Execute as: **Me**. Who has access: **Anyone**. Press Deploy and copy the Web app URL.
6. Open `game/config.js` and paste the URL into `TRACK_URL`. Commit and push.

To check it is live, open the Web app URL in a browser. It should say "KapiBarian tracker is running".

If you change `Code.gs` later, use **Deploy > Manage deployments > Edit > New version**. The URL stays the same.

## Class codes

Add `?class=` to the link you give each class, for example `index.html?class=M1-3`. The code is remembered on that device for the rest of the game and saved with every row.

## Notes

- The game sends data with a plain POST and does not wait for an answer, so a slow network never stops the game.
- The game also keeps its own copy in the browser. The menu shows it at `index.html#data`.
- Sending only works where the page is allowed to reach Google, for example GitHub Pages. The claude.ai artifact preview blocks it.
