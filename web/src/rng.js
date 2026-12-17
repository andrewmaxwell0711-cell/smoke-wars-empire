// Small deterministic PRNG (mulberry32). State is a single uint32 stored in the save,
// so a campaign replays identically from a given save and tests are reproducible.
export function nextRandom(state) {
  let t = (state.rng = (state.rng + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function newSeed() {
  return (Math.floor(Math.random() * 4294967296) ^ Date.now()) >>> 0;
}

export function weightedPick(state, items, weightOf) {
  const total = items.reduce((a, it) => a + weightOf(it), 0);
  let r = nextRandom(state) * total;
  for (const it of items) {
    r -= weightOf(it);
    if (r < 0) return it;
  }
  return items[items.length - 1];
}
