import assert from "node:assert/strict";
import { STORAGE_KEY, LEGACY_STORAGE_KEY, computeJourney, freshState, loadState, saveState, todayKey } from "../js/engine.js";
import { parseLog } from "../js/parser.js";
import { BREATHING_TECHNIQUES, YOGA_SESSIONS, excludedPoseIds, poseById, posesForSession } from "../js/yoga-data.js";
import { createYogaSession, skipIntro, tickYogaSession } from "../js/yoga-session.js";
import { createBreathingSession, tickBreathing, visualScale } from "../js/breathing.js";
import { addGratitude, addThoughtRecord, pickPrompt } from "../js/journal.js";
import { monthHeatmap } from "../js/heatmap.js";
import { CALM_SOUNDS } from "../js/sounds.js";
import { poseSpeechText, speechAvailable } from "../js/yoga-voice.js";
import { existsSync } from "node:fs";

function memoryStorage(seed = {}) {
  const data = { ...seed };
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key, value) {
      data[key] = String(value);
    },
  };
}

assert.equal(STORAGE_KEY, "day-by-day-shree-v3");
assert.equal(LEGACY_STORAGE_KEY, "day-by-day-shree-v2");

const today = "2026-12-19";
const oldPayload = {
  app: "day-by-day",
  version: 3,
  profile: { name: "Shree", intakeGuideKcal: 1700, proteinTargetG: 82 },
  startedOn: "2026-12-17",
  days: {
    "2026-12-17": { foods: [{ name: "dal", quantity: 1, unit: "bowl", kcal: 150, protein: 9, nourishing: true }], mood: 3 },
    "2026-12-18": { meditation: true, mood: 4 },
  },
  weights: [{ date: "2026-12-17", kg: 68 }],
  rewards: [],
  checkups: [],
  doctorNotes: "Ask about knees",
  careerSteps: [],
};

const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(oldPayload) });
const loaded = loadState(storage, today);
assert.equal(loaded.days["2026-12-17"].foods[0].name, "dal");
assert.equal(loaded.doctorNotes, "Ask about knees");
assert.equal(loaded.weights[0].kg, 68);
assert.deepEqual(loaded.journal, { gratitude: [], thoughts: [] });

loaded.journal = addGratitude(loaded.journal, today, { entries: ["Morning light"], whyGrateful: "It felt kind", savoring: "Tea" });
loaded.journal = addThoughtRecord(loaded.journal, today, {
  situation: "Evening alone",
  feeling: "Lonely",
  automaticThought: "No one is thinking of me",
  kinderResponse: "I can send one message",
});
saveState(storage, loaded);
const roundTrip = loadState(storage, today);
assert.equal(roundTrip.journal.gratitude[0].entries[0], "Morning light");
assert.equal(roundTrip.journal.thoughts[0].feeling, "Lonely");
assert.equal(roundTrip.days["2026-12-18"].meditation, true);

const journeyState = freshState("2026-12-16");
journeyState.days["2026-12-16"] = { foods: [{ name: "curd", quantity: 1, protein: 6, kcal: 100, nourishing: true }] };
journeyState.days["2026-12-18"] = { meditation: true };
const journey = computeJourney(journeyState, "2026-12-19");
assert.equal(journey.streak, 2);
assert.ok(journey.covered.includes("2026-12-17"));
assert.equal(journey.savers, 0);

const parsed = parseLog("ate dal and curd, prayed, felt lonely");
assert.ok(parsed.items.some((item) => item.category === "food"));
assert.ok(parsed.items.some((item) => item.category === "meditation"));

for (const session of YOGA_SESSIONS) {
  assert.ok(session.video?.url?.startsWith("https://"));
  assert.ok(session.video.title);
  assert.ok(session.video.channel);
  for (const pose of posesForSession(session)) {
    assert.equal(typeof pose.id === "number" ? excludedPoseIds().includes(pose.id) : false, false);
    assert.notEqual(pose.difficulty, "Advanced");
    assert.ok(pose.image, `${pose.english_name} needs a picture`);
    assert.equal(existsSync(new URL(`../${pose.image.replace("./", "")}`, import.meta.url)), true);
    assert.ok(pose.audio || poseSpeechText(pose).includes(pose.english_name));
    assert.ok(pose.video?.url?.startsWith("https://www.youtube.com/"));
    assert.ok(pose.video.title);
    assert.ok(pose.video.channel);
  }
}
assert.equal(speechAvailable(null), false);
assert.match(poseSpeechText(poseById("chair-sit")), /Seated rest/);
assert.equal(poseById(22), null);
assert.equal(poseById(11).english_name, "Corpse");
assert.equal(poseById(11).sanskrit_name_adapted, "Shavasana");
assert.equal(poseById(4).sanskrit_name_adapted, "Setu Bandha Sarvangasana");
assert.equal(poseById(24).sanskrit_name_adapted, "Supta Kapotasana");
assert.equal(poseById(35).sanskrit_name_adapted, "Salamba Bhujangasana");
assert.equal(poseById("chair-sit").sanskrit_name_adapted, "Sukhasana, chair");
assert.equal(poseById("chair-cat").sanskrit_name_adapted, "Marjaryasana / Bitilasana, chair");
assert.equal(poseById("chair-side").sanskrit_name_adapted, "Parshva stretch, chair");
assert.equal(
  YOGA_SESSIONS.flatMap((session) => posesForSession(session)).some((pose) => /Sivasana|Parsva/.test(pose.sanskrit_name_adapted)),
  false,
);

let yoga = createYogaSession(YOGA_SESSIONS[0]);
assert.equal(yoga.phase, "intro");
assert.equal(yoga.introRemaining, 10);
yoga = skipIntro(yoga);
assert.equal(yoga.phase, "holding");
assert.ok(yoga.secondsRemaining > 0);
const hold = yoga.secondsRemaining;
for (let i = 0; i < hold; i += 1) yoga = tickYogaSession(yoga);
assert.equal(yoga.phase, "gap");

const technique = BREATHING_TECHNIQUES.find((item) => item.id === "box");
let breath = createBreathingSession(technique);
assert.equal(breath.technique.inhale_seconds, 4);
assert.equal(breath.steps[0].step, "Inhale");
breath = tickBreathing(breath, 2000);
assert.ok(breath.stepProgress > 0);
assert.ok(visualScale(breath) > 0.5);

assert.equal(CALM_SOUNDS.length, 4);
assert.ok(CALM_SOUNDS.every((sound) => sound.src.startsWith("./assets/moodist/")));
assert.ok(pickPrompt("2026-12-19").length > 0);

const heatState = freshState(today);
heatState.days[today] = { meditation: true, mood: 4 };
const month = monthHeatmap(heatState, 2026, 11);
assert.equal(month.length, 31);
assert.ok(month.find((day) => day.date === today).logged);

console.log("preview tests passed");
console.log("todayKey sample", todayKey(new Date("2026-12-19T12:00:00")));
