// Bloomward — apiary.js
// One job: the bees — beehives, pollination and Wildflower Honey.
// A hive lives on one bed (45c, installed from the Apiary overlay [H]).
// Bees need blooms: a hive is active only while its bed holds a crop at
// stage 2 (growing) or later. An active hive pollinates its bed (crops
// grow 1.5x faster and yield +1 on harvest) and makes 1 jar of Wildflower
// Honey every 2 days. Pure logic; render.js draws the hive, the bees and
// the honey line, world.js owns the honey stock and the hive timers.

import { stageOf } from './crops.js';
import { PLOTS_PER_BED } from './config.js';

export const HIVE_COST = 45;
export const HONEY_SELL = 12;      // coins per jar (market day pays +50%)
export const HONEY_EVERY_DAYS = 2; // one jar per active hive per 2 days

// Does this bed hold a blooming crop (stage 2 growing or 3 ready)?
export function bedHasBloom(world, bed) {
  for (let slot = 0; slot < PLOTS_PER_BED; slot++) {
    const plot = world.plots[bed * PLOTS_PER_BED + slot];
    if (plot.crop && stageOf(plot) >= 2) return true;
  }
  return false;
}

// A hive works only while its bed blooms — bees need flowers.
export function hiveActive(world, bed) {
  return world.bedUpgrades[bed].hive === true && bedHasBloom(world, bed);
}

export function hiveCount(world) {
  return world.bedUpgrades.filter((u) => u.hive).length;
}

export function activeHiveCount(world) {
  let n = 0;
  for (let bed = 0; bed < world.bedUpgrades.length; bed++) {
    if (hiveActive(world, bed)) n++;
  }
  return n;
}

// What the honey jars in stock would sell for (base prices).
export function honeyValue(world) {
  return (world.honey ?? 0) * HONEY_SELL;
}
