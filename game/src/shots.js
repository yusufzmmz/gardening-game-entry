// Bloomward — shots.js
// One job: staged scenes for the screenshots. `?shot=<name>` builds a
// deterministic garden state, renders it once, and signals readiness
// with window.__shotReady. Every screenshot is a real render of the
// game's own code — never edited, composited or borrowed.

import { newWorld, plant, water, harvest, till, compost, buySeeds, endDay } from './world.js';
import { cropById } from './config.js';
import { newQuestState, updateQuests } from './quests.js';

function fillBed(world, bed, cropId, growths) {
  for (let slot = 0; slot < 6; slot++) {
    const idx = bed * 6 + slot;
    const plot = world.plots[idx];
    plot.tilled = true;
    plot.crop = cropId;
    plot.growth = growths[slot % growths.length];
    plot.moisture = 60 + slot * 6;
    plot.fertility = 80;
  }
}

function seedWorld(world) {
  // A mid-story garden: day 9, Summer, market tomorrow, coins to show.
  world.day = 9;
  world.coins = 148;
  world.weather = 'sunny';
  world.seeds = {
    'springpea': 4, 'ruby-radish': 5, 'moon-lettuce': 3, 'sun-tomato': 6,
    'golden-corn': 4, 'lantern-pumpkin': 2, 'ember-carrot': 3, 'stone-cabbage': 2,
    'wine-beet': 4, 'frost-kale': 2, 'snow-garlic': 1, 'lantern-turnip': 3,
  };
  world.harvest = { 'ruby-radish': 6, 'springpea': 9, 'sun-tomato': 4 };
  // The pantry starts with two cooked goods: the kitchen is already
  // working by day 9, and every scene stages its own pantry below.
  world.pantry = { 'sun-salsa': 2, 'cornbread': 1 };
  world.stats.cooked = 3;
  // The apiary is already working by day 9: one hive on Bed 1, its bed in
  // bloom, two jars of honey in stock, four pollinated crops harvested.
  world.bedUpgrades[0].hive = true;
  world.bedUpgrades[0].hiveTimer = 1;
  world.honey = 2;
  world.stats.hives = 1;
  world.stats.honeyMade = 2;
  world.stats.pollinated = 4;
  // The village orders are already working by day 9: Pip the Carter's
  // order went out on Day 7 (+85c). Mira the Baker is next — the pantry
  // holds her salsa, but only one of her two cornbreads so far.
  world.orders = { 'pip-carter': 7 };
  world.stats.ordersDone = 1;
  world.stats.ordersEarned = 85;
  world.stats.harvested = 19;
  world.stats.planted = 24;
  world.stats.coinsTotal = 148;
  // Staged quest progress, consistent with the log: 6 plots watered today,
  // 11 plots growing at once, one season harvested so far, 48 coins today.
  // Summer Harvest Festival goal: 7 of 12 crops harvested this season.
  world.stats.wateredDay = 6;
  world.stats.coinsDay = 48;
  world.stats.growingAtOnce = 11;
  world.stats.harvestedSeason = 7;
  world.stats.seasonsHarvested = new Set(['spring']);
}

// Each scene returns { world, qs, ui } overrides for main.js to render.
export function stageShot(name) {
  const world = newWorld('story');
  const qs = newQuestState();
  const ui = { screen: 'game', shopOpen: false, kitchenOpen: false, apiaryOpen: false, ordersOpen: false, daySummary: false, hoverPlot: -1, hoverMode: -1, mouse: { x: 640, y: 360 }, mouseInGarden: true };

  if (name === 'cover' || name === 'day' || !name) {
    // Cover: beds with crops at several stages, can in hand, inventory + calendar.
    seedWorld(world);
    fillBed(world, 0, 'sun-tomato', [0.4, 1.6, 3.2, 4, 2.4, 0.8]);
    fillBed(world, 1, 'golden-corn', [5, 2.5, 4.4, 1.2, 3.6, 5]);
    fillBed(world, 2, 'lantern-pumpkin', [6, 3.1, 5.2, 1.5, 6, 2.2]);
    fillBed(world, 3, 'ember-carrot', [4, 1.8, 3.9, 0.6, 2.8, 4]);
    world.plots[3].pest = true; // one aphid to clear, visible in the shot
    world.selectedTool = 'can';
    world.selectedCrop = 'sun-tomato';
    ui.mouse = { x: 560, y: 300 }; // watering can in hand over Bed 2
    ui.hoverPlot = 8;
    world.floats.push({ x: 560, y: 280, text: 'WATERED!', color: '#2c6aa8', t: 0.2 });
    world.floats.push({ x: 820, y: 180, text: '+24 coins', color: '#3f7d2c', t: 0.3 });
    world.floats.push({ x: 700, y: 140, text: '🐝 Pollinated +1!', color: '#7a5200', t: 0.1 });
    qs.done.add('first-sprout'); qs.done.add('first-water'); qs.done.add('first-harvest'); qs.done.add('first-hive');
    world.questsDone = new Set(qs.done);
    world.log = ['Planted Sun Tomato.', 'Watered 6 plots.', 'Harvested 4× Ruby Radish.', 'Market day tomorrow!'];
  } else if (name === 'harvest') {
    // Harvest moment: many READY crops, basket full, callouts.
    seedWorld(world);
    world.day = 14;
    world.weather = 'sunny';
    fillBed(world, 0, 'sun-tomato', [4, 4, 4, 3.2, 4, 4]);
    fillBed(world, 1, 'golden-corn', [5, 5, 4.2, 5, 5, 3.8]);
    fillBed(world, 2, 'ember-carrot', [4, 4, 4, 4, 3.5, 4]);
    fillBed(world, 3, 'wine-beet', [3, 3, 3, 2.6, 3, 3]);
    world.harvest = { 'sun-tomato': 16, 'golden-corn': 9, 'ember-carrot': 12, 'wine-beet': 9 };
    world.pantry = { 'sun-salsa': 2, 'cornbread': 1, 'pumpkin-pie': 1 };
    world.stats.cooked = 4;
    // A second hive on Bed 2 (golden corn in bloom) — three jars of honey.
    world.bedUpgrades[1].hive = true;
    world.bedUpgrades[1].hiveTimer = 0;
    world.honey = 3;
    world.stats.hives = 2;
    world.stats.honeyMade = 3;
    world.stats.pollinated = 8;
    // Mira's order went out on Day 12 (+145c) — the harvest paid for the
    // village table. Old Tomas is next: one pumpkin pie in the pantry,
    // one still to cook, due today.
    world.orders = { 'pip-carter': 7, 'mira-baker': 12 };
    world.stats.ordersDone = 2;
    world.stats.ordersEarned = 230;
    world.selectedTool = 'basket';
    world.selectedCrop = 'golden-corn';
    world.stats.wateredDay = 8;
    world.stats.coinsDay = 64;
    world.stats.growingAtOnce = 24;
    world.stats.harvestedSeason = 11; // Summer Festival: one crop short
    world.stats.seasonsHarvested = new Set(['spring', 'summer', 'autumn']);
    ui.mouse = { x: 480, y: 240 };
    ui.hoverPlot = 1;
    world.floats.push({ x: 480, y: 220, text: 'HARVEST +4!', color: '#3f7d2c', t: 0.1 });
    world.floats.push({ x: 700, y: 300, text: '+12 coins', color: '#3f7d2c', t: 0.4 });
    world.floats.push({ x: 900, y: 240, text: '🐝 Pollinated +1!', color: '#7a5200', t: 0.2 });
    world.floats.push({ x: 640, y: 120, text: '📜 Order filled! +145c', color: '#7a5200', t: 0.3 });
    // No separate 'READY!' float here: the READY chips on the plots already
    // say it, and a third float only covered a plant in the old shot.
    qs.done.add('first-sprout'); qs.done.add('first-water'); qs.done.add('first-harvest'); qs.done.add('green-thumb'); qs.done.add('first-hive'); qs.done.add('pollinator');
    world.questsDone = new Set(qs.done);
    world.log = ['Harvested 4× Sun Tomato.', 'Harvested 3× Golden Corn.', 'Basket is full — sell it!'];
  } else if (name === 'market') {
    // Market day: shop open, basket value high, calendar shows ★.
    seedWorld(world);
    world.day = 14; // market day
    world.weather = 'cloudy';
    fillBed(world, 0, 'sun-tomato', [4, 2.1, 4, 1.2, 3.6, 4]);
    fillBed(world, 1, 'golden-corn', [5, 3.3, 5, 2.0, 4.1, 5]);
    fillBed(world, 2, 'lantern-pumpkin', [6, 4.4, 6, 3.0, 5.5, 6]);
    fillBed(world, 3, 'frost-kale', [4, 2.2, 3.8, 1.4, 2.9, 4]);
    world.harvest = { 'sun-tomato': 12, 'golden-corn': 6, 'lantern-pumpkin': 4, 'ruby-radish': 8, 'moon-lettuce': 5, 'wine-beet': 3, 'ember-carrot': 4, 'stone-cabbage': 2 };
    // Kitchen open on market day: six of eight recipes are cookable from
    // this basket, two are short — the choice is visible, not staged full.
    // The two honey recipes are cookable too: 3 jars of honey in stock.
    world.pantry = { 'sun-salsa': 2, 'cornbread': 2, 'pumpkin-pie': 1, 'carrot-soup': 1 };
    world.stats.cooked = 6;
    world.bedUpgrades[2].hive = true;
    world.bedUpgrades[2].hiveTimer = 1;
    world.honey = 3;
    world.stats.hives = 2;
    world.stats.honeyMade = 4;
    world.stats.pollinated = 9;
    // Mira's order went out on Day 12 (+145c); Old Tomas is next, one
    // pumpkin pie short, due today — the kitchen is open to finish it.
    world.orders = { 'pip-carter': 7, 'mira-baker': 12 };
    world.stats.ordersDone = 2;
    world.stats.ordersEarned = 230;
    world.coins = 212;
    world.stats.wateredDay = 5;
    world.stats.coinsDay = 96;
    world.stats.soldMarket = 10;
    world.stats.growingAtOnce = 11;
    world.stats.harvestedSeason = 12; // Summer Festival goal met today
    world.stats.seasonGoalDone = 'summer';
    world.stats.seasonsHarvested = new Set(['spring', 'summer']);
    world.selectedTool = 'basket';
    ui.kitchenOpen = true;
    ui.mouse = { x: 640, y: 360 };
    qs.done.add('first-sprout'); qs.done.add('first-water'); qs.done.add('first-harvest'); qs.done.add('market-day'); qs.done.add('first-hive'); qs.done.add('honey-harvest'); qs.done.add('pollinator');
    world.questsDone = new Set(qs.done);
    world.log = ['Market day! +50% on every sale.', 'Cooked Golden Cornbread in the kitchen.', 'Summer Harvest Festival complete! +25 coins.'];
  } else if (name === 'winter') {
    // Winter: frost kale + snow garlic, calendar on Winter, greenhouse bed.
    seedWorld(world);
    world.day = 24; // Winter, day 3 of 7
    world.weather = 'rain';
    world.coins = 326;
    fillBed(world, 0, 'frost-kale', [4, 2.4, 3.9, 1.1, 4, 2.7]);
    fillBed(world, 1, 'snow-garlic', [5, 3.1, 4.6, 2.0, 5, 3.4]);
    fillBed(world, 2, 'lantern-turnip', [3, 1.6, 2.9, 0.8, 3, 1.9]);
    fillBed(world, 3, 'sun-tomato', [4, 2.8, 3.5, 1.5, 4, 2.3]); // greenhouse bed keeps summer alive
    world.bedUpgrades[3].greenhouse = true;
    world.bedUpgrades[0].scarecrow = true;
    world.bedUpgrades[1].sprinkler = true;
    // A hive on the greenhouse bed (Bed 4) keeps working through winter:
    // summer crops in bloom under glass, bees still humming.
    world.bedUpgrades[3].hive = true;
    world.bedUpgrades[3].hiveTimer = 0;
    world.honey = 2;
    world.stats.hives = 2;
    world.stats.honeyMade = 3;
    world.stats.pollinated = 7;
    // The orders board is open on this scene: Pip, Mira and Old Tomas
    // all delivered (Tomas on Day 14, +105c). Fern the Herbalist is
    // next — two of her three honey jars in hand, but her Day 21 due
    // date has passed, so the board shows the late pay.
    world.orders = { 'pip-carter': 7, 'mira-baker': 12, 'old-tomas': 14 };
    world.stats.ordersDone = 3;
    world.stats.ordersEarned = 335;
    ui.ordersOpen = true;
    world.ownedTools.add('scarecrow'); world.ownedTools.add('sprinkler'); world.ownedTools.add('greenhouse');
    world.harvest = { 'frost-kale': 9, 'snow-garlic': 4, 'lantern-turnip': 6 };
    world.pantry = { 'kale-salad': 1, 'turnip-pickles': 2 };
    world.stats.cooked = 3;
    world.stats.wateredDay = 7;
    world.stats.rainWatered = 8;
    world.stats.coinsDay = 30;
    world.stats.growingAtOnce = 11;
    world.stats.harvestedSeason = 5; // Winter Festival in progress; Summer's is done
    world.stats.seasonGoalDone = 'summer';
    world.stats.seasonsHarvested = new Set(['spring', 'summer', 'autumn', 'winter']);
    world.selectedTool = 'can';
    world.selectedCrop = 'frost-kale';
    ui.mouse = { x: 420, y: 200 };
    ui.hoverPlot = 2;
    world.floats.push({ x: 420, y: 180, text: 'WATERED!', color: '#2c6aa8', t: 0.2 });
    world.floats.push({ x: 880, y: 500, text: '🐝 +1 Honey', color: '#7a5200', t: 0.1 });
    qs.done.add('first-sprout'); qs.done.add('first-water'); qs.done.add('first-harvest'); qs.done.add('winter-keeper'); qs.done.add('pest-patrol'); qs.done.add('rain-saver'); qs.done.add('four-feast'); qs.done.add('first-hive'); qs.done.add('honey-harvest'); qs.done.add('pollinator');
    world.questsDone = new Set(qs.done);
    world.log = ['Winter rain waters every plot.', 'Frost Kale ready in the greenhouse bed.', 'Snow Garlic growing strong.'];
  }

  // Coins ever earned cannot sit below the coins currently held: staged
  // scenes set coins directly, so lift coinsTotal to match before the
  // quest update runs (it adds +10 to both on any fresh completion).
  world.stats.coinsTotal = Math.max(world.stats.coinsTotal, world.coins);
  updateQuests(world, qs);
  return { world, qs, ui };
}
