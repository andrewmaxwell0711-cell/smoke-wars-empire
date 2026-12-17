// Illustrated scenes: random-event artwork, the city skyline used by the intro/loading screens,
// and the interactive city map.
import { PROPERTIES } from '../data.js';
import { buildingSVG } from './buildings.js';

let uid = 0;
const nid = (p) => p + 's' + (++uid).toString(36);

function rand(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// Layered night skyline (used for event backdrops and the intro).
export function skylineLayers(width, height, seed = 7, layers = 3) {
  const r = rand(seed);
  let out = '';
  for (let l = 0; l < layers; l++) {
    const shade = ['#191b24', '#12141b', '#0a0b10'][l];
    const base = height - 10 - l * 6;
    let x = -10;
    let g = '';
    while (x < width + 10) {
      const w = 14 + r() * (26 + l * 10), h = (40 + r() * 120) * (1 - l * 0.18) * (height / 300);
      g += `<rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${w.toFixed(1)}" height="${(h + 20).toFixed(1)}" fill="${shade}"/>`;
      if (l > 0) {
        for (let wy = base - h + 6; wy < base - 4; wy += 7) for (let wx = x + 3; wx < x + w - 4; wx += 6) if (r() < 0.16) g += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="2.6" height="3.2" fill="#ffcf7a" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`;
      }
      if (r() < 0.12 && l === 1) g += `<rect x="${(x + w / 2).toFixed(1)}" y="${(base - h - 18).toFixed(1)}" width="1.4" height="18" fill="${shade}"/><circle cx="${(x + w / 2 + 0.7).toFixed(1)}" cy="${(base - h - 18).toFixed(1)}" r="1.4" fill="#ff4040"><animate attributeName="opacity" values="1;0.1;1" dur="${(1.5 + r()).toFixed(1)}s" repeatCount="indefinite"/></circle>`;
      x += w + r() * 4;
    }
    out += `<g class="sky-layer sky-layer-${l}">${g}</g>`;
  }
  return out;
}

const MOTIFS = {
  skyline: () => '',
  surge: (g) => `<path d="M40,150 L90,120 L120,132 L170,80 L210,94 L270,40" stroke="url(#${g})" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M250,40 h20 v20" stroke="url(#${g})" stroke-width="5" fill="none"/><circle cx="280" cy="40" r="40" fill="#ffcf7a" opacity="0.15"/>`,
  retail: (g) => `<rect x="110" y="70" width="100" height="80" rx="4" fill="#1b1d24" stroke="url(#${g})" stroke-width="2"/><path d="M110,70 l10,-22 h80 l10,22" fill="#7a1f1f"/><rect x="122" y="88" width="76" height="40" fill="#ffcf7a" opacity="0.5"/><path d="M138,150 v-14 a8,8 0 0 1 16,0 v14 M166,150 v-14 a8,8 0 0 1 16,0 v14" stroke="url(#${g})" stroke-width="3" fill="none"/>`,
  costs: (g) => `<circle cx="160" cy="110" r="46" fill="#121318" stroke="url(#${g})" stroke-width="4"/><path d="M128,126 A36,36 0 1 1 192,126" stroke="#3a3a40" stroke-width="8" fill="none"/><path d="M128,126 A36,36 0 0 1 188,96" stroke="#c0392b" stroke-width="8" fill="none"/><path d="M160,110 L186,88" stroke="url(#${g})" stroke-width="4" stroke-linecap="round"/><circle cx="160" cy="110" r="5" fill="url(#${g})"/>`,
  billboard: (g) => `<rect x="90" y="50" width="140" height="70" fill="#e9e3da"/><rect x="90" y="50" width="140" height="70" fill="none" stroke="url(#${g})" stroke-width="3"/><path d="M120,85 h80" stroke="#c0392b" stroke-width="10"/><circle cx="160" cy="85" r="24" stroke="#c0392b" stroke-width="6" fill="none"/><path d="M110,120 v44 M210,120 v44" stroke="#2a2a30" stroke-width="5"/><ellipse cx="160" cy="44" rx="80" ry="12" fill="#ffcf7a" opacity="0.2"/>`,
  tax: (g) => `<rect x="118" y="42" width="84" height="108" rx="3" fill="#e9e3da" transform="rotate(-6 160 96)"/><path d="M132,66 h50 M132,80 h56 M132,94 h40 M132,108 h52" stroke="#5a5650" stroke-width="3" transform="rotate(-6 160 96)"/><circle cx="182" cy="126" r="20" fill="none" stroke="#a5122b" stroke-width="4"/><text x="182" y="131" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#a5122b" text-anchor="middle">DUTY</text>`,
  inspection: (g) => `<rect x="124" y="46" width="72" height="100" rx="5" fill="#3b2a1d"/><rect x="132" y="58" width="56" height="82" fill="#e9e3da"/><rect x="146" y="40" width="28" height="12" rx="3" fill="url(#${g})"/><path d="M140,76 l5,5 9,-10 M140,98 l5,5 9,-10 M140,120 l5,5 9,-10" stroke="#2e7d32" stroke-width="3" fill="none"/><path d="M160,80 h20 M160,102 h20 M160,124 h20" stroke="#5a5650" stroke-width="3"/>`,
  port: (g) => `<path d="M40,150 h240 l-20,16 H60 Z" fill="#1b1d24"/><g>${[0, 1, 2, 3].map((i) => `<rect x="${70 + i * 44}" y="${118 - (i % 2) * 18}" width="40" height="${32 + (i % 2) * 18}" fill="${['#7a1f1f', '#2b4a6b', '#8a6a2a', '#3b5d3b'][i]}"/>`).join('')}</g><path d="M260,150 V40 H170 M250,40 v30" stroke="url(#${g})" stroke-width="4" fill="none"/><rect x="244" y="70" width="14" height="10" fill="url(#${g})"/>`,
  festival: (g) => [[90, 60, '#ffcf7a'], [170, 44, '#ff4f9a'], [240, 70, '#7fe9f2']].map(([x, y, c], i) => `<g>${Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return `<path d="M${x},${y} L${(x + Math.cos(a) * 30).toFixed(1)},${(y + Math.sin(a) * 30).toFixed(1)}" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`; }).join('')}<animate attributeName="opacity" values="0;1;0.2" dur="${2 + i * 0.5}s" repeatCount="indefinite"/></g>`).join(''),
  pricewar: (g) => `<path d="M60,120 h80 l-14,-14 M140,120 l-14,14" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M260,90 h-80 l14,-14 M180,90 l14,14" stroke="url(#${g})" stroke-width="6" fill="none" stroke-linecap="round"/><text x="160" y="160" font-family="Georgia,serif" font-size="22" font-weight="700" fill="#c0392b" text-anchor="middle">-30%</text>`,
  press: (g) => `<rect x="110" y="50" width="100" height="110" fill="#e9e3da"/><rect x="120" y="60" width="80" height="14" fill="#16161a"/><rect x="120" y="80" width="40" height="44" fill="#3a3530"/><path d="M166,84 h34 M166,94 h34 M166,104 h30 M120,132 h80 M120,142 h70" stroke="#5a5650" stroke-width="3"/><path d="M228,40 l8,18 18,8 -18,8 -8,18 -8,-18 -18,-8 18,-8z" fill="url(#${g})"/>`,
  storm: (g) => `<g opacity="0.85">${Array.from({ length: 30 }, (_, i) => `<path d="M${(i * 37) % 320},${(i * 53) % 120} l-8,22" stroke="#9fb4c8" stroke-width="1.4" opacity="0.6"/>`).join('')}</g><path d="M170,20 l-24,56 h20 l-16,50 44,-68 h-22 l16,-38z" fill="url(#${g})"/><ellipse cx="160" cy="20" rx="120" ry="30" fill="#2a2e38"/>`,
};

export function eventSceneSVG(art) {
  const sky = nid('sk'), g = nid('au'), vig = nid('vg');
  const tint = { costs: '#4a1414', billboard: '#3a1a14', tax: '#3a1a14', inspection: '#2a2a14', storm: '#141c2a', port: '#142030', festival: '#2a1430', pricewar: '#3a1414', surge: '#3a2a10', retail: '#3a2a10', press: '#2a2414' }[art] || '#2a1c10';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" class="art art-event" role="img" aria-hidden="true">` +
    `<defs><linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07080c"/><stop offset="1" stop-color="${tint}"/></linearGradient>` +
    `<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset="0.5" stop-color="#e2b04f"/><stop offset="1" stop-color="#8a5c18"/></linearGradient>` +
    `<radialGradient id="${vig}" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.85"/></radialGradient></defs>` +
    `<rect width="320" height="180" fill="url(#${sky})"/><g opacity="0.75">${skylineLayers(320, 190, art.length * 13, 3)}</g>` +
    `<g class="event-motif">${(MOTIFS[art] || MOTIFS.skyline)(g)}</g><rect width="320" height="180" fill="url(#${vig})"/></svg>`;
}

// Map plots: [x, y] of each property's lot on the 1000x640 city map (ordered as PROPERTIES).
export const MAP_PLOTS = [
  [130, 310], [280, 260], [520, 330], [110, 610], [290, 600], [690, 610], [860, 330], [470, 250], [640, 160], [880, 600], [420, 390], [820, 140],
];
const DISTRICT_LABELS = [
  ['OLD TOWN', 190, 150], ['DOCKLANDS', 200, 530], ['RIVERSIDE', 560, 470], ['INDUSTRIAL BELT', 790, 530], ['NEON QUARTER', 880, 230], ['MIDTOWN', 470, 130], ['FINANCIAL DISTRICT', 740, 40],
];

// Interactive city map. owned: Map(typeIndex -> level). Each plot is a <g data-plot=i>.
export function cityMapSVG(owned, { selected = -1, affordable = () => false } = {}) {
  const water = nid('wa'), ground = nid('gr'), glow = nid('gl'), road = nid('rd');
  const roads = [
    'M0,380 C200,360 300,420 520,400 S820,330 1000,360',
    'M330,0 C340,200 300,400 360,640',
    'M600,0 C590,180 660,300 640,640',
    'M0,180 C300,170 700,220 1000,200',
    'M0,560 C300,580 700,600 1000,570',
  ];
  let plots = '';
  PROPERTIES.forEach((p, i) => {
    const [x, y] = MAP_PLOTS[i];
    const lvl = owned.get(i);
    const has = lvl !== undefined;
    const sel = i === selected;
    const canBuy = !has && affordable(i);
    plots += `<g class="plot${has ? ' plot-owned' : ''}${sel ? ' plot-selected' : ''}${canBuy ? ' plot-available' : ''}" data-plot="${i}" tabindex="0" role="button" aria-label="${p.name}${has ? ', level ' + lvl : ', for sale'}">` +
      `<ellipse cx="${x}" cy="${y + 4}" rx="58" ry="16" fill="${has ? '#e2b04f' : '#000'}" opacity="${has ? 0.18 : 0.45}"/>` +
      (has
        ? `<svg x="${x - 60}" y="${y - 86}" width="120" height="90" viewBox="0 0 240 180">${buildingSVG(i, lvl, { scene: false, pips: false }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`
        : `<g class="ghost"><svg x="${x - 60}" y="${y - 86}" width="120" height="90" viewBox="0 0 240 180" opacity="0.28" style="filter:grayscale(1) brightness(0.55)">${buildingSVG(i, 1, { scene: false, pips: false, owned: false }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>` +
          `<rect x="${x - 44}" y="${y - 4}" width="88" height="8" fill="none" stroke="${canBuy ? '#e2b04f' : '#3a3a42'}" stroke-dasharray="4 3"/><path d="M${x + 34},${y - 30} v26" stroke="#777" stroke-width="2"/><rect x="${x + 16}" y="${y - 44}" width="36" height="14" fill="#e9e3da"/><text x="${x + 34}" y="${y - 34}" font-size="7" font-family="Georgia,serif" font-weight="700" text-anchor="middle" fill="#7a1f1f">FOR SALE</text></g>`) +
      `<g class="plot-label"><rect x="${x - 62}" y="${y + 10}" width="124" height="18" rx="9" fill="#0b0c10" stroke="${has ? '#e2b04f' : '#4a4a52'}" opacity="0.92"/>` +
      `<text x="${x}" y="${y + 22.5}" font-size="10" font-family="system-ui,sans-serif" font-weight="600" text-anchor="middle" fill="${has ? '#f3d58a' : '#c9c3ba'}">${p.name}${has ? ' · L' + lvl : ''}</text></g>` +
      `<rect x="${x - 64}" y="${y - 90}" width="128" height="122" fill="transparent"/></g>`;
  });
  const traffic = roads.slice(0, 3).map((d, i) => `<circle r="3" fill="#ffe3a1"><animateMotion dur="${14 + i * 5}s" repeatCount="indefinite" path="${d}"/></circle><circle r="2.6" fill="#ff4a3a"><animateMotion dur="${17 + i * 4}s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear" path="${d}"/></circle>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 640" class="art art-map" role="group" aria-label="City map">` +
    `<defs><linearGradient id="${water}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0c1a26"/><stop offset="1" stop-color="#06101a"/></linearGradient>` +
    `<radialGradient id="${ground}" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#1d1c20"/><stop offset="1" stop-color="#09090c"/></radialGradient>` +
    `<radialGradient id="${glow}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffb85a" stop-opacity="0.22"/><stop offset="1" stop-color="#ffb85a" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${road}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2a30"/><stop offset="1" stop-color="#22222a"/></linearGradient></defs>` +
    `<rect width="1000" height="640" fill="url(#${ground})"/>` +
    `<path d="M0,430 C180,410 260,470 420,450 S700,380 1000,420 V470 C760,440 640,500 430,505 S170,470 0,485 Z" fill="url(#${water})"/>` +
    `<path d="M0,445 C180,425 260,485 420,465 S700,395 1000,435" stroke="#3b6b8a" stroke-opacity="0.35" stroke-width="1.5" fill="none" stroke-dasharray="8 10"><animate attributeName="stroke-dashoffset" values="0;-36" dur="4s" repeatCount="indefinite"/></path>` +
    roads.map((d) => `<path d="${d}" stroke="url(#${road})" stroke-width="18" fill="none"/><path d="${d}" stroke="#e2b04f" stroke-opacity="0.25" stroke-width="1" stroke-dasharray="10 12" fill="none"/>`).join('') +
    `<g opacity="0.4">${MAP_PLOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="120" fill="url(#${glow})"/>`).join('')}</g>` +
    DISTRICT_LABELS.map(([t, x, y]) => `<text x="${x}" y="${y}" font-family="Georgia,serif" font-size="15" letter-spacing="5" text-anchor="middle" fill="#e2b04f" opacity="0.35">${t}</text>`).join('') +
    traffic + plots + '</svg>';
}
