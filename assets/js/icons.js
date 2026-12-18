// Icons from Lucide (ISC licence, lucide.dev). Line only, stroke 1.75 (set once in site.css under .ico).
const PATHS = {
  menu: '<path d="M4 5h16" /><path d="M4 12h16" /><path d="M4 19h16" />',
  x: '<path d="M18 6 6 18" /><path d="m6 6 12 12" />',
  zap: '<path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z" />',
  plus: '<path d="M5 12h14" /><path d="M12 5v14" />',
  arrow: '<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />',
  minus: '<path d="M5 12h14" />',
};
/** size: 20 inline, 24 controls and cards, 32 feature. Width and height are on the tag, so nothing jumps while CSS loads. */
export const icon = (name, size = 20) =>
  `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name]}</svg>`;
