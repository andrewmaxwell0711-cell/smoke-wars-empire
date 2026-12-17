// Asset resolver. Raster artwork supplied by the art team (ChatGPT) lives in
// app/src/main/assets/img/*.webp; tools/build.mjs writes the list of available files into
// generated/manifest.js. When a raster exists it replaces the procedural SVG; otherwise the
// built-in vector art is used, so the game is always fully illustrated.
//
// Key conventions (see collaboration/ASSETS.md):
//   portrait-<factionId>, building-<propertyId>[-l<level>], vehicle-<vehicleId>,
//   event-<art>, bg-intro, bg-map, bg-faction
import { MANIFEST } from './generated/manifest.js';
import { buildingSVG } from './art/buildings.js';
import { vehicleSVG } from './art/vehicles.js';
import { portraitSVG } from './art/portraits.js';
import { eventSceneSVG } from './art/scenes.js';
import { PROPERTIES, VEHICLES, FACTIONS } from './data.js';

const available = new Set(MANIFEST);
const img = (key, alt, cls) => `<img class="art art-raster ${cls}" src="img/${key}.webp" alt="${alt}" decoding="async" loading="lazy">`;

export function hasRaster(key) {
  return available.has(key);
}

export function buildingArt(type, level, opts = {}) {
  const id = PROPERTIES[type].id;
  for (let l = level; l >= 1; l--) if (available.has(`building-${id}-l${l}`)) return img(`building-${id}-l${l}`, PROPERTIES[type].name, 'art-building');
  if (available.has(`building-${id}`)) return img(`building-${id}`, PROPERTIES[type].name, 'art-building');
  return buildingSVG(type, level, opts);
}

export function vehicleArt(i) {
  const key = `vehicle-${VEHICLES[i].id}`;
  return available.has(key) ? img(key, VEHICLES[i].name, 'art-vehicle') : vehicleSVG(i);
}

export function portraitArt(f) {
  const key = `portrait-${FACTIONS[f].id}`;
  return available.has(key) ? img(key, FACTIONS[f].name, 'art-portrait') : portraitSVG(f);
}

export function eventArt(art) {
  const key = `event-${art}`;
  return available.has(key) ? img(key, '', 'art-event') : eventSceneSVG(art);
}

export function backgroundUrl(key) {
  return available.has(key) ? `img/${key}.webp` : null;
}

// Preload and decode rasters so screens never pop in. Reports progress for the loading screen.
export async function preload(onProgress) {
  const keys = [...available];
  let done = 0;
  const total = keys.length + 1;
  onProgress(done / total);
  await Promise.all(keys.map((k) => new Promise((res) => {
    const im = new Image();
    im.onload = im.onerror = () => {
      (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).finally(() => {
        onProgress(++done / total);
        res();
      });
    };
    im.src = `img/${k}.webp`;
  })));
  onProgress(1);
}
