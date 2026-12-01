// Bloomward — weather.js
// One job: seasons, the 28-day calendar and the weather forecast.
// Weather is rolled from the day number, so the forecast you see on
// day N is exactly the weather day N+1, N+2, N+3 will bring.

import { SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, WEATHER, MARKET_EVERY_DAYS } from './config.js';
import { mulberry32 } from './random.js';

export function seasonForDay(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[idx];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function isMarketDay(day) {
  return day % MARKET_EVERY_DAYS === 0;
}

// Deterministic weather per day: same seed, same sky, every run.
export function weatherForDay(day) {
  const rng = mulberry32(20261201 + day * 97);
  const season = seasonForDay(day).id;
  const roll = rng();
  if (season === 'winter') {
    if (roll < 0.30) return 'sunny';
    if (roll < 0.55) return 'cloudy';
    if (roll < 0.85) return 'rain';
    return 'storm';
  }
  if (season === 'summer') {
    if (roll < 0.55) return 'sunny';
    if (roll < 0.75) return 'cloudy';
    if (roll < 0.92) return 'rain';
    return 'storm';
  }
  if (roll < 0.45) return 'sunny';
  if (roll < 0.70) return 'cloudy';
  if (roll < 0.93) return 'rain';
  return 'storm';
}

export function forecast(day, count = 3) {
  const out = [];
  for (let i = 1; i <= count; i++) {
    const d = day + i;
    if (d > TOTAL_DAYS) break;
    out.push({ day: d, weather: weatherForDay(d) });
  }
  return out;
}

export function weatherInfo(key) {
  return WEATHER[key];
}

// Season names for the calendar strip.
export function calendarDays() {
  const days = [];
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    days.push({ day: d, season: seasonForDay(d).id, market: isMarketDay(d), weather: weatherForDay(d) });
  }
  return days;
}
