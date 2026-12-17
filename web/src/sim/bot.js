// Headless players used by automated balance tests and tools/balance-report.mjs.
import { PROPERTIES, VEHICLES } from '../data.js';
import * as E from '../economy.js';

const clone = (s) => JSON.parse(JSON.stringify(s));

function candidateActions(s) {
  const acts = [];
  PROPERTIES.forEach((_, i) => {
    const p = E.owned(s, i);
    if (!p) acts.push({ kind: 'buy', i, cost: E.propertyPrice(s, i) });
    else if (p.level < 10) acts.push({ kind: 'up', i, cost: E.upgradeCost(s, p) });
  });
  VEHICLES.forEach((_, i) => { if (i > s.vehicle) acts.push({ kind: 'veh', i, cost: E.vehicleCost(s, i) }); });
  return acts;
}

function apply(s, a) {
  if (a.kind === 'buy') return E.buyProperty(s, a.i);
  if (a.kind === 'up') return E.upgradeProperty(s, a.i);
  return E.buyVehicle(s, a.i);
}

// Greedy: repeatedly take the affordable action with the best payback period.
export function greedyTurn(s, { reserveWeeks = 1, maxPayback = 60 } = {}) {
  for (let guard = 0; guard < 40; guard++) {
    const base = E.weeklyBreakdown(s).net;
    const reserve = Math.max(0, (E.weeklyBreakdown(s).upkeep + E.weeklyBreakdown(s).running) * reserveWeeks);
    let best = null;
    for (const a of candidateActions(s)) {
      if (a.cost > s.cash - reserve) continue;
      const t = clone(s);
      if (!apply(t, a).ok) continue;
      const gain = E.weeklyBreakdown(t).net - base;
      if (gain <= 0) continue;
      const payback = a.cost / gain;
      if (payback > maxPayback || payback > (104 - s.week)) continue;
      if (!best || payback < best.payback) best = { a, payback };
    }
    if (!best) return;
    apply(s, best.a);
  }
}

export function randomTurn(s, rand) {
  const acts = candidateActions(s).filter((a) => a.cost <= s.cash);
  if (acts.length && rand() < 0.5) apply(s, acts[Math.floor(rand() * acts.length)]);
}

export function playCampaign(faction, seed, strategy = 'greedy', opts = {}) {
  const s = E.createCampaign(faction, seed);
  let r = seed;
  const rand = () => ((r = (r * 1664525 + 1013904223) >>> 0) / 4294967296);
  while (s.status === 'active') {
    if (strategy === 'greedy') greedyTurn(s, opts);
    else if (strategy === 'random') randomTurn(s, rand);
    const res = E.advanceWeek(s);
    if (!res.ok) throw new Error(res.reason);
    if (s.pendingEvent) {
      const accept = strategy === 'greedy' ? (s.cash > E.choiceCost(s, 0) * 3 ? 0 : 1) : Math.floor(rand() * 2);
      if (!E.resolveEvent(s, accept).ok) E.resolveEvent(s, 1);
    }
  }
  return s;
}
