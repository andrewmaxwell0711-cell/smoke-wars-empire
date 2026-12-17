import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAME, PROPERTIES, VEHICLES, FACTIONS } from '../src/data.js';
import * as E from '../src/economy.js';

test('campaign starts with the specified rules', () => {
  for (let f = 0; f < FACTIONS.length; f++) {
    const s = E.createCampaign(f, 1);
    assert.equal(s.cash, 5000);
    assert.equal(s.vehicle, 0);
    assert.equal(VEHICLES[s.vehicle].name, 'Old Delivery Van');
    assert.equal(s.props.length, 0);
    assert.equal(s.status, 'active');
  }
  assert.equal(GAME.campaignWeeks, 104);
  assert.equal(GAME.victoryWorth, 10_000_000);
  assert.equal(PROPERTIES.length, 12);
  assert.equal(VEHICLES.length, 7);
  assert.equal(FACTIONS.map((f) => f.name).join(','), 'Nicotina Corp,Cloud Cartel,Independent');
});

test('buying deducts cash and blocks duplicates and overspending', () => {
  const s = E.createCampaign(1, 2);
  assert.equal(E.buyProperty(s, 0).ok, true);
  assert.equal(s.cash, 5000 - 3500);
  assert.equal(E.buyProperty(s, 0).ok, false);
  assert.equal(E.buyProperty(s, 11).ok, false);
  assert.equal(s.cash, 1500);
});

test('faction discounts apply', () => {
  assert.equal(E.propertyPrice(E.createCampaign(0, 1), 0), 3150);
  assert.equal(E.propertyPrice(E.createCampaign(1, 1), 0), 3500);
  const ind = E.createCampaign(2, 1), cloud = E.createCampaign(1, 1);
  assert.ok(E.vehicleCost(ind, 1) < E.vehicleCost(cloud, 1));
});

test('upgrades cap at level 10 and get progressively more expensive', () => {
  const s = E.createCampaign(2, 3);
  s.cash = 1e9;
  E.buyProperty(s, 0);
  let last = 0;
  for (let l = 1; l < 10; l++) {
    const c = E.upgradeCost(s, E.owned(s, 0));
    assert.ok(c > last);
    last = c;
    assert.equal(E.upgradeProperty(s, 0).ok, true);
  }
  assert.equal(E.owned(s, 0).level, 10);
  assert.equal(E.upgradeProperty(s, 0).ok, false);
});

test('vehicles can only be upgraded and trade-in is applied', () => {
  const s = E.createCampaign(1, 4);
  s.cash = 1e7;
  assert.equal(E.buyVehicle(s, 2).ok, true);
  assert.equal(E.buyVehicle(s, 1).ok, false);
  assert.equal(E.vehicleCost(s, 3), VEHICLES[3].price - Math.floor(VEHICLES[2].price * 0.6));
});

test('insufficient logistics capacity reduces property income', () => {
  const s = E.createCampaign(1, 5);
  s.cash = 1e8;
  E.buyProperty(s, 5);
  const before = E.weeklyBreakdown(s);
  assert.ok(before.efficiency < 1);
  E.buyVehicle(s, 3);
  const after = E.weeklyBreakdown(s);
  assert.equal(after.efficiency, 1);
  assert.ok(after.propertyGross > before.propertyGross);
});

test('warehouses add logistics capacity', () => {
  const s = E.createCampaign(1, 6);
  s.cash = 1e8;
  const cap = E.logistics(s).capacity;
  E.buyProperty(s, 3);
  assert.equal(E.logistics(s).capacity, cap + PROPERTIES[3].capacity);
});

test('same seed produces an identical campaign', () => {
  const run = () => {
    const s = E.createCampaign(1, 12345);
    for (let i = 0; i < 30; i++) {
      E.advanceWeek(s);
      if (s.pendingEvent) E.resolveEvent(s, 1);
    }
    return JSON.stringify(s);
  };
  assert.equal(run(), run());
});

test('pending choice events block actions until resolved', () => {
  const s = E.createCampaign(0, 99);
  s.pendingEvent = { id: 'bulk', gross: 2000 };
  assert.equal(E.buyProperty(s, 0).ok, false);
  assert.equal(E.advanceWeek(s).ok, false);
  const cash = s.cash;
  assert.equal(E.resolveEvent(s, 0).ok, true);
  assert.equal(s.cash, cash - 2000);
  assert.equal(s.modifiers.at(-1).mult, 1.2);
  assert.equal(s.pendingEvent, null);
});

test('campaign ends at week 104 without victory', () => {
  const s = E.createCampaign(2, 7);
  while (s.status === 'active') {
    E.advanceWeek(s);
    if (s.pendingEvent) E.resolveEvent(s, 1);
  }
  assert.equal(s.status, 'ended');
  assert.equal(s.week, 104);
  assert.equal(E.advanceWeek(s).ok, false);
});

test('reaching $10M net worth wins', () => {
  const s = E.createCampaign(0, 8);
  s.cash = 10_000_000;
  E.advanceWeek(s);
  if (s.pendingEvent) E.resolveEvent(s, 1);
  assert.equal(s.status, 'won');
});

test('sustained overdraft causes bankruptcy', () => {
  const s = E.createCampaign(1, 9);
  s.cash = -1e6;
  for (let i = 0; i < 6 && s.status === 'active'; i++) {
    E.advanceWeek(s);
    if (s.pendingEvent) E.resolveEvent(s, 1);
  }
  assert.equal(s.status, 'bankrupt');
});

test('market index stays within bounds over long runs', () => {
  const s = E.createCampaign(1, 10);
  for (let i = 0; i < 104 && s.status === 'active'; i++) {
    E.advanceWeek(s);
    if (s.pendingEvent) E.resolveEvent(s, 1);
    assert.ok(s.market >= 0.7 && s.market <= 1.35);
  }
});

test('selling refunds 70% of valuation and removes the property', () => {
  const s = E.createCampaign(1, 11);
  E.buyProperty(s, 0);
  const v = E.sellValue(s, E.owned(s, 0));
  const cash = s.cash;
  assert.equal(E.sellProperty(s, 0).ok, true);
  assert.equal(s.cash, cash + v);
  assert.equal(E.owned(s, 0), null);
});
