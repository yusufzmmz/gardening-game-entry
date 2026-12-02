// Bloomward — main.js
// One job: run the game — boot, frame loop, click hit-testing and the
// verbs a click or key triggers. Drawing lives in render.js.

import { VIEW_W, VIEW_H, TOOLS, CROPS, cropById, BEDS, PLOTS_PER_BED, MODES } from './config.js';
import { newWorld, plant, water, harvest, till, compost, clearPest, buyTool, buySeeds, buyBedUpgrade, installHive, sellHarvest, craft, deliverOrder, endDay, plotAt, bedOf } from './world.js';
import { RECIPES } from './kitchen.js';
import { ORDERS } from './orders.js';
import { hiveActive } from './apiary.js';
import { newQuestState, updateQuests } from './quests.js';
import { newInput, attachInput, drainKeys, takeClick } from './input.js';
import { newAudio, sfx } from './audio.js';
import { draw, LAYOUT, plotRect, toolRect, seedRowRect, endDayRect, apiaryInstallRect, ordersDeliverRect } from './render.js';
import { stageShot } from './shots.js';
import { shopOrder } from './crops.js';
import { seasonForDay } from './weather.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

let world;
let qs;
let ui;
const input = newInput();
attachInput(input, canvas);
const audio = newAudio();

if (shotName) {
  // Screenshot mode: one staged scene, one render, signal readiness.
  const staged = stageShot(shotName);
  world = staged.world; qs = staged.qs; ui = staged.ui;
  draw(ctx, world, qs, ui);
  window.__shotReady = true;
} else {
  world = newWorld('story');
  qs = newQuestState();
  ui = { screen: 'title', shopOpen: false, kitchenOpen: false, apiaryOpen: false, ordersOpen: false, daySummary: false, hoverPlot: -1, hoverMode: -1, mouse: { x: 640, y: 360 }, mouseInGarden: false };
  requestAnimationFrame(frame);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  step(dt);
  draw(ctx, world, qs, ui);
  for (const f of world.floats) f.t += dt;
  world.floats = world.floats.filter((f) => f.t < 1.4);
  requestAnimationFrame(frame);
}

function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function plotIndexAt(x, y) {
  for (let bed = 0; bed < BEDS; bed++) {
    for (let slot = 0; slot < PLOTS_PER_BED; slot++) {
      if (inside(plotRect(bed, slot), x, y)) return bed * PLOTS_PER_BED + slot;
    }
  }
  return -1;
}

function step(dt) {
  // Hover tracking for the cursor tool + plot highlight.
  ui.mouse = { x: input.mouse.x, y: input.mouse.y };
  ui.mouseInGarden = plotIndexAt(input.mouse.x, input.mouse.y) >= 0;
  ui.hoverPlot = plotIndexAt(input.mouse.x, input.mouse.y);

  const rawPressed = [...input.pressed];
  const keys = drainKeys(input, world);
  if (ui.screen === 'title') {
    // Title screen: keys 1-3 pick a mode (Story / Timed / Zen).
    for (const k of rawPressed) {
      if (k === '1' || k === '2' || k === '3') { startGame(Number(k) - 1); return; }
    }
    const click = takeClick(input);
    if (click) {
      for (let i = 0; i < 3; i++) {
        const y = 420 + i * 72;
        if (click.x >= 390 && click.x <= 890 && click.y >= y && click.y <= y + 58) startGame(i);
      }
    }
    return;
  }

  if (keys.tool) {
    const tool = TOOLS.find((t) => t.id === keys.tool);
    if (tool && !world.ownedTools.has(tool.id)) {
      if (buyTool(world, tool.id)) { sfx.coin(audio); }
      else { sfx.error(audio); }
    } else if (tool) {
      world.selectedTool = tool.id;
      sfx.click(audio);
    }
  }
  if (keys.crop) { world.selectedCrop = keys.crop; sfx.click(audio); }
  if (keys.shop) { ui.shopOpen = !ui.shopOpen; ui.kitchenOpen = false; ui.apiaryOpen = false; ui.ordersOpen = false; sfx.click(audio); }
  if (keys.kitchen) { ui.kitchenOpen = !ui.kitchenOpen; ui.shopOpen = false; ui.apiaryOpen = false; ui.ordersOpen = false; sfx.click(audio); }
  if (keys.apiary) { ui.apiaryOpen = !ui.apiaryOpen; ui.shopOpen = false; ui.kitchenOpen = false; ui.ordersOpen = false; sfx.click(audio); }
  if (keys.orders) { ui.ordersOpen = !ui.ordersOpen; ui.shopOpen = false; ui.kitchenOpen = false; ui.apiaryOpen = false; sfx.click(audio); }
  if (keys.sell) { sellBasket(); }
  if (keys.endDay) { doEndDay(); }
  if (rawPressed.includes('r') && world.over) { restart(); }

  const click = takeClick(input);
  if (click) handleClick(click.x, click.y);

  // Quest fanfare.
  const fresh = updateQuests(world, qs);
  for (const q of fresh) {
    sfx.quest(audio);
    world.floats.push({ x: 640, y: 120, text: `★ QUEST DONE: ${q.name}  +10 coins`, color: '#7a5200', t: 0 });
  }
}

// Title-screen keys are handled in step() from rawPressed (see above).
function startGame(modeIndex) {
  const mode = MODES[modeIndex].id;
  world = newWorld(mode);
  qs = newQuestState();
  ui.screen = 'game';
  ui.shopOpen = false;
  ui.kitchenOpen = false;
  ui.apiaryOpen = false;
  ui.ordersOpen = false;
  ui.daySummary = false;
  sfx.quest(audio);
}

function restart() {
  world = newWorld(world.mode);
  qs = newQuestState();
  ui.screen = 'game';
  ui.shopOpen = false;
  ui.kitchenOpen = false;
  ui.apiaryOpen = false;
  ui.ordersOpen = false;
  ui.daySummary = false;
}

function sellBasket() {
  const total = sellHarvest(world);
  if (total > 0) {
    sfx.coin(audio);
    world.floats.push({ x: 640, y: 100, text: `Sold for ${total} coins!`, color: '#7a5200', t: 0 });
  } else {
    sfx.error(audio);
  }
}

function doEndDay() {
  if (world.over) return;
  const events = endDay(world);
  ui.daySummary = true;
  ui.shopOpen = false;
  ui.kitchenOpen = false;
  ui.apiaryOpen = false;
  ui.ordersOpen = false;
  sfx.click(audio);
}

function handleClick(x, y) {
  if (ui.daySummary) { ui.daySummary = false; return; }
  if (world.over) return;

  if (ui.shopOpen) {
    // Shop rows: buy buttons.
    const order = shopOrder(world.day);
    const sx = (VIEW_W - 560) / 2;
    const sy = 80;
    for (let i = 0; i < order.length; i++) {
      const ry = sy + 36 + i * 40;
      if (x >= sx + 560 - 110 && x <= sx + 560 - 14 && y >= ry && y <= ry + 30) {
        if (buySeeds(world, order[i].id, 1)) { sfx.coin(audio); }
        else { sfx.error(audio); }
        return;
      }
    }
    ui.shopOpen = false;
    return;
  }

  if (ui.kitchenOpen) {
    // Kitchen rows: cook buttons (row geometry matches drawKitchen).
    const kx = (VIEW_W - 560) / 2;
    const ky = 80;
    for (let i = 0; i < RECIPES.length; i++) {
      const ry = ky + 44 + i * 40;
      if (x >= kx + 560 - 110 && x <= kx + 560 - 14 && y >= ry && y <= ry + 30) {
        const done = craft(world, RECIPES[i].id);
        if (done) {
          sfx.coin(audio);
          world.floats.push({ x: 640, y: 100, text: `🍳 Cooked ${done.name}!`, color: '#7a5200', t: 0 });
        } else { sfx.error(audio); }
        return;
      }
    }
    ui.kitchenOpen = false;
    return;
  }

  if (ui.apiaryOpen) {
    // Apiary rows: install-hive buttons.
    for (let bed = 0; bed < BEDS; bed++) {
      const r = apiaryInstallRect(bed);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        if (installHive(world, bed)) {
          sfx.coin(audio);
          world.floats.push({ x: 640, y: 100, text: `🐝 Beehive on Bed ${bed + 1}!`, color: '#7a5200', t: 0 });
        } else { sfx.error(audio); }
        return;
      }
    }
    ui.apiaryOpen = false;
    return;
  }

  if (ui.ordersOpen) {
    // Orders rows: deliver buttons (row geometry matches drawOrders).
    for (let i = 0; i < ORDERS.length; i++) {
      const r = ordersDeliverRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        const done = deliverOrder(world, ORDERS[i].id);
        if (done) {
          sfx.coin(audio);
          world.floats.push({ x: 640, y: 100, text: done.late ? `📜 Late delivery +${done.pay}c` : `📜 Order filled! +${done.pay}c`, color: '#7a5200', t: 0 });
        } else { sfx.error(audio); }
        return;
      }
    }
    ui.ordersOpen = false;
    return;
  }

  // Seed rows (left panel).
  const order = shopOrder(world.day);
  for (let i = 0; i < order.length; i++) {
    if (inside(seedRowRect(i), x, y)) {
      world.selectedCrop = order[i].id;
      world.selectedTool = 'trowel';
      sfx.click(audio);
      return;
    }
  }

  // Toolbar: tools + End Day.
  for (let i = 0; i < TOOLS.length; i++) {
    if (inside(toolRect(i), x, y)) {
      const tool = TOOLS[i];
      if (!world.ownedTools.has(tool.id)) {
        if (buyTool(world, tool.id)) { world.selectedTool = tool.id; sfx.coin(audio); }
        else { sfx.error(audio); }
      } else {
        world.selectedTool = tool.id;
        sfx.click(audio);
      }
      return;
    }
  }
  if (inside(endDayRect(), x, y)) { doEndDay(); return; }

  // A plot.
  const idx = plotIndexAt(x, y);
  if (idx >= 0) {
    const plot = world.plots[idx];
    const rect = plotRect(bedOf(idx), idx % PLOTS_PER_BED);
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const tool = world.selectedTool;
    if (tool === 'trowel') {
      if (!plot.tilled) {
        till(world, idx);
        sfx.click(audio);
      } else if (plant(world, idx)) {
        sfx.plant(audio);
        world.floats.push({ x: cx, y: cy - 20, text: `Planted ${cropById(plot.crop).name}`, color: '#3f7d2c', t: 0 });
      } else { sfx.error(audio); }
    } else if (tool === 'can') {
      if (water(world, idx)) {
        sfx.water(audio);
        world.floats.push({ x: cx, y: cy - 20, text: 'WATERED!', color: '#2c6aa8', t: 0 });
      } else { sfx.error(audio); }
    } else if (tool === 'basket') {
      const pollinated = hiveActive(world, bedOf(idx));
      const n = harvest(world, idx);
      if (n > 0) {
        sfx.harvest(audio);
        world.floats.push({ x: cx, y: cy - 20, text: pollinated ? `🐝 HARVEST +${n}!` : `HARVEST +${n}!`, color: '#3f7d2c', t: 0 });
      } else { sfx.error(audio); }
    } else if (tool === 'hoe') {
      if (till(world, idx)) { sfx.click(audio); } else { sfx.error(audio); }
    } else if (tool === 'compost') {
      compost(world, idx);
      sfx.click(audio);
      world.floats.push({ x: cx, y: cy - 20, text: 'Soil +40', color: '#7a5230', t: 0 });
    } else if (tool === 'net') {
      if (clearPest(world, idx)) { sfx.click(audio); } else { sfx.error(audio); }
    } else if (tool === 'scarecrow' || tool === 'sprinkler' || tool === 'greenhouse') {
      if (buyBedUpgrade(world, bedOf(idx), tool)) { sfx.coin(audio); }
      else { sfx.error(audio); }
    }
    return;
  }
}
