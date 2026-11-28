// KapiBarian icon set: our own flat icons in the game palette (ink outline, yuzu, maple, cream, purple),
// used instead of emojis in the Game 2 battle, the suit transformation and the guidebook.
const INK = '#2A1E16', YZ = '#F4A72C', MP = '#D9603B', CR = '#FFF9EE', PU = '#8B5CF6', LP = '#C9B4FF', TE = '#3F86A3', GR = '#6BAF5B';
const s = (body, vb = 24) => `<svg class="ki" viewBox="0 0 ${vb} ${vb}" aria-hidden="true" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
export const ICONS = {
  // suit parts
  suit: s(`<path d="M7 4l5 2 5-2 3 4-3 2v10H7V10L4 8z" fill="${TE}"/><path d="M12 6v14" stroke="${YZ}"/><circle cx="12" cy="11" r="2.4" fill="${YZ}"/>`),
  gloves: s(`<path d="M7 20v-8l-1.5-3a1.2 1.2 0 012-1.2L9 10V5a1.3 1.3 0 012.6 0v5V4a1.3 1.3 0 012.6 0v6-4.5a1.3 1.3 0 012.6 0V15a5 5 0 01-5 5z" fill="${YZ}"/><path d="M7 17h9" stroke="${MP}"/>`),
  boots: s(`<path d="M7 3h6v9l5 3a2 2 0 011 2v2H5V5z" fill="${MP}"/><path d="M5 19h14" stroke-width="2.4"/><path d="M3 9h3M2 12h3M3 15h2" stroke="${LP}"/>`),
  cape: s(`<path d="M8 4h8l1 3 3 13-5-2-3 3-3-3-5 2 3-13z" fill="${MP}"/><path d="M8 4c1 2 7 2 8 0" fill="${YZ}"/>`),
  // viruses (floors)
  vPhoto: s(`<rect x="3" y="5" width="18" height="14" rx="2" fill="${CR}"/><path d="M3 16l5-5 4 4 3-3 6 6" fill="${GR}"/><circle cx="16" cy="9" r="1.8" fill="${YZ}"/><path d="M19 3l2 2M21 3l-2 2" stroke="${MP}"/>`),
  vLink: s(`<path d="M10 14l4-4" /><path d="M9 11l-3 3a3 3 0 004 4l3-3" fill="none" stroke="${PU}" stroke-width="2.4"/><path d="M15 13l3-3a3 3 0 00-4-4l-3 3" fill="none" stroke="${PU}" stroke-width="2.4"/>`),
  vVoice: s(`<path d="M4 9h4l5-4v14l-5-4H4z" fill="${LP}"/><path d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11" stroke="${PU}"/>`),
  // virus moves
  twist: s(`<path d="M12 12m-1 0a1 1 0 112 0 3 3 0 11-6 0 5 5 0 0110 0 7 7 0 01-14 0" stroke="${PU}" stroke-width="2.2"/>`),
  shield: s(`<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z" fill="${LP}"/><path d="M12 6v12" stroke="${PU}"/>`),
  fog: s(`<path d="M6 14a3 3 0 010-6 4 4 0 017.5-1A3.5 3.5 0 0118 14z" fill="${CR}"/><path d="M4 17h14M7 20h12" stroke="${LP}" stroke-width="2"/>`),
  final: s(`<path d="M12 2l2.5 6.5L21 9l-5 4.5 1.5 7L12 17l-5.5 3.5 1.5-7L3 9l6.5-.5z" fill="${MP}"/><circle cx="12" cy="11.5" r="2" fill="${YZ}"/>`),
  // weapons (reading skills)
  para: s(`<circle cx="10" cy="10" r="6" fill="${CR}"/><path d="M14.5 14.5L20 20" stroke-width="2.6"/><path d="M7.5 10h5M10 7.5v5" stroke="${TE}"/>`),
  conn: s(`<rect x="3" y="4" width="8" height="5" rx="1.5" fill="${CR}"/><rect x="13" y="15" width="8" height="5" rx="1.5" fill="${CR}"/><path d="M7 9c0 4 10 2 10 6" stroke="${MP}" stroke-width="2"/>`),
  infer: s(`<path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 00-3.5 10.9V16h7v-2.1A6 6 0 0012 3z" fill="${YZ}"/><path d="M12 7v4M10 9h4" stroke="${CR}"/>`),
  sum: s(`<rect x="5" y="3" width="14" height="18" rx="2" fill="${CR}"/><path d="M8 8h8M8 12h8M8 16h5" stroke="${TE}"/><path d="M15 15l2 2 3-4" stroke="${GR}" stroke-width="2"/>`),
  // guidebook
  book: s(`<path d="M4 5a2 2 0 012-2h12v16H6a2 2 0 00-2 2z" fill="${YZ}"/><path d="M4 21V5M8 7h6" /><path d="M18 19H6" />`),
  words: s(`<rect x="3" y="5" width="12" height="15" rx="2" fill="${CR}"/><rect x="9" y="3" width="12" height="15" rx="2" fill="${YZ}"/><path d="M12 8h6M12 11h4" />`),
  manual: s(`<path d="M5 19L15 9M13 7l4 4" stroke-width="2.2"/><path d="M15 4l5 5-2 2-5-5z" fill="${LP}"/><path d="M4 20l2-1-1-1z" fill="${MP}"/>`),
  how: s(`<circle cx="12" cy="12" r="9" fill="${GR}"/><path d="M9.5 9.5a2.5 2.5 0 115 .5c0 1.5-2.5 2-2.5 4" stroke="${CR}" stroke-width="2"/><circle cx="12" cy="17" r=".6" fill="${CR}" stroke="${CR}"/>`),
  rules: s(`<path d="M6 3h12v18l-6-4-6 4z" fill="${MP}"/><path d="M9 8h6M9 11h6" stroke="${CR}"/>`),
  star: s(`<path d="M12 3l2.6 5.6 6 .6-4.6 4 1.4 6L12 16.2 6.6 19.2 8 13.2l-4.6-4 6-.6z" fill="${YZ}"/>`),
  starOff: s(`<path d="M12 3l2.6 5.6 6 .6-4.6 4 1.4 6L12 16.2 6.6 19.2 8 13.2l-4.6-4 6-.6z" fill="#4A3A2E" stroke="#6B5546"/>`),
};
export const icon = (k, cls = '') => ICONS[k] ? ICONS[k].replace('class="ki"', `class="ki ${cls}"`) : '';
