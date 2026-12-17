// Procedural, original building illustrations. Every property category has its own silhouette and
// the artwork visibly evolves with upgrade level: extra floors, lit windows, signage, gold trim,
// rooftop details and spotlights. Output is a self-contained SVG string (viewBox 0 0 240 180).
import { PROPERTIES } from '../data.js';

let uid = 0;
const id = (p) => p + (++uid).toString(36);

function hash(a, b) {
  let h = (a * 374761393 + b * 668265263) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Window grid with a deterministic lit pattern; lit share rises with level.
function windows(x, y, cols, rows, w, h, gx, gy, litShare, seed, glowId, warm = true) {
  let out = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = hash(seed + r, c * 7 + seed) < litShare;
      const fill = lit ? (warm ? `url(#${glowId})` : '#9fd8ff') : '#1a1d26';
      out += `<rect x="${(x + c * (w + gx)).toFixed(1)}" y="${(y + r * (h + gy)).toFixed(1)}" width="${w}" height="${h}" rx="0.6" fill="${fill}"${lit ? ' opacity="0.95"' : ''}/>`;
    }
  }
  return out;
}

function defs(k, level) {
  return {
    wall: id('w'), glass: id('g'), glow: id('l'), gold: id('au'), sky: id('s'), shade: id('sh'), beam: id('b'), k, level,
  };
}

function defsSvg(d, palette) {
  return `<defs>
<linearGradient id="${d.sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0d14"/><stop offset="0.65" stop-color="#1c1a22"/><stop offset="1" stop-color="#3a2616"/></linearGradient>
<linearGradient id="${d.wall}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${palette[0]}"/><stop offset="0.55" stop-color="${palette[1]}"/><stop offset="1" stop-color="${palette[2]}"/></linearGradient>
<linearGradient id="${d.glass}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b3c52"/><stop offset="0.5" stop-color="#121a26"/><stop offset="1" stop-color="#365069"/></linearGradient>
<linearGradient id="${d.glow}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a1"/><stop offset="1" stop-color="#e59a3a"/></linearGradient>
<linearGradient id="${d.gold}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset="0.45" stop-color="#d9a441"/><stop offset="1" stop-color="#7d5314"/></linearGradient>
<linearGradient id="${d.shade}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></linearGradient>
<linearGradient id="${d.beam}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></linearGradient>
</defs>`;
}

const GROUND = 162;

function block(d, x, w, h, opts = {}) {
  const y = GROUND - h;
  const rim = opts.rim !== false ? `<rect x="${x}" y="${y}" width="1.6" height="${h}" fill="#ffd28a" opacity="0.35"/>` : '';
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${opts.fill || `url(#${d.wall})`}"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${d.shade})"/>` + rim +
    (opts.cornice ? `<rect x="${x - 2}" y="${y - 3}" width="${w + 4}" height="4" fill="${d.level >= 7 ? `url(#${d.gold})` : '#4b4038'}"/>` : '');
}

function sign(d, x, y, w, text, neon) {
  const lit = d.level >= 4;
  const col = neon || (lit ? `url(#${d.gold})` : '#8b7a63');
  return `<g><rect x="${x}" y="${y}" width="${w}" height="11" rx="1.5" fill="#0e0f14" stroke="${col}" stroke-width="${lit ? 1.4 : 0.8}"/>` +
    `<text x="${x + w / 2}" y="${y + 8.2}" font-family="Georgia,serif" font-size="7" font-weight="700" text-anchor="middle" fill="${col}" letter-spacing="0.8"${text.length * 5.4 > w - 6 ? ` textLength="${w - 6}" lengthAdjust="spacingAndGlyphs"` : ''}>${text}</text>` +
    (lit ? `<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="15" rx="3" fill="${typeof neon === 'string' ? neon : '#ffcc66'}" opacity="0.12"/>` : '') + '</g>';
}

function door(x, w, h, fill = '#0a0b10', glow) {
  return `<rect x="${x}" y="${GROUND - h}" width="${w}" height="${h}" fill="${fill}"/>` +
    (glow ? `<rect x="${x + 1}" y="${GROUND - h + 1}" width="${w - 2}" height="${h - 1}" fill="${glow}" opacity="0.55"/>` : '');
}

function awning(x, w, y, stripes, a = '#7a1f1f', b = '#e8d9b8') {
  let s = '';
  const n = stripes;
  for (let i = 0; i < n; i++) s += `<path d="M${x + (w / n) * i},${y} h${w / n} l${-1.2},9 h${-(w / n) + 2.4} z" fill="${i % 2 ? b : a}"/>`;
  return s + `<rect x="${x}" y="${y - 1.5}" width="${w}" height="2" fill="#2a1d14"/>`;
}

function smoke(x, y, n = 3, scale = 1) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const r = (5 + i * 3.2) * scale;
    s += `<circle cx="${x + i * 4 * scale}" cy="${y - i * 8 * scale}" r="${r}" fill="#c9c3ba" opacity="${0.32 - i * 0.07}"><animate attributeName="cy" values="${y - i * 8 * scale};${y - i * 8 * scale - 6};${y - i * 8 * scale}" dur="${5 + i}s" repeatCount="indefinite"/></circle>`;
  }
  return s;
}

function spotlights(d, cx) {
  if (d.level < 10) return '';
  return `<g opacity="0.8"><path d="M${cx - 6},${GROUND - 2} L${cx - 70},0 L${cx - 40},0 Z" fill="url(#${d.beam})"><animateTransform attributeName="transform" type="rotate" values="-8 ${cx} ${GROUND};8 ${cx} ${GROUND};-8 ${cx} ${GROUND}" dur="7s" repeatCount="indefinite"/></path>` +
    `<path d="M${cx + 6},${GROUND - 2} L${cx + 40},0 L${cx + 70},0 Z" fill="url(#${d.beam})"><animateTransform attributeName="transform" type="rotate" values="8 ${cx} ${GROUND};-8 ${cx} ${GROUND};8 ${cx} ${GROUND}" dur="7s" repeatCount="indefinite"/></path></g>`;
}

function stars(level) {
  // Gold level pips along the base of the illustration.
  let s = '';
  for (let i = 0; i < 10; i++) s += `<rect x="${70 + i * 10}" y="171" width="7" height="3" rx="1" fill="${i < level ? '#e2b04f' : '#2b2b31'}"/>`;
  return s;
}

const L = (lv, a, b) => a + Math.round((b - a) * (lv - 1) / 9);

// --- Category painters -------------------------------------------------------
const painters = {
  corner(d) {
    const h = L(d.level, 50, 80);
    return block(d, 70, 100, h, { cornice: true }) +
      windows(80, GROUND - h + 8, 4, Math.max(1, Math.floor((h - 40) / 14)), 14, 9, 10, 5, 0.2 + d.level * 0.07, 3, d.glow) +
      awning(74, 92, GROUND - 32, 8) + sign(d, 90, GROUND - 46, 60, 'TOBACCO') +
      door(80, 14, 22, '#0a0b10', d.level >= 3 ? '#ffb85a' : null) +
      `<rect x="100" y="${GROUND - 22}" width="60" height="18" fill="url(#${d.glass})"/><rect x="100" y="${GROUND - 22}" width="60" height="18" fill="#ffc46b" opacity="${0.12 + d.level * 0.04}"/>`;
  },
  convenience(d) {
    const h = L(d.level, 46, 70);
    return block(d, 50, 140, h, { cornice: true }) +
      windows(60, GROUND - h + 6, 7, Math.max(1, Math.floor((h - 38) / 12)), 12, 7, 7, 5, 0.25 + d.level * 0.07, 5, d.glow) +
      `<rect x="56" y="${GROUND - 26}" width="128" height="22" fill="url(#${d.glass})"/><rect x="56" y="${GROUND - 26}" width="128" height="22" fill="#9ff3ff" opacity="${0.08 + d.level * 0.03}"/>` +
      sign(d, 80, GROUND - 40, 80, 'OPEN 24/7', d.level >= 4 ? '#ff5a6a' : null) + door(112, 16, 22, '#05070a', '#bff6ff');
  },
  bakery(d) {
    const h = L(d.level, 58, 88);
    return block(d, 60, 120, h, { cornice: true }) +
      `<rect x="150" y="${GROUND - h - 18}" width="10" height="20" fill="#3b2b22"/>` + smoke(155, GROUND - h - 24, 3, 0.8) +
      windows(70, GROUND - h + 8, 5, Math.max(1, Math.floor((h - 44) / 13)), 14, 9, 7, 4, 0.25 + d.level * 0.07, 9, d.glow) +
      awning(64, 112, GROUND - 34, 10, '#c48a2c', '#1d1a16') + sign(d, 86, GROUND - 48, 68, 'BAKERY & KIOSK') +
      `<rect x="70" y="${GROUND - 24}" width="50" height="20" fill="#ffcc7a" opacity="0.55"/>` + door(130, 14, 22, '#0a0b10', '#ffb85a');
  },
  warehouse(d) {
    const w = L(d.level, 130, 180), x = 120 - w / 2, h = 56;
    let roof = '';
    const teeth = Math.round(w / 22);
    for (let i = 0; i < teeth; i++) roof += `<path d="M${x + i * (w / teeth)},${GROUND - h} l${w / teeth},-12 v12 z" fill="#3a3732"/><path d="M${x + i * (w / teeth) + w / teeth - 2},${GROUND - h - 11} v11 h2 v-12z" fill="#ffd28a" opacity="${d.level >= 5 ? 0.6 : 0.2}"/>`;
    let bays = '';
    const nb = Math.min(6, 2 + Math.floor(d.level / 2));
    for (let i = 0; i < nb; i++) bays += `<rect x="${x + 10 + i * ((w - 20) / nb)}" y="${GROUND - 30}" width="${(w - 20) / nb - 6}" height="30" fill="#252830"/>` + Array.from({ length: 6 }, (_, k) => `<rect x="${x + 10 + i * ((w - 20) / nb)}" y="${GROUND - 30 + k * 5}" width="${(w - 20) / nb - 6}" height="0.8" fill="#3a3f4a"/>`).join('');
    return block(d, x, w, h, { fill: '#4a4540' }) + roof + bays + sign(d, 120 - 40, GROUND - 48, 80, 'BONDED STORE');
  },
  distribution(d) {
    const w = L(d.level, 160, 210), x = 120 - w / 2, h = 48;
    let docks = '';
    const n = Math.min(9, 3 + Math.floor(d.level / 2));
    for (let i = 0; i < n; i++) docks += `<rect x="${x + 8 + i * ((w - 16) / n)}" y="${GROUND - 22}" width="${(w - 16) / n - 4}" height="22" fill="#1d2027"/><rect x="${x + 8 + i * ((w - 16) / n)}" y="${GROUND - 24}" width="${(w - 16) / n - 4}" height="2" fill="#e2b04f" opacity="0.8"/>`;
    const truck = d.level >= 3 ? `<rect x="${x + 14}" y="${GROUND - 16}" width="34" height="14" fill="#d8d2c4"/><rect x="${x + 48}" y="${GROUND - 12}" width="10" height="10" fill="#7a1f1f"/><circle cx="${x + 22}" cy="${GROUND - 1}" r="3" fill="#111"/><circle cx="${x + 52}" cy="${GROUND - 1}" r="3" fill="#111"/>` : '';
    return block(d, x, w, h, { fill: '#55504a', cornice: true }) +
      `<rect x="${x}" y="${GROUND - h}" width="${w}" height="8" fill="#2c2a28"/>` + docks + truck +
      sign(d, 120 - 46, GROUND - h + 10, 92, 'DISTRIBUTION') +
      (d.level >= 6 ? `<rect x="${x + w - 26}" y="${GROUND - h - 24}" width="20" height="24" fill="#3e3a35"/>` + windows(x + w - 23, GROUND - h - 20, 2, 3, 6, 4, 2, 2, 0.8, 4, d.glow) : '');
  },
  factory(d) {
    const h = L(d.level, 54, 76), x = 50, w = 140;
    const stacks = 1 + Math.floor(d.level / 3);
    let s = '';
    for (let i = 0; i < stacks; i++) {
      const sx = x + 18 + i * 30, sh = 34 + i * 4;
      s += `<rect x="${sx}" y="${GROUND - h - sh}" width="9" height="${sh}" fill="#5b3d2e"/><rect x="${sx}" y="${GROUND - h - sh + 6}" width="9" height="2" fill="#e2b04f" opacity="0.7"/>` + smoke(sx + 4, GROUND - h - sh - 6, 3, 1);
    }
    return s + block(d, x, w, h, { cornice: true }) +
      windows(x + 8, GROUND - h + 8, 8, Math.max(2, Math.floor((h - 20) / 12)), 11, 7, 5.5, 5, 0.3 + d.level * 0.06, 11, d.glow) +
      sign(d, x + 30, GROUND - 22, 80, 'BLEND WORKS') + door(x + w - 30, 22, 20, '#14161c', '#ffb85a');
  },
  nightclub(d) {
    const h = L(d.level, 66, 96), x = 64, w = 112;
    const neon = d.level >= 4 ? '#ff4f9a' : '#9a7d55';
    let beams = '';
    if (d.level >= 5) for (let i = 0; i < 3; i++) beams += `<path d="M120,${GROUND - h} L${80 + i * 40},0 L${92 + i * 40},0 Z" fill="${['#ff4f9a', '#7ad7ff', '#ffd27a'][i]}" opacity="0.16"><animate attributeName="opacity" values="0.05;0.25;0.05" dur="${2 + i}s" repeatCount="indefinite"/></path>`;
    return beams + block(d, x, w, h, { fill: '#1c1720', cornice: true }) +
      `<rect x="${x + 6}" y="${GROUND - h + 8}" width="${w - 12}" height="${h - 40}" fill="none" stroke="${neon}" stroke-width="1.2" opacity="0.8"/>` +
      windows(x + 14, GROUND - h + 14, 5, Math.max(1, Math.floor((h - 52) / 12)), 12, 6, 6, 6, 0.3 + d.level * 0.06, 13, d.glow) +
      sign(d, x + 16, GROUND - 40, 80, 'LOUNGE', neon) +
      `<rect x="${x + 40}" y="${GROUND - 24}" width="32" height="24" fill="#120a10"/><rect x="${x + 40}" y="${GROUND - 24}" width="32" height="24" fill="${neon}" opacity="0.2"/>` +
      `<path d="M${x + 30},${GROUND - 3} h52" stroke="#a5122b" stroke-width="3"/><rect x="${x + 30}" y="${GROUND - 10}" width="1.5" height="8" fill="#e2b04f"/><rect x="${x + 81}" y="${GROUND - 10}" width="1.5" height="8" fill="#e2b04f"/>`;
  },
  complex(d) {
    const h = L(d.level, 60, 92), x = 36, w = 168;
    return block(d, x, w, h, { cornice: true }) +
      `<path d="M${120 - 34},${GROUND - h} A34 ${18 + d.level} 0 0 1 ${120 + 34},${GROUND - h} Z" fill="url(#${d.glass})" stroke="${d.level >= 7 ? '#e2b04f' : '#6d7585'}" stroke-width="1"/>` +
      `<rect x="${120 - 30}" y="${GROUND - h + 4}" width="60" height="${h - 4}" fill="url(#${d.glass})"/><rect x="${120 - 30}" y="${GROUND - h + 4}" width="60" height="${h - 4}" fill="#ffd28a" opacity="${0.06 + d.level * 0.03}"/>` +
      windows(x + 6, GROUND - h + 8, 3, Math.floor((h - 16) / 11), 12, 7, 4, 4, 0.3 + d.level * 0.06, 15, d.glow) +
      windows(x + w - 50, GROUND - h + 8, 3, Math.floor((h - 16) / 11), 12, 7, 4, 4, 0.3 + d.level * 0.06, 17, d.glow) +
      sign(d, 120 - 34, GROUND - h - 16, 68, 'THE ARCADE');
  },
  hq(d) {
    const floors = L(d.level, 9, 14), fh = 10, h = floors * fh, x = 88, w = 64;
    return block(d, x - 22, 30, 50) + windows(x - 18, GROUND - 46, 3, 4, 5, 6, 3, 4, 0.5, 21, d.glow) +
      `<rect x="${x}" y="${GROUND - h}" width="${w}" height="${h}" fill="url(#${d.glass})"/>` +
      Array.from({ length: floors }, (_, i) => `<rect x="${x}" y="${GROUND - h + i * fh}" width="${w}" height="1" fill="#0b0f16"/>`).join('') +
      windows(x + 3, GROUND - h + 2, 6, floors, 8, 7, 2.2, 3, 0.25 + d.level * 0.06, 23, d.glow) +
      `<rect x="${x}" y="${GROUND - h}" width="2" height="${h}" fill="#ffd28a" opacity="0.5"/>` +
      `<rect x="${x - 3}" y="${GROUND - h - 6}" width="${w + 6}" height="6" fill="${d.level >= 7 ? `url(#${d.gold})` : '#3b3f48'}"/>` +
      (d.level >= 5 ? `<rect x="${x + 28}" y="${GROUND - h - 24}" width="2" height="18" fill="#999"/><circle cx="${x + 29}" cy="${GROUND - h - 25}" r="1.6" fill="#ff4040"><animate attributeName="opacity" values="1;0.1;1" dur="1.6s" repeatCount="indefinite"/></circle>` : '') +
      sign(d, x + 6, GROUND - 18, w - 12, 'HEADQUARTERS') + spotlights(d, x + w / 2);
  },
  estate(d) {
    const n = Math.min(5, 2 + Math.floor(d.level / 3));
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = 22 + i * 40, h = 36 + (i % 2) * 10;
      s += `<path d="M${x},${GROUND - h} l18,-10 l18,10 z" fill="#3d3a35"/>` + block(d, x, 36, h, { fill: i % 2 ? '#4d4842' : '#5a534b' }) +
        `<rect x="${x + 8}" y="${GROUND - 18}" width="20" height="18" fill="#22252c"/>` + windows(x + 4, GROUND - h + 6, 3, 1, 7, 5, 4, 0, 0.3 + d.level * 0.07, 30 + i, d.glow);
    }
    const crane = d.level >= 4 ? `<g stroke="#e2b04f" stroke-width="1.4" fill="none"><path d="M200,${GROUND} V40 M186,46 H236 M200,46 L232,46 L200,64"/></g><path d="M228,46 v22" stroke="#999" stroke-width="0.8"/><rect x="224" y="68" width="8" height="6" fill="#7a1f1f"/>` : '';
    return crane + s + (d.level >= 8 ? smoke(60, 100, 3, 0.9) : '');
  },
  hotel(d) {
    const floors = L(d.level, 8, 13), fh = 10, h = floors * fh, x = 72, w = 96;
    let balconies = '';
    for (let i = 0; i < floors - 2; i++) balconies += `<rect x="${x + 4}" y="${GROUND - h + 14 + i * fh}" width="${w - 8}" height="1.4" fill="${d.level >= 6 ? '#e2b04f' : '#8d8579'}" opacity="0.8"/>`;
    return block(d, x, w, h, { cornice: true }) + windows(x + 6, GROUND - h + 6, 7, floors - 2, 8, 6, 4.5, 4, 0.3 + d.level * 0.06, 41, d.glow) + balconies +
      `<path d="M${x + 24},${GROUND - 24} h48 l6,8 h-60 z" fill="#7a1f1f"/>` + door(x + 38, 20, 16, '#0a0b10', '#ffcf7a') +
      sign(d, x + 18, GROUND - h - 16, 60, 'GRAND HOTEL') +
      (d.level >= 9 ? `<rect x="${x + 10}" y="${GROUND - h - 4}" width="${w - 20}" height="4" fill="#ffcf7a" opacity="0.6"/>` : '') + spotlights(d, x + w / 2);
  },
  tower(d) {
    const h = L(d.level, 100, 150), x = 98, w = 44;
    const spire = d.level >= 6 ? `<path d="M${x + 14},${GROUND - h} L120,${GROUND - h - 28 - d.level * 1.5} L${x + w - 14},${GROUND - h} Z" fill="url(#${d.gold})"/>` : '';
    return block(d, 60, 30, 60) + windows(64, GROUND - 56, 3, 6, 5, 5, 3.5, 3.5, 0.5, 51, d.glow) +
      block(d, 150, 30, 70) + windows(154, GROUND - 66, 3, 7, 5, 5, 3.5, 3.5, 0.5, 53, d.glow) +
      `<path d="M${x},${GROUND} V${GROUND - h + 20} L${x + 8},${GROUND - h} H${x + w - 8} L${x + w},${GROUND - h + 20} V${GROUND} Z" fill="url(#${d.glass})"/>` +
      windows(x + 4, GROUND - h + 22, 5, Math.floor((h - 30) / 7), 5, 4, 2.8, 3, 0.25 + d.level * 0.07, 57, d.glow) +
      `<path d="M${x},${GROUND} V${GROUND - h + 20} L${x + 8},${GROUND - h}" stroke="url(#${d.gold})" stroke-width="${d.level >= 7 ? 2 : 0.8}" fill="none"/>` +
      `<path d="M${x + w},${GROUND} V${GROUND - h + 20} L${x + w - 8},${GROUND - h}" stroke="url(#${d.gold})" stroke-width="${d.level >= 7 ? 2 : 0.8}" fill="none"/>` +
      spire + spotlights(d, 120);
  },
};

const PALETTES = {
  corner: ['#6b4a35', '#5a3e2c', '#3a281d'], convenience: ['#454b55', '#373c45', '#23272e'], bakery: ['#8a6a4a', '#6d523a', '#45331f'],
  warehouse: ['#4a4540', '#3d3934', '#2a2723'], distribution: ['#55504a', '#46423c', '#2e2b27'], factory: ['#6b3f2f', '#5a3426', '#3b2219'],
  nightclub: ['#2a1f2e', '#1e1622', '#120d15'], complex: ['#5d5a57', '#4a4745', '#2f2d2b'], hq: ['#3d424c', '#30343c', '#1e2127'],
  estate: ['#5a534b', '#4d4842', '#2f2c28'], hotel: ['#8a7a64', '#6e624f', '#463e31'], tower: ['#3b4250', '#2c313c', '#1a1e26'],
};

export function buildingSVG(typeIndex, level = 1, { owned = true, scene = true, pips = true } = {}) {
  const p = PROPERTIES[typeIndex];
  const d = defs(p.id, Math.max(1, Math.min(10, level)));
  const body = painters[p.id](d);
  const bg = scene
    ? `<rect width="240" height="180" fill="url(#${d.sky})"/>` +
      `<g fill="#14161e" opacity="0.9"><rect x="0" y="110" width="26" height="60"/><rect x="28" y="96" width="18" height="80"/><rect x="200" y="104" width="22" height="70"/><rect x="222" y="90" width="18" height="90"/></g>` +
      `<ellipse cx="120" cy="${GROUND + 2}" rx="120" ry="10" fill="#ffb85a" opacity="${0.05 + d.level * 0.012}"/>`
    : '';
  const ground = `<rect x="0" y="${GROUND}" width="240" height="18" fill="#121318"/><rect x="0" y="${GROUND}" width="240" height="1.2" fill="#e2b04f" opacity="0.35"/>`;
  // Low-rise categories are framed tighter so they read at card size; towers keep the full sky.
  const tall = ['hq', 'hotel', 'tower', 'nightclub', 'complex', 'estate', 'warehouse', 'distribution'].includes(p.id);
  const vb = scene && !tall ? '24 50 192 130' : '0 0 240 180';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMax slice" class="art art-building${owned ? '' : ' art-unowned'}" role="img" aria-label="${p.name} level ${d.level}">` +
    defsSvg(d, PALETTES[p.id]) + bg + `<g>${body}</g>` + ground + (pips && owned ? stars(d.level) : '') + '</svg>';
}
