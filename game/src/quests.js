// Bloomward — quests.js
// One job: the sixteen structured quests — progress, completion and the
// "next quest" the HUD shows. Progress is read from world.stats, with
// peaks kept here so a one-day quest survives the day rollover.

import { QUESTS } from './config.js';

export function newQuestState() {
  return {
    done: new Set(),
    peaks: { wateredDay: 0, coinsDay: 0, growingAtOnce: 0 },
    seasonsSeen: new Set(),
  };
}

function progressOf(quest, world, qs) {
  const s = world.stats;
  switch (quest.kind) {
    case 'planted': return s.planted;
    case 'wateredDay': return Math.max(qs.peaks.wateredDay, s.wateredDay);
    case 'harvested': return s.harvested;
    case 'soldMarket': return s.soldMarket;
    case 'rainWatered': return s.rainWatered;
    case 'pestsCleared': return s.pestsCleared;
    case 'harvestPumpkin': return s.harvestPumpkin;
    case 'harvestWinter': return s.harvestWinter;
    case 'seasonsHarvested': return s.seasonsHarvested.size;
    case 'coinsDay': return Math.max(qs.peaks.coinsDay, s.coinsDay);
    case 'growingAtOnce': return Math.max(qs.peaks.growingAtOnce, s.growingAtOnce);
    case 'coinsTotal': return s.coinsTotal;
    case 'hives': return s.hives;
    case 'honeyMade': return s.honeyMade;
    case 'pollinated': return s.pollinated;
    case 'ordersDone': return s.ordersDone;
    default: return 0;
  }
}

// Call once per frame: updates peaks and marks newly completed quests.
// Returns the quests completed by this call (for the fanfare).
export function updateQuests(world, qs) {
  qs.peaks.wateredDay = Math.max(qs.peaks.wateredDay, world.stats.wateredDay);
  qs.peaks.coinsDay = Math.max(qs.peaks.coinsDay, world.stats.coinsDay);
  qs.peaks.growingAtOnce = Math.max(qs.peaks.growingAtOnce, world.stats.growingAtOnce);
  const fresh = [];
  for (const q of QUESTS) {
    if (qs.done.has(q.id)) continue;
    if (progressOf(q, world, qs) >= q.target) {
      qs.done.add(q.id);
      world.questsDone.add(q.id);
      world.coins += 10; // quest reward
      world.stats.coinsTotal += 10;
      fresh.push(q);
    }
  }
  return fresh;
}

export function questProgress(world, qs) {
  return QUESTS.map((q) => ({
    ...q,
    done: qs.done.has(q.id),
    progress: Math.min(q.target, progressOf(q, world, qs)),
  }));
}

export function nextQuest(world, qs) {
  return QUESTS.find((q) => !qs.done.has(q.id)) ?? null;
}
