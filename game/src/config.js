// Bloomward — config.js
// One job: every named constant in the game — crops, tools, seasons,
// weather, quests and modes. Nothing here runs; the other modules read it.

export const GAME_NAME = 'Bloomward';
export const GAME_TAGLINE = '12 crops · 8 recipes · 6 village orders · 24 beds · 4 seasons · 16 quests · 3 modes';

// Canvas size the game is drawn at (the screenshots are 1280x720).
export const VIEW_W = 1280;
export const VIEW_H = 720;

// ---- Seasons ---------------------------------------------------------------
export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 7, color: '#7ec850', light: '#eaf7d8', dark: '#3f7d2c' },
  { id: 'summer', name: 'Summer', days: 7, color: '#f2b705', light: '#fff3c4', dark: '#8a6d00' },
  { id: 'autumn', name: 'Autumn', days: 7, color: '#e07840', light: '#ffe9d6', dark: '#8a3d16' },
  { id: 'winter', name: 'Winter', days: 7, color: '#7fb3d5', light: '#e3f0f8', dark: '#2c5d7c' },
];
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28; // Story mode: 4 seasons x 7 days.

// ---- Weather ---------------------------------------------------------------
export const WEATHER = {
  sunny:  { name: 'Sunny',  icon: '☀', water: 0,  risk: 0 },
  cloudy: { name: 'Cloudy', icon: '☁', water: 10, risk: 0 },
  rain:   { name: 'Rain',   icon: '🌧', water: 45, risk: 0 },
  storm:  { name: 'Storm',  icon: '⛈', water: 60, risk: 1 },
};

// ---- Crops -----------------------------------------------------------------
// growDays: days of watering needed to reach harvest. season: the season
// that rewards it (grows at half speed out of season, full speed inside).
// Each crop has 4 visible stages: seed, sprout, growing, ready.
export const CROPS = [
  // Spring
  { id: 'springpea', name: 'Springpea', season: 'spring', growDays: 3, yield: 3, seedCost: 4, sell: 6,  sprout: '#8fce5a', fruit: '#4da33c', shape: 'pea' },
  { id: 'ruby-radish', name: 'Ruby Radish', season: 'spring', growDays: 2, yield: 2, seedCost: 3, sell: 5,  sprout: '#7cc24f', fruit: '#d6336c', shape: 'root' },
  { id: 'moon-lettuce', name: 'Moon Lettuce', season: 'spring', growDays: 3, yield: 2, seedCost: 5, sell: 8,  sprout: '#a8d94e', fruit: '#cde77a', shape: 'leaf' },
  // Summer
  { id: 'sun-tomato', name: 'Sun Tomato', season: 'summer', growDays: 4, yield: 4, seedCost: 6, sell: 9,  sprout: '#6fb84a', fruit: '#e23b2e', shape: 'round' },
  { id: 'golden-corn', name: 'Golden Corn', season: 'summer', growDays: 5, yield: 3, seedCost: 7, sell: 12, sprout: '#7cc24f', fruit: '#f2c230', shape: 'tall' },
  { id: 'lantern-pumpkin', name: 'Lantern Pumpkin', season: 'summer', growDays: 6, yield: 2, seedCost: 10, sell: 22, sprout: '#5da244', fruit: '#ef7d1a', shape: 'round' },
  // Autumn
  { id: 'ember-carrot', name: 'Ember Carrot', season: 'autumn', growDays: 4, yield: 3, seedCost: 5, sell: 9,  sprout: '#6fb84a', fruit: '#e07840', shape: 'root' },
  { id: 'stone-cabbage', name: 'Stone Cabbage', season: 'autumn', growDays: 4, yield: 2, seedCost: 6, sell: 11, sprout: '#7cc24f', fruit: '#8fb573', shape: 'leaf' },
  { id: 'wine-beet', name: 'Wine Beet', season: 'autumn', growDays: 3, yield: 3, seedCost: 4, sell: 8,  sprout: '#8fce5a', fruit: '#8e2f5c', shape: 'root' },
  // Winter
  { id: 'frost-kale', name: 'Frost Kale', season: 'winter', growDays: 4, yield: 3, seedCost: 6, sell: 11, sprout: '#5da89a', fruit: '#3f7d6b', shape: 'leaf' },
  { id: 'snow-garlic', name: 'Snow Garlic', season: 'winter', growDays: 5, yield: 2, seedCost: 7, sell: 14, sprout: '#9fc6b8', fruit: '#f2f0e4', shape: 'tall' },
  { id: 'lantern-turnip', name: 'Lantern Turnip', season: 'winter', growDays: 3, yield: 3, seedCost: 4, sell: 8,  sprout: '#7fb3a0', fruit: '#e8e0f0', shape: 'root' },
];
export const cropById = (id) => CROPS.find((c) => c.id === id);

// ---- Tools -----------------------------------------------------------------
// Nine tools. The first five are the working hand; the last four are
// upgrades bought with coins. Keys 1-9 select them.
export const TOOLS = [
  { id: 'trowel',   name: 'Trowel',        key: '1', icon: '🪏', cost: 0,  desc: 'Plant a seed in a tilled bed' },
  { id: 'can',      name: 'Watering Can',  key: '2', icon: '🚿', cost: 0,  desc: 'Water a plot — growth needs water' },
  { id: 'basket',   name: 'Harvest Basket', key: '3', icon: '🧺', cost: 0,  desc: 'Pick a ripe crop' },
  { id: 'hoe',      name: 'Hoe',           key: '4', icon: '⛏️', cost: 0,  desc: 'Till a bed ready for planting' },
  { id: 'compost',  name: 'Compost',       key: '5', icon: '🍂', cost: 0,  desc: 'Restore soil fertility +40' },
  { id: 'net',      name: 'Bug Net',       key: '6', icon: '🕸️', cost: 15, desc: 'Clear aphids from a plot' },
  { id: 'scarecrow', name: 'Scarecrow',    key: '7', icon: '🎃', cost: 25, desc: 'Protects its bed from storm + pests' },
  { id: 'sprinkler', name: 'Sprinkler',    key: '8', icon: '💧', cost: 40, desc: 'Waters its whole bed each morning' },
  { id: 'greenhouse', name: 'Greenhouse',  key: '9', icon: '🏠', cost: 60, desc: 'One bed grows in-season all year' },
];

// ---- Garden layout ---------------------------------------------------------
export const BEDS = 4;          // four beds, one per season theme
export const PLOTS_PER_BED = 6; // six plots per bed
export const PLOT_COUNT = BEDS * PLOTS_PER_BED; // 24 beds total

// ---- Modes -----------------------------------------------------------------
export const MODES = [
  { id: 'story', name: 'Season Story', desc: '28 days · 4 seasons · 16 quests · earn 500 coins' },
  { id: 'timed', name: 'Timed Harvest', desc: '7 days · every coin counts · best score wins' },
  { id: 'zen',   name: 'Zen Sandbox', desc: 'No clock · no quests · just the garden' },
];

// ---- Quests ----------------------------------------------------------------
// Sixteen structured quests. Each has a named goal the HUD tracks.
// The last three are the beekeeper's chain: hive, honey, pollination.
// The last one is the village's: fill an order (see orders.js).
export const QUESTS = [
  { id: 'first-sprout',   name: 'First Sprout',    desc: 'Plant your first seed',                 target: 1,   kind: 'planted' },
  { id: 'first-water',    name: 'First Water',     desc: 'Water 5 plots in one day',              target: 5,   kind: 'wateredDay' },
  { id: 'first-harvest',  name: 'First Harvest',   desc: 'Harvest 3 crops',                       target: 3,   kind: 'harvested' },
  { id: 'market-day',     name: 'Market Day',      desc: 'Sell 10 crops on a market day',         target: 10,  kind: 'soldMarket' },
  { id: 'rain-saver',     name: 'Rain Saver',      desc: 'Let rain water 6 plots in one day',     target: 6,   kind: 'rainWatered' },
  { id: 'pest-patrol',    name: 'Pest Patrol',     desc: 'Clear 3 aphid pests with the net',      target: 3,   kind: 'pestsCleared' },
  { id: 'pumpkin-king',   name: 'Pumpkin King',    desc: 'Harvest a Lantern Pumpkin',             target: 1,   kind: 'harvestPumpkin' },
  { id: 'winter-keeper',  name: 'Winter Keeper',   desc: 'Harvest a winter crop in Winter',       target: 1,   kind: 'harvestWinter' },
  { id: 'four-feast',     name: 'Four-Season Feast', desc: 'Harvest one crop from each season',   target: 4,   kind: 'seasonsHarvested' },
  { id: 'golden-harvest', name: 'Golden Harvest',  desc: 'Earn 100 coins in a single day',        target: 100, kind: 'coinsDay' },
  { id: 'green-thumb',    name: 'Green Thumb',     desc: 'Have 12 plots growing at once',         target: 12,  kind: 'growingAtOnce' },
  { id: 'master-gardener', name: 'Master Gardener', desc: 'Earn 500 coins across the story',      target: 500, kind: 'coinsTotal' },
  { id: 'first-hive',     name: 'First Hive',      desc: 'Install a beehive on a bed',            target: 1,   kind: 'hives' },
  { id: 'honey-harvest',  name: 'Honey Harvest',   desc: 'Collect 3 jars of Wildflower Honey',    target: 3,   kind: 'honeyMade' },
  { id: 'pollinator',     name: 'Pollinator',      desc: 'Harvest 6 pollinated crops',            target: 6,   kind: 'pollinated' },
  { id: 'first-delivery', name: 'First Delivery',  desc: 'Fill one village order',                target: 1,   kind: 'ordersDone' },
];

// ---- Economy ---------------------------------------------------------------
export const START_COINS = 40;
export const START_SEEDS = { 'springpea': 3, 'ruby-radish': 3, 'moon-lettuce': 2, 'sun-tomato': 2 };
export const MARKET_EVERY_DAYS = 7; // market day every 7th day: bonus sell price
export const MARKET_BONUS = 1.5;    // +50% on market days
export const SEASON_BONUS = 1.25;   // +25% when a crop sells in its own season
// One promise per season: the Harvest Festival. Harvest this many crops
// inside one season and the festival pays a bonus — the goal the whole
// garden is visibly working toward (see world.js seasonGoal).
export const SEASON_GOAL_TARGET = 12; // crops harvested in one season
export const SEASON_GOAL_BONUS = 25;  // coins paid when the goal is met

// ---- Palette ---------------------------------------------------------------
export const PALETTE = {
  sky: '#bfe3f0', cream: '#f7f1de', panel: '#fffaf0', panelEdge: '#d9c9a3',
  soil: '#7a5230', soilDark: '#5d3d22', bedWood: '#a9713f', grass: '#79b657',
  grassDark: '#5d9c46', ink: '#2e2a22', muted: '#7a7264', gold: '#e8a100',
  green: '#3f7d2c', red: '#c0392b', water: '#3f8fd2',
};
