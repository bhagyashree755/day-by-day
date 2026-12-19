/**
 * Gratitude prompts and a light thought record adapted from CBTJournal.
 * https://github.com/DavittBarry/CBTJournal
 * Copyright (c) 2025 Davitt Barry
 * SPDX-License-Identifier: MIT
 *
 * Clinical screening scores are not included. This is a private notebook,
 * not a diagnosis.
 */

export const GRATITUDE_PROMPTS = [
  "What made you smile today?",
  "Who helped you recently?",
  "What simple pleasure did you enjoy?",
  "What challenge helped you grow?",
  "What beauty did you notice?",
  "What are you looking forward to?",
  "What comfort do you have that others might not?",
  "What skill or ability are you glad you have?",
];

export const JOURNAL_SAFETY =
  "If a low or lonely feeling stays heavy, reach out to someone you trust. In India, Tele-MANAS is free on 14416, and emergency help is 112. This journal does not diagnose.";

export function emptyJournal() {
  return { gratitude: [], thoughts: [] };
}

export function normalizeJournal(raw) {
  const journal = emptyJournal();
  if (!raw || typeof raw !== "object") return journal;
  journal.gratitude = Array.isArray(raw.gratitude)
    ? raw.gratitude.slice(0, 60).map((entry, index) => ({
        id: String(entry.id || `gratitude-${index}`),
        date: String(entry.date || ""),
        entries: Array.isArray(entry.entries) ? entry.entries.map((item) => String(item).slice(0, 200)).filter(Boolean).slice(0, 5) : [],
        whyGrateful: String(entry.whyGrateful || "").slice(0, 400),
        savoring: String(entry.savoring || "").slice(0, 400),
      }))
    : [];
  journal.thoughts = Array.isArray(raw.thoughts)
    ? raw.thoughts.slice(0, 60).map((entry, index) => ({
        id: String(entry.id || `thought-${index}`),
        date: String(entry.date || ""),
        situation: String(entry.situation || "").slice(0, 400),
        feeling: String(entry.feeling || "").slice(0, 80),
        automaticThought: String(entry.automaticThought || "").slice(0, 400),
        kinderResponse: String(entry.kinderResponse || "").slice(0, 400),
      }))
    : [];
  return journal;
}

export function addGratitude(journal, date, payload) {
  const next = normalizeJournal(journal);
  const entries = (payload.entries || []).map((item) => String(item).trim()).filter(Boolean);
  if (!entries.length) return next;
  next.gratitude.push({
    id: `gratitude-${Date.now()}`,
    date,
    entries: entries.slice(0, 5),
    whyGrateful: String(payload.whyGrateful || "").trim().slice(0, 400),
    savoring: String(payload.savoring || "").trim().slice(0, 400),
  });
  next.gratitude = next.gratitude.slice(-60);
  return next;
}

export function addThoughtRecord(journal, date, payload) {
  const next = normalizeJournal(journal);
  const situation = String(payload.situation || "").trim();
  const automaticThought = String(payload.automaticThought || "").trim();
  if (!situation || !automaticThought) return next;
  next.thoughts.push({
    id: `thought-${Date.now()}`,
    date,
    situation: situation.slice(0, 400),
    feeling: String(payload.feeling || "").trim().slice(0, 80),
    automaticThought: automaticThought.slice(0, 400),
    kinderResponse: String(payload.kinderResponse || "").trim().slice(0, 400),
  });
  next.thoughts = next.thoughts.slice(-60);
  return next;
}

export function pickPrompt(dateKey) {
  let hash = 0;
  for (const char of String(dateKey || "")) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return GRATITUDE_PROMPTS[hash % GRATITUDE_PROMPTS.length];
}
