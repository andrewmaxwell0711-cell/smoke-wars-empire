// HTML view builders. Each returns a string for the given campaign state; app.js owns events.
import { GAME, PROPERTIES, VEHICLES, FACTIONS, EVENTS, VERSION } from '../data.js';
import * as E from '../economy.js';
import { icon } from '../art/icons.js';
import { emblemSVG } from '../art/portraits.js';
import { cityMapSVG } from '../art/scenes.js';
import { buildingArt, vehicleArt, portraitArt, eventArt } from '../assets.js';
import { money, compact, esc } from './dom.js';

// Building art strings are relatively expensive; cache by type/level/variant (bounded: 12*10*2).
const artCache = new Map();
function building(type, level, owned = true) {
  const k = type + ':' + level + ':' + owned;
  if (!artCache.has(k)) artCache.set(k, buildingArt(type, level, { owned }));
  return artCache.get(k);
}

export const TABS = [
  { id: 'map', label: 'City', icon: 'map' },
  { id: 'market', label: 'Market', icon: 'market' },
  { id: 'empire', label: 'Empire', icon: 'empire' },
  { id: 'dealer', label: 'Dealership', icon: 'vehicle' },
  { id: 'finance', label: 'Finance', icon: 'finance' },
];

export function factionSelect(selected) {
  return `<div class="faction-screen">
  <div class="faction-head"><p class="eyebrow">Chapter One</p><h2 class="title-gold">Choose Your Faction</h2><p class="muted">Three paths to a $10,000,000 empire. 104 weeks. One old van.</p></div>
  <div class="faction-cards">${FACTIONS.map((f, i) => `
    <button class="faction-card${selected === i ? ' is-selected' : ''}" data-action="pick-faction" data-i="${i}" style="--faction:${f.palette.primary};--faction-glow:${f.palette.glow}" aria-pressed="${selected === i}">
      <div class="faction-portrait">${portraitArt(i)}</div>
      <div class="faction-info">
        <div class="faction-name">${emblemSVG(i, 34)}<div><h3>${esc(f.name)}</h3><p class="tagline">${esc(f.tagline)}</p></div></div>
        <p class="faction-blurb">${esc(f.blurb)}</p>
        <ul class="perks">${f.perks.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      </div>
    </button>`).join('')}
  </div>
  <div class="faction-cta"><button class="btn btn-gold btn-lg" data-action="start-campaign" ${selected < 0 ? 'disabled' : ''}>${icon('play')}<span>${selected < 0 ? 'Select a faction' : 'Begin as ' + esc(FACTIONS[selected].name)}</span></button></div>
</div>`;
}

export function hud(s) {
  const f = FACTIONS[s.faction];
  const b = E.weeklyBreakdown(s);
  const worth = E.netWorth(s);
  const pct = Math.min(100, (worth / GAME.victoryWorth) * 100);
  return `<div class="hud-brand">${emblemSVG(s.faction, 30)}<div><strong>${esc(f.name)}</strong><small>${esc(E.rankFor(worth))}</small></div></div>
  <div class="hud-stats">
    <div class="stat" id="stat-cash">${icon('cash')}<div><small>Cash</small><b data-count="cash">${money(s.cash)}</b></div></div>
    <div class="stat">${icon('worth')}<div><small>Net worth</small><b data-count="worth">${compact(worth)}</b></div></div>
    <div class="stat">${icon('week')}<div><small>Week</small><b>${s.week}<span class="of">/${GAME.campaignWeeks}</span></b></div></div>
    <div class="stat stat-net ${b.net < 0 ? 'neg' : ''}">${icon(b.net >= 0 ? 'trendUp' : 'trendDown')}<div><small>Weekly net</small><b data-count="net">${compact(b.net)}</b></div></div>
  </div>
  <button class="icon-btn" data-action="settings" aria-label="Settings">${icon('settings')}</button>
  <div class="goal" title="Progress to $10M"><div class="goal-fill" style="width:${pct.toFixed(2)}%"></div><span>${pct.toFixed(1)}% of $10M goal</span></div>`;
}

export function nav(tab) {
  return TABS.map((t) => `<button class="nav-btn${t.id === tab ? ' active' : ''}" data-action="tab" data-tab="${t.id}" aria-current="${t.id === tab}">${icon(t.icon)}<span>${t.label}</span></button>`).join('');
}

export function mapView(s, selected) {
  const ownedMap = new Map(s.props.map((p) => [p.type, p.level]));
  const L = E.logistics(s);
  return `<section class="panel map-panel">
    <div class="panel-head"><h2>${icon('pin')} The City</h2><p class="muted">Tap a lot to inspect, buy or upgrade. Owned properties rise on the skyline as you upgrade them.</p></div>
    <div class="map-wrap">${cityMapSVG(ownedMap, { selected, affordable: (i) => s.cash >= E.propertyPrice(s, i) })}</div>
    <div class="map-legend"><span><i class="dot dot-gold"></i>Owned</span><span><i class="dot dot-dash"></i>Affordable lot</span><span>${icon('crate')} Logistics ${L.demand}/${L.capacity} crates${L.efficiency < 1 ? ` <em class="warn">${Math.round(L.efficiency * 100)}% supplied</em>` : ''}</span></div>
  </section>`;
}

function propertyStats(s, i) {
  const p = PROPERTIES[i];
  const o = E.owned(s, i);
  const income = o ? E.propertyIncome(o) : p.income;
  return `<dl class="kv">
    <div><dt>Income</dt><dd>${compact(income)}/wk</dd></div>
    <div><dt>${p.capacity ? 'Adds capacity' : 'Needs supply'}</dt><dd>${p.capacity ? '+' + p.capacity * (o ? o.level : 1) : o ? E.propertyCrates(o) : p.crates} crates</dd></div>
    <div><dt>District</dt><dd>${esc(p.district)}</dd></div>
  </dl>`;
}

export function marketView(s) {
  return `<section class="panel"><div class="panel-head"><h2>${icon('market')} Property Market</h2><p class="muted">Twelve categories from corner counters to the Empire Tower. Each can be owned once and upgraded to level 10.</p></div>
  <div class="cards">${PROPERTIES.map((p, i) => {
    const o = E.owned(s, i);
    const price = E.propertyPrice(s, i);
    const can = !o && s.cash >= price && s.status === 'active';
    return `<article class="card prop-card${o ? ' is-owned' : ''}${!o && !can ? ' is-locked' : ''}" data-action="open-prop" data-i="${i}" tabindex="0">
      <div class="card-art">${building(i, o ? o.level : 1, !!o)}${o ? `<span class="badge">Owned · L${o.level}</span>` : ''}</div>
      <div class="card-body"><h3>${esc(p.name)}</h3>${propertyStats(s, i)}
      <div class="card-foot">${o ? `<button class="btn btn-ghost" data-action="open-prop" data-i="${i}">Manage</button>` : `<button class="btn btn-gold" data-action="buy" data-i="${i}" ${can ? '' : 'disabled'}>${icon(can ? 'cash' : 'lock')}<span>${money(price)}</span></button>`}</div></div>
    </article>`;
  }).join('')}</div></section>`;
}

export function empireView(s) {
  if (!s.props.length) {
    return `<section class="panel empty"><div class="empty-art">${building(0, 1, false)}</div><h2>No properties yet</h2><p class="muted">Your old van earns from street deliveries. Buy a Corner Shop in the Market to begin.</p><button class="btn btn-gold" data-action="tab" data-tab="market">${icon('market')}<span>Open the market</span></button></section>`;
  }
  const sorted = [...s.props].sort((a, b) => a.type - b.type);
  return `<section class="panel"><div class="panel-head"><h2>${icon('empire')} Your Empire</h2><p class="muted">Upgrades add floors, light, signage and gold trim — and raise income by 75% of base per level.</p></div>
  <div class="cards">${sorted.map((o) => {
    const p = PROPERTIES[o.type];
    const cost = E.upgradeCost(s, o);
    const max = o.level >= GAME.maxLevel;
    const can = !max && s.cash >= cost && s.status === 'active';
    return `<article class="card prop-card is-owned${o.closed ? ' is-closed' : ''}" data-action="open-prop" data-i="${o.type}" tabindex="0">
      <div class="card-art">${building(o.type, o.level)}${o.closed ? `<span class="badge badge-red">Closed ${o.closed}w</span>` : `<span class="badge">Level ${o.level}</span>`}</div>
      <div class="card-body"><h3>${esc(p.name)}</h3>${propertyStats(s, o.type)}
      <div class="level-bar"><i style="width:${o.level * 10}%"></i></div>
      <div class="card-foot"><button class="btn btn-gold" data-action="upgrade" data-i="${o.type}" ${can ? '' : 'disabled'}>${icon(max ? 'trophy' : 'upgrade')}<span>${max ? 'Maxed out' : 'Upgrade ' + compact(cost)}</span></button></div></div>
    </article>`;
  }).join('')}</div></section>`;
}

export function dealerView(s) {
  const L = E.logistics(s);
  return `<section class="panel"><div class="panel-head"><h2>${icon('vehicle')} Premium Dealership</h2><p class="muted">Vehicles supply your properties. When demand exceeds capacity, property income falls. Spare capacity earns street-delivery revenue. Trade-in: 60% of your current vehicle.</p>
    <div class="capacity"><div class="capacity-bar"><i style="width:${Math.min(100, (L.demand / Math.max(1, L.capacity)) * 100)}%" class="${L.efficiency < 1 ? 'over' : ''}"></i></div><span>${L.demand} / ${L.capacity} crates used</span></div></div>
  <div class="showroom">${VEHICLES.map((v, i) => {
    const current = i === s.vehicle, past = i < s.vehicle;
    const cost = E.vehicleCost(s, i);
    const can = !current && !past && s.cash >= cost && s.status === 'active';
    return `<article class="vehicle-card${current ? ' is-current' : ''}${past ? ' is-past' : ''}">
      <div class="vehicle-art">${vehicleArt(i)}<span class="tier">Tier ${i + 1}</span></div>
      <div class="vehicle-body"><h3>${esc(v.name)}</h3><p class="muted small">${esc(v.blurb)}</p>
        <dl class="kv"><div><dt>Capacity</dt><dd>${v.crates.toLocaleString('en-US')} crates</dd></div><div><dt>Running</dt><dd>${money(v.running)}/wk</dd></div><div><dt>List price</dt><dd>${money(v.price)}</dd></div></dl>
        ${current ? `<span class="pill pill-gold">${icon('pin')} In service</span>` : past ? `<span class="pill">Traded in</span>` : `<button class="btn btn-gold" data-action="vehicle" data-i="${i}" ${can ? '' : 'disabled'}>${icon(can ? 'cash' : 'lock')}<span>${money(cost)} after trade-in</span></button>`}
      </div></article>`;
  }).join('')}</div></section>`;
}

function chart(history) {
  const W = 640, H = 220, pad = 34;
  const pts = history.length > 1 ? history : [...history, ...history];
  const maxWorth = Math.max(10000, ...pts.map((h) => Math.max(h.worth, h.cash)));
  const top = maxWorth > GAME.victoryWorth * 0.6 ? GAME.victoryWorth * 1.05 : maxWorth * 1.15;
  const minWeek = pts[0].week, maxWeek = Math.max(minWeek + 1, pts[pts.length - 1].week);
  const x = (w) => pad + ((w - minWeek) / (maxWeek - minWeek)) * (W - pad - 10);
  const y = (v) => H - 24 - (Math.max(0, v) / top) * (H - 44);
  const line = (k) => pts.map((h, i) => (i ? 'L' : 'M') + x(h.week).toFixed(1) + ',' + y(h[k]).toFixed(1)).join(' ');
  const area = line('worth') + ` L${x(maxWeek).toFixed(1)},${H - 24} L${x(minWeek).toFixed(1)},${H - 24} Z`;
  const grid = [0.25, 0.5, 0.75, 1].map((f) => `<line x1="${pad}" x2="${W - 10}" y1="${y(top * f)}" y2="${y(top * f)}" stroke="#ffffff" stroke-opacity="0.06"/><text x="${pad - 4}" y="${y(top * f) + 4}" text-anchor="end" font-size="10" fill="#8d8579">${compact(top * f)}</text>`).join('');
  const goal = top >= GAME.victoryWorth ? `<line x1="${pad}" x2="${W - 10}" y1="${y(GAME.victoryWorth)}" y2="${y(GAME.victoryWorth)}" stroke="#e2b04f" stroke-dasharray="6 6"/><text x="${W - 12}" y="${y(GAME.victoryWorth) - 6}" text-anchor="end" font-size="11" fill="#e2b04f">$10M goal</text>` : '';
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Net worth history">
    <defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2b04f" stop-opacity="0.35"/><stop offset="1" stop-color="#e2b04f" stop-opacity="0"/></linearGradient></defs>
    ${grid}${goal}<path d="${area}" fill="url(#chartFill)" class="chart-area"/>
    <path d="${line('cash')}" fill="none" stroke="#7fb0d8" stroke-width="1.6" stroke-opacity="0.8" class="chart-line"/>
    <path d="${line('worth')}" fill="none" stroke="#e2b04f" stroke-width="2.6" class="chart-line" pathLength="1"/>
    <text x="${pad}" y="${H - 6}" font-size="10" fill="#8d8579">Week ${minWeek}</text><text x="${W - 10}" y="${H - 6}" font-size="10" fill="#8d8579" text-anchor="end">Week ${maxWeek}</text>
  </svg>`;
}

export function financeView(s) {
  const b = E.weeklyBreakdown(s);
  const worth = E.netWorth(s);
  const rows = [
    ['Property revenue', b.propertyGross, '#e2b04f'], ['Street deliveries', b.deliveries, '#c9a46a'],
    ['Property upkeep', -b.upkeep, '#b0473b'], ['Vehicle running', -b.running, '#8a3a30'], ...(b.interest ? [['Overdraft interest', -b.interest, '#d03b2b']] : []),
  ];
  const maxAbs = Math.max(1, ...rows.map((r) => Math.abs(r[1])));
  const market = s.market;
  const recent = s.history.slice(-16);
  const spark = recent.map((h, i) => (i ? 'L' : 'M') + (i * (120 / Math.max(1, recent.length - 1))).toFixed(1) + ',' + (36 - ((h.market - 0.7) / 0.65) * 32).toFixed(1)).join(' ');
  return `<section class="panel"><div class="panel-head"><h2>${icon('finance')} Financial Dashboard</h2><p class="muted">Projected figures for next week at current market conditions.</p></div>
  <div class="kpis">
    <div class="kpi"><small>Net worth</small><b data-count="worth-kpi">${money(worth)}</b><span class="muted">Peak ${compact(s.stats.peakWorth)}</span></div>
    <div class="kpi"><small>Projected weekly net</small><b class="${b.net < 0 ? 'neg' : 'pos'}">${money(b.net)}</b><span class="muted">Gross ${compact(b.gross)}</span></div>
    <div class="kpi"><small>Market index</small><b class="${market >= 1 ? 'pos' : 'neg'}">${(market * 100).toFixed(1)}</b><svg viewBox="0 0 120 40" class="spark"><path d="${spark}" fill="none" stroke="#e2b04f" stroke-width="2"/></svg></div>
    <div class="kpi"><small>Supply efficiency</small><b class="${b.efficiency < 1 ? 'neg' : 'pos'}">${Math.round(b.efficiency * 100)}%</b><span class="muted">${b.demand}/${b.capacity} crates</span></div>
  </div>
  <div class="finance-grid">
    <div class="card pad"><h3>Net worth & cash</h3>${chart(s.history)}<div class="legend"><span><i style="background:#e2b04f"></i>Net worth</span><span><i style="background:#7fb0d8"></i>Cash</span></div></div>
    <div class="card pad"><h3>Weekly breakdown</h3><div class="bars">${rows.map(([label, v, c]) => `<div class="bar-row"><span>${label}</span><div class="bar"><i style="--w:${((Math.abs(v) / maxAbs) * 100).toFixed(1)}%;background:${c}"></i></div><b class="${v < 0 ? 'neg' : ''}">${compact(v)}</b></div>`).join('')}</div>
      <h3>Active effects</h3>${s.modifiers.length ? `<ul class="mods">${s.modifiers.map((m) => `<li class="${m.mult >= 1 ? 'pos' : 'neg'}">${esc(m.label)} <b>${m.mult >= 1 ? '+' : ''}${Math.round((m.mult - 1) * 100)}%</b> <span class="muted">${m.weeks}w left</span></li>`).join('')}</ul>` : '<p class="muted small">No active market effects.</p>'}
    </div>
    <div class="card pad span-2"><h3>Ledger</h3><ol class="ledger">${s.log.slice(0, 12).map((l) => `<li><span class="wk">W${l.week}</span>${esc(l.text)}</li>`).join('')}</ol></div>
  </div></section>`;
}

export function propertySheet(s, i) {
  const p = PROPERTIES[i];
  const o = E.owned(s, i);
  const price = E.propertyPrice(s, i);
  const active = s.status === 'active';
  let actions;
  if (!o) {
    actions = `<button class="btn btn-gold btn-lg" data-action="buy" data-i="${i}" ${active && s.cash >= price ? '' : 'disabled'}>${icon('cash')}<span>Buy for ${money(price)}</span></button>`;
  } else {
    const cost = E.upgradeCost(s, o);
    const max = o.level >= GAME.maxLevel;
    actions = `<button class="btn btn-gold btn-lg" data-action="upgrade" data-i="${i}" ${active && !max && s.cash >= cost ? '' : 'disabled'}>${icon(max ? 'trophy' : 'upgrade')}<span>${max ? 'Maximum level' : 'Upgrade to L' + (o.level + 1) + ' · ' + money(cost)}</span></button>` +
      `<button class="btn btn-ghost" data-action="sell" data-i="${i}" ${active ? '' : 'disabled'}>${icon('sell')}<span>Sell ${compact(E.sellValue(s, o))}</span></button>`;
  }
  const preview = o && o.level < GAME.maxLevel
    ? `<div class="compare"><figure>${building(i, o.level)}<figcaption>Now · L${o.level} · ${compact(E.propertyIncome(o))}/wk</figcaption></figure><span class="arrow">${icon('next')}</span><figure>${building(i, o.level + 1)}<figcaption>Next · L${o.level + 1} · ${compact(E.propertyIncome({ ...o, level: o.level + 1 }))}/wk</figcaption></figure></div>`
    : `<div class="hero-art">${building(i, o ? o.level : 1, !!o)}</div>`;
  return `<div class="sheet-head"><p class="eyebrow">${esc(p.district)}</p><h2>${esc(p.name)}</h2><p class="muted">${esc(p.blurb)}</p></div>${preview}${propertyStats(s, i)}<div class="sheet-actions">${actions}</div>`;
}

export function eventSheet(s, ev, report) {
  const b = report && report.breakdown;
  const choice = ev.choice && s.pendingEvent;
  return `<div class="event-art">${eventArt(ev.art)}<div class="event-title"><p class="eyebrow">Week ${s.week} · Market news</p><h2>${esc(ev.title)}</h2></div></div>
  <p class="event-text">${esc(ev.text)}</p>
  ${report && report.summary ? `<p class="event-effect">${esc(report.summary)}</p>` : ''}
  ${b ? `<div class="week-result"><div><small>Gross</small><b>${money(b.gross)}</b></div><div><small>Costs</small><b class="neg">${money(-(b.upkeep + b.running + b.interest))}</b></div><div><small>Net</small><b class="${b.net < 0 ? 'neg' : 'pos'}">${money(b.net)}</b></div></div>` : ''}
  <div class="sheet-actions">${choice ? ev.choice.map((c, k) => {
    const cost = E.choiceCost(s, k);
    return `<button class="btn ${k === 0 ? 'btn-gold' : 'btn-ghost'}" data-action="choose" data-i="${k}" ${cost > s.cash ? 'disabled' : ''}><span>${esc(c.label)}${cost ? ' · ' + money(cost) : ''}</span></button>`;
  }).join('') : `<button class="btn btn-gold btn-lg" data-action="close-modal"><span>Continue</span></button>`}</div>`;
}

export function settingsSheet(settings, inGame) {
  const slider = (key, label, ic) => `<label class="setting">${icon(ic)}<span>${label}</span><input type="range" min="0" max="100" step="5" value="${Math.round(settings[key] * 100)}" data-setting="${key}" aria-label="${label} volume"><output>${Math.round(settings[key] * 100)}</output></label>`;
  return `<div class="sheet-head"><h2>Settings</h2></div>
  ${slider('music', 'Music', 'music')}${slider('sfx', 'Sound effects', 'sound')}
  <label class="setting toggle">${icon(settings.muted ? 'mute' : 'sound')}<span>Mute all audio</span><input type="checkbox" data-setting="muted" ${settings.muted ? 'checked' : ''}></label>
  <label class="setting toggle">${icon('info')}<span>Particle effects</span><input type="checkbox" data-setting="effects" ${settings.effects ? 'checked' : ''}></label>
  <div class="sheet-actions">${inGame ? `<button class="btn btn-danger" data-action="new-campaign">${icon('warning')}<span>Abandon &amp; start new campaign</span></button>` : ''}<button class="btn btn-ghost" data-action="close-modal"><span>Close</span></button></div>
  <p class="muted small center">Smoke Wars: Empire Edition v${VERSION} · A fictional business simulation for adults. Contains tobacco references; no real products are sold.</p>`;
}

export function endSheet(s) {
  const worth = E.netWorth(s);
  const won = s.status === 'won';
  const title = won ? 'Empire Complete' : s.status === 'bankrupt' ? 'Bankrupt' : 'Campaign Over';
  const line = won ? `You reached $10,000,000 in week ${s.week}.` : s.status === 'bankrupt' ? 'The bank called in your overdraft.' : `104 weeks have passed. Final net worth ${money(worth)}.`;
  return `<div class="end ${won ? 'end-won' : 'end-lost'}">${icon(won ? 'trophy' : 'warning', 'end-icon')}<p class="eyebrow">${esc(FACTIONS[s.faction].name)}</p><h2 class="title-gold">${title}</h2><p>${line}</p>
  <div class="kpis"><div class="kpi"><small>Rank</small><b>${esc(E.rankFor(worth))}</b></div><div class="kpi"><small>Score</small><b>${E.score(s).toLocaleString('en-US')}</b></div><div class="kpi"><small>Properties</small><b>${s.props.length}/12</b></div><div class="kpi"><small>Upgrades</small><b>${s.stats.upgrades}</b></div></div>
  <div class="sheet-actions"><button class="btn btn-gold btn-lg" data-action="new-campaign-confirmed">${icon('play')}<span>New campaign</span></button><button class="btn btn-ghost" data-action="close-modal"><span>Review empire</span></button></div></div>`;
}

export function findEvent(id) {
  return EVENTS.find((e) => e.id === id);
}
