import {
  addDays,
  applyParsedItems,
  applyPlanBonus,
  applyQuestBonus,
  applySignals,
  badgesFor,
  burnedKcal,
  categoryStreak,
  computeJourney,
  ensureDay,
  exportPayload,
  formatLongDate,
  intakeKcal,
  latestWeight,
  loadState,
  parseImport,
  pointsForDay,
  proteinForDay,
  proteinTarget,
  saveState,
  strengthCountThisWeek,
  todayKey,
  upsertWeight,
  weightProgress,
  START_WEIGHT_KG,
  GOAL_WEIGHT_KG,
} from "./engine.js";
import { parseLog, unmatchedClauses } from "./parser.js";
import { RESOURCES } from "./resources.js";
import { CAREER_GOAL, MENTOR_AREAS, PROTEIN_TARGET, SAFETY } from "./profile.js";
import {
  areaWeekScores,
  buildDailyPlan,
  mentorMessage,
  nextMentorStep,
  stepDone,
  weeklyMentorReview,
} from "./mentor.js";
import { addGratitude, addThoughtRecord } from "./journal.js";
import { heatmapLevel, recentHeatmapMonths } from "./heatmap.js";
import {
  handlePracticeAction,
  practice,
  renderCalm,
  renderCarePracticeLinks,
  renderCredits,
  renderJournal,
  renderYoga,
  startYoga,
  stopBreathing,
  stopPractice,
  toggleSound,
} from "./practice.js";

const state = loadState(localStorage);
let view = "today";
let draftText = "";
let pending = null;
let notice = "";

const app = document.getElementById("app");
const dateLine = document.getElementById("date-line");

function today() {
  return todayKey();
}

function day() {
  return ensureDay(state, today());
}

function ensurePlan() {
  const current = day();
  if (!current.plan.length) current.plan = buildDailyPlan(state, today());
  const doneIds = current.plan.filter((step) => stepDone(current, step.id)).map((step) => step.id);
  applyPlanBonus(state, today(), doneIds);
}

function persist() {
  ensurePlan();
  applyQuestBonus(state, today());
  saveState(localStorage, state);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function speechSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function render() {
  dateLine.textContent = formatLongDate(today());
  document.querySelectorAll(".nav-btn").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === view);
  });
  if (view === "today") app.innerHTML = renderToday();
  else if (view === "goals") app.innerHTML = renderGoals();
  else if (view === "progress") app.innerHTML = renderProgress();
  else if (view === "care") app.innerHTML = renderCare();
  else app.innerHTML = renderYou();
}

function renderHeatmap() {
  const months = recentHeatmapMonths(state, today(), 3);
  return `
    <h2>Days you showed up</h2>
    <p class="small">A calendar of logged days, adapted from HabitFlow. Darker squares are fuller days. One missed day can still be covered by a streak-saver.</p>
    <section class="card">
      ${months.map((month) => `
        <p class="heatmap-label">${escapeHtml(month.label)}</p>
        <div class="heatmap">
          ${Array.from({ length: month.firstDow }, () => `<span class="heat-blank"></span>`).join("")}
          ${month.days.map((day) => `<span class="heat-day heat-${heatmapLevel(day.pct)}" title="${escapeHtml(day.date)}">${day.d}</span>`).join("")}
        </div>
      `).join("")}
    </section>
  `;
}

function safetyBlocks(current, signals) {
  const chest = current.chestPain || signals?.chestPain;
  const low = (current.mood !== null && current.mood <= 2) || (signals?.mood && signals.mood <= 2);
  const sugar = current.shaky || current.dizzy || signals?.shaky || signals?.dizzy;
  const digestion = current.digestive || signals?.digestive;
  return `
    ${chest ? `<section class="safety" id="safety-chest"><strong>Chest pain</strong><p>${escapeHtml(SAFETY.chest)}</p></section>` : ""}
    ${low ? `<section class="safety" id="safety-mood"><strong>Low mood</strong><p>${escapeHtml(SAFETY.lowMood)}</p></section>` : ""}
    ${sugar ? `<section class="notice"><strong>Shaky or dizzy</strong><p>${escapeHtml(SAFETY.sugarLow)}</p></section>` : ""}
    ${digestion ? `<section class="notice"><strong>Digestion</strong><p>${escapeHtml(SAFETY.digestion)}</p></section>` : ""}
  `;
}

function renderToday() {
  ensurePlan();
  const key = today();
  const current = day();
  const journey = computeJourney(state, key);
  const plan = current.plan;
  const next = nextMentorStep(state, key);
  const protein = proteinForDay(current);
  const target = proteinTarget(state);
  const hour = new Date().getHours();
  const evening = hour >= 17;

  return `
    <section class="notice">
      <p><strong>${evening ? "Evening check-in" : "Today’s mentor plan"}</strong></p>
      <p>${escapeHtml(mentorMessage(state, key))}</p>
      <p>Next small step: ${escapeHtml(next.title)}</p>
    </section>
    ${safetyBlocks(current)}
    <p class="small">${escapeHtml(SAFETY.doctor)} ${escapeHtml(SAFETY.medicines)}</p>

    <section class="card">
      <div class="stats">
        <div class="stat"><span class="small">Level</span><strong>${escapeHtml(journey.level.current.name)}</strong></div>
        <div class="stat"><span class="small">XP</span><strong>${journey.xp}</strong></div>
        <div class="stat"><span class="small">Day streak</span><strong>${journey.streak}</strong></div>
        <div class="stat"><span class="small">Streak-savers</span><strong>${journey.savers}</strong></div>
      </div>
      <div class="bar" aria-hidden="true"><span style="width:${Math.round(journey.level.progress * 100)}%"></span></div>
    </section>

    <h2>One small step in each area</h2>
    <section class="card">
      ${plan.map((step) => {
        const done = stepDone(current, step.id);
        return `<div class="step">
          <strong>${done ? "Done: " : ""}${escapeHtml(step.area)}</strong>
          <p>${escapeHtml(step.title)}</p>
          <p class="small">${escapeHtml(step.why)}</p>
          ${step.guide ? `<p><a href="${escapeHtml(step.guide.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(step.guide.title)}</a></p>` : ""}
        </div>`;
      }).join("")}
    </section>

    <h2>Protein today</h2>
    <section class="card" id="protein-card">
      <p><strong>${protein} g</strong> of an estimated ${target} g target</p>
      <div class="bar"><span style="width:${Math.min(100, Math.round((protein / target) * 100))}%"></span></div>
      <p class="small">${escapeHtml(PROTEIN_TARGET.label)}. Gentle strength this week: ${strengthCountThisWeek(state, key)} of 2 to 3.</p>
      <button type="button" data-action="strength">${current.strength ? "Strength logged" : "Log gentle strength"}</button>
    </section>

    <h2>Gentle practice</h2>
    <section class="card">
      <p>Chair or bed yoga, calming sounds, breathing, or a short journal note.</p>
      <div class="stack">
        <button type="button" data-open="yoga">Gentle yoga</button>
        <button type="button" data-open="calm">Calm and breathing</button>
        <button type="button" data-open="journal">Journal</button>
      </div>
    </section>

    <h2>Mood</h2>
    <section class="card">
      <div class="chips">
        ${[
          [1, "Very low"],
          [2, "Low"],
          [3, "Okay"],
          [4, "Good"],
          [5, "Steady"],
        ].map(([value, label]) => `<button type="button" class="chip" data-mood="${value}" aria-pressed="${current.mood === value}">${label}</button>`).join("")}
      </div>
    </section>

    <h2>Say or type what you did and how you felt</h2>
    <section class="card">
      <label for="voice-log">Your note</label>
      <textarea id="voice-log" placeholder="Example: ate dal and curd, walked after lunch, felt lonely, prayed">${escapeHtml(draftText)}</textarea>
      <div class="row" style="margin-top:8px">
        <button type="button" class="primary" data-action="parse">See what I understood</button>
        <button type="button" data-action="mic">${speechSupported() ? "Use microphone" : "Keyboard voice typing"}</button>
      </div>
      <p class="small">Phone voice typing works in this box. The note stays on this phone.</p>
      <button type="button" data-action="chest">I have chest pain</button>
      ${notice ? `<p class="notice">${escapeHtml(notice)}</p>` : ""}
    </section>
    ${pending ? renderPending() : ""}

    <h2>Calories, estimates only</h2>
    <section class="card">
      <p>Eaten ${intakeKcal(current)} · Burned ${burnedKcal(current)} · Net ${intakeKcal(current) - burnedKcal(current)}</p>
      <p class="small">Guide ${state.profile.intakeGuideKcal} kcal. Estimates only. No food is banned.</p>
    </section>
  `;
}

function renderPending() {
  const unknown = unmatchedClauses(pending.parsed);
  const signals = pending.parsed.signals || {};
  return `
    ${safetyBlocks(day(), signals)}
    <section class="card" id="confirm-card">
      <h2>Please check this</h2>
      <p class="small">Correct anything before saving.</p>
      ${pending.items.map((item, index) => `
        <div class="item">
          <label>Understood as</label>
          <input data-pending="${index}" data-field="label" value="${escapeHtml(item.label)}" />
          <label>Category</label>
          <input data-pending="${index}" data-field="category" value="${escapeHtml(item.category)}" />
          <label>Amount</label>
          <input data-pending="${index}" data-field="quantity" type="number" step="0.5" value="${item.quantity ?? item.minutes ?? 1}" />
          <label>Protein estimate, g</label>
          <input data-pending="${index}" data-field="protein" type="number" value="${item.protein ?? 0}" />
          <label>Calories estimate</label>
          <input data-pending="${index}" data-field="kcal" type="number" value="${item.kcal ?? 0}" />
          <button type="button" data-remove="${index}">Remove</button>
        </div>`).join("")}
      ${signals.sugar ? `<p>Sugar reading understood: ${signals.sugar}</p>` : ""}
      ${signals.mood ? `<p>Mood understood as ${signals.mood} of 5.</p>` : ""}
      ${signals.jumping ? `<p class="notice">${escapeHtml(SAFETY.knees)}</p>` : ""}
      ${unknown.length ? `<p class="small">Not sorted yet: ${escapeHtml(unknown.join(" · "))}</p>` : ""}
      <div class="row">
        <button type="button" class="primary" data-action="confirm">Confirm and save</button>
        <button type="button" data-action="cancel">Cancel</button>
      </div>
    </section>
  `;
}

function renderGoals() {
  const current = day();
  const target = proteinTarget(state);
  const latest = latestWeight(state);
  const progress = weightProgress(latest?.kg ?? START_WEIGHT_KG);
  return `
    <h2>Goals, in priority order</h2>
    ${MENTOR_AREAS.map((area) => `<section class="card"><strong>${area.priority}. ${escapeHtml(area.title)}</strong><p>${escapeHtml(area.aim)}</p></section>`).join("")}

    <h2>Protein target</h2>
    <section class="card">
      <p>Today: ${proteinForDay(current)} g</p>
      <label for="protein-target">Estimated daily protein, grams</label>
      <input id="protein-target" type="number" min="40" max="180" value="${target}" />
      <button type="button" data-action="save-protein" style="margin-top:8px">Save protein target</button>
      <p class="small">${escapeHtml(PROTEIN_TARGET.summary)}</p>
      <p class="small">${escapeHtml(PROTEIN_TARGET.caution)}</p>
      ${current.foods.map((food) => `<div class="habit"><span>${escapeHtml(food.name)} · ${food.quantity} ${escapeHtml(food.unit)}</span><strong>${food.protein || 0} g</strong></div>`).join("") || "<p class=\"small\">No food logged yet today.</p>"}
    </section>

    <h2>Blood sugar notes</h2>
    <section class="card">
      <p class="small">${escapeHtml(SAFETY.medicines)}</p>
      <label for="sugar">Optional sugar reading</label>
      <input id="sugar" type="number" min="40" max="500" />
      <button type="button" data-action="save-sugar" style="margin-top:8px">Save reading</button>
      <p>${current.sugarReadings.length ? current.sugarReadings.join(", ") : "No reading today."}</p>
      <button type="button" data-action="walk-meal">${current.walkAfterMeal ? "Walk after meal logged" : "Log a walk after a meal"}</button>
    </section>

    <h2>Career</h2>
    <section class="card">
      <p><strong>${escapeHtml(CAREER_GOAL.title)}</strong> by ${escapeHtml(CAREER_GOAL.by)}</p>
      <p class="small">${escapeHtml(CAREER_GOAL.note)}</p>
      <label for="career-step">Today’s career step</label>
      <input id="career-step" maxlength="160" value="${escapeHtml(current.careerNote)}" />
      <button type="button" data-action="save-career" style="margin-top:8px">Save career step</button>
      ${(state.careerSteps || []).slice(-5).reverse().map((step) => `<p class="small">${escapeHtml(step.date)}: ${escapeHtml(step.text)}</p>`).join("")}
    </section>

    <h2>Weight</h2>
    <section class="card">
      <p>Start ${START_WEIGHT_KG} kg. Goal ${GOAL_WEIGHT_KG} kg. No date.</p>
      <p>Latest: ${latest ? `${latest.kg} kg` : "not logged yet"}</p>
      <div class="bar"><span style="width:${Math.round(progress.percent)}%"></span></div>
      <label for="weight-kg">Weight in kg</label>
      <input id="weight-kg" type="number" min="35" max="180" step="0.1" value="${latest?.kg ?? START_WEIGHT_KG}" />
      <button type="button" class="primary" data-action="save-weight" style="margin-top:8px">Save weight</button>
    </section>
  `;
}

function renderProgress() {
  const key = today();
  const review = weeklyMentorReview(state, key);
  const areas = areaWeekScores(state, key);
  const journey = computeJourney(state, key);
  return `
    <h2>Weekly review</h2>
    <section class="card">
      <p><strong>Improving</strong></p>
      ${review.improving.map((line) => `<p>${escapeHtml(line)}</p>`).join("")}
      <p><strong>Focus next</strong></p>
      ${review.focus.map((line) => `<p>${escapeHtml(line)}</p>`).join("")}
    </section>
    <h2>Better me over the last week</h2>
    <p class="small">Days with a useful step, compared with the week before.</p>
    ${areas.map((area) => `<section class="card">
      <strong>${area.priority}. ${escapeHtml(area.title)}</strong>
      <p>${area.now}% this week · ${area.before}% the week before · ${area.change >= 0 ? "+" : ""}${area.change}</p>
      <div class="bar"><span style="width:${area.now}%"></span></div>
    </section>`).join("")}
    <h2>Streaks</h2>
    <section class="card">
      <p>Day streak ${journey.streak}. Best ${journey.best}. Streak-savers ${journey.savers}.</p>
      <p>Protein streak ${categoryStreak(state, "food", key)}. Movement streak ${categoryStreak(state, "movement", key)}. Mind streak ${categoryStreak(state, "meditation", key)}.</p>
      <p>Today ${pointsForDay(state.days?.[key])} XP.</p>
      <p class="small">A streak-saver can cover a missed day, so one gap does not wipe the streak. You start with a saver, and another is earned every 7 streak days, up to 3.</p>
    </section>
    ${renderHeatmap()}
  `;
}

function renderCare() {
  if (practice.panel === "yoga") return renderYoga();
  if (practice.panel === "calm") return renderCalm();
  if (practice.panel === "journal") return renderJournal(state, today());
  const groups = [...new Set(RESOURCES.map((item) => item.group))];
  return `
    ${renderCarePracticeLinks()}
    <h2>Checkup prep</h2>
    <section class="card">
      <p class="small">A simple list for regular doctor visits. You do not need frequent checkups for this app. Edit the list to match what you want to discuss.</p>
      ${(state.checkups || []).map((item, index) => `<label class="check-row">
        <input type="checkbox" data-checkup="${index}" ${item.done ? "checked" : ""} />
        <span>${escapeHtml(item.title)}</span>
      </label>`).join("")}
      <label for="checkup-new">Add a topic</label>
      <input id="checkup-new" maxlength="120" />
      <button type="button" data-action="add-checkup" style="margin-top:8px">Add topic</button>
    </section>
    <h2>Notes for the doctor</h2>
    <section class="card">
      <textarea id="doctor-notes">${escapeHtml(state.doctorNotes || "")}</textarea>
      <button type="button" data-action="save-notes" style="margin-top:8px">Save notes</button>
    </section>
    <h2>Safety notes</h2>
    <section class="card">
      <p>${escapeHtml(SAFETY.chest)}</p>
      <p>${escapeHtml(SAFETY.digestion)}</p>
      <p>${escapeHtml(SAFETY.medicines)}</p>
      <p>${escapeHtml(SAFETY.hair)}</p>
      <p>${escapeHtml(SAFETY.knees)}</p>
      <p class="small">${escapeHtml(SAFETY.doctor)}</p>
    </section>
    <h2>Free guides</h2>
    <p class="small">General routines, not treatment. Stop if something hurts. Links open only if you tap them.</p>
    ${groups.map((group) => `<section class="card"><h3>${escapeHtml(group)}</h3>
      ${RESOURCES.filter((item) => item.group === group).map((item) => `<div class="item">
        <a href="${item.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>
        <div class="small">${escapeHtml(item.source)}. ${escapeHtml(item.why)}</div>
      </div>`).join("")}
    </section>`).join("")}
  `;
}

function renderYou() {
  const journey = computeJourney(state, today());
  const badges = badgesFor(state, today());
  return `
    <h2>Your progress</h2>
    <section class="card">
      <p>Level: ${escapeHtml(journey.level.current.name)}</p>
      <p>XP: ${journey.xp}</p>
      <p>Best day streak: ${journey.best}</p>
      <div class="bar"><span style="width:${Math.round(journey.level.progress * 100)}%"></span></div>
    </section>
    <h2>Protein notes</h2>
    <section class="card">
      <p>${escapeHtml(PROTEIN_TARGET.summary)}</p>
      ${PROTEIN_TARGET.sources.map((source) => `<p class="small">${escapeHtml(source)}</p>`).join("")}
      <p class="small">${escapeHtml(PROTEIN_TARGET.caution)}</p>
    </section>
    <h2>Badges</h2>
    <section class="card">
      ${badges.map((badge) => `<div class="habit"><div><strong>${badge.earned ? "Earned: " : ""}${escapeHtml(badge.title)}</strong><div class="small">${escapeHtml(badge.detail)}</div></div></div>`).join("")}
    </section>
    <h2>Your rewards</h2>
    <section class="card">
      <label for="reward-title">Reward for a milestone</label>
      <input id="reward-title" maxlength="80" placeholder="Example: a favourite book" />
      <button type="button" data-action="add-reward" style="margin-top:8px">Save reward</button>
      ${(state.rewards || []).map((reward) => `<p>${escapeHtml(reward.title)}</p>`).join("")}
    </section>
    <h2>Backup</h2>
    <section class="card">
      <p class="small">Your log and private notes stay on this phone. Export a backup before clearing browser data. Older Day by Day backups can still be imported.</p>
      <button type="button" data-action="export">Export backup</button>
      <label for="import-file" style="margin-top:8px">Import backup</label>
      <input id="import-file" type="file" accept="application/json" />
    </section>
    ${renderCredits()}
  `;
}

function readPendingFromDom() {
  if (!pending) return;
  pending.items.forEach((item, index) => {
    const label = document.querySelector(`[data-pending="${index}"][data-field="label"]`);
    const category = document.querySelector(`[data-pending="${index}"][data-field="category"]`);
    const quantity = document.querySelector(`[data-pending="${index}"][data-field="quantity"]`);
    const protein = document.querySelector(`[data-pending="${index}"][data-field="protein"]`);
    const kcal = document.querySelector(`[data-pending="${index}"][data-field="kcal"]`);
    if (label) item.label = label.value;
    if (category) item.category = category.value.trim();
    if (quantity) {
      const value = Number(quantity.value);
      if (item.category === "movement" || item.category === "mobility") item.minutes = value;
      else item.quantity = value;
    }
    if (protein) item.protein = Number(protein.value) || 0;
    if (kcal) item.kcal = Number(kcal.value) || 0;
  });
}

function startMic() {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) {
    notice = "This browser cannot open the microphone here. Use the voice typing key on your phone keyboard.";
    render();
    return;
  }
  const recognition = new Speech();
  recognition.lang = "en-IN";
  recognition.onresult = (event) => {
    const said = event.results[0][0].transcript;
    draftText = draftText ? `${draftText} ${said}` : said;
    notice = "Voice added. Check the note, then tap See what I understood.";
    render();
  };
  recognition.onerror = () => {
    notice = "The microphone did not catch that. You can type, or use keyboard voice typing.";
    render();
  };
  recognition.start();
}

app.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const current = day();

  if (button.dataset.open) {
    view = "care";
    practice.panel = button.dataset.open;
    render();
    return;
  }
  if (button.dataset.panel) {
    if (button.dataset.panel === "care") {
      stopPractice();
      practice.panel = null;
      practice.yoga = null;
      practice.breath = null;
    } else {
      practice.panel = button.dataset.panel;
    }
    view = "care";
    render();
    return;
  }
  if (button.dataset.startYoga) {
    startYoga(button.dataset.startYoga, render);
    render();
    return;
  }
  if (button.dataset.sound) {
    toggleSound(button.dataset.sound).then(() => render());
    return;
  }
  if (handlePracticeAction(button.dataset.action, { render, persist, state, today, day })) {
    return;
  }
  if (button.dataset.action === "save-gratitude") {
    state.journal = addGratitude(state.journal, today(), {
      entries: [
        document.getElementById("gratitude-1")?.value,
        document.getElementById("gratitude-2")?.value,
        document.getElementById("gratitude-3")?.value,
      ],
      whyGrateful: document.getElementById("why-grateful")?.value,
      savoring: document.getElementById("savoring")?.value,
    });
    current.journal = true;
    current.kindness = true;
    persist();
    notice = "Gratitude saved on this phone.";
    render();
    return;
  }
  if (button.dataset.action === "save-thought") {
    state.journal = addThoughtRecord(state.journal, today(), {
      situation: document.getElementById("thought-situation")?.value,
      feeling: document.getElementById("thought-feeling")?.value,
      automaticThought: document.getElementById("thought-auto")?.value,
      kinderResponse: document.getElementById("thought-kind")?.value,
    });
    current.journal = true;
    persist();
    render();
    return;
  }

  if (button.dataset.action === "parse") {
    draftText = document.getElementById("voice-log")?.value || "";
    const parsed = parseLog(draftText);
    pending = { parsed, items: parsed.items.map((item) => ({ ...item })) };
    notice = parsed.items.length || parsed.signals?.chestPain || parsed.signals?.mood ? "" : "I could not sort that yet. Try naming the food, feeling, or step.";
    render();
    return;
  }
  if (button.dataset.action === "mic") {
    draftText = document.getElementById("voice-log")?.value || draftText;
    startMic();
    return;
  }
  if (button.dataset.action === "confirm" && pending) {
    readPendingFromDom();
    let nextDay = applyParsedItems(current, pending.items);
    nextDay = applySignals(nextDay, pending.parsed.signals, pending.parsed.text);
    nextDay.notes = [...(nextDay.notes || []), pending.parsed.text].slice(-20);
    nextDay.plan = current.plan;
    state.days[today()] = nextDay;
    if (nextDay.career) {
      state.careerSteps = [...(state.careerSteps || []), { id: `career-${Date.now()}`, date: today(), text: nextDay.careerNote || pending.parsed.text }].slice(-40);
    }
    pending = null;
    draftText = "";
    notice = `Saved. Next small step: ${nextMentorStep(state, today()).title}`;
    persist();
    render();
    return;
  }
  if (button.dataset.action === "cancel") {
    pending = null;
    render();
    return;
  }
  if (button.dataset.remove) {
    readPendingFromDom();
    pending.items.splice(Number(button.dataset.remove), 1);
    render();
    return;
  }
  if (button.dataset.mood) {
    current.mood = Number(button.dataset.mood);
    persist();
    render();
    return;
  }
  if (button.dataset.action === "chest") {
    current.chestPain = true;
    persist();
    render();
    window.scrollTo(0, 0);
    return;
  }
  if (button.dataset.action === "strength") {
    current.strength = true;
    if (current.movementMinutes < 10) current.movementMinutes += 10;
    persist();
    render();
    return;
  }
  if (button.dataset.action === "save-protein") {
    const value = Number(document.getElementById("protein-target").value);
    if (value >= 40 && value <= 180) state.profile.proteinTargetG = Math.round(value);
    persist();
    render();
    return;
  }
  if (button.dataset.action === "save-sugar") {
    const value = Number(document.getElementById("sugar").value);
    if (value >= 40 && value <= 500) current.sugarReadings.push(Math.round(value));
    persist();
    render();
    return;
  }
  if (button.dataset.action === "walk-meal") {
    current.walkAfterMeal = true;
    if (current.movementMinutes < 10) current.movementMinutes += 10;
    persist();
    render();
    return;
  }
  if (button.dataset.action === "save-career") {
    const text = document.getElementById("career-step").value.trim();
    if (text) {
      current.career = true;
      current.careerNote = text;
      state.careerSteps = [...(state.careerSteps || []), { id: `career-${Date.now()}`, date: today(), text }].slice(-40);
    }
    persist();
    render();
    return;
  }
  if (button.dataset.action === "save-weight") {
    const kg = Number(document.getElementById("weight-kg").value);
    if (Number.isFinite(kg) && kg >= 35 && kg <= 180) Object.assign(state, upsertWeight(state, today(), kg));
    persist();
    render();
    return;
  }
  if (button.dataset.action === "add-checkup") {
    const title = document.getElementById("checkup-new").value.trim();
    if (title) state.checkups = [...(state.checkups || []), { id: `checkup-${Date.now()}`, title, done: false }];
    persist();
    render();
    return;
  }
  if (button.dataset.action === "save-notes") {
    state.doctorNotes = document.getElementById("doctor-notes").value || "";
    persist();
    render();
    return;
  }
  if (button.dataset.action === "add-reward") {
    const title = document.getElementById("reward-title").value.trim();
    if (title) state.rewards = [...(state.rewards || []), { id: `reward-${Date.now()}`, milestone: "personal", title }];
    persist();
    render();
    return;
  }
  if (button.dataset.action === "export") {
    const blob = new Blob([JSON.stringify(exportPayload(state, today()), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `day-by-day-backup-${today()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }
});

app.addEventListener("change", async (event) => {
  if (event.target.dataset.checkup) {
    const index = Number(event.target.dataset.checkup);
    if (state.checkups?.[index]) state.checkups[index].done = event.target.checked;
    persist();
    return;
  }
  if (event.target.id !== "import-file") return;
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const imported = parseImport(await file.text());
    Object.assign(state, imported);
    persist();
    notice = "Backup imported.";
    view = "today";
    render();
  } catch (error) {
    notice = error.message || "Import failed.";
    render();
  }
});

document.querySelector(".nav").addEventListener("click", (event) => {
  const button = event.target.closest("[data-view]");
  if (!button) return;
  if (button.dataset.view !== "care") {
    stopPractice();
    practice.panel = null;
    practice.yoga = null;
    practice.breath = null;
  }
  view = button.dataset.view;
  render();
});

app.addEventListener("input", (event) => {
  if (event.target.id === "voice-log") draftText = event.target.value;
});

app.addEventListener("change", (event) => {
  if (event.target.id === "breath-technique") {
    practice.techniqueId = event.target.value;
    stopBreathing();
    render();
  }
});

persist();
render();
