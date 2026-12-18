// The sticker sheet: loadshedding things, flat, in the five site colours only.
// Each is drawn in a 100 × 100 box with a Bistre outline.
const B = '#FECE79', K = '#210100', G = '#E6A341', R = '#B14A36', D = '#8C0902';
const O = `stroke="${K}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;
const ln = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const face = (cx, cy, s = 1) =>
  `<ellipse cx="${cx - 9 * s}" cy="${cy - 4 * s}" rx="${3.2 * s}" ry="${4.6 * s}" fill="${K}"/><ellipse cx="${cx + 9 * s}" cy="${cy - 4 * s}" rx="${3.2 * s}" ry="${4.6 * s}" fill="${K}"/><path d="M${cx - 12 * s} ${cy + 6 * s}Q${cx} ${cy + 17 * s} ${cx + 12 * s} ${cy + 6 * s}" fill="none" ${O}/>`;

export const art = {
  bolt: `<path d="M59 8L23 56h22l-8 36 40-52H55l10-32z" fill="${G}" ${O}/>`,
  bulb: `<path d="M50 8c-19 0-32 14-32 31 0 12 7 19 12 26 2 3 3 6 3 9h34c0-3 1-6 3-9 5-7 12-14 12-26C82 22 69 8 50 8z" fill="${B}" ${O}/><path d="M41 72V48l-6-7m24 31V48l6-7M41 50h18" ${ln(R, 4)}/><path d="M35 74h30v8c0 6-5 10-15 10s-15-4-15-10z" fill="${D}" ${O}/><path d="M36 82h28" ${O}/><path d="M29 36c1-8 6-13 13-15" ${ln(G, 5)}/>`,
  pankha: `<path d="M50 4v26" ${O}/>${[0, 120, 240].map((a) => `<path transform="rotate(${a} 50 52)" d="M44 46C36 30 38 14 52 8c12 6 12 24 4 38z" fill="${R}" ${O}/>`).join('')}<circle cx="50" cy="52" r="12" fill="${B}" ${O}/><circle cx="50" cy="52" r="3.5" fill="${K}"/>`,
  battery: `<rect x="38" y="8" width="24" height="12" rx="4" fill="${K}"/><rect x="22" y="18" width="56" height="74" rx="11" fill="${B}" ${O}/><path d="M28 60h44v19c0 4-3 7-7 7H35c-4 0-7-3-7-7z" fill="${D}"/><path d="M28 44h44v12H28z" fill="${R}"/><path d="M28 29h44" ${ln(G, 5)}/>`,
  plug: `<path d="M38 8v22M62 8v22" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="M24 30h52v14c0 16-11 26-26 26S24 60 24 44z" fill="${D}" ${O}/><path d="M50 70c0 14 22 4 22 22" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M34 40v6" ${ln(B, 4.5)}/>`,
  candle: `<path d="M50 6c10 12 14 18 10 26-3 6-17 6-20 0-4-8 2-14 10-26z" fill="${G}" ${O}/><path d="M50 36v10" ${O}/><path d="M34 46h32v38H34z" fill="${B}" ${O}/><path d="M34 46h32c0 8-3 14-7 14s-3-7-7-7-5 12-9 12-9-8-9-19z" fill="${R}" ${O}/><path d="M18 84h64c0 6-6 9-12 9H30c-6 0-12-3-12-9z" fill="${D}" ${O}/>`,
  ups: `<rect x="10" y="18" width="80" height="64" rx="11" fill="${R}" ${O}/><rect x="20" y="28" width="38" height="24" rx="5" fill="${K}"/><path d="M41 31l-8 10h7l-3 8 9-11h-7z" fill="${B}"/><circle cx="74" cy="40" r="9" fill="${G}" ${O}/><path d="M74 40v-6" ${O}/><path d="M22 64h56M22 72h56" ${ln(K, 3.5)}/><path d="M22 84v6M78 84v6" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`,
  meter: `<path d="M16 50C16 26 30 10 50 10s34 16 34 40v30c0 6-4 10-10 10H26c-6 0-10-4-10-10z" fill="${G}" ${O}/><circle cx="50" cy="42" r="22" fill="${B}" ${O}/><path d="M50 44l10-11" ${O}/><path d="M34 42h4M50 26v4M62 42h4" ${O}/><rect x="28" y="70" width="44" height="12" rx="3" fill="${K}"/><path d="M36 73v6M46 73v6M56 73v6" ${ln(B, 3)}/><path d="M65 73v6" ${ln(G, 4)}/>`,
  solar: `<path d="M22 20h56l14 46H8z" fill="${D}" ${O}/><path d="M41 20l-5 46M59 20l5 46M17 36h66M12 51h76" ${ln(G, 3.4)}/><path d="M22 20h56l14 46H8z" fill="none" ${O}/><path d="M50 66v18M32 88h36" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`,
  router: `<path d="M26 56V24M74 56V24" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M38 34c7-7 17-7 24 0M32 24c11-10 25-10 36 0" ${ln(R, 5)}/><rect x="10" y="54" width="80" height="30" rx="10" fill="${B}" ${O}/><circle cx="26" cy="69" r="4" fill="${D}"/><circle cx="40" cy="69" r="4" fill="${R}"/><path d="M56 69h20" ${O}/>`,
  tv: `<path d="M50 24L34 8M50 24L66 8" ${O}/><rect x="10" y="24" width="80" height="58" rx="12" fill="${D}" ${O}/><rect x="18" y="32" width="48" height="42" rx="8" fill="${B}" ${O}/>${face(42, 52, .8)}<circle cx="78" cy="42" r="4.5" fill="${G}"/><circle cx="78" cy="56" r="4.5" fill="${G}"/><path d="M28 84v7M72 84v7" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`,
  fridge: `<rect x="22" y="6" width="56" height="84" rx="11" fill="${B}" ${O}/><path d="M22 36h56" ${O}/><path d="M32 18v9M32 46v16" stroke="${D}" stroke-width="6" stroke-linecap="round"/><path d="M30 92v3M70 92v3" ${O}/>${face(57, 60, .7)}`,
  surya: `${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path transform="rotate(${a} 50 50)" d="M42 20l8-15 8 15z" fill="${R}" ${O}/>`).join('')}<circle cx="50" cy="50" r="27" fill="${G}" ${O}/>${face(50, 50, .95)}`,
  chai: `<path d="M38 8c-6 6 6 9 0 16M54 8c-6 6 6 9 0 16" ${ln(K, 4)}/><path d="M70 44h8c16 0 14 24-6 24" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M16 34h58v28c0 14-9 22-22 22H38C25 84 16 76 16 62z" fill="${R}" ${O}/><path d="M24 34h42v7c0 3-42 3-42 0z" fill="${D}"/><path d="M8 91h74" ${O}/>`,
};
export const stickerNames = Object.keys(art);

/** One sticker, cut out with a Butter rim and a soft shadow, as a data URL. */
export function sticker(name, lift = 1) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 124 124" width="248" height="248"><defs><filter id="c" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="e"/><feFlood flood-color="${B}"/><feComposite in2="e" operator="in" result="b"/><feGaussianBlur in="e" stdDeviation="${3 * lift}"/><feOffset dy="${3.5 * lift}" result="u"/><feFlood flood-color="${K}" flood-opacity="${.55 * lift}"/><feComposite in2="u" operator="in" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#c)">${art[name]}</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
