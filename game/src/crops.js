// Bloomward — crops.js
// One job: what a crop is and how it grows — stages, water, soil,
// season affinity and pests. Pure logic; render.js draws the stages.

import { CROPS, cropById } from './config.js';
import { seasonForDay } from './weather.js';

// Growth stage: 0 seed, 1 sprout, 2 growing, 3 ready to harvest.
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const p = Math.min(1, plot.growth / crop.growDays);
  if (p >= 1) return 3;
  if (p >= 0.66) return 2;
  if (p >= 0.33) return 1;
  return 0;
}

export function isReady(plot) {
  return plot.crop !== null && stageOf(plot) === 3;
}

// A crop grows only on a day it was watered. Out of its season it grows
// at half speed — unless its bed has a greenhouse. A bed the bees work
// (hiveActive) grows half again as fast: pollination is the reward for
// keeping blooms on the bed.
export function growthPerDay(plot, day, bedHasGreenhouse, hiveBoost = false) {
  if (!plot.crop) return 0;
  if (plot.moisture < 25 && !plot.wateredToday) return 0;
  const crop = cropById(plot.crop);
  const inSeason = crop.season === seasonForDay(day).id;
  let rate = inSeason || bedHasGreenhouse ? 1 : 0.5;
  if (hiveBoost) rate *= 1.5;
  if (plot.fertility < 30) rate *= 0.5; // starved soil slows growth
  return rate;
}

export function newPlot() {
  return {
    crop: null, growth: 0, tilled: false, moisture: 40, fertility: 80,
    pest: false, wateredToday: false, plantedDay: 0,
  };
}

// Sell price for one harvested unit, with season + market-day bonuses.
export function sellPrice(crop, day, marketDay) {
  let price = crop.sell;
  if (crop.season === seasonForDay(day).id) price *= 1.25;
  if (marketDay) price *= 1.5;
  return Math.round(price);
}

// The crop list the seed shop shows for the current season first.
export function shopOrder(day) {
  const season = seasonForDay(day).id;
  const inSeason = CROPS.filter((c) => c.season === season);
  const rest = CROPS.filter((c) => c.season !== season);
  return [...inSeason, ...rest];
}
