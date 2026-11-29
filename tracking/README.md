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

### 29 Nov changes to `Code.gs` (paste it again and deploy a new version)

* `misses` is always a number. Game 1 used to send the names it picked, which showed up as junk like `barami0`. The game now also sends `misses` as a number, so new rows are right even before the script is updated.
* Game 1 now fills `help_level`: 1 = easy report card (3 rows, most help), 2 = middle (4 rows), 3 = hard (5 rows), the same "1 = most help" meaning as Games 2 to 4.
* After pasting: **Deploy > Manage deployments > (pencil) Edit > Version: New version > Deploy**. Run `testWrite` once to see a Game 1 test row, then delete the test rows.

## Class codes (do this, or the `class` column stays empty)

The game cannot know the class by itself. **Every link you hand out must end with `?class=` and a code**, for example:

```
https://<your-site>/index.html?class=M1-3
https://<your-site>/index.html?class=M2-1
```

* One link per class (or per group). Use short codes without spaces: `M1-3`, `M2-1`, `groupA`.
* The first page a student opens with the code saves it on that device (`localStorage.kapi_class`), so it is kept when they move to the next game, close the tab or come back the next day. Any page works (`s2.html?class=M1-3` too).
* A new code on a later link replaces the old one. To check a device, open the browser console and run `localStorage.kapi_class`.
* QR codes: make the QR from the full link including `?class=...`.
* `CLASS_CODE` in `game/config.js` is only a fallback for devices that never opened a link with a code. Leave it empty unless the whole build is for one class.
* Rows from before this fix have an empty class. The `player_id` column still joins one device's scenes.

## Notes

- The game sends data with a plain POST and does not wait for an answer, so a slow network never stops the game.
- The game also keeps its own copy in the browser. The menu shows it at `index.html#data`.
- Sending only works where the page is allowed to reach Google, for example GitHub Pages. The claude.ai artifact preview blocks it.
