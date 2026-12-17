// Original side-view vehicle illustrations for the seven dealership tiers (viewBox 0 0 260 130).
import { VEHICLES } from '../data.js';

let uid = 0;
const nid = (p) => p + 'v' + (++uid).toString(36);

function wheel(cx, cy, r, gold) {
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="#0b0b0d"/><circle cx="${cx}" cy="${cy}" r="${r * 0.58}" fill="${gold ? '#b8892f' : '#6e6e74'}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.22}" fill="#1b1b1f"/><path d="M${cx - r * 0.5},${cy} h${r} M${cx},${cy - r * 0.5} v${r}" stroke="#2a2a2e" stroke-width="${r * 0.1}"/></g>`;
}

function defs(d, body) {
  return `<defs><linearGradient id="${d.body}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${body[0]}"/><stop offset="0.5" stop-color="${body[1]}"/><stop offset="1" stop-color="${body[2]}"/></linearGradient>` +
    `<linearGradient id="${d.glass}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fc4de"/><stop offset="0.4" stop-color="#2b3d50"/><stop offset="1" stop-color="#0f1620"/></linearGradient>` +
    `<linearGradient id="${d.gold}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d5314"/><stop offset="0.5" stop-color="#f3d58a"/><stop offset="1" stop-color="#7d5314"/></linearGradient>` +
    `<radialGradient id="${d.head}"><stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${d.floor}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1714"/><stop offset="1" stop-color="#050505"/></linearGradient></defs>`;
}

function headlight(d, x, y) {
  return `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff3cf"/><ellipse cx="${x + 18}" cy="${y + 2}" rx="26" ry="6" fill="url(#${d.head})" opacity="0.55"/>`;
}

const GY = 104;

function van(d, { len = 150, roof = 52, rust = false, highRoof = false, livery = true }) {
  const x = 130 - len / 2, top = GY - roof - (highRoof ? 12 : 0);
  const body = `<path d="M${x},${GY - 8} V${top + 8} Q${x},${top} ${x + 10},${top} H${x + len - 40} Q${x + len - 30},${top} ${x + len - 22},${top + 18} L${x + len - 4},${GY - 34} Q${x + len},${GY - 30} ${x + len},${GY - 22} V${GY - 8} Z" fill="url(#${d.body})"/>`;
  const glass = `<path d="M${x + len - 36},${top + 6} H${x + len - 30} Q${x + len - 26},${top + 8} ${x + len - 22},${top + 20} L${x + len - 12},${GY - 36} H${x + len - 36} Z" fill="url(#${d.glass})"/>`;
  const rustSpots = rust ? `<ellipse cx="${x + 26}" cy="${GY - 14}" rx="9" ry="4" fill="#7a4a24" opacity="0.8"/><ellipse cx="${x + len - 50}" cy="${GY - 12}" rx="6" ry="3" fill="#7a4a24" opacity="0.7"/><path d="M${x + 40},${top + 20} l12,4" stroke="#2a2a2a" stroke-width="0.8"/>` : '';
  const stripe = livery ? `<rect x="${x + 4}" y="${GY - 30}" width="${len - 46}" height="3" fill="url(#${d.gold})"/>` : '';
  const doorLine = `<path d="M${x + len - 40},${top + 2} V${GY - 10}" stroke="#000" stroke-opacity="0.35" stroke-width="1"/>`;
  return body + glass + rustSpots + stripe + doorLine +
    `<rect x="${x}" y="${top + 4}" width="${len - 42}" height="2" fill="#fff" opacity="0.18"/>` +
    headlight(d, x + len - 3, GY - 26) + `<rect x="${x - 1}" y="${GY - 24}" width="3" height="6" fill="#b3122a"/>` +
    wheel(x + 28, GY - 4, 12, livery && !rust) + wheel(x + len - 30, GY - 4, 12, livery && !rust);
}

function truck(d, { boxLen = 120, boxH = 62, cabCol, gold = false, x0 = 20 }) {
  const cabX = x0 + boxLen + 4, top = GY - boxH;
  const box = `<rect x="${x0}" y="${top}" width="${boxLen}" height="${boxH - 14}" rx="2" fill="url(#${d.body})"/>` +
    `<rect x="${x0}" y="${top}" width="${boxLen}" height="2" fill="#fff" opacity="0.25"/>` +
    `<rect x="${x0 + 10}" y="${top + 16}" width="${boxLen - 20}" height="${gold ? 14 : 10}" rx="1" fill="${gold ? `url(#${d.gold})` : '#1b1b20'}"/>` +
    `<text x="${x0 + boxLen / 2}" y="${top + (gold ? 26 : 23.5)}" font-family="Georgia,serif" font-size="${gold ? 9 : 7}" font-weight="700" text-anchor="middle" fill="${gold ? '#1a1206' : '#e2b04f'}" letter-spacing="1.5">SMOKE WARS</text>`;
  const cab = `<path d="M${cabX},${GY - 10} V${GY - 58} H${cabX + 30} Q${cabX + 44},${GY - 56} ${cabX + 46},${GY - 36} L${cabX + 48},${GY - 12} V${GY - 10} Z" fill="${cabCol}"/>` +
    `<path d="M${cabX + 20},${GY - 54} H${cabX + 32} Q${cabX + 40},${GY - 52} ${cabX + 42},${GY - 38} H${cabX + 20} Z" fill="url(#${d.glass})"/>` +
    `<rect x="${cabX + 44}" y="${GY - 24}" width="6" height="12" fill="#2a2a2e"/>`;
  return box + cab + `<rect x="${x0}" y="${GY - 14}" width="${boxLen + 52}" height="5" fill="#141417"/>` + headlight(d, cabX + 48, GY - 22) +
    wheel(x0 + 22, GY - 4, 12, gold) + (boxLen > 110 ? wheel(x0 + 48, GY - 4, 12, gold) : '') + wheel(cabX + 30, GY - 4, 12, gold);
}

function car(d, x, scale = 1) {
  const s = scale;
  return `<g transform="translate(${x},${GY}) scale(${s})"><path d="M0,-8 V-20 Q2,-24 10,-25 L22,-36 H52 L66,-25 Q78,-23 80,-18 V-8 Z" fill="#101114"/>` +
    `<path d="M25,-33 H50 L60,-25 H18 Z" fill="url(#${d.glass})"/><rect x="2" y="-18" width="76" height="1.6" fill="url(#${d.gold})"/>` +
    `<circle cx="78" cy="-16" r="2" fill="#fff3cf"/></g>` + wheel(x + 16 * s, GY - 4, 9 * s, true) + wheel(x + 64 * s, GY - 4, 9 * s, true);
}

const painters = [
  (d) => van(d, { len: 132, roof: 50, rust: true, livery: false }),
  (d) => van(d, { len: 150, roof: 54 }),
  (d) => van(d, { len: 176, roof: 56, highRoof: true }),
  (d) => truck(d, { boxLen: 104, boxH: 66, cabCol: '#2a2d33' }),
  (d) => truck(d, { boxLen: 150, boxH: 76, cabCol: '#7a1f1f', x0: 6 }),
  (d) => `<rect x="2" y="${GY - 80}" width="182" height="66" rx="2" fill="url(#${d.body})"/><rect x="2" y="${GY - 80}" width="182" height="2" fill="#fff" opacity="0.25"/>` +
    `<rect x="14" y="${GY - 62}" width="158" height="18" fill="url(#${d.gold})"/><text x="93" y="${GY - 49}" font-family="Georgia,serif" font-size="12" font-weight="700" text-anchor="middle" fill="#1a1206" letter-spacing="3">SMOKE WARS</text>` +
    `<rect x="2" y="${GY - 14}" width="250" height="5" fill="#141417"/>` +
    `<path d="M190,${GY - 10} V${GY - 66} H222 Q240,${GY - 64} 244,${GY - 40} L250,${GY - 14} V${GY - 10} Z" fill="#101114"/><path d="M210,${GY - 62} H224 Q234,${GY - 60} 238,${GY - 42} H210 Z" fill="url(#${d.glass})"/>` +
    `<rect x="196" y="${GY - 90}" width="5" height="26" fill="#8e8e94"/>` + headlight(d, 250, GY - 22) +
    wheel(24, GY - 4, 12, true) + wheel(50, GY - 4, 12, true) + wheel(150, GY - 4, 12, true) + wheel(206, GY - 4, 12, true) + wheel(232, GY - 4, 12, true),
  (d) => `<g transform="translate(70,-24) scale(0.62)" opacity="0.7">${truck(d, { boxLen: 150, boxH: 76, cabCol: '#101114', gold: true, x0: 6 })}</g>` +
    truck(d, { boxLen: 120, boxH: 70, cabCol: '#101114', gold: true, x0: 4 }) + car(d, 176, 0.95),
];

const BODY = [
  ['#c9c2b0', '#9b947f', '#5c584b'], ['#f2efe7', '#cfcac0', '#8a857a'], ['#2b2e35', '#1d2026', '#0d0e11'], ['#e9e4d8', '#c4bdae', '#7e786c'],
  ['#e9e4d8', '#c4bdae', '#7e786c'], ['#1c1d22', '#121317', '#060607'], ['#1c1d22', '#121317', '#060607'],
];

export function vehicleSVG(index, { showroom = true } = {}) {
  const d = { body: nid('b'), glass: nid('g'), gold: nid('au'), head: nid('h'), floor: nid('f') };
  const v = VEHICLES[index];
  const bg = showroom
    ? `<rect width="260" height="130" fill="url(#${d.floor})"/><ellipse cx="130" cy="40" rx="110" ry="40" fill="#ffcf7a" opacity="0.08"/>` +
      `<path d="M60,0 L40,${GY} M200,0 L220,${GY}" stroke="#ffcf7a" stroke-opacity="0.06" stroke-width="30"/>`
    : '';
  const reflection = `<ellipse cx="130" cy="${GY + 8}" rx="120" ry="7" fill="#000" opacity="0.7"/><rect x="0" y="${GY + 8}" width="260" height="1" fill="#e2b04f" opacity="0.3"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 130" class="art art-vehicle" role="img" aria-label="${v.name}">` +
    defs(d, BODY[index]) + bg + reflection + painters[index](d) + '</svg>';
}
