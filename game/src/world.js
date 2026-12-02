// Bloomward — world.js
// One job: the garden's state — plots, coins, seeds, harvest, day —
// and the verbs that change it: plant, water, harvest, till, compost,
// clear pests, buy seeds, sell harvest, and end the day.

import {
  BEDS, PLOTS_PER_BED, PLOT_COUNT, START_COINS, START_SEEDS,
  TOOLS, cropById, TOTAL_DAYS, SEASON_GOAL_TARGET, SEASON_GOAL_BONUS,
} from './config.js';
import { seasonForDay, weatherForDay, isMarketDay, weatherInfo } from './weather.js';
import { newPlot, growthPerDay, isReady, sellPrice } from './crops.js';
import { recipeById, canCook } from './kitchen.js';
import { hiveActive, honeyValue, HIVE_COST, HONEY_SELL, HONEY_EVERY_DAYS } from './apiary.js';
import { orderById, canDeliver, orderPay, haveForOrder } from './orders.js';
import { mulberry32, rangeInt } from './random.js';

export function newWorld(mode = 'story') {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(newPlot());
  const world = {
    mode,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: {},          // cropId -> count in the basket
    pantry: {},          // recipeId -> cooked goods waiting to sell
    honey: 0,            // jars of Wildflower Honey from the apiary
    orders: {},          // orderId -> day it was delivered to the village
    plots,
    bedUpgrades: Array.from({ length: BEDS }, () => ({ scarecrow: false, sprinkler: false, greenhouse: false, hive: false, hiveTimer: 0 })),
    ownedTools: new Set(['trowel', 'can', 'basket', 'hoe', 'compost']),
    selectedTool: 'can',
    selectedCrop: 'springpea',
    log: [],              // recent events, newest first
    floats: [],           // floating "+12" callouts {x, y, text, color, t}
    stats: {
      planted: 0, harvested: 0, wateredDay: 0, soldMarket: 0, rainWatered: 0,
      pestsCleared: 0, harvestPumpkin: 0, harvestWinter: 0, coinsDay: 0,
      coinsTotal: 0, growingAtOnce: 0, seasonsHarvested: new Set(),
      harvestedSeason: 0,   // crops harvested inside the current season
      seasonGoalDone: null, // season id whose Harvest Festival already paid
      cooked: 0,            // goods cooked in the kitchen
      hives: 0,             // beehives installed
      honeyMade: 0,         // jars of Wildflower Honey made
      honeySold: 0,         // jars of honey sold
      honeyCooked: 0,       // honey recipes cooked
      pollinated: 0,        // crops harvested with the bees' +1 yield
      ordersDone: 0,        // village orders delivered
      ordersEarned: 0,      // coins the village paid for orders
    },
    questsDone: new Set(),
    dayEvents: [],        // banners shown at the day summary
    over: false,
    score: 0,
    weather: weatherForDay(1),
    stormHit: null,       // plot index flattened by a storm, if any
  };
  return world;
}

export function bedOf(plotIndex) {
  return Math.floor(plotIndex / PLOTS_PER_BED);
}

export function plotAt(world, bed, slot) {
  return world.plots[bed * PLOTS_PER_BED + slot];
}

export function addLog(world, text) {
  world.log.unshift(text);
  if (world.log.length > 6) world.log.pop();
}

export function addFloat(world, x, y, text, color = '#2e7d32') {
  world.floats.push({ x, y, text, color, t: 0 });
}

// ---- Verbs ---------------------------------------------------------------

export function canPlant(world, plot) {
  return plot.tilled && !plot.crop && (world.seeds[world.selectedCrop] ?? 0) > 0;
}

export function plant(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!canPlant(world, plot)) return false;
  plot.crop = world.selectedCrop;
  plot.growth = 0;
  plot.plantedDay = world.day;
  plot.moisture = Math.max(plot.moisture, 50);
  world.seeds[world.selectedCrop] -= 1;
  world.stats.planted += 1;
  addLog(world, `Planted ${cropById(plot.crop).name}.`);
  return true;
}

export function water(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot.crop) return false;
  plot.moisture = 100;
  plot.wateredToday = true;
  world.stats.wateredDay += 1;
  return true;
}

export function harvest(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!isReady(plot)) return 0;
  const crop = cropById(plot.crop);
  // Pollination: a bed the bees work yields one extra crop per harvest.
  const pollinated = hiveActive(world, bedOf(plotIndex));
  const n = crop.yield + (pollinated ? 1 : 0);
  if (pollinated) world.stats.pollinated += n;
  world.harvest[crop.id] = (world.harvest[crop.id] ?? 0) + n;
  world.stats.harvested += n;
  if (crop.id === 'lantern-pumpkin') world.stats.harvestPumpkin += 1;
  if (crop.season === 'winter' && seasonForDay(world.day).id === 'winter') world.stats.harvestWinter += 1;
  world.stats.seasonsHarvested.add(crop.season);
  // The season's Harvest Festival goal: harvest SEASON_GOAL_TARGET crops
  // inside one season and the festival pays its bonus once that season.
  world.stats.harvestedSeason += n;
  const season = seasonForDay(world.day);
  if (world.stats.harvestedSeason >= SEASON_GOAL_TARGET && world.stats.seasonGoalDone !== season.id) {
    world.stats.seasonGoalDone = season.id;
    world.coins += SEASON_GOAL_BONUS;
    world.stats.coinsTotal += SEASON_GOAL_BONUS;
    addLog(world, `${season.name} Harvest Festival complete! +${SEASON_GOAL_BONUS} coins.`);
    addFloat(world, 640, 100, `★ ${season.name.toUpperCase()} FESTIVAL +${SEASON_GOAL_BONUS} coins`, '#7a5200');
  }
  plot.fertility = Math.max(10, plot.fertility - 15);
  plot.crop = null;
  plot.growth = 0;
  plot.tilled = true;
  addLog(world, `Harvested ${n}× ${crop.name}.`);
  return n;
}

export function till(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (plot.crop || plot.tilled) return false;
  plot.tilled = true;
  return true;
}

export function compost(world, plotIndex) {
  const plot = world.plots[plotIndex];
  plot.fertility = Math.min(100, plot.fertility + 40);
  return true;
}

export function clearPest(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot.pest) return false;
  plot.pest = false;
  world.stats.pestsCleared += 1;
  addLog(world, 'Aphids cleared — the bed breathes again.');
  return true;
}

// Buy an upgrade tool for a bed (scarecrow / sprinkler / greenhouse).
export function buyBedUpgrade(world, bed, upgradeId) {
  const tool = TOOLS.find((t) => t.id === upgradeId);
  if (!tool || world.bedUpgrades[bed][upgradeId]) return false;
  if (world.coins < tool.cost) return false;
  world.coins -= tool.cost;
  world.bedUpgrades[bed][upgradeId] = true;
  world.ownedTools.add(upgradeId);
  addLog(world, `${tool.name} raised on Bed ${bed + 1} (−${tool.cost} coins).`);
  return true;
}

// Install a beehive on a bed (45c, from the Apiary overlay [H]).
// Returns true when the hive went up.
export function installHive(world, bed) {
  const up = world.bedUpgrades[bed];
  if (!up || up.hive) return false;
  if (world.coins < HIVE_COST) return false;
  world.coins -= HIVE_COST;
  up.hive = true;
  up.hiveTimer = 0;
  world.stats.hives += 1;
  addLog(world, `Beehive raised on Bed ${bed + 1} (−${HIVE_COST} coins).`);
  return true;
}

export function buyTool(world, toolId) {
  const tool = TOOLS.find((t) => t.id === toolId);
  if (!tool || world.ownedTools.has(toolId)) return false;
  if (world.coins < tool.cost) return false;
  world.coins -= tool.cost;
  world.ownedTools.add(toolId);
  addLog(world, `${tool.name} bought (−${tool.cost} coins).`);
  return true;
}

export function buySeeds(world, cropId, n = 1) {
  const crop = cropById(cropId);
  const cost = crop.seedCost * n;
  if (world.coins < cost) return false;
  world.coins -= cost;
  world.seeds[cropId] = (world.seeds[cropId] ?? 0) + n;
  return true;
}

// Cook one recipe from the harvest basket into the pantry. The basket
// gives up the raw crops (and the honey stock gives up its jars for honey
// recipes); the pantry gains a good worth ~30% more.
// Returns the recipe cooked, or null when the basket is short.
export function craft(world, recipeId) {
  const recipe = recipeById(recipeId);
  if (!recipe || !canCook(world, recipe)) return null;
  for (const need of recipe.needs) {
    if (need.honey) world.honey -= need.honey;
    else world.harvest[need.crop] -= need.n;
  }
  world.pantry[recipe.id] = (world.pantry[recipe.id] ?? 0) + 1;
  world.stats.cooked += 1;
  if (recipe.needs.some((n) => n.honey)) world.stats.honeyCooked += 1;
  addLog(world, `Cooked ${recipe.name} (+${recipe.sell}c when sold).`);
  return recipe;
}

// Deliver a village order: the basket, pantry and honey jars give up
// the goods, the village pays the reward — full on time, half late.
// One delivery per order; the board is the garden's promise to the
// village. Returns the delivery, or null when the garden is short.
export function deliverOrder(world, orderId) {
  const order = orderById(orderId);
  if (!order || !canDeliver(world, order)) return null;
  for (const want of haveForOrder(world, order)) {
    if (want.honey) world.honey -= want.honey;
    else if (want.recipe) world.pantry[want.recipe] -= want.n;
    else world.harvest[want.crop] -= want.n;
  }
  const pay = orderPay(world, order);
  const late = world.day > order.dueDay;
  world.orders[orderId] = world.day;
  world.coins += pay;
  world.stats.coinsTotal += pay;
  world.stats.ordersDone += 1;
  world.stats.ordersEarned += pay;
  addLog(world, `Delivered ${order.villager}'s order${late ? ' (late)' : ''} — +${pay} coins.`);
  return { order, pay, late };
}

// Sell the whole harvest basket, the pantry and the honey jars.
// Market days pay +50% on all three.
export function sellHarvest(world) {
  const market = isMarketDay(world.day);
  let total = 0;
  let count = 0;
  for (const [cropId, n] of Object.entries(world.harvest)) {
    if (n <= 0) continue;
    const crop = cropById(cropId);
    total += sellPrice(crop, world.day, market) * n;
    count += n;
    world.harvest[cropId] = 0;
  }
  // The pantry sells with the basket: cooked goods earn the same market
  // bonus, which is why cooking before a market day pays best.
  let goods = 0;
  for (const [recipeId, n] of Object.entries(world.pantry)) {
    if (n <= 0) continue;
    total += Math.round(recipeById(recipeId).sell * (market ? 1.5 : 1)) * n;
    goods += n;
    world.pantry[recipeId] = 0;
  }
  // Wildflower Honey sells with the basket too, at the same market bonus.
  let jars = 0;
  if ((world.honey ?? 0) > 0) {
    jars = world.honey;
    total += Math.round(HONEY_SELL * (market ? 1.5 : 1)) * jars;
    world.stats.honeySold += jars;
    world.honey = 0;
  }
  if (count === 0 && goods === 0 && jars === 0) return 0;
  world.coins += total;
  world.stats.coinsDay += total;
  world.stats.coinsTotal += total;
  if (market) world.stats.soldMarket += count;
  addLog(world, `Sold ${count} crops${goods > 0 ? ` + ${goods} cooked goods` : ''}${jars > 0 ? ` + ${jars} jars of honey` : ''} for ${total} coins${market ? ' (market day!)' : ''}.`);
  return total;
}

// ---- Day cycle -----------------------------------------------------------

export function endDay(world) {
  const w = weatherInfo(world.weather);
  const events = [];
  const rng = mulberry32(777 + world.day * 31);

  // Rain and storms water the soil; sprinklers water their bed.
  for (let i = 0; i < PLOT_COUNT; i++) {
    const plot = world.plots[i];
    const bed = bedOf(i);
    if (w.water > 0 && plot.crop) {
      plot.moisture = Math.min(100, plot.moisture + w.water);
      plot.wateredToday = true;
      world.stats.rainWatered += 1;
    }
    if (world.bedUpgrades[bed].sprinkler && plot.crop) {
      plot.moisture = 100;
      plot.wateredToday = true;
    }
    // Growth happens overnight for watered crops. A bed the bees work
    // grows half again as fast.
    if (plot.crop) {
      plot.growth += growthPerDay(plot, world.day, world.bedUpgrades[bed].greenhouse, hiveActive(world, bed));
      plot.moisture = Math.max(0, plot.moisture - 30);
      plot.fertility = Math.max(5, plot.fertility - 2);
    }
    plot.wateredToday = false;
  }

  // Bees: an active hive (blooms on its bed) makes 1 jar of Wildflower
  // Honey every 2 days. A hive with no blooms stays quiet.
  let jars = 0;
  for (let bed = 0; bed < BEDS; bed++) {
    const up = world.bedUpgrades[bed];
    if (!up.hive || !hiveActive(world, bed)) continue;
    up.hiveTimer += 1;
    if (up.hiveTimer >= HONEY_EVERY_DAYS) {
      up.hiveTimer = 0;
      world.honey += 1;
      world.stats.honeyMade += 1;
      jars += 1;
    }
  }
  if (jars > 0) events.push(`🐝 The hives made ${jars} jar${jars === 1 ? '' : 's'} of Wildflower Honey.`);

  // Storms may flatten one unprotected crop.
  world.stormHit = null;
  if (world.weather === 'storm') {
    const growing = world.plots.map((p, i) => i).filter((i) => world.plots[i].crop && !world.bedUpgrades[bedOf(i)].scarecrow);
    if (growing.length > 0 && rng() < 0.6) {
      const hit = growing[rangeInt(rng, 0, growing.length - 1)];
      world.plots[hit].crop = null;
      world.plots[hit].growth = 0;
      world.stormHit = hit;
      events.push('⛈ Storm flattened a crop — a scarecrow would have saved it.');
    }
  }

  // Aphids arrive on warm, dry days.
  if (world.weather === 'sunny' && rng() < 0.5) {
    const growing = world.plots.map((p, i) => i).filter((i) => world.plots[i].crop && !world.plots[i].pest && !world.bedUpgrades[bedOf(i)].scarecrow);
    if (growing.length > 0) {
      const hit = growing[rangeInt(rng, 0, growing.length - 1)];
      world.plots[hit].pest = true;
      events.push('🐛 Aphids on a plot — clear them with the Bug Net.');
    }
  }

  // Track the widest the garden ever grew at once.
  const growing = world.plots.filter((p) => p.crop).length;
  world.stats.growingAtOnce = Math.max(world.stats.growingAtOnce, growing);

  if (isMarketDay(world.day)) events.push('🪙 Market day! Harvest sells for +50% today.');
  if (world.stats.coinsDay > 0) events.push(`Earned ${world.stats.coinsDay} coins today.`);
  world.stats.coinsDay = 0;
  world.stats.wateredDay = 0;

  world.day += 1;
  // A new season starts a new Harvest Festival goal.
  if (seasonForDay(world.day).id !== seasonForDay(world.day - 1).id) {
    world.stats.harvestedSeason = 0;
    events.push(`🌻 The ${seasonForDay(world.day).name} Harvest Festival begins — harvest ${SEASON_GOAL_TARGET} crops for +${SEASON_GOAL_BONUS} coins.`);
  }
  if (world.day > TOTAL_DAYS && world.mode !== 'zen') {
    world.over = true;
    world.score = world.coins + Object.values(world.harvest).reduce((a, n) => a + n * 3, 0);
  } else if (world.day > TOTAL_DAYS) {
    world.day = TOTAL_DAYS; // zen sandbox stays on day 28
  }
  world.weather = weatherForDay(world.day);
  world.dayEvents = events;
  return events;
}

// The current season's Harvest Festival goal, for the HUD.
export function seasonGoal(world) {
  const season = seasonForDay(world.day);
  return {
    season,
    target: SEASON_GOAL_TARGET,
    bonus: SEASON_GOAL_BONUS,
    progress: Math.min(world.stats.harvestedSeason, SEASON_GOAL_TARGET),
    done: world.stats.seasonGoalDone === season.id,
  };
}

export function growingCount(world) {
  return world.plots.filter((p) => p.crop).length;
}

export function readyCount(world) {
  return world.plots.filter((p) => isReady(p)).length;
}

export function harvestValue(world) {
  const market = isMarketDay(world.day);
  let total = 0;
  for (const [cropId, n] of Object.entries(world.harvest)) {
    if (n > 0) total += sellPrice(cropById(cropId), world.day, market) * n;
  }
  return total;
}
