// Bloomward — orders.js
// One job: the village orders — six named villagers ask the garden for
// specific crops, cooked dishes and honey, by a named day. Delivering
// on time pays the full reward; a late delivery pays half. Orders are
// the garden's one promise — feed the village — and the reason the
// kitchen and the apiary exist: every order is a shopping list the three
// systems fill together. The reward is computed from the goods' own
// sale value, never typed, so the board can never disagree with the
// economy. Pure logic; render.js draws the board and the panel line,
// world.js owns delivery.

import { cropById } from './config.js';
import { recipeById } from './kitchen.js';
import { HONEY_SELL } from './apiary.js';

export const ORDERS = [
  { id: 'pip-carter', villager: 'Pip the Carter', short: 'Pip', dueDay: 7,
    wants: [{ crop: 'golden-corn', n: 4 }, { crop: 'sun-tomato', n: 2 }],
    blurb: 'Feeding the road crew before the first market' },
  { id: 'mira-baker', villager: 'Mira the Baker', short: 'Mira', dueDay: 14,
    wants: [{ recipe: 'cornbread', n: 2 }, { recipe: 'sun-salsa', n: 1 }],
    blurb: 'Bread and salsa for the midsummer table' },
  { id: 'old-tomas', villager: 'Old Tomas', short: 'Tomas', dueDay: 14,
    wants: [{ recipe: 'pumpkin-pie', n: 2 }],
    blurb: 'Two pies for his grandchildren, no excuses' },
  { id: 'fern-herbalist', villager: 'Fern the Herbalist', short: 'Fern', dueDay: 21,
    wants: [{ honey: 3 }],
    blurb: 'Honey for winter cough syrup — three jars' },
  { id: 'sage-wren', villager: 'Sage Wren', short: 'Wren', dueDay: 28,
    wants: [{ recipe: 'kale-salad', n: 2 }, { recipe: 'turnip-pickles', n: 2 }],
    blurb: 'A crisp winter feast for the whole lane' },
  { id: 'harvest-fair', villager: 'The Harvest Fair', short: 'Fair', dueDay: 28,
    wants: [{ recipe: 'carrot-soup', n: 3 }, { recipe: 'honey-carrots', n: 3 }],
    blurb: 'Six warm bowls for the fair — the season finale' },
];
export const orderById = (id) => ORDERS.find((o) => o.id === id);

// What one want would sell for: crops at sell price, dishes at their
// pantry price, honey at one jar. A honey want is valued per jar.
export function wantValue(want) {
  if (want.honey) return HONEY_SELL * want.honey;
  if (want.recipe) return recipeById(want.recipe).sell * want.n;
  return cropById(want.crop).sell * want.n;
}

export function orderGoodsValue(order) {
  return order.wants.reduce((sum, w) => sum + wantValue(w), 0);
}

// The village pays ~30% over the goods' sale value — delivering beats
// selling raw, which is the whole point of the board. Rounded to 5c so
// the number reads clean on the board.
export function orderReward(order) {
  return Math.round((orderGoodsValue(order) * 1.3) / 5) * 5;
}

// Late delivery (past the due day) still pays, at half — the deadline
// is a real choice, not a wall.
export function orderLatePay(order) {
  return Math.floor(orderReward(order) / 2);
}

export function orderPay(world, order) {
  return world.day > order.dueDay ? orderLatePay(order) : orderReward(order);
}

export function orderIsLate(world, order) {
  return world.day > order.dueDay;
}

export function orderDone(world, orderId) {
  return (world.orders ?? {})[orderId] != null;
}

export function ordersDoneCount(world) {
  return ORDERS.filter((o) => orderDone(world, o.id)).length;
}

export function ordersEarned(world) {
  return world.stats.ordersEarned ?? 0;
}

export function nextOrder(world) {
  return ORDERS.find((o) => !orderDone(world, o.id)) ?? null;
}

// How many of each want the garden holds right now: crops from the
// basket, dishes from the pantry, honey from the jars. Every entry
// carries `n` (how many are wanted) so the board and the delivery can
// read it the same way.
export function haveForOrder(world, order) {
  return order.wants.map((want) => {
    if (want.honey) return { n: want.honey, honey: want.honey, have: world.honey ?? 0, name: 'Wildflower Honey' };
    if (want.recipe) return { ...want, have: world.pantry[want.recipe] ?? 0, name: recipeById(want.recipe).name };
    return { ...want, have: world.harvest[want.crop] ?? 0, name: cropById(want.crop).name };
  });
}

// How many of the order's wants are fully in hand — the "2/3 goods"
// progress the panel line shows.
export function orderGoodsMet(world, order) {
  return haveForOrder(world, order).filter((w) => w.have >= w.n).length;
}

export function canDeliver(world, order) {
  if (orderDone(world, order.id)) return false;
  return haveForOrder(world, order).every((w) => w.have >= w.n);
}
