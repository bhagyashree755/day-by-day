import { FOODS, ACTIVITIES } from "./foods.js";

const NUMBER_WORDS = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10, half: 0.5,
};

export const CATEGORY_LABELS = {
  movement: "Movement",
  food: "Food",
  water: "Water",
  sleep: "Sleep",
  meditation: "Meditation or prayer",
  journal: "Journal or reading",
  learning: "Learning",
  grooming: "Grooming",
  skin: "Skin care",
  teeth: "Teeth",
  mobility: "Muscle and joint care",
  rest: "Rest",
  connection: "Connection",
  gratitude: "Gratitude or kindness",
  nature: "Outdoors",
  reflection: "Reflection",
  career: "Career step",
};

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toNumber(token) {
  if (token == null || token === "") return null;
  const word = NUMBER_WORDS[String(token).toLowerCase()];
  if (word != null) return word;
  const n = Number(token);
  return Number.isFinite(n) ? n : null;
}

function qtyBefore(text, index) {
  const before = text.slice(Math.max(0, index - 24), index);
  const match = before.match(/(\d+(?:\.\d+)?|a|an|one|two|three|four|five|six|seven|eight|nine|ten|half)\s*$/i);
  if (!match) return 1;
  return toNumber(match[1]) ?? 1;
}

function clauses(text) {
  return text
    .split(/[,.;\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function pushUnique(items, item) {
  const key = `${item.category}|${item.label}|${item.quantity ?? ""}|${item.minutes ?? ""}`;
  if (items.some((existing) => `${existing.category}|${existing.label}|${existing.quantity ?? ""}|${existing.minutes ?? ""}` === key)) {
    return;
  }
  items.push(item);
}

export function parseLog(rawText) {
  const text = String(rawText || "").trim();
  const items = [];
  if (!text) return { text, items };

  const lower = text.toLowerCase();

  const waterMatch = lower.match(/(\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:glass|glasses|cup|cups)?\s*(?:of\s+)?water/);
  if (waterMatch) {
    pushUnique(items, {
      category: "water",
      label: "Water",
      quantity: toNumber(waterMatch[1]) || 1,
      unit: "glasses",
      kcal: 0,
      source: waterMatch[0],
    });
  } else if (/\bwater\b/.test(lower) && /\b(drank|drink|had|sip)\b/.test(lower)) {
    pushUnique(items, {
      category: "water",
      label: "Water",
      quantity: 1,
      unit: "glasses",
      kcal: 0,
      source: "water",
    });
  }

  const sleepMatch = lower.match(/(?:slept|sleep|sleeping)\s*(?:for\s*)?(\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:hours?|hrs?)?/)
    || lower.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\s*(?:of\s+)?sleep/);
  if (sleepMatch) {
    pushUnique(items, {
      category: "sleep",
      label: "Sleep",
      quantity: toNumber(sleepMatch[1]),
      unit: "hours",
      kcal: 0,
      source: sleepMatch[0],
    });
  }

  for (const activity of ACTIVITIES) {
    for (const name of activity.names) {
      const re = new RegExp(`\\b${escapeRegExp(name)}\\b`, "i");
      const match = re.exec(lower);
      if (!match) continue;
      const window = lower.slice(Math.max(0, match.index - 18), match.index + name.length + 22);
      const minMatch = window.match(/(\d+(?:\.\d+)?)\s*(?:min|mins|minute|minutes)/);
      const minutes = minMatch ? Number(minMatch[1]) : (activity.id === "stretch" ? 5 : 10);
      const category = activity.id === "stretch" ? "mobility" : "movement";
      pushUnique(items, {
        category,
        label: activity.id === "stretch" ? "Stretching or mobility" : name.replace(/^\w/, (c) => c.toUpperCase()),
        activityId: activity.id,
        minutes,
        kcal: Math.round(minutes * activity.kcalPerMin),
        source: match[0],
      });
      break;
    }
  }

  for (const food of FOODS) {
    for (const name of food.names) {
      const re = new RegExp(`\\b${escapeRegExp(name)}\\b`, "ig");
      let match;
      while ((match = re.exec(lower))) {
        const quantity = qtyBefore(lower, match.index);
        pushUnique(items, {
          category: "food",
          label: food.names[0],
          foodId: food.id,
          quantity,
          unit: food.unit,
        kcal: Math.round(food.kcal * quantity),
        protein: Math.round((food.protein || 0) * quantity),
        nourishing: Boolean(food.nourishing),
        produce: Boolean(food.produce),
        source: match[0],
        });
      }
    }
  }

  const flags = [
    ["skin", /\b(skin\s*care|skincare|moisturi[sz]e|moisturi[sz]er|sunscreen)\b/],
    ["teeth", /\b(brush(?:ed|ing)?(?:\s+my)?\s+teeth|teeth|floss(?:ed)?|oral care)\b/],
    ["grooming", /\b(groom(?:ing|ed)?|shower(?:ed)?|bath(?:ed)?|hair|nails?|dressed)\b/],
    ["meditation", /\b(meditat(?:e|ed|ion)|pray(?:ed|er)?|prayer)\b/],
    ["journal", /\b(journal(?:ed|ing)?|wrote|writing|read|reading|book)\b/],
    ["learning", /\b(learn(?:ed|ing)?|studied|study|lesson|course)\b/],
    ["rest", /\b(rest(?:ed)?|nap|napped|recover(?:y|ed)?|wind(?:ing)? down)\b/],
    ["connection", /\b(call(?:ed)?|talk(?:ed)?|met|message[d]?|friend|family|sister|brother|mother|father|mom|dad)\b/],
    ["gratitude", /\b(grateful|gratitude|thank(?:ed|s)?|kindness|kind act|helped)\b/],
    ["nature", /\b(outside|outdoors|park|garden|nature|fresh air|sunlight)\b/],
    ["reflection", /\b(reflect(?:ed|ion)?|reflection)\b/],
    ["mobility", /\b(stretch(?:ed|ing)?|mobility|joint)\b/],
    ["career", /\b(career|applied|application|resume|interview|salary|promotion|job|worked on|skill)\b/],
  ];

  for (const [category, pattern] of flags) {
    const match = lower.match(pattern);
    if (!match) continue;
    if (category === "mobility" && items.some((item) => item.category === "mobility")) continue;
    pushUnique(items, {
      category,
      label: CATEGORY_LABELS[category],
      quantity: 1,
      kcal: 0,
      source: match[0],
    });
  }

  // Keep clause text available for the confirmation screen.
  for (const item of items) {
    const clause = clauses(text).find((part) => part.toLowerCase().includes(String(item.source || "").toLowerCase()));
    item.clause = clause || text;
  }

  const signals = detectSignals(lower);
  if (signals.walkAfterMeal) {
    pushUnique(items, {
      category: "movement",
      label: "Walk after a meal",
      activityId: "walk",
      minutes: 10,
      kcal: 40,
      source: "walk after",
    });
  }
  if (signals.strength && !items.some((item) => item.activityId === "strength")) {
    pushUnique(items, {
      category: "movement",
      label: "Gentle strength",
      activityId: "strength",
      minutes: 10,
      kcal: 40,
      source: "strength",
    });
  }

  return { text, items, signals };
}

export function detectSignals(rawText) {
  const lower = String(rawText || "").toLowerCase();
  const sugarMatch = lower.match(/(?:sugar|glucose)\s*(?:reading|was|is|of)?\s*(\d{2,3})/)
    || lower.match(/(\d{2,3})\s*(?:mg\/?dl)?\s*(?:sugar|glucose)/);
  let mood = null;
  if (/\b(very low|hopeless|can't go on|cannot go on|no one cares|want to disappear)\b/.test(lower)) mood = 1;
  else if (/\b(lonely|loneliness|low mood|feeling low|felt low|sad|anxious|stressed|stress|cry|crying)\b/.test(lower)) mood = 2;
  else if (/\b(okay|ok|fine|steady)\b/.test(lower)) mood = 3;
  else if (/\b(good|grateful|calm|peaceful|better)\b/.test(lower)) mood = 4;

  return {
    chestPain: /\b(chest pain|pain in (?:my |the )?chest|chest tightness|tight chest|heart pain|pain in (?:my )?heart)\b/.test(lower),
    shaky: /\b(shaky|shakiness|trembling)\b/.test(lower),
    dizzy: /\b(dizzy|dizziness|lightheaded|light-headed)\b/.test(lower),
    digestive: /\b(acidity|gas|bloated|nausea|nauseous|vomit|heartburn|fullness)\b/.test(lower),
    walkAfterMeal: /\bwalk(?:ed|ing)?\s+after\b/.test(lower) || /\bafter (?:lunch|dinner|breakfast|eating|meal)\b/.test(lower) && /\bwalk/.test(lower),
    strength: /\b(strength|resistance|wall push|arm exercise)\b/.test(lower),
    jumping: /\b(jump|jumped|jumping|skipping|burpee)\b/.test(lower),
    career: /\b(career|applied|application|resume|interview|salary|promotion|job)\b/.test(lower),
    sugar: sugarMatch ? Number(sugarMatch[1]) : null,
    mood,
  };
}

export function unmatchedClauses(parsed) {
  return clauses(parsed.text).filter((clause) => {
    const lower = clause.toLowerCase();
    return !parsed.items.some((item) => lower.includes(String(item.source || "").toLowerCase()) || (item.clause && item.clause.toLowerCase() === lower));
  });
}
