// Gameplay balance guards: a competent player should usually win late in the campaign,
// an idle player must never win, and no faction should dominate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FACTIONS } from '../src/data.js';
import { playCampaign } from '../src/sim/bot.js';

const SEEDS = 24;

test('greedy strategy wins most campaigns but not trivially early', () => {
  const rates = FACTIONS.map((_, f) => {
    let wins = 0, earliest = 999;
    for (let i = 1; i <= SEEDS; i++) {
      const s = playCampaign(f, i * 7919, 'greedy');
      if (s.status === 'won') { wins++; earliest = Math.min(earliest, s.week); }
      assert.notEqual(s.status, 'bankrupt');
    }
    assert.ok(earliest >= 60, FACTIONS[f].name + ' won too early: week ' + earliest);
    return wins / SEEDS;
  });
  for (const r of rates) assert.ok(r >= 0.5 && r <= 0.98, 'win rate ' + r);
  assert.ok(Math.max(...rates) - Math.min(...rates) <= 0.35, 'faction imbalance ' + rates);
});

test('idle play never wins', () => {
  for (let f = 0; f < FACTIONS.length; f++) {
    for (let i = 1; i <= 6; i++) assert.notEqual(playCampaign(f, i, 'idle').status, 'won');
  }
});

test('random play does not crash and rarely wins', () => {
  let wins = 0;
  for (let i = 1; i <= SEEDS; i++) if (playCampaign(i % 3, i * 31, 'random').status === 'won') wins++;
  assert.ok(wins / SEEDS < 0.4);
});
