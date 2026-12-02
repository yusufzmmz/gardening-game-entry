// Bloomward — input.js
// One job: keyboard and mouse — tool keys 1-9, crop picker, clicking a
// plot, End Day, selling, and the shop. It reports intent; main.js acts.

import { TOOLS, CROPS } from './config.js';

export function newInput() {
  return {
    mouse: { x: 0, y: 0, down: false, clicked: false, clickX: 0, clickY: 0 },
    keys: new Set(),
    pressed: [], // keys pressed since last frame, drained by main.js
  };
}

export function attachInput(input, canvas) {
  const rect = () => canvas.getBoundingClientRect();
  canvas.addEventListener('mousemove', (e) => {
    const r = rect();
    input.mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
    input.mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = rect();
    input.mouse.down = true;
    input.mouse.clicked = true;
    input.mouse.clickX = ((e.clientX - r.left) / r.width) * canvas.width;
    input.mouse.clickY = ((e.clientY - r.top) / r.height) * canvas.height;
  });
  window.addEventListener('mouseup', () => { input.mouse.down = false; });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys.add(e.key.toLowerCase());
    input.pressed.push(e.key.toLowerCase());
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase()));
}

// Drain one frame of key presses: returns { tool, crop, endDay, sell, shop, kitchen, apiary, orders }.
export function drainKeys(input, world) {
  const out = { tool: null, crop: null, endDay: false, sell: false, shop: false, kitchen: false, apiary: false, orders: false };
  for (const k of input.pressed) {
    const tool = TOOLS.find((t) => t.key === k);
    if (tool && world.ownedTools.has(tool.id)) out.tool = tool.id;
    if (k === ' ') out.endDay = true;
    if (k === 's') out.sell = true;
    if (k === 'b') out.shop = true;
    if (k === 'k') out.kitchen = true;
    if (k === 'h') out.apiary = true;
    if (k === 'o') out.orders = true;
    if (k === 'arrowright' || k === 'arrowleft') {
      const idx = CROPS.findIndex((c) => c.id === world.selectedCrop);
      const next = (idx + (k === 'arrowright' ? 1 : CROPS.length - 1)) % CROPS.length;
      out.crop = CROPS[next].id;
    }
  }
  input.pressed.length = 0;
  return out;
}

export function takeClick(input) {
  if (!input.mouse.clicked) return null;
  input.mouse.clicked = false;
  return { x: input.mouse.clickX, y: input.mouse.clickY };
}
