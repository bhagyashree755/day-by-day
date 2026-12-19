/**
 * Calendar heatmap layout adapted from HabitFlow.
 * https://github.com/vincenzo-afk/habit-tracker
 * Copyright (c) 2026 BHARANI KUMAR S
 * SPDX-License-Identifier: MIT
 *
 * Day by Day already protects a streak with streak-savers, so HabitFlow
 * freeze tokens are not added as a second system.
 */
import { addDays, dayCounts, pointsForDay, todayKey } from "./engine.js";

export function monthHeatmap(state, year, month) {
  const days = new Date(year, month + 1, 0).getDate();
  const result = [];
  for (let d = 1; d <= days; d += 1) {
    const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const points = pointsForDay(state.days?.[date]);
    const logged = dayCounts(state.days?.[date]);
    const pct = !logged ? 0 : Math.min(100, Math.max(20, Math.round((points / 40) * 100)));
    result.push({ d, date, pct, logged, points });
  }
  return result;
}

export function recentHeatmapMonths(state, today = todayKey(), count = 3) {
  const [year, month] = today.split("-").map(Number);
  const months = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(year, month - 1 - offset, 1);
    months.push({
      year: date.getFullYear(),
      month: date.getMonth(),
      label: date.toLocaleString("en-GB", { month: "long", year: "numeric" }),
      firstDow: new Date(date.getFullYear(), date.getMonth(), 1).getDay(),
      days: monthHeatmap(state, date.getFullYear(), date.getMonth()),
    });
  }
  return months;
}

export function heatmapLevel(pct) {
  if (pct <= 0) return 0;
  if (pct < 40) return 1;
  if (pct < 70) return 2;
  if (pct < 100) return 3;
  return 4;
}

export function daysLoggedLast(state, today, span = 30) {
  let count = 0;
  for (let i = 0; i < span; i += 1) {
    if (dayCounts(state.days?.[addDays(today, -i)])) count += 1;
  }
  return count;
}
