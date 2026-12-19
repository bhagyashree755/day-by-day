import { MENTOR_AREAS, SAFETY } from "./profile.js";
import {
  addDays,
  normalizeDay,
  proteinForDay,
  proteinTarget,
  strengthCountThisWeek,
} from "./engine.js";

const GUIDES = {
  protein: {
    title: "NHS: eating a balanced diet",
    url: "https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/eating-a-balanced-diet/",
  },
  sugar: {
    title: "NHS walking for health",
    url: "https://www.nhs.uk/live-well/exercise/walking-for-health/",
  },
  move: {
    title: "NHS sitting exercises",
    url: "https://www.nhs.uk/live-well/exercise/sitting-exercises/",
  },
  mind: {
    title: "NHS breathing exercise for stress",
    url: "https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/",
  },
  care: {
    title: "NHS emollients and moisturising",
    url: "https://www.nhs.uk/tests-and-treatments/emollients/",
  },
  career: {
    title: "National Career Service",
    url: "https://www.ncs.gov.in/",
  },
};

function yesterday(state, today) {
  return normalizeDay(state.days?.[addDays(today, -1)]);
}

export function buildDailyPlan(state, today) {
  const day = normalizeDay(state.days?.[today]);
  if (Array.isArray(day.plan) && day.plan.length === 6) return day.plan;

  const prev = yesterday(state, today);
  const target = proteinTarget(state);
  const prevProtein = proteinForDay(prev);
  const lowMood = prev.mood !== null && prev.mood <= 2;
  const strengthDue = strengthCountThisWeek(state, today) < 2;
  const digestive = prev.digestive;

  const proteinStep = prevProtein > 0 && prevProtein < target * 0.7
    ? "Yesterday’s protein was light. Add one protein food at the next meal: dal, paneer, curd, egg, milk, sprouts, or chana."
    : "Include a protein food in the next meal, such as dal, curd, paneer, egg, milk, sprouts, or chana.";

  const sugarStep = digestive
    ? "Eat a smaller balanced meal slowly, with fibre and protein, and do not lie down soon after. Then walk for 10 minutes if you feel able."
    : "Eat one balanced meal with fibre and protein, then walk for about 10 minutes.";

  const moveStep = strengthDue
    ? "Do 10 gentle minutes: chair or bed movement, or easy arm and core strength. No jumping."
    : "Walk, or do a short knee-friendly yoga or chair session. No jumping.";

  const mindStep = lowMood
    ? "Mood was low yesterday. Do one quiet prayer or meditation, write one line, and message or call someone if you can."
    : "Check your mood, then take 5 minutes for prayer or meditation.";

  return [
    {
      id: "protein",
      area: "Protein and muscle",
      title: proteinStep,
      why: "Protein and gentle strength help protect muscle while weight comes down.",
      guide: GUIDES.protein,
    },
    {
      id: "sugar",
      area: "Blood sugar and digestion",
      title: sugarStep,
      why: "Regular meals and a short walk after eating are steadier than long gaps or lying down straight after food.",
      guide: GUIDES.sugar,
    },
    {
      id: "move",
      area: "Knee-friendly movement",
      title: moveStep,
      why: "Knee-friendly movement supports weight, mood, and strength without jumping.",
      guide: GUIDES.move,
    },
    {
      id: "mind",
      area: "Mind, loneliness, and spirit",
      title: mindStep,
      why: "A small spiritual pause and one connection can ease loneliness and low mood.",
      guide: GUIDES.mind,
    },
    {
      id: "care",
      area: "Skin, hair, and eyes",
      title: "Do one simple care step: moisturise, brush teeth, or rest your eyes for a minute.",
      why: "Small daily care is realistic. Hair thinning is worth mentioning at a regular checkup.",
      guide: GUIDES.care,
    },
    {
      id: "career",
      area: "Career and income",
      title: "Take one small career step: update one line of your resume, learn one skill, or note one work win.",
      why: "Bigger goals move through ordinary small steps, including the longer income goal.",
      guide: GUIDES.career,
    },
  ];
}

export function stepDone(dayInput, stepId) {
  const day = normalizeDay(dayInput);
  if (stepId === "protein") return proteinForDay(day) >= 20 || day.foods.some((food) => (food.protein || 0) >= 6);
  if (stepId === "sugar") return day.walkAfterMeal || (day.foods.length > 0 && day.foods.some((food) => food.nourishing));
  if (stepId === "move") return day.movementMinutes >= 5 || day.strength || day.routineDone;
  if (stepId === "mind") return day.mood !== null || day.meditation || day.journal || day.connection;
  if (stepId === "care") return day.skin || day.teeth || day.grooming || day.eyesRest;
  if (stepId === "career") return day.career || day.learning;
  return false;
}

export function nextMentorStep(state, today) {
  const plan = buildDailyPlan(state, today);
  const day = state.days?.[today];
  const next = plan.find((step) => !stepDone(day, step.id));
  if (!next) return { title: "Today’s small steps are done. Rest is allowed.", area: "Rest" };
  return next;
}

export function mentorMessage(state, today) {
  const prev = yesterday(state, today);
  const day = normalizeDay(state.days?.[today]);
  if (day.chestPain || prev.chestPain) {
    return "If chest pain is happening now, stop and seek medical help. The plan can wait.";
  }
  if (prev.mood !== null && prev.mood <= 2) {
    return "Yesterday felt heavy. Today asks for one kind step, not a perfect day.";
  }
  if (proteinForDay(prev) > 0 && proteinForDay(prev) < proteinTarget(state) * 0.7) {
    return "Yesterday’s protein was below the estimate. Today starts with one protein food.";
  }
  if (day.mood !== null && day.mood <= 2) {
    return SAFETY.lowMood;
  }
  return "I am here as a steady guide. One small step in each area is enough for today.";
}

export function weeklyMentorReview(state, today) {
  const keys = Array.from({ length: 7 }, (_, i) => addDays(today, -6 + i));
  const days = keys.map((key) => normalizeDay(state.days?.[key]));
  const proteinDays = days.filter((day) => proteinForDay(day) >= proteinTarget(state) * 0.8).length;
  const moveDays = days.filter((day) => day.movementMinutes >= 5 || day.strength).length;
  const mindDays = days.filter((day) => day.meditation || day.mood !== null || day.connection).length;
  const careerDays = days.filter((day) => day.career || day.learning).length;
  const moods = days.map((day) => day.mood).filter((mood) => mood !== null);
  const avgMood = moods.length ? moods.reduce((sum, mood) => sum + mood, 0) / moods.length : null;

  const improving = [];
  const focus = [];
  if (proteinDays >= 3) improving.push(`Protein reached a useful level on ${proteinDays} days.`);
  else focus.push("Protein is the first focus. Aim for one protein food at more meals.");
  if (moveDays >= 3) improving.push(`Knee-friendly movement happened on ${moveDays} days.`);
  else focus.push("Add short walks or chair movement on more days. No jumping.");
  if (mindDays >= 3) improving.push(`Mind and spirit check-ins happened on ${mindDays} days.`);
  else focus.push("A mood check and a short prayer or meditation would help.");
  if (careerDays >= 2) improving.push(`Career steps happened on ${careerDays} days.`);
  else focus.push("One small career step on a few days is enough.");
  if (avgMood !== null && avgMood <= 2.5) focus.push("Mood has been low. Keep the steps small, and reach out if the low feeling stays.");
  const logged = days.some((day) => day.foods.length || day.movementMinutes || day.mood !== null || day.career);
  if (!improving.length) {
    improving.push(logged ? "You have started logging this week. The counts below show what to build on." : "This week is still open. One logged step starts the review.");
  }
  if (!focus.length) focus.push("Keep the same gentle rhythm next week.");

  return { improving, focus, proteinDays, moveDays, mindDays, careerDays, avgMood };
}

export function areaWeekScores(state, today) {
  return MENTOR_AREAS.map((area) => {
    const scoreFor = (offsetStart) => {
      let hit = 0;
      for (let i = 0; i < 7; i += 1) {
        const day = normalizeDay(state.days?.[addDays(today, -(offsetStart + i))]);
        if (area.id === "protein" && (proteinForDay(day) >= 20 || day.strength)) hit += 1;
        if (area.id === "sugar" && (day.foods.length > 0 || day.walkAfterMeal || day.sugarReadings.length)) hit += 1;
        if (area.id === "move" && (day.movementMinutes >= 5 || day.strength)) hit += 1;
        if (area.id === "mind" && (day.mood !== null || day.meditation || day.connection || day.journal)) hit += 1;
        if (area.id === "care" && (day.skin || day.teeth || day.grooming || day.eyesRest)) hit += 1;
        if (area.id === "career" && (day.career || day.learning)) hit += 1;
      }
      return Math.round((hit / 7) * 100);
    };
    const now = scoreFor(0);
    const before = scoreFor(7);
    return { ...area, now, before, change: now - before };
  });
}
