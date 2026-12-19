/** Day by Day rules. No DOM access. */
import { CATEGORY_LABELS } from "./parser.js";
import { DEFAULT_CHECKUPS, PROTEIN_TARGET } from "./profile.js";
import { FOODS } from "./foods.js";
import { emptyJournal, normalizeJournal } from "./journal.js";

export const STORAGE_KEY = "day-by-day-shree-v3";
export const LEGACY_STORAGE_KEY = "day-by-day-shree-v2";
export const START_WEIGHT_KG = 68;
export const GOAL_WEIGHT_KG = 55;
export const STARTING_SAVERS = 1;
export const MAX_SAVERS = 3;
export const SAVER_EVERY = 7;
export const DEFAULT_INTAKE_GUIDE = 1700;
export const QUEST_XP = 10;

export const LEVELS = [
  { name: "Starting", min: 0 },
  { name: "Showing up", min: 80 },
  { name: "Steady", min: 220 },
  { name: "Building", min: 450 },
  { name: "Stronger days", min: 800 },
  { name: "Clear rhythm", min: 1300 },
  { name: "Better me", min: 2000 },
];

export const CATEGORIES = Object.keys(CATEGORY_LABELS);

export const AREAS = {
  body: { label: "Body", categories: ["movement", "water", "sleep", "mobility"] },
  mind: { label: "Mind", categories: ["meditation", "journal", "learning", "reflection"] },
  care: { label: "Self-care", categories: ["skin", "teeth", "grooming", "rest"] },
  life: { label: "Life", categories: ["food", "connection", "gratitude", "nature"] },
};

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(key, amount) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + amount);
  return todayKey(date);
}

export function formatLongDate(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function emptyDay() {
  return {
    movementMinutes: 0,
    stretch: false,
    foods: [],
    water: 0,
    sleepHours: null,
    recovery: false,
    skin: false,
    teeth: false,
    grooming: false,
    learning: false,
    meditation: false,
    journal: false,
    reflection: "",
    connection: false,
    kindness: false,
    outdoors: false,
    routineDone: false,
    activities: [],
    questBonus: 0,
    questsAwarded: [],
    questIds: [],
    notes: [],
    mood: null,
    feelings: "",
    sugarReadings: [],
    shaky: false,
    dizzy: false,
    digestive: false,
    chestPain: false,
    walkAfterMeal: false,
    strength: false,
    eyesRest: false,
    career: false,
    careerNote: "",
    plan: [],
    planBonus: 0,
    planAwarded: [],
  };
}

export function freshState(today = todayKey()) {
  return {
    version: 2,
    profile: {
      name: "Shree",
      startWeightKg: START_WEIGHT_KG,
      goalWeightKg: GOAL_WEIGHT_KG,
      intakeGuideKcal: DEFAULT_INTAKE_GUIDE,
      proteinTargetG: PROTEIN_TARGET.grams,
    },
    startedOn: today,
    days: {},
    weights: [],
    rewards: [],
    checkups: DEFAULT_CHECKUPS.map((title, index) => ({ id: `checkup-${index + 1}`, title, done: false })),
    doctorNotes: "",
    careerSteps: [],
    journal: emptyJournal(),
  };
}

function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function proteinGuess(name, quantity) {
  const food = FOODS.find((item) => item.names.includes(String(name || "").toLowerCase()) || item.id === name);
  if (!food) return 0;
  return (food.protein || 0) * (Number(quantity) || 1);
}

export function normalizeDay(raw) {
  const day = emptyDay();
  if (!raw || typeof raw !== "object") return day;
  day.movementMinutes = Math.max(0, Math.min(300, num(raw.movementMinutes ?? raw.movement)));
  day.stretch = Boolean(raw.stretch);
  day.foods = Array.isArray(raw.foods)
    ? raw.foods.slice(0, 40).map((food, index) => ({
        id: String(food.id || `food-${index}`),
        name: String(food.name || "Food").slice(0, 40),
        quantity: Math.max(0, num(food.quantity, 1)),
        unit: String(food.unit || "serving").slice(0, 20),
        kcal: Math.max(0, Math.round(num(food.kcal))),
        protein: Math.max(0, Math.round(num(food.protein, proteinGuess(food.name, food.quantity)))),
        nourishing: Boolean(food.nourishing),
        produce: Boolean(food.produce),
      }))
    : [];
  day.water = Math.max(0, Math.min(20, num(raw.water)));
  if (raw.sleepHours !== null && raw.sleepHours !== undefined && raw.sleepHours !== "") {
    day.sleepHours = Math.max(0, Math.min(16, num(raw.sleepHours)));
  }
  for (const key of ["recovery", "skin", "teeth", "grooming", "learning", "meditation", "journal", "connection", "kindness", "outdoors", "routineDone"]) {
    day[key] = Boolean(raw[key]);
  }
  day.reflection = typeof raw.reflection === "string" ? raw.reflection.slice(0, 600) : "";
  day.activities = Array.isArray(raw.activities)
    ? raw.activities.slice(0, 20).map((activity, index) => ({
        id: String(activity.id || `act-${index}`),
        name: String(activity.name || "Activity").slice(0, 40),
        minutes: Math.max(0, num(activity.minutes)),
        kcal: Math.max(0, Math.round(num(activity.kcal))),
      }))
    : [];
  day.questBonus = Math.max(0, Math.round(num(raw.questBonus)));
  day.questsAwarded = Array.isArray(raw.questsAwarded) ? raw.questsAwarded.map(String).slice(0, 12) : [];
  day.questIds = Array.isArray(raw.questIds) ? raw.questIds.map(String).slice(0, 4) : [];
  day.notes = Array.isArray(raw.notes) ? raw.notes.map((note) => String(note).slice(0, 280)).slice(0, 20) : [];
  if (raw.mood !== null && raw.mood !== undefined && raw.mood !== "") {
    day.mood = Math.max(1, Math.min(5, Math.round(num(raw.mood, 3))));
  }
  day.feelings = typeof raw.feelings === "string" ? raw.feelings.slice(0, 600) : "";
  day.sugarReadings = Array.isArray(raw.sugarReadings)
    ? raw.sugarReadings.map((value) => Math.round(num(value))).filter((value) => value >= 40 && value <= 500).slice(0, 8)
    : [];
  for (const key of ["shaky", "dizzy", "digestive", "chestPain", "walkAfterMeal", "strength", "eyesRest", "career"]) {
    day[key] = Boolean(raw[key]);
  }
  day.careerNote = typeof raw.careerNote === "string" ? raw.careerNote.slice(0, 200) : "";
  day.plan = Array.isArray(raw.plan)
    ? raw.plan.slice(0, 6).map((step) => ({
        id: String(step.id || ""),
        area: String(step.area || "").slice(0, 60),
        title: String(step.title || "").slice(0, 240),
        why: String(step.why || "").slice(0, 240),
        guide: step.guide && step.guide.url ? { title: String(step.guide.title || "Guide").slice(0, 80), url: String(step.guide.url).slice(0, 300) } : null,
      }))
    : [];
  day.planBonus = Math.max(0, Math.round(num(raw.planBonus)));
  day.planAwarded = Array.isArray(raw.planAwarded) ? raw.planAwarded.map(String).slice(0, 8) : [];
  return day;
}

export function categoryDone(raw, category) {
  const day = normalizeDay(raw);
  switch (category) {
    case "movement":
      return day.movementMinutes >= 5 || day.routineDone || day.strength || day.activities.some((item) => item.minutes >= 5);
    case "food":
      return day.foods.length > 0;
    case "water":
      return day.water > 0;
    case "sleep":
      return day.sleepHours !== null;
    case "meditation":
      return day.meditation;
    case "journal":
      return day.journal;
    case "learning":
      return day.learning;
    case "grooming":
      return day.grooming;
    case "skin":
      return day.skin;
    case "teeth":
      return day.teeth;
    case "mobility":
      return day.stretch;
    case "rest":
      return day.recovery;
    case "connection":
      return day.connection;
    case "gratitude":
      return day.kindness;
    case "nature":
      return day.outdoors;
    case "reflection":
      return Boolean(day.reflection.trim());
    case "career":
      return day.career || day.learning;
    default:
      return false;
  }
}

export function nourishingCount(day) {
  return normalizeDay(day).foods.filter((food) => food.nourishing).length;
}

export function pointsForDay(raw) {
  const day = normalizeDay(raw);
  let points = 0;
  if (day.movementMinutes >= 30) points += 16;
  else if (day.movementMinutes >= 15) points += 12;
  else if (day.movementMinutes >= 5 || day.routineDone) points += 8;
  if (day.stretch) points += 8;
  const nourish = Math.min(3, nourishingCount(day));
  points += nourish * 6;
  if (day.foods.some((food) => food.produce)) points += 6;
  points += Math.min(8, Math.floor(day.water));
  if (day.water >= 8) points += 4;
  if (day.sleepHours !== null) points += day.sleepHours >= 7 ? 12 : 6;
  if (day.recovery) points += 6;
  if (day.skin) points += 5;
  if (day.teeth) points += 6;
  if (day.grooming) points += 4;
  if (day.learning) points += 8;
  if (day.meditation) points += 8;
  if (day.journal) points += 8;
  if (day.reflection.trim()) points += 6;
  if (day.connection) points += 8;
  if (day.kindness) points += 6;
  if (day.outdoors) points += 8;
  if (day.routineDone) points += 8;
  if (day.strength) points += 8;
  if (day.walkAfterMeal) points += 4;
  if (day.mood !== null) points += 4;
  if (day.career) points += 6;
  if (proteinForDay(day) >= 40) points += 6;
  points += day.questBonus;
  points += day.planBonus;
  return points;
}

export function proteinForDay(raw) {
  return normalizeDay(raw).foods.reduce((sum, food) => sum + (food.protein || 0), 0);
}

export function proteinTarget(state) {
  const value = Number(state?.profile?.proteinTargetG);
  if (Number.isFinite(value) && value >= 40 && value <= 180) return Math.round(value);
  return PROTEIN_TARGET.grams;
}

export function strengthCountThisWeek(state, today) {
  let count = 0;
  for (let i = 0; i < 7; i += 1) {
    if (normalizeDay(state.days?.[addDays(today, -i)]).strength) count += 1;
  }
  return count;
}

export function dayCounts(raw) {
  return pointsForDay(raw) > 0;
}

export function intakeKcal(raw) {
  return normalizeDay(raw).foods.reduce((sum, food) => sum + food.kcal, 0);
}

export function burnedKcal(raw) {
  const day = normalizeDay(raw);
  const fromActivities = day.activities.reduce((sum, activity) => sum + activity.kcal, 0);
  if (fromActivities > 0) return fromActivities;
  if (day.movementMinutes > 0) return Math.round(day.movementMinutes * 4);
  return 0;
}

export function lifetimeXp(state) {
  return Object.values(state.days || {}).reduce((sum, day) => sum + pointsForDay(day), 0);
}

export function levelFor(xp) {
  let current = LEVELS[0];
  let next = LEVELS[1] || null;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= LEVELS[i].min) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }
  const span = next ? next.min - current.min : 1;
  const progress = next ? Math.min(1, (xp - current.min) / span) : 1;
  return { current, next, progress, xp };
}

function earlier(a, b) {
  if (!a) return b;
  if (!b) return a;
  return a < b ? a : b;
}

export function journeyStart(state, today) {
  let start = state.startedOn || today;
  for (const key of Object.keys(state.days || {})) {
    if (dayCounts(state.days[key])) start = earlier(start, key);
  }
  for (const entry of state.weights || []) {
    if (entry?.date) start = earlier(start, entry.date);
  }
  return start > today ? today : start;
}

export function computeJourney(state, today = todayKey()) {
  const start = journeyStart(state, today);
  let savers = STARTING_SAVERS;
  let streak = 0;
  let best = 0;
  let awarded = 0;
  const covered = [];
  const restedOn = [];

  const award = () => {
    const milestone = Math.floor(streak / SAVER_EVERY) * SAVER_EVERY;
    if (milestone >= SAVER_EVERY && milestone > awarded) {
      savers = Math.min(MAX_SAVERS, savers + 1);
      awarded = milestone;
    }
  };

  let cursor = start;
  while (cursor < today) {
    if (dayCounts(state.days?.[cursor])) {
      streak += 1;
      best = Math.max(best, streak);
      award();
    } else if (streak > 0) {
      if (savers > 0) {
        savers -= 1;
        covered.push(cursor);
      } else {
        restedOn.push(cursor);
        streak = 0;
        awarded = 0;
      }
    }
    cursor = addDays(cursor, 1);
  }

  if (dayCounts(state.days?.[today])) {
    streak += 1;
    best = Math.max(best, streak);
    award();
  }

  const xp = lifetimeXp(state);
  return {
    start,
    streak,
    best,
    savers,
    covered,
    restedOn,
    todayDone: dayCounts(state.days?.[today]),
    xp,
    level: levelFor(xp),
    todayPoints: pointsForDay(state.days?.[today]),
  };
}

export function categoryStreak(state, category, today = todayKey()) {
  const journey = computeJourney(state, today);
  const covered = new Set(journey.covered);
  let streak = 0;
  let cursor = categoryDone(state.days?.[today], category) ? today : addDays(today, -1);
  const start = journey.start;
  while (cursor >= start) {
    if (categoryDone(state.days?.[cursor], category)) streak += 1;
    else if (covered.has(cursor)) {
      // A streak-saver covered a fully missed day, so this category streak holds.
    } else break;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function hashDate(key) {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

export function questCatalog(day) {
  const d = normalizeDay(day);
  const waterLeft = Math.max(0, 8 - d.water);
  return [
    { id: "move5", title: "Move for 5 minutes", detail: "A short walk, chair moves, or bed moves all count.", done: categoryDone(d, "movement"), open: !categoryDone(d, "movement") },
    { id: "water2", title: d.water >= 2 ? "Drink 2 glasses of water" : waterLeft < 8 && d.water > 0 ? `Drink ${Math.min(2, waterLeft)} more glasses of water` : "Drink 2 glasses of water", detail: "Small sips count toward the day.", done: d.water >= 2, open: d.water < 8 },
    { id: "food", title: "Log one home-style meal", detail: "Roti, dal, rice, sabzi, fruit, or another simple meal.", done: nourishingCount(d) > 0, open: nourishingCount(d) === 0 },
    { id: "skin", title: "Do a short skin-care step", detail: "Cleanse, moisturise, or sunscreen.", done: d.skin, open: !d.skin },
    { id: "teeth", title: "Care for your teeth", detail: "Brushing counts.", done: d.teeth, open: !d.teeth },
    { id: "stretch", title: "Stretch or move your joints", detail: "A few gentle stretches are enough.", done: d.stretch, open: !d.stretch },
    { id: "sleep", title: "Note last night’s sleep", detail: "Any honest number is useful.", done: d.sleepHours !== null, open: d.sleepHours === null },
    { id: "calm", title: "Pause for prayer or meditation", detail: "Even a few quiet minutes count.", done: d.meditation, open: !d.meditation },
    { id: "learn", title: "Learn one small thing", detail: "A page, a lesson, or a skill.", done: d.learning, open: !d.learning },
    { id: "kind", title: "Name one gratitude or kindness", detail: "A short line is enough.", done: d.kindness, open: !d.kindness },
    { id: "connect", title: "Connect with someone", detail: "A call, message, or conversation.", done: d.connection, open: !d.connection },
    { id: "outside", title: "Step outside for a few minutes", detail: "Fresh air counts.", done: d.outdoors, open: !d.outdoors },
    { id: "groom", title: "Take a grooming moment", detail: "Hair, a wash, or getting dressed with care.", done: d.grooming, open: !d.grooming },
  ];
}

export function questsForDay(state, today = todayKey()) {
  const day = normalizeDay(state.days?.[today]);
  const catalog = questCatalog(day);
  let ids = day.questIds.filter((id) => catalog.some((quest) => quest.id === id));
  if (ids.length < 3) {
    const unfinished = catalog.filter((quest) => !quest.done && !ids.includes(quest.id));
    const pool = unfinished.length ? unfinished : catalog.filter((quest) => !ids.includes(quest.id));
    const start = pool.length ? hashDate(today) % pool.length : 0;
    for (let i = 0; i < pool.length && ids.length < 3; i += 1) {
      ids.push(pool[(start + i) % pool.length].id);
    }
  }
  if (state.days?.[today]) state.days[today].questIds = ids;
  return ids.map((id) => {
    const quest = catalog.find((item) => item.id === id);
    return { ...quest, done: Boolean(quest?.done) };
  });
}

export function applyQuestBonus(state, today = todayKey()) {
  const day = normalizeDay(state.days?.[today]);
  const quests = questsForDay({ ...state, days: { ...state.days, [today]: day } }, today);
  let bonus = day.questBonus;
  const awarded = [...day.questsAwarded];
  for (const quest of quests) {
    if (quest.done && !awarded.includes(quest.id)) {
      awarded.push(quest.id);
      bonus += QUEST_XP;
    }
  }
  day.questBonus = bonus;
  day.questsAwarded = awarded;
  state.days[today] = day;
  return state;
}

export function latestWeight(state) {
  const weights = [...(state.weights || [])].sort((a, b) => a.date.localeCompare(b.date));
  return weights.length ? weights[weights.length - 1] : null;
}

export function weightProgress(currentKg, startKg = START_WEIGHT_KG, goalKg = GOAL_WEIGHT_KG) {
  if (currentKg == null || !Number.isFinite(Number(currentKg))) {
    return { percent: 0, remainingKg: startKg - goalKg, arrived: false };
  }
  const current = Number(currentKg);
  const percent = Math.max(0, Math.min(100, ((startKg - current) / (startKg - goalKg)) * 100));
  return {
    percent,
    remainingKg: Math.round((current - goalKg) * 10) / 10,
    arrived: current <= goalKg,
  };
}

export function upsertWeight(state, date, kg) {
  const value = Math.round(Number(kg) * 10) / 10;
  const weights = (state.weights || []).filter((entry) => entry.date !== date);
  weights.push({ date, kg: value });
  weights.sort((a, b) => a.date.localeCompare(b.date));
  return { ...state, weights };
}

export function areaScores(state, today = todayKey()) {
  const recent = Array.from({ length: 7 }, (_, i) => addDays(today, -i));
  const previous = Array.from({ length: 7 }, (_, i) => addDays(today, -7 - i));
  const score = (keys, categories) => {
    let hit = 0;
    let total = keys.length * categories.length;
    for (const key of keys) {
      for (const category of categories) {
        if (categoryDone(state.days?.[key], category)) hit += 1;
      }
    }
    return total ? Math.round((hit / total) * 100) : 0;
  };
  return Object.entries(AREAS).map(([id, area]) => {
    const now = score(recent, area.categories);
    const before = score(previous, area.categories);
    return { id, label: area.label, now, before, change: now - before };
  });
}

export function badgesFor(state, today = todayKey()) {
  const journey = computeJourney(state, today);
  const days = Object.values(state.days || {});
  const weight = latestWeight(state);
  const lost = weight ? START_WEIGHT_KG - weight.kg : 0;
  return [
    { id: "start", title: "First log", detail: "Saved a first check-in.", earned: days.some((day) => dayCounts(day)) },
    { id: "quest", title: "Quest starter", detail: "Finished a daily quest.", earned: days.some((day) => normalizeDay(day).questsAwarded.length > 0) },
    { id: "week", title: "First week", detail: "Reached a 7-day streak.", earned: journey.best >= 7 },
    { id: "streak3", title: "Three days", detail: "A 3-day streak.", earned: journey.best >= 3 },
    { id: "saver", title: "Streak held", detail: "A streak-saver covered a missed day.", earned: journey.covered.length > 0 },
    { id: "back", title: "Came back", detail: "Logged again after a pause.", earned: (journey.covered.length > 0 || journey.restedOn.length > 0) && journey.todayDone },
    { id: "kg1", title: "1 kg milestone", detail: "Logged a weight at or below 67 kg.", earned: Boolean(weight && weight.kg <= 67) },
    { id: "kg5", title: "5 kg milestone", detail: "Logged a weight at or below 63 kg.", earned: Boolean(weight && weight.kg <= 63) },
    { id: "half", title: "Halfway", detail: "Logged a weight at or below 61.5 kg.", earned: Boolean(weight && weight.kg <= 61.5) },
    { id: "goal", title: "55 kg", detail: "Reached the 55 kg goal, with no deadline.", earned: Boolean(weight && weight.kg <= 55) },
    { id: "level", title: "Building", detail: "Reached the Building level.", earned: journey.xp >= 450 },
  ].map((badge) => ({ ...badge, lost }));
}

export function motivation(state, today = todayKey()) {
  const journey = computeJourney(state, today);
  const quests = questsForDay(state, today);
  const next = quests.find((quest) => !quest.done);
  const yesterday = addDays(today, -1);
  let message = "One small action is enough to begin today.";
  if (journey.covered.includes(yesterday)) {
    message = "Yesterday was covered by a streak-saver. Your streak is safe. Start with one small quest.";
  } else if (journey.restedOn.includes(yesterday)) {
    message = "A day was missed, and that is okay. Your history is still here. Come back with one small action.";
  } else if (journey.todayPoints > 0) {
    message = "You have already started today. Keep going at a pace that feels kind.";
  }
  return {
    message,
    nextAction: next ? next.title : "Today’s quests are done. Rest if you want to.",
    nextQuestId: next?.id || null,
  };
}

export function weeklyRecap(state, today = todayKey()) {
  const keys = Array.from({ length: 7 }, (_, i) => addDays(today, -6 + i));
  const logged = keys.filter((key) => dayCounts(state.days?.[key]));
  const xp = keys.reduce((sum, key) => sum + pointsForDay(state.days?.[key]), 0);
  const categories = CATEGORIES.filter((category) => keys.some((key) => categoryDone(state.days?.[key], category)));
  return {
    loggedDays: logged.length,
    xp,
    categories,
    wins: [
      logged.length ? `You logged ${logged.length} day${logged.length === 1 ? "" : "s"} this week.` : "This week is still open. One log starts it.",
      categories.length ? `You practised ${categories.length} kinds of care.` : "Any first habit will count as a win.",
      xp ? `You earned ${xp} XP in these 7 days.` : "XP starts with the next small action.",
    ],
  };
}

export function applyParsedItems(dayInput, items) {
  const day = normalizeDay(dayInput);
  for (const item of items) {
    if (item.category === "water") day.water = Math.min(20, day.water + (Number(item.quantity) || 1));
    else if (item.category === "sleep") day.sleepHours = Number(item.quantity) || day.sleepHours;
    else if (item.category === "movement") {
      const minutes = Number(item.minutes) || 10;
      day.movementMinutes += minutes;
      day.activities.push({
        id: `${item.activityId || "move"}-${day.activities.length + 1}`,
        name: item.label || "Movement",
        minutes,
        kcal: Math.max(0, Math.round(Number(item.kcal) || minutes * 4)),
      });
      if (item.activityId === "strength") day.strength = true;
      if (item.label === "Walk after a meal") day.walkAfterMeal = true;
    } else if (item.category === "food") {
      day.foods.push({
        id: `${item.foodId || "food"}-${day.foods.length + 1}`,
        name: item.label || "Food",
        quantity: Number(item.quantity) || 1,
        unit: item.unit || "serving",
        kcal: Math.max(0, Math.round(Number(item.kcal) || 0)),
        protein: Math.max(0, Math.round(Number(item.protein) || 0)),
        nourishing: Boolean(item.nourishing),
        produce: Boolean(item.produce),
      });
    } else if (item.category === "mobility") day.stretch = true;
    else if (item.category === "skin") day.skin = true;
    else if (item.category === "teeth") day.teeth = true;
    else if (item.category === "grooming") day.grooming = true;
    else if (item.category === "learning") day.learning = true;
    else if (item.category === "meditation") day.meditation = true;
    else if (item.category === "journal") day.journal = true;
    else if (item.category === "rest") day.recovery = true;
    else if (item.category === "connection") day.connection = true;
    else if (item.category === "gratitude") day.kindness = true;
    else if (item.category === "nature") day.outdoors = true;
    else if (item.category === "reflection") day.reflection = day.reflection || item.source || "Reflected today";
    else if (item.category === "career") {
      day.career = true;
      day.careerNote = day.careerNote || item.source || "Career step";
    }
  }
  return day;
}

export function applySignals(dayInput, signals, text) {
  const day = normalizeDay(dayInput);
  if (!signals) return day;
  if (signals.mood) day.mood = signals.mood;
  if (signals.sugar) day.sugarReadings = [...day.sugarReadings, signals.sugar].slice(-8);
  if (signals.shaky) day.shaky = true;
  if (signals.dizzy) day.dizzy = true;
  if (signals.digestive) day.digestive = true;
  if (signals.chestPain) day.chestPain = true;
  if (signals.walkAfterMeal) day.walkAfterMeal = true;
  if (signals.strength) day.strength = true;
  if (signals.career) day.career = true;
  if (text) day.feelings = String(text).slice(0, 600);
  return day;
}

export function exportPayload(state, today = todayKey()) {
  return {
    app: "day-by-day",
    version: 3,
    exportedAt: new Date().toISOString(),
    profile: state.profile,
    startedOn: state.startedOn,
    days: state.days,
    weights: state.weights,
    rewards: state.rewards || [],
    checkups: state.checkups || [],
    doctorNotes: state.doctorNotes || "",
    careerSteps: state.careerSteps || [],
    journal: normalizeJournal(state.journal),
    summary: computeJourney(state, today),
  };
}

export function parseImport(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== "object" || !data.days || typeof data.days !== "object") {
    throw new Error("That file is not a Day by Day backup.");
  }
  const today = todayKey();
  const state = freshState(typeof data.startedOn === "string" ? data.startedOn : today);
  if (data.profile && Number.isFinite(Number(data.profile.intakeGuideKcal))) {
    state.profile.intakeGuideKcal = Math.max(1200, Math.min(2800, Math.round(Number(data.profile.intakeGuideKcal))));
  }
  if (data.profile && Number.isFinite(Number(data.profile.proteinTargetG))) {
    state.profile.proteinTargetG = Math.max(40, Math.min(180, Math.round(Number(data.profile.proteinTargetG))));
  }
  for (const [key, value] of Object.entries(data.days)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(key)) state.days[key] = normalizeDay(value);
  }
  state.weights = Array.isArray(data.weights)
    ? data.weights
        .filter((entry) => entry && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) && Number(entry.kg) >= 30 && Number(entry.kg) <= 200)
        .map((entry) => ({ date: entry.date, kg: Math.round(Number(entry.kg) * 10) / 10 }))
    : [];
  state.rewards = Array.isArray(data.rewards)
    ? data.rewards.slice(0, 20).map((reward, index) => ({
        id: String(reward.id || `reward-${index}`),
        milestone: String(reward.milestone || "").slice(0, 40),
        title: String(reward.title || "").slice(0, 80),
      }))
    : [];
  if (Array.isArray(data.checkups) && data.checkups.length) {
    state.checkups = data.checkups.slice(0, 20).map((item, index) => ({
      id: String(item.id || `checkup-${index + 1}`),
      title: String(item.title || "").slice(0, 120),
      done: Boolean(item.done),
    }));
  }
  state.doctorNotes = typeof data.doctorNotes === "string" ? data.doctorNotes.slice(0, 2000) : "";
  state.careerSteps = Array.isArray(data.careerSteps)
    ? data.careerSteps.slice(0, 40).map((step, index) => ({
        id: String(step.id || `career-${index + 1}`),
        date: String(step.date || ""),
        text: String(step.text || "").slice(0, 160),
      }))
    : [];
  state.journal = normalizeJournal(data.journal);
  state.startedOn = journeyStart(state, today);
  return state;
}

export function loadState(storage, today = todayKey()) {
  try {
    const raw = storage.getItem(STORAGE_KEY) || storage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return freshState(today);
    return parseImport(raw);
  } catch {
    return freshState(today);
  }
}

export function saveState(storage, state) {
  storage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      app: "day-by-day",
      version: 3,
      profile: state.profile,
      startedOn: state.startedOn,
      days: state.days,
      weights: state.weights,
      rewards: state.rewards || [],
      checkups: state.checkups || [],
      doctorNotes: state.doctorNotes || "",
      careerSteps: state.careerSteps || [],
      journal: normalizeJournal(state.journal),
    }),
  );
}

export function ensureDay(state, key) {
  state.days[key] = normalizeDay(state.days[key]);
  return state.days[key];
}

export function applyPlanBonus(state, today, doneIds) {
  const day = ensureDay(state, today);
  for (const id of doneIds) {
    if (!day.planAwarded.includes(id)) {
      day.planAwarded.push(id);
      day.planBonus += 10;
    }
  }
  return state;
}
