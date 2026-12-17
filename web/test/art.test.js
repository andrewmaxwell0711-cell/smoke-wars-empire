// Renders every procedural illustration and checks it is well-formed and free of NaN/undefined.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROPERTIES, VEHICLES, FACTIONS, EVENTS } from '../src/data.js';
import { buildingSVG } from '../src/art/buildings.js';
import { vehicleSVG } from '../src/art/vehicles.js';
import { portraitSVG, emblemSVG } from '../src/art/portraits.js';
import { eventSceneSVG, cityMapSVG, MAP_PLOTS } from '../src/art/scenes.js';
import { icon, ICON_NAMES } from '../src/art/icons.js';

function wellFormed(svg, label) {
  assert.match(svg, /^<svg[\s\S]*<\/svg>$/, label);
  assert.doesNotMatch(svg, /NaN|undefined|Infinity/, label);
  const opens = (svg.match(/<svg\b/g) || []).length, closes = (svg.match(/<\/svg>/g) || []).length;
  assert.equal(opens, closes, label + ' nested svg balance');
}

test('every property renders at every upgrade level, and art changes with level', () => {
  PROPERTIES.forEach((p, i) => {
    const seen = new Set();
    for (let l = 1; l <= 10; l++) {
      const svg = buildingSVG(i, l).replace(/id="[^"]+"|url\(#[^)]+\)/g, '');
      wellFormed(buildingSVG(i, l), p.name + ' L' + l);
      seen.add(svg);
    }
    assert.ok(seen.size >= 5, p.name + ' should visibly progress across levels (got ' + seen.size + ' distinct)');
  });
});

test('vehicles, portraits, emblems, events and icons render', () => {
  VEHICLES.forEach((v, i) => wellFormed(vehicleSVG(i), v.name));
  FACTIONS.forEach((f, i) => { wellFormed(portraitSVG(i), f.name); wellFormed(emblemSVG(i), f.name + ' emblem'); });
  new Set(EVENTS.map((e) => e.art)).forEach((a) => wellFormed(eventSceneSVG(a), 'event ' + a));
  ICON_NAMES.forEach((n) => assert.match(icon(n), /^<svg/));
});

test('city map has a plot for every property and renders owned buildings', () => {
  assert.equal(MAP_PLOTS.length, PROPERTIES.length);
  const owned = new Map([[0, 3], [11, 10]]);
  const svg = cityMapSVG(owned, { selected: 0, affordable: () => true });
  wellFormed(svg, 'map');
  assert.equal((svg.match(/data-plot=/g) || []).length, 12);
  assert.match(svg, /Corner Shop · L3/);
});
