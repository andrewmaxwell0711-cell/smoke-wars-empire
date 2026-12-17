import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAME } from '../src/data.js';
import * as E from '../src/economy.js';
import { loadCampaign, saveCampaign, clearCampaign, migrateLegacy, memoryStorage, validate } from '../src/save.js';

test('save and load round-trips a campaign mid-game', () => {
  const st = memoryStorage();
  const s = E.createCampaign(1, 42);
  E.buyProperty(s, 0);
  for (let i = 0; i < 10; i++) { E.advanceWeek(s); if (s.pendingEvent) E.resolveEvent(s, 1); }
  assert.ok(saveCampaign(st, s));
  const loaded = loadCampaign(st);
  assert.deepEqual(loaded, s);
  // Continuing the loaded game matches continuing the original (RNG state persisted).
  E.advanceWeek(s); E.advanceWeek(loaded);
  assert.equal(JSON.stringify(loaded), JSON.stringify(s));
});

test('corrupt save falls back to backup copy', () => {
  const st = memoryStorage();
  const s = E.createCampaign(0, 1);
  saveCampaign(st, s);
  s.cash = 1234;
  saveCampaign(st, s);
  st.setItem(GAME.saveKey, '{broken json');
  const loaded = loadCampaign(st);
  assert.equal(loaded.cash, 5000);
});

test('invalid saves are rejected', () => {
  const s = E.createCampaign(0, 1);
  assert.ok(validate(s));
  assert.equal(validate({ ...s, faction: 9 }), false);
  assert.equal(validate({ ...s, cash: NaN }), false);
  assert.equal(validate({ ...s, props: [{ type: 0, level: 11 }] }), false);
  assert.equal(validate({ ...s, props: [{ type: 0, level: 1 }, { type: 0, level: 2 }] }), false);
  const st = memoryStorage();
  st.setItem(GAME.saveKey, JSON.stringify({ hello: 1 }));
  assert.equal(loadCampaign(st), null);
});

test('V1/V2 saves migrate, merging duplicates with refunds', () => {
  const st = memoryStorage();
  st.setItem(GAME.legacySaveKey, JSON.stringify({ faction: 2, cash: 1000, week: 12, vehicle: 1, props: [{ i: 0, level: 3 }, { i: 0, level: 5 }, { i: 2, level: 1 }], event: 'x', done: false }));
  const s = loadCampaign(st);
  assert.ok(s);
  assert.equal(s.faction, 2);
  assert.equal(s.week, 12);
  assert.equal(s.vehicle, 1);
  assert.equal(s.cash, 1000 + 3500);
  assert.equal(s.props.length, 2);
  assert.equal(E.owned(s, 0).level, 5);
  assert.ok(st.getItem(GAME.saveKey), 'migrated save is written in the new format');
  assert.equal(migrateLegacy({ faction: 7 }), null);
});

test('clear removes all save slots', () => {
  const st = memoryStorage();
  saveCampaign(st, E.createCampaign(0, 1));
  saveCampaign(st, E.createCampaign(0, 2));
  st.setItem(GAME.legacySaveKey, '{}');
  clearCampaign(st);
  assert.equal(loadCampaign(st), null);
});
