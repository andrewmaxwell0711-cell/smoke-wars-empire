// Prints a balance table: weeks-to-victory for each faction and strategy over many seeds.
import { FACTIONS } from '../web/src/data.js';
import { netWorth } from '../web/src/economy.js';
import { playCampaign } from '../web/src/sim/bot.js';

const N = +(process.argv[2] || 60);
for (const strategy of ['greedy', 'random', 'idle']) {
  for (let f = 0; f < FACTIONS.length; f++) {
    const weeks = [], worths = []; let wins = 0, bankrupt = 0;
    for (let seed = 1; seed <= N; seed++) {
      const s = playCampaign(f, seed * 7919, strategy);
      if (s.status === 'won') { wins++; weeks.push(s.week); }
      if (s.status === 'bankrupt') bankrupt++;
      worths.push(netWorth(s));
    }
    weeks.sort((a, b) => a - b); worths.sort((a, b) => a - b);
    const med = (a) => a.length ? a[Math.floor(a.length / 2)] : '-';
    console.log(strategy.padEnd(7), FACTIONS[f].name.padEnd(14), 'win', String(Math.round(wins / N * 100)).padStart(3) + '%',
      ' median win week', String(med(weeks)).padStart(4), ' range', weeks.length ? weeks[0] + '-' + weeks[weeks.length - 1] : '-',
      ' median worth $' + med(worths).toLocaleString('en-US'), ' bankrupt', bankrupt);
  }
}
