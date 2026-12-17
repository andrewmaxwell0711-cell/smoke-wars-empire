// Pure campaign rules. No DOM access: every function takes the campaign state object,
// so the economy can be unit-tested and simulated headlessly (see web/test and tools/balance-report.mjs).
import { GAME, PROPERTIES, VEHICLES, FACTIONS, EVENTS, RANKS } from './data.js';
import { nextRandom, weightedPick, newSeed } from './rng.js';

export const SAVE_VERSION = 3;

export function createCampaign(factionIndex, seed = newSeed()) {
  if (!FACTIONS[factionIndex]) throw new Error('Unknown faction ' + factionIndex);
  const s = {
    version: SAVE_VERSION,
    faction: factionIndex,
    rng: seed >>> 0,
    seed: seed >>> 0,
    cash: GAME.startCash,
    week: 0,
    vehicle: 0,
    props: [], // { type, level, spent, closed }
    market: 1,
    modifiers: [], // { label, mult, weeks }
    overdraftWeeks: 0,
    pendingEvent: null,
    lastReport: null,
    log: [{ week: 0, text: 'Your old delivery van is fuelled and ready. Build an empire.' }],
    history: [],
    status: 'active', // active | won | ended | bankrupt
    stats: { bought: 0, upgrades: 0, vehiclesBought: 0, peakWorth: GAME.startCash, totalIncome: 0 },
  };
  s.history.push(snapshot(s));
  return s;
}

const faction = (s) => FACTIONS[s.faction];
const roundMoney = (n) => Math.round(n);

export function owned(s, typeIndex) {
  return s.props.find((p) => p.type === typeIndex) || null;
}

export function propertyPrice(s, typeIndex) {
  return roundMoney(PROPERTIES[typeIndex].price * faction(s).propertyCostMult);
}

export function upgradeCost(s, prop) {
  if (prop.level >= GAME.maxLevel) return Infinity;
  const base = PROPERTIES[prop.type].price;
  // Cost grows faster than income so later levels are a real decision.
  return roundMoney(base * 0.35 * Math.pow(prop.level, 1.15) * faction(s).upgradeCostMult);
}

export function vehicleCost(s, vehicleIndex) {
  if (vehicleIndex <= s.vehicle) return Infinity;
  const tradeIn = Math.floor(VEHICLES[s.vehicle].price * 0.6 * faction(s).vehicleCostMult);
  return Math.max(0, roundMoney(VEHICLES[vehicleIndex].price * faction(s).vehicleCostMult) - tradeIn);
}

export function propertyIncome(prop) {
  const p = PROPERTIES[prop.type];
  return p.income * (1 + 0.75 * (prop.level - 1));
}

export function propertyCrates(prop) {
  const p = PROPERTIES[prop.type];
  return Math.ceil(p.crates * (1 + 0.15 * (prop.level - 1)));
}

export function propertyUpkeep(s, prop) {
  const p = PROPERTIES[prop.type];
  return p.price * 0.006 * (1 + 0.1 * (prop.level - 1)) * faction(s).upkeepMult;
}

export function propertyValue(s, prop) {
  // Asset valuation follows the market index; upgrade spend is partly capitalised.
  const p = PROPERTIES[prop.type];
  return (p.price + prop.spent * 0.6) * (0.8 + 0.2 * s.market);
}

export function sellValue(s, prop) {
  return roundMoney(propertyValue(s, prop) * 0.7);
}

export function logistics(s) {
  const capacity = VEHICLES[s.vehicle].crates + s.props.reduce((a, p) => a + PROPERTIES[p.type].capacity * p.level, 0);
  const demand = s.props.reduce((a, p) => a + (p.closed > 0 ? 0 : propertyCrates(p)), 0);
  return { capacity, demand, efficiency: demand <= capacity ? 1 : capacity / demand, spare: Math.max(0, capacity - demand) };
}

export function activeMultiplier(s) {
  return s.modifiers.reduce((a, m) => a * m.mult, 1);
}

// Full weekly breakdown used by both the simulation and the finance dashboard.
export function weeklyBreakdown(s) {
  const f = faction(s);
  const log = logistics(s);
  const mod = activeMultiplier(s);
  const propertyGross = s.props.reduce((a, p) => a + (p.closed > 0 ? 0 : propertyIncome(p)), 0) * log.efficiency;
  const deliveries = 400 + log.spare * 40;
  const gross = (propertyGross + deliveries) * f.incomeMult * s.market * mod;
  const upkeep = s.props.reduce((a, p) => a + propertyUpkeep(s, p), 0);
  const running = VEHICLES[s.vehicle].running;
  const interest = s.cash < 0 ? -s.cash * GAME.overdraftInterest : 0;
  const net = gross - upkeep - running - interest;
  return {
    propertyGross: roundMoney(propertyGross * f.incomeMult * s.market * mod),
    deliveries: roundMoney(deliveries * f.incomeMult * s.market * mod),
    gross: roundMoney(gross), upkeep: roundMoney(upkeep), running, interest: roundMoney(interest),
    net: roundMoney(net), efficiency: log.efficiency, capacity: log.capacity, demand: log.demand,
  };
}

export function netWorth(s) {
  const assets = s.props.reduce((a, p) => a + propertyValue(s, p), 0);
  return roundMoney(s.cash + assets + VEHICLES[s.vehicle].price * 0.6);
}

export function rankFor(worth) {
  return RANKS.find((r) => worth >= r.min).title;
}

function snapshot(s) {
  return { week: s.week, cash: roundMoney(s.cash), worth: netWorth(s), market: +s.market.toFixed(3) };
}

function addLog(s, text) {
  s.log.unshift({ week: s.week, text });
  if (s.log.length > 40) s.log.length = 40;
}

const fail = (reason) => ({ ok: false, reason });

function canAct(s) {
  if (s.status !== 'active') return 'The campaign is over.';
  if (s.pendingEvent) return 'Resolve the current event first.';
  return null;
}

export function buyProperty(s, typeIndex) {
  const blocked = canAct(s);
  if (blocked) return fail(blocked);
  if (!PROPERTIES[typeIndex]) return fail('Unknown property.');
  if (owned(s, typeIndex)) return fail('You already own this property.');
  const price = propertyPrice(s, typeIndex);
  if (s.cash < price) return fail('Not enough cash.');
  s.cash -= price;
  s.props.push({ type: typeIndex, level: 1, spent: 0, closed: 0 });
  s.stats.bought++;
  addLog(s, 'Acquired ' + PROPERTIES[typeIndex].name + '.');
  return { ok: true, cost: price };
}

export function upgradeProperty(s, typeIndex) {
  const blocked = canAct(s);
  if (blocked) return fail(blocked);
  const prop = owned(s, typeIndex);
  if (!prop) return fail('You do not own this property.');
  if (prop.level >= GAME.maxLevel) return fail('Already at maximum level.');
  const cost = upgradeCost(s, prop);
  if (s.cash < cost) return fail('Not enough cash.');
  s.cash -= cost;
  prop.spent += cost;
  prop.level++;
  s.stats.upgrades++;
  addLog(s, PROPERTIES[typeIndex].name + ' upgraded to level ' + prop.level + '.');
  return { ok: true, cost, level: prop.level };
}

export function sellProperty(s, typeIndex) {
  const blocked = canAct(s);
  if (blocked) return fail(blocked);
  const prop = owned(s, typeIndex);
  if (!prop) return fail('You do not own this property.');
  const value = sellValue(s, prop);
  s.cash += value;
  s.props = s.props.filter((p) => p !== prop);
  addLog(s, 'Sold ' + PROPERTIES[typeIndex].name + ' for $' + value.toLocaleString('en-US') + '.');
  return { ok: true, value };
}

export function buyVehicle(s, vehicleIndex) {
  const blocked = canAct(s);
  if (blocked) return fail(blocked);
  if (!VEHICLES[vehicleIndex]) return fail('Unknown vehicle.');
  if (vehicleIndex <= s.vehicle) return fail('You already have a better vehicle.');
  const cost = vehicleCost(s, vehicleIndex);
  if (s.cash < cost) return fail('Not enough cash.');
  s.cash -= cost;
  s.vehicle = vehicleIndex;
  s.stats.vehiclesBought++;
  addLog(s, 'Took delivery of a ' + VEHICLES[vehicleIndex].name + '.');
  return { ok: true, cost };
}

function applyEffect(s, effect, label, gross) {
  const f = faction(s);
  const msgs = [];
  if (effect.incomeMult && effect.weeks) {
    let mult = effect.incomeMult;
    if (mult < 1 && effect.regulation) mult = 1 - (1 - mult) * f.regulationShield;
    s.modifiers.push({ label, mult: +mult.toFixed(3), weeks: effect.weeks });
    msgs.push('Income ' + (mult >= 1 ? '+' : '') + Math.round((mult - 1) * 100) + '% for ' + effect.weeks + ' week' + (effect.weeks > 1 ? 's' : ''));
  }
  if (effect.cash) {
    let amount = roundMoney(Math.max(500, gross) * effect.cash);
    if (amount < 0 && effect.regulation) amount = roundMoney(amount * f.regulationShield);
    s.cash += amount;
    msgs.push((amount >= 0 ? '+' : '-') + '$' + Math.abs(amount).toLocaleString('en-US'));
  }
  if (effect.marketShift) {
    s.market = clampMarket(s.market + effect.marketShift);
    msgs.push('Market ' + (effect.marketShift > 0 ? 'up' : 'down'));
  }
  if (effect.closeProperty) {
    const open = s.props.filter((p) => !p.closed);
    if (open.length) {
      const target = open.reduce((a, b) => (propertyIncome(b) > propertyIncome(a) ? b : a));
      let weeks = effect.closeProperty;
      if (f.regulationShield < 1) weeks = Math.max(1, Math.round(weeks * f.regulationShield));
      target.closed = weeks;
      msgs.push(PROPERTIES[target.type].name + ' closed for ' + weeks + ' week' + (weeks > 1 ? 's' : ''));
    } else msgs.push('No sites affected');
  }
  return msgs.join(' · ');
}

const clampMarket = (m) => Math.min(1.35, Math.max(0.7, m));

function rollEvent(s) {
  const pool = EVENTS.filter((e) => !e.minWeek || s.week >= e.minWeek);
  return weightedPick(s, pool, (e) => e.weight);
}

// Advance one week. Returns the weekly report; if the rolled event has a choice the
// campaign pauses with s.pendingEvent set until resolveEvent() is called.
export function advanceWeek(s) {
  const blocked = canAct(s);
  if (blocked) return fail(blocked);
  const f = faction(s);
  // Market random walk with mean reversion; volatility depends on faction.
  const shock = (nextRandom(s) - 0.5) * 0.08 * f.volatility;
  s.market = clampMarket(s.market + shock + (1 - s.market) * 0.08);

  const b = weeklyBreakdown(s);
  s.cash += b.net;
  s.stats.totalIncome += b.gross;
  s.week++;

  // Tick modifiers and closures after income is applied.
  s.modifiers = s.modifiers.map((m) => ({ ...m, weeks: m.weeks - 1 })).filter((m) => m.weeks > 0);
  for (const p of s.props) if (p.closed > 0) p.closed--;

  const ev = rollEvent(s);
  let eventSummary = '';
  if (ev.choice) {
    s.pendingEvent = { id: ev.id, gross: b.gross };
  } else {
    eventSummary = applyEffect(s, { ...ev.effect, regulation: ev.regulation }, ev.title, b.gross);
  }

  s.overdraftWeeks = s.cash < 0 ? s.overdraftWeeks + 1 : 0;
  s.lastReport = { week: s.week, breakdown: b, event: ev.id, summary: eventSummary };
  addLog(s, ev.title + (eventSummary ? ': ' + eventSummary : '') + '. Net ' + (b.net >= 0 ? '+' : '-') + '$' + Math.abs(b.net).toLocaleString('en-US') + '.');
  finishWeek(s);
  return { ok: true, report: s.lastReport, event: ev };
}

export function resolveEvent(s, optionIndex) {
  if (!s.pendingEvent) return fail('No event to resolve.');
  const ev = EVENTS.find((e) => e.id === s.pendingEvent.id);
  const opt = ev && ev.choice && ev.choice[optionIndex];
  if (!opt) return fail('Invalid option.');
  const gross = s.pendingEvent.gross;
  if (opt.cost) {
    const cost = roundMoney(Math.max(1000, gross) * opt.cost);
    if (s.cash < cost) return fail('Not enough cash.');
    s.cash -= cost;
  }
  s.pendingEvent = null;
  const summary = applyEffect(s, opt.effect, ev.title, gross);
  addLog(s, ev.title + ': ' + opt.label + (summary ? ' (' + summary + ')' : '') + '.');
  finishWeek(s);
  return { ok: true, summary };
}

export function choiceCost(s, optionIndex) {
  const ev = s.pendingEvent && EVENTS.find((e) => e.id === s.pendingEvent.id);
  const opt = ev && ev.choice[optionIndex];
  return opt && opt.cost ? roundMoney(Math.max(1000, s.pendingEvent.gross) * opt.cost) : 0;
}

function finishWeek(s) {
  const worth = netWorth(s);
  s.stats.peakWorth = Math.max(s.stats.peakWorth, worth);
  const last = s.history[s.history.length - 1];
  if (last && last.week === s.week) s.history[s.history.length - 1] = snapshot(s);
  else s.history.push(snapshot(s));
  if (s.status !== 'active') return;
  if (worth >= GAME.victoryWorth) {
    s.status = 'won';
    addLog(s, 'Victory! Net worth passed $10,000,000 in week ' + s.week + '.');
  } else if (s.overdraftWeeks >= GAME.overdraftWeeksToBankruptcy) {
    s.status = 'bankrupt';
    addLog(s, 'The bank called in your overdraft. Bankrupt.');
  } else if (s.week >= GAME.campaignWeeks && !s.pendingEvent) {
    s.status = 'ended';
    addLog(s, 'Campaign over after ' + GAME.campaignWeeks + ' weeks.');
  }
}

export function score(s) {
  const worth = netWorth(s);
  const speedBonus = s.status === 'won' ? (GAME.campaignWeeks - s.week) * 50_000 : 0;
  return Math.max(0, Math.round((worth + speedBonus) / 1000));
}
