// Bloomward — kitchen.js
// One job: the kitchen — eight named recipes that turn the raw harvest into
// cooked goods worth about a third more than the raw crops. Cooking is the
// garden's second economy and the real choice behind every harvest: sell
// raw now, or cook and sell for more — best on a market day, when cooked
// goods earn the same +50% as the raw basket. Two recipes cook with
// Wildflower Honey from the apiary, so the bees sweeten the kitchen too.
// Pure logic; render.js draws the kitchen overlay and the pantry block,
// world.js owns the pantry.

import { cropById } from './config.js';
import { HONEY_SELL } from './apiary.js';

// sell: what one cooked good sells for. rawValue: what its ingredients
// would sell for raw, so the HUD can show the premium honestly.
export const RECIPES = [
  { id: 'sun-salsa', name: 'Sun Tomato Salsa', icon: '🍅', sell: 34,
    needs: [{ crop: 'sun-tomato', n: 2 }, { crop: 'moon-lettuce', n: 1 }],
    blurb: 'Bright, fresh, gone by noon' },
  { id: 'cornbread', name: 'Golden Cornbread', icon: '🌽', sell: 38,
    needs: [{ crop: 'golden-corn', n: 2 }, { crop: 'ruby-radish', n: 1 }],
    blurb: 'Warm from the garden oven' },
  { id: 'pumpkin-pie', name: 'Lantern Pumpkin Pie', icon: '🥧', sell: 40,
    needs: [{ crop: 'lantern-pumpkin', n: 1 }, { crop: 'wine-beet', n: 1 }],
    blurb: 'The festival table centrepiece' },
  { id: 'carrot-soup', name: 'Ember Carrot Soup', icon: '🍲', sell: 38,
    needs: [{ crop: 'ember-carrot', n: 2 }, { crop: 'stone-cabbage', n: 1 }],
    blurb: 'Slow-simmered autumn in a bowl' },
  { id: 'kale-salad', name: 'Frost Kale Salad', icon: '🥗', sell: 46,
    needs: [{ crop: 'frost-kale', n: 2 }, { crop: 'snow-garlic', n: 1 }],
    blurb: 'Crisp enough to survive winter' },
  { id: 'turnip-pickles', name: 'Lantern Turnip Pickles', icon: '🥒', sell: 28,
    needs: [{ crop: 'lantern-turnip', n: 2 }, { crop: 'ruby-radish', n: 1 }],
    blurb: 'Sharp, briny, keeps for weeks' },
  // Honey recipes: the apiary's Wildflower Honey (12c a jar) sweetens two
  // dishes for +33% over their raw value — bees pay for their bed.
  { id: 'honey-carrots', name: 'Honey Glazed Carrots', icon: '🥕', sell: 40,
    needs: [{ crop: 'ember-carrot', n: 2 }, { honey: 1 }],
    blurb: 'Sticky-sweet autumn glaze' },
  { id: 'honey-jam', name: 'Sun Tomato Honey Jam', icon: '🍯', sell: 40,
    needs: [{ crop: 'sun-tomato', n: 2 }, { honey: 1 }],
    blurb: 'Summer sunshine in a jar' },
];
export const recipeById = (id) => RECIPES.find((r) => r.id === id);

// What the ingredients would sell for raw (base prices, no bonuses).
// A honey need is valued at one jar of Wildflower Honey.
export function rawValue(recipe) {
  return recipe.needs.reduce((sum, need) => sum + (need.honey ? HONEY_SELL * need.honey : cropById(need.crop).sell * need.n), 0);
}

// Whole-percent premium over the raw ingredients, for the HUD.
export function premiumPct(recipe) {
  return Math.round(((recipe.sell - rawValue(recipe)) / rawValue(recipe)) * 100);
}

// How many of each ingredient the basket holds, for one cook.
// A honey need reads the honey stock instead of the basket.
export function haveFor(world, recipe) {
  return recipe.needs.map((need) => {
    if (need.honey) return { ...need, have: world.honey ?? 0, name: 'Wildflower Honey' };
    return { ...need, have: world.harvest[need.crop] ?? 0, name: cropById(need.crop).name };
  });
}

export function canCook(world, recipe) {
  return recipe.needs.every((need) => (need.honey ? (world.honey ?? 0) >= need.honey : (world.harvest[need.crop] ?? 0) >= need.n));
}

// What the whole pantry would sell for (base prices; market day pays +50%).
export function pantryValue(world) {
  let total = 0;
  for (const [id, n] of Object.entries(world.pantry)) {
    if (n > 0) total += recipeById(id).sell * n;
  }
  return total;
}

export function pantryCount(world) {
  return Object.values(world.pantry).reduce((a, n) => a + n, 0);
}
