// Cinematic faction portraits and emblems: chiaroscuro busts with rim lighting and atmospheric
// backdrops. Original artwork drawn with SVG paths (viewBox 0 0 300 400).
import { FACTIONS } from '../data.js';

let uid = 0;
const nid = (p) => p + 'p' + (++uid).toString(36);

function common(d, pal) {
  return `<defs>
<radialGradient id="${d.bg}" cx="0.7" cy="0.25" r="0.9"><stop offset="0" stop-color="${pal.glow}" stop-opacity="0.45"/><stop offset="0.45" stop-color="${pal.accent}" stop-opacity="0.55"/><stop offset="1" stop-color="#050507"/></radialGradient>
<linearGradient id="${d.skin}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${pal.skinLit}"/><stop offset="0.45" stop-color="${pal.skinMid}"/><stop offset="1" stop-color="#140d0a"/></linearGradient>
<linearGradient id="${d.cloth}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.clothLit}"/><stop offset="0.5" stop-color="${pal.cloth}"/><stop offset="1" stop-color="#030304"/></linearGradient>
<linearGradient id="${d.rim}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.glow}"/><stop offset="1" stop-color="${pal.glow}" stop-opacity="0"/></linearGradient>
<linearGradient id="${d.fade}" x1="0" y1="0" x2="0" y2="1"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.95"/></linearGradient>
<filter id="${d.blur}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="${d.soft}"><feGaussianBlur stdDeviation="1.2"/></filter>
</defs>`;
}

function smokeWisps(d, x, y, col = '#e9e3da') {
  let s = '';
  for (let i = 0; i < 4; i++) {
    s += `<path d="M${x},${y} c${-10 + i * 4},-20 ${18 - i * 3},-30 ${4 + i * 6},${-55 - i * 12} s${-16},-40 ${6},${-70 - i * 6}" stroke="${col}" stroke-width="${5 - i}" fill="none" opacity="${0.22 - i * 0.04}" filter="url(#${d.blur})">` +
      `<animate attributeName="opacity" values="${0.22 - i * 0.04};${0.08};${0.22 - i * 0.04}" dur="${6 + i}s" repeatCount="indefinite"/></path>`;
  }
  return s;
}

function face(d, cx, cy, { beard = false, glasses = false, brow = '#140c08' }) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="38" ry="48" fill="url(#${d.skin})"/>` +
    `<path d="M${cx + 36},${cy - 18} Q${cx + 42},${cy + 4} ${cx + 30},${cy + 32}" stroke="url(#${d.rim})" stroke-width="3" fill="none" opacity="0.9"/>` +
    `<path d="M${cx - 24},${cy - 14} q12,-6 22,0 M${cx + 6},${cy - 14} q12,-6 22,0" stroke="${brow}" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="${cx - 12}" cy="${cy - 4}" rx="5" ry="2.6" fill="#0c0806"/><ellipse cx="${cx + 17}" cy="${cy - 4}" rx="5" ry="2.6" fill="#0c0806"/>` +
    `<circle cx="${cx + 18.5}" cy="${cy - 4.6}" r="1" fill="#fff" opacity="0.8"/>` +
    `<path d="M${cx + 4},${cy - 2} q6,16 -2,22 q6,2 10,-1" stroke="#2a1810" stroke-width="2" fill="none" opacity="0.7"/>` +
    `<path d="M${cx - 8},${cy + 26} q12,5 24,0" stroke="#3a1c12" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
    (beard ? `<path d="M${cx - 36},${cy + 6} Q${cx - 30},${cy + 54} ${cx + 2},${cy + 54} Q${cx + 32},${cy + 52} ${cx + 36},${cy + 6} Q${cx + 24},${cy + 34} ${cx + 2},${cy + 34} Q${cx - 22},${cy + 34} ${cx - 36},${cy + 6} Z" fill="#1d130d" opacity="0.92"/>` : '') +
    (glasses ? `<g stroke="#0b0b0d" stroke-width="3" fill="#0e1a22" fill-opacity="0.85"><rect x="${cx - 26}" y="${cy - 11}" width="24" height="13" rx="4"/><rect x="${cx + 5}" y="${cy - 11}" width="24" height="13" rx="4"/><path d="M${cx - 2},${cy - 6} h7"/></g><path d="M${cx + 9},${cy - 9} l8,0" stroke="#9ff3ff" stroke-width="1.4" opacity="0.8"/>` : '');
}

const PAL = [
  { glow: '#ffcf7a', accent: '#5b1a14', skinLit: '#e9b48a', skinMid: '#9a6446', cloth: '#16161a', clothLit: '#3a3530' },
  { glow: '#7fe9f2', accent: '#16324a', skinLit: '#d9a684', skinMid: '#8c5c40', cloth: '#0f1418', clothLit: '#2d4450' },
  { glow: '#ffb067', accent: '#4a2a14', skinLit: '#c98b62', skinMid: '#7a4c32', cloth: '#2a1a10', clothLit: '#5b3a22' },
];

function nicotina(d) {
  // Executive: double-breasted suit, fedora, gold tie bar, cigar with smoke; boardroom window backdrop.
  const bg = `<g opacity="0.55">${Array.from({ length: 6 }, (_, i) => `<rect x="${170 + i * 22}" y="20" width="18" height="230" fill="#ffcf7a" opacity="${0.05 + (i % 3) * 0.03}"/>`).join('')}` +
    `<g fill="#0a0a0d">${[30, 70, 55, 90, 45].map((h, i) => `<rect x="${172 + i * 26}" y="${250 - h * 2}" width="20" height="${h * 2}"/>`).join('')}</g></g>`;
  const body = `<path d="M30,400 Q40,300 100,282 L150,300 L200,282 Q262,300 272,400 Z" fill="url(#${d.cloth})"/>` +
    `<path d="M124,286 L150,350 L176,286 L162,282 L150,300 L138,282 Z" fill="#e9e3da"/><path d="M144,300 L150,380 L157,300 L150,292 Z" fill="#5b1a14"/>` +
    `<rect x="141" y="326" width="18" height="3" fill="#e2b04f"/><path d="M100,282 L144,380 L124,400 M200,282 L156,380 L176,400" stroke="#000" stroke-opacity="0.5" stroke-width="2" fill="none"/>` +
    `<path d="M200,282 Q262,300 272,400" stroke="url(#${d.rim})" stroke-width="3" fill="none"/>` +
    `<rect x="132" y="250" width="36" height="40" fill="url(#${d.skin})"/>`;
  const hat = `<path d="M84,150 Q150,128 218,150 Q206,160 150,158 Q96,160 84,150 Z" fill="#0d0d10"/><path d="M108,150 Q110,92 150,88 Q192,92 194,150 Z" fill="#141418"/>` +
    `<rect x="108" y="138" width="86" height="8" fill="#5b1a14"/><path d="M188,96 Q198,120 194,150" stroke="url(#${d.rim})" stroke-width="2.5" fill="none"/>`;
  const cigar = `<rect x="168" y="228" width="44" height="7" rx="3" fill="#6b3f22" transform="rotate(-12 168 231)"/><rect x="207" y="219" width="6" height="7" rx="2" fill="#ff7a2a" transform="rotate(-12 168 231)"><animate attributeName="fill" values="#ff7a2a;#ffb35a;#ff7a2a" dur="2.4s" repeatCount="indefinite"/></rect>`;
  return bg + smokeWisps(d, 215, 215) + body + face(d, 150, 200, { brow: '#1a120c' }) + hat + cigar;
}

function cloud(d) {
  // Modern trend-setter: high-collar technical coat, sunglasses, vapour cloud; neon city backdrop.
  const bg = `<g opacity="0.8">${Array.from({ length: 7 }, (_, i) => `<rect x="${i * 44}" y="${120 + (i % 3) * 30}" width="30" height="300" fill="#0b1520"/><rect x="${i * 44 + 6}" y="${140 + (i % 3) * 30}" width="18" height="2" fill="${i % 2 ? '#7fe9f2' : '#ff4f9a'}" opacity="0.6"/>`).join('')}</g>`;
  const vapour = `<g filter="url(#${d.blur})" opacity="0.5">${[[60, 250, 40], [230, 230, 46], [200, 170, 30], [90, 180, 26]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfefff"><animate attributeName="cy" values="${y};${y - 10};${y}" dur="${7 + i}s" repeatCount="indefinite"/></circle>`).join('')}</g>`;
  const body = `<path d="M26,400 Q34,300 96,280 L150,292 L204,280 Q266,300 274,400 Z" fill="url(#${d.cloth})"/>` +
    `<path d="M108,282 L118,232 L150,260 L182,232 L192,282 L150,300 Z" fill="#17222a"/><path d="M150,300 V400" stroke="#7fe9f2" stroke-width="1.6" opacity="0.7"/>` +
    `<path d="M204,280 Q266,300 274,400" stroke="url(#${d.rim})" stroke-width="3" fill="none"/><path d="M182,232 L192,282" stroke="#7fe9f2" stroke-width="1.5"/>` +
    `<rect x="134" y="246" width="32" height="20" fill="url(#${d.skin})"/>`;
  const hair = `<path d="M112,176 Q108,128 150,122 Q196,124 190,172 Q182,146 150,148 Q122,146 112,176 Z" fill="#0d0c0e"/><path d="M178,132 Q194,148 190,172" stroke="url(#${d.rim})" stroke-width="2" fill="none"/>`;
  return bg + vapour + body + face(d, 150, 196, { glasses: true }) + hair;
}

function independent(d) {
  // Self-made operator: leather jacket, flat cap, stubble beard; street and van tail-lights backdrop.
  const bg = `<rect x="0" y="250" width="300" height="150" fill="#0d0a08"/><g opacity="0.7"><rect x="10" y="150" width="120" height="70" rx="6" fill="#2b2520"/><rect x="16" y="200" width="8" height="10" fill="#ff3b30"/><rect x="116" y="200" width="8" height="10" fill="#ff3b30"/><ellipse cx="20" cy="205" rx="16" ry="10" fill="#ff3b30" opacity="0.2"/></g>` +
    `<g opacity="0.6"><rect x="230" y="40" width="4" height="210" fill="#2a2520"/><path d="M232,42 h22 v8 h-22z" fill="#2a2520"/><ellipse cx="250" cy="54" rx="20" ry="12" fill="#ffb067" opacity="0.35"/></g>`;
  const body = `<path d="M24,400 Q30,296 98,278 L150,296 L202,278 Q270,296 276,400 Z" fill="url(#${d.cloth})"/>` +
    `<path d="M98,278 L132,300 L118,400 M202,278 L168,300 L182,400" stroke="#120a05" stroke-width="3" fill="none"/>` +
    `<path d="M132,300 L150,286 L168,300 L160,400 H140 Z" fill="#c9c0b0"/><path d="M202,278 Q270,296 276,400" stroke="url(#${d.rim})" stroke-width="3" fill="none"/>` +
    `<rect x="134" y="250" width="32" height="40" fill="url(#${d.skin})"/>`;
  const cap = `<path d="M106,162 Q106,118 150,114 Q196,116 198,158 Q172,146 150,146 Q124,146 106,162 Z" fill="#3b2a1d"/><path d="M164,150 Q206,146 222,160 Q200,166 176,160 Z" fill="#2c1f15"/>` +
    `<path d="M186,124 Q198,138 198,158" stroke="url(#${d.rim})" stroke-width="2" fill="none"/>`;
  return bg + smokeWisps(d, 90, 230, '#d8cfc4') + body + face(d, 150, 204, { beard: true }) + cap;
}

const PAINT = [nicotina, cloud, independent];

export function portraitSVG(factionIndex) {
  const d = { bg: nid('bg'), skin: nid('sk'), cloth: nid('cl'), rim: nid('rm'), fade: nid('fd'), blur: nid('bl'), soft: nid('sf') };
  const f = FACTIONS[factionIndex];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" class="art art-portrait" role="img" aria-label="${f.name} leader" preserveAspectRatio="xMidYMid slice">` +
    common(d, PAL[factionIndex]) + `<rect width="300" height="400" fill="url(#${d.bg})"/>` + PAINT[factionIndex](d) +
    `<rect width="300" height="400" fill="url(#${d.fade})"/></svg>`;
}

// Faction emblems: monogram crests in gold.
export function emblemSVG(factionIndex, size = 48) {
  const g = nid('em');
  const marks = [
    // Nicotina: shield with N and tobacco leaf.
    `<path d="M32,4 L56,12 V32 Q56,50 32,60 Q8,50 8,32 V12 Z" fill="#120f0a" stroke="url(#${g})" stroke-width="3"/><path d="M22,44 V20 L42,44 V20" stroke="url(#${g})" stroke-width="4" fill="none" stroke-linejoin="round"/>`,
    // Cloud Cartel: circle with stacked cloud arcs.
    `<circle cx="32" cy="32" r="27" fill="#0b1318" stroke="url(#${g})" stroke-width="3"/><path d="M16,40 q0,-10 10,-10 q2,-10 12,-8 q10,0 10,10 q6,0 6,8 Z" fill="none" stroke="url(#${g})" stroke-width="3" stroke-linejoin="round"/><path d="M20,24 h10 M34,16 h10" stroke="url(#${g})" stroke-width="2" stroke-linecap="round"/>`,
    // Independent: diamond with I and road line.
    `<path d="M32,3 L61,32 L32,61 L3,32 Z" fill="#140d08" stroke="url(#${g})" stroke-width="3"/><path d="M32,16 V48 M24,16 H40 M24,48 H40" stroke="url(#${g})" stroke-width="4" stroke-linecap="round"/>`,
  ];
  const col = FACTIONS[factionIndex].palette;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" class="emblem" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset="0.5" stop-color="${col.primary}"/><stop offset="1" stop-color="#7d5314"/></linearGradient></defs>${marks[factionIndex]}</svg>`;
}
