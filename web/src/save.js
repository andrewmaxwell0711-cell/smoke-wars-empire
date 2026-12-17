// Persistent campaign saves with schema validation and migration from the V1/V2 format.
// Storage is injected so tests can use an in-memory implementation.
import { GAME, PROPERTIES, VEHICLES, FACTIONS } from './data.js';
import { SAVE_VERSION, createCampaign, netWorth } from './economy.js';

const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

export function validate(s) {
  if (!s || typeof s !== 'object') return false;
  if (s.version !== SAVE_VERSION) return false;
  if (!FACTIONS[s.faction] || !VEHICLES[s.vehicle]) return false;
  if (!isNum(s.cash) || !isNum(s.week) || !isNum(s.market) || !isNum(s.rng)) return false;
  if (!Array.isArray(s.props) || !Array.isArray(s.history) || !Array.isArray(s.log) || !Array.isArray(s.modifiers)) return false;
  const seen = new Set();
  for (const p of s.props) {
    if (!PROPERTIES[p.type] || seen.has(p.type)) return false;
    if (!(p.level >= 1 && p.level <= GAME.maxLevel)) return false;
    seen.add(p.type);
  }
  return ['active', 'won', 'ended', 'bankrupt'].includes(s.status);
}

// V1/V2 format: { faction, cash, week, vehicle, props: [{ i, level }], event, done }.
// Duplicate properties of the same category are merged (highest level kept) and the purchase
// price of each extra copy is refunded, so no player loses value in the migration.
export function migrateLegacy(old) {
  if (!old || typeof old !== 'object' || !FACTIONS[old.faction]) return null;
  const s = createCampaign(old.faction);
  s.cash = isNum(old.cash) ? old.cash : GAME.startCash;
  s.week = Math.max(0, Math.min(GAME.campaignWeeks, old.week | 0));
  s.vehicle = VEHICLES[old.vehicle] ? old.vehicle : 0;
  const byType = new Map();
  for (const p of Array.isArray(old.props) ? old.props : []) {
    if (!PROPERTIES[p.i]) continue;
    const level = Math.max(1, Math.min(GAME.maxLevel, p.level | 0 || 1));
    if (byType.has(p.i)) {
      s.cash += PROPERTIES[p.i].price;
      byType.get(p.i).level = Math.max(byType.get(p.i).level, level);
    } else byType.set(p.i, { type: p.i, level, spent: 0, closed: 0 });
  }
  s.props = [...byType.values()];
  for (const p of s.props) {
    // Approximate the upgrade spend so valuations stay sensible.
    p.spent = Math.round(PROPERTIES[p.type].price * 0.45 * ((p.level - 1) * p.level) / 2);
  }
  s.log = [{ week: s.week, text: 'Campaign imported from an earlier version of Smoke Wars.' }];
  s.history = [{ week: s.week, cash: Math.round(s.cash), worth: netWorth(s), market: 1 }];
  if (old.done) s.status = netWorth(s) >= GAME.victoryWorth ? 'won' : 'ended';
  return s;
}

function parse(raw) {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function loadCampaign(storage) {
  try {
    const s = parse(storage.getItem(GAME.saveKey));
    if (validate(s)) return s;
    const b = parse(storage.getItem(GAME.saveKey + '.bak'));
    if (validate(b)) return b;
    const legacy = storage.getItem(GAME.legacySaveKey);
    if (legacy) {
      const s = migrateLegacy(JSON.parse(legacy));
      if (s && validate(s)) {
        saveCampaign(storage, s);
        return s;
      }
    }
  } catch (e) {
    // Corrupt JSON: fall through to a fresh start rather than crashing the game.
  }
  return null;
}

export function saveCampaign(storage, s) {
  try {
    const prev = storage.getItem(GAME.saveKey);
    if (prev) storage.setItem(GAME.saveKey + '.bak', prev);
    storage.setItem(GAME.saveKey, JSON.stringify(s));
    return true;
  } catch (e) {
    return false;
  }
}

export function clearCampaign(storage) {
  storage.removeItem(GAME.saveKey);
  storage.removeItem(GAME.saveKey + '.bak');
  storage.removeItem(GAME.legacySaveKey);
}

export function memoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}
