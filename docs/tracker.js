// Sends each finished scene (and any scene the player leaves halfway) to the Google Sheet behind TRACK_URL.
// Rows are written by tracking/Code.gs. Nothing is sent in dev mode (?dev=1) or when TRACK_URL is empty.
import { TRACK_URL, CLASS_CODE } from './config.js';
import { DEV, JUMP } from './dev.js';
import { LANG } from './i18n.js';

const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return v; };
// a random id per device, so one student's scenes can be joined up even if they type a different name
const playerId = () => store('kapi_pid') || store('kapi_pid', 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
// a class code from the link (?class=...) is remembered for the rest of the game
const classCode = () => { const q = new URLSearchParams(location.search).get('class'); if (q) store('kapi_class', q); return store('kapi_class') || CLASS_CODE; };
classCode();
const device = () => `${innerWidth}x${innerHeight} ${/Mobi|Android|iPhone|iPad/.test(navigator.userAgent) ? 'mobile' : 'desktop'}`;

let done = false;
export function track(entry, status = 'done') {
  if (!TRACK_URL || DEV || !entry) return;
  const body = JSON.stringify({ v: 1, status, player_id: playerId(), class: classCode(), lang: LANG, device: device(), test: JUMP ? 1 : 0, entry });
  try {
    if (status === 'quit' && navigator.sendBeacon) navigator.sendBeacon(TRACK_URL, new Blob([body], { type: 'text/plain' }));
    else fetch(TRACK_URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body });
  } catch (e) { }
  if (status === 'done') done = true;
}
// if the player closes the tab or goes back to the menu before the scene ends, send what they did so far
export function trackLive(getEntry) {
  addEventListener('pagehide', () => { if (!done) { try { track(getEntry(), 'quit'); } catch (e) { } } });
}
