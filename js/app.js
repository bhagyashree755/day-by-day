import {
  CATEGORIES,
  addDays,
  applyParsedItems,
  applyQuestBonus,
  areaScores,
  badgesFor,
  burnedKcal,
  categoryDone,
  categoryStreak,
  computeJourney,
  emptyDay,
  ensureDay,
  exportPayload,
  formatLongDate,
  intakeKcal,
  latestWeight,
  loadState,
  motivation,
  parseImport,
  pointsForDay,
  questsForDay,
  saveState,
  todayKey,
  upsertWeight,
  weeklyRecap,
  weightProgress,
  START_WEIGHT_KG,
  GOAL_WEIGHT_KG,
} from "./engine.js";
import { CATEGORY_LABELS, parseLog, unmatchedClauses } from "./parser.js";
import { RESOURCES, SUGGESTIONS } from "./resources.js";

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

function persist() {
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

function day() {
  return ensureDay(state, today());
}

function speechSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function render() {
  const key = today();
  dateLine.textContent = formatLongDate(key);
  document.querySelectorAll(".nav-btn").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === view);
  });
  if (view === "today") app.innerHTML = renderToday();
  else if (view === "week") app.innerHTML = renderProgress();
  else if (view === "guides") app.innerHTML = renderGuides();
  else if (view === "weight") app.innerHTML = renderWeight();
  else app.innerHTML = renderYou();
}

function renderToday() {
  const key = today();
  const journey = computeJourney(state, key);
  const motive = motivation(state, key);
  const quests = questsForDay(state, key);
  const current = day();
  const intake = intakeKcal(current);
  const burned = burnedKcal(current);
  const guide = state.profile.intakeGuideKcal;
  const hour = new Date().getHours();
  const suggestion = hour < 10 ? SUGGESTIONS.bed : SUGGESTIONS.chair;
  const level = journey.level;

  return `
    <section class="notice">
      <p><strong>Today</strong></p>
      <p>${escapeHtml(motive.message)}</p>
      <p>Next: ${escapeHtml(motive.nextAction)}</p>
    </section>

    <section class="card">
      <div class="stats">
        <div class="stat"><span class="small">Level</span><strong>${escapeHtml(level.current.name)}</strong></div>
        <div class="stat"><span class="small">XP</span><strong>${journey.xp}</strong></div>
        <div class="stat"><span class="small">Day streak</span><strong>${journey.streak}</strong></div>
        <div class="stat"><span class="small">Streak-savers</span><strong>${journey.savers}</strong></div>
      </div>
      <p class="small">Today ${journey.todayPoints} XP. ${level.next ? `${level.next.min - journey.xp} XP to ${escapeHtml(level.next.name)}.` : "Highest level reached."}</p>
      <div class="bar" aria-hidden="true"><span style="width:${Math.round(level.progress * 100)}%"></span></div>
    </section>

    <h2>Daily quests</h2>
    <section class="card">
      ${quests
        .map(
          (quest) => `
        <div class="habit">
          <div>
            <strong>${quest.done ? "Done: " : ""}${escapeHtml(quest.title)}</strong>
            <div class="small">${escapeHtml(quest.detail)} · +10 XP</div>
          </div>
        </div>`,
        )
        .join("")}
    </section>

    <h2>Say or type what you did</h2>
    <section class="card">
      <label for="voice-log">Your sentence</label>
      <textarea id="voice-log" placeholder="Example: walked 20 minutes, ate two rotis and dal, drank 3 glasses of water, did skincare">${escapeHtml(draftText)}</textarea>
      <div class="row" style="margin-top:8px">
        <button type="button" class="primary" data-action="parse">See what I understood</button>
        <button type="button" data-action="mic">${speechSupported() ? "Use microphone" : "Keyboard voice typing"}</button>
      </div>
      <p class="small">Voice-to-text on your phone keyboard works in this box. The microphone button is optional and stays on this device.</p>
      ${notice ? `<p class="notice">${escapeHtml(notice)}</p>` : ""}
    </section>

    ${pending ? renderPending() : ""}

    <h2>Calories, estimates only</h2>
    <section class="card">
      <div class="stats">
        <div class="stat"><span class="small">Eaten</span><strong>${intake}</strong></div>
        <div class="stat"><span class="small">Burned</span><strong>${burned}</strong></div>
        <div class="stat"><span class="small">Net</span><strong>${intake - burned}</strong></div>
        <div class="stat"><span class="small">Guide</span><strong>${guide}</strong></div>
      </div>
      <p class="small">These numbers are estimates. The guide is a steady starting point you can change on the You screen. It is not a crash-diet target. No food is banned.</p>
      ${renderFoodEditor(current)}
    </section>

    <h2>Quick taps</h2>
    <section class="card">
      ${CATEGORIES.map((category) => {
        const done = categoryDone(current, category);
        const streak = categoryStreak(state, category, key);
        return `<div class="habit">
          <div>
            <strong>${escapeHtml(CATEGORY_LABELS[category])}</strong>
            <div class="small">Streak ${streak}${done ? " · logged today" : ""}</div>
          </div>
          <button type="button" class="chip" data-toggle="${category}" aria-pressed="${done}">${done ? "Logged" : "Log"}</button>
        </div>`;
      }).join("")}
      <label for="water">Water glasses</label>
      <input id="water" type="number" min="0" max="20" step="1" value="${current.water}" />
      <label for="sleep" style="margin-top:8px">Sleep hours</label>
      <input id="sleep" type="number" min="0" max="16" step="0.5" value="${current.sleepHours ?? ""}" />
      <label for="minutes" style="margin-top:8px">Movement minutes</label>
      <input id="minutes" type="number" min="0" max="300" step="1" value="${current.movementMinutes}" />
      <label for="reflection" style="margin-top:8px">Short reflection</label>
      <textarea id="reflection">${escapeHtml(current.reflection)}</textarea>
      <button type="button" data-action="save-fields" style="margin-top:8px">Save these numbers</button>
    </section>

    <section class="card">
      <p>${escapeHtml(suggestion.text)}</p>
      <p><a href="${suggestion.url}" target="_blank" rel="noopener noreferrer">Open the free routine</a></p>
      <button type="button" data-action="routine">${current.routineDone ? "Routine logged" : "I finished this routine"}</button>
    </section>
  `;
}

function renderPending() {
  const unknown = unmatchedClauses(pending.parsed);
  return `
    <section class="card" id="confirm-card">
      <h2>Please check this</h2>
      <p class="small">Change a category, quantity, or calorie estimate before saving.</p>
      ${pending.items
        .map(
          (item, index) => `
        <div class="item">
          <label>Understood as</label>
          <input data-pending="${index}" data-field="label" value="${escapeHtml(item.label)}" />
          <label>Category</label>
          <select data-pending="${index}" data-field="category">
            ${CATEGORIES.map((category) => `<option value="${category}" ${item.category === category ? "selected" : ""}>${escapeHtml(CATEGORY_LABELS[category])}</option>`).join("")}
          </select>
          <label>Amount</label>
          <input data-pending="${index}" data-field="quantity" type="number" step="0.5" value="${item.quantity ?? item.minutes ?? 1}" />
          <label>Calories estimate</label>
          <input data-pending="${index}" data-field="kcal" type="number" step="1" value="${item.kcal ?? 0}" />
          <button type="button" data-remove="${index}">Remove</button>
        </div>`,
        )
        .join("")}
      ${unknown.length ? `<p class="small">Not sorted yet: ${escapeHtml(unknown.join(" · "))}. You can add it with quick taps after saving.</p>` : ""}
      <div class="row">
        <button type="button" class="primary" data-action="confirm">Confirm and save</button>
        <button type="button" data-action="cancel">Cancel</button>
      </div>
    </section>
  `;
}

function renderFoodEditor(current) {
  if (!current.foods.length && !current.activities.length) return `<p class="small">No food or activity logged yet today.</p>`;
  return `
    ${current.foods
      .map(
        (food, index) => `<div class="item">
        <strong>${escapeHtml(food.name)}</strong> · ${food.quantity} ${escapeHtml(food.unit)}
        <label>Edit calories</label>
        <input data-food="${index}" type="number" value="${food.kcal}" />
      </div>`,
      )
      .join("")}
    ${current.activities
      .map(
        (activity, index) => `<div class="item">
        <strong>${escapeHtml(activity.name)}</strong> · ${activity.minutes} min
        <label>Edit calories burned</label>
        <input data-activity="${index}" type="number" value="${activity.kcal}" />
      </div>`,
      )
      .join("")}
    <button type="button" data-action="save-cals">Save calorie edits</button>
  `;
}

function renderProgress() {
  const key = today();
  const recap = weeklyRecap(state, key);
  const areas = areaScores(state, key);
  const keys = Array.from({ length: 7 }, (_, i) => addDays(key, -6 + i));
  const max = Math.max(20, ...keys.map((item) => pointsForDay(state.days?.[item])));
  const bars = keys
    .map((item, index) => {
      const value = pointsForDay(state.days?.[item]);
      const height = Math.round((value / max) * 120);
      const x = 16 + index * 42;
      return `<rect x="${x}" y="${140 - height}" width="28" height="${height}" fill="#111"></rect>
        <text x="${x + 14}" y="156" text-anchor="middle" font-size="11">${item.slice(8)}</text>`;
    })
    .join("");

  return `
    <h2>Weekly recap</h2>
    <section class="card">
      ${recap.wins.map((win) => `<p>${escapeHtml(win)}</p>`).join("")}
    </section>
    <h2>XP this week</h2>
    <svg class="chart" viewBox="0 0 320 170" role="img" aria-label="XP for the last 7 days">${bars}</svg>
    <h2>Better me</h2>
    <p class="small">Share of care logged in the last 7 days, compared with the 7 days before.</p>
    ${areas
      .map(
        (area) => `<section class="card">
        <strong>${escapeHtml(area.label)}</strong>
        <p>${area.now}% this week · ${area.before}% the week before · ${area.change >= 0 ? "+" : ""}${area.change}</p>
        <div class="bar"><span style="width:${area.now}%"></span></div>
      </section>`,
      )
      .join("")}
    <h2>Habit streaks</h2>
    <section class="card">
      ${CATEGORIES.map((category) => `<div class="habit"><span>${escapeHtml(CATEGORY_LABELS[category])}</span><strong>${categoryStreak(state, category, key)}</strong></div>`).join("")}
    </section>
    <h2>Calorie history</h2>
    <section class="card">
      ${keys
        .map((item) => {
          const logged = state.days?.[item];
          return `<div class="habit"><span>${item}</span><span>${intakeKcal(logged)} eaten · ${burnedKcal(logged)} burned</span></div>`;
        })
        .join("")}
      <p class="small">Estimates only.</p>
    </section>
  `;
}

function renderGuides() {
  const groups = [...new Set(RESOURCES.map((item) => item.group))];
  return `
    <h2>Free guides</h2>
    <p class="small">These are general routines, not treatment. If you have pain, an injury, or a medical condition, check with a doctor before trying them. Stop if something hurts.</p>
    ${groups
      .map(
        (group) => `<section class="card"><h3>${escapeHtml(group)}</h3>
        ${RESOURCES.filter((item) => item.group === group)
          .map(
            (item) => `<div class="item">
              <a href="${item.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>
              <div class="small">${escapeHtml(item.source)}. ${escapeHtml(item.why)}</div>
            </div>`,
          )
          .join("")}
      </section>`,
      )
      .join("")}
  `;
}

function renderWeight() {
  const latest = latestWeight(state);
  const progress = weightProgress(latest?.kg ?? START_WEIGHT_KG);
  const points = [...(state.weights || [])];
  const chart = weightChart(points);
  return `
    <h2>Weight</h2>
    <section class="card">
      <p>Start ${START_WEIGHT_KG} kg. Goal ${GOAL_WEIGHT_KG} kg. No date.</p>
      <p>Latest: ${latest ? `${latest.kg} kg on ${latest.date}` : "not logged yet"}</p>
      <div class="bar"><span style="width:${Math.round(progress.percent)}%"></span></div>
      <p class="small">${Math.round(progress.percent)}% of the way from 68 kg toward 55 kg. Weight can wobble. Steady is the aim.</p>
    </section>
    <section class="card">
      <label for="weight-kg">Weight in kg</label>
      <input id="weight-kg" type="number" min="35" max="180" step="0.1" value="${latest?.kg ?? START_WEIGHT_KG}" />
      <button type="button" class="primary" data-action="save-weight" style="margin-top:8px">Save weight</button>
    </section>
    ${chart}
    <section class="card">
      ${
        points.length
          ? points
              .slice()
              .reverse()
              .map((entry) => `<div class="habit"><span>${entry.date}</span><strong>${entry.kg} kg</strong></div>`)
              .join("")
          : "<p>No weight entries yet.</p>"
      }
    </section>
  `;
}

function weightChart(points) {
  if (!points.length) return `<p class="small">Log a weight to see the line from 68 kg toward 55 kg.</p>`;
  const values = [START_WEIGHT_KG, GOAL_WEIGHT_KG, ...points.map((point) => point.kg)];
  const min = Math.min(...values) - 1;
  const max = Math.max(...values) + 1;
  const coords = points.map((point, index) => {
    const x = points.length === 1 ? 160 : 20 + (index * 280) / (points.length - 1);
    const y = 20 + ((max - point.kg) / (max - min)) * 110;
    return { x, y, kg: point.kg };
  });
  const goalY = 20 + ((max - GOAL_WEIGHT_KG) / (max - min)) * 110;
  const startY = 20 + ((max - START_WEIGHT_KG) / (max - min)) * 110;
  return `<svg class="chart" viewBox="0 0 320 160" role="img" aria-label="Weight from 68 kg toward 55 kg">
    <line x1="16" y1="${startY}" x2="304" y2="${startY}" stroke="#888"></line>
    <line x1="16" y1="${goalY}" x2="304" y2="${goalY}" stroke="#111" stroke-dasharray="4 4"></line>
    <polyline fill="none" stroke="#111" stroke-width="2" points="${coords.map((point) => `${point.x},${point.y}`).join(" ")}"></polyline>
    ${coords.map((point) => `<circle cx="${point.x}" cy="${point.y}" r="4" fill="#111"></circle>`).join("")}
    <text x="18" y="14" font-size="11">Start 68 kg</text>
    <text x="18" y="154" font-size="11">Goal 55 kg</text>
  </svg>`;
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
      <p>Streak-savers held: ${journey.savers}</p>
      <div class="bar"><span style="width:${Math.round(journey.level.progress * 100)}%"></span></div>
    </section>
    <h2>Badges</h2>
    <section class="card">
      ${badges.map((badge) => `<div class="habit"><div><strong>${badge.earned ? "Earned: " : ""}${escapeHtml(badge.title)}</strong><div class="small">${escapeHtml(badge.detail)}</div></div></div>`).join("")}
    </section>
    <h2>Your rewards</h2>
    <section class="card">
      <p class="small">Optional. Set a reward for yourself when you reach a milestone.</p>
      <label for="reward-milestone">Milestone</label>
      <select id="reward-milestone">
        <option value="week">7-day streak</option>
        <option value="kg1">1 kg milestone</option>
        <option value="half">Halfway to 55 kg</option>
        <option value="goal">Reached 55 kg</option>
        <option value="level">Building level</option>
      </select>
      <label for="reward-title" style="margin-top:8px">Reward</label>
      <input id="reward-title" maxlength="80" placeholder="Example: a favourite book" />
      <button type="button" data-action="add-reward" style="margin-top:8px">Save reward</button>
      ${(state.rewards || []).map((reward) => `<p>${escapeHtml(reward.milestone)}: ${escapeHtml(reward.title)}</p>`).join("")}
    </section>
    <h2>Calorie guide</h2>
    <section class="card">
      <label for="guide">Daily intake guide, kcal</label>
      <input id="guide" type="number" min="1200" max="2800" step="50" value="${state.profile.intakeGuideKcal}" />
      <p class="small">Default 1700 is a moderate guide for a steady pace from 68 kg toward 55 kg. It is not medical advice and not a crash diet. Change it if you need to.</p>
      <button type="button" data-action="save-guide">Save guide</button>
    </section>
    <h2>Backup</h2>
    <section class="card">
      <p class="small">Your log stays on this phone. Export a backup before clearing browser data.</p>
      <button type="button" data-action="export">Export backup</button>
      <label for="import-file" style="margin-top:8px">Import backup</label>
      <input id="import-file" type="file" accept="application/json" />
    </section>
    <h2>How points work</h2>
    <section class="card small">
      <p>5 minutes of movement: 8 XP. 15 minutes: 12. 30 minutes: 16.</p>
      <p>Each home-style food: 6 XP, up to 3. Fruit or vegetables: 6.</p>
      <p>Water: 1 XP a glass, up to 8, plus 4 at 8 glasses.</p>
      <p>Sleep logged: 6, or 12 if 7 hours or more.</p>
      <p>Stretch 8, rest 6, skin 5, teeth 6, grooming 4, learning 8, meditation or prayer 8, journal or reading 8, reflection 6, connection 8, gratitude 6, outdoors 8, finished suggested routine 8.</p>
      <p>Each completed daily quest adds 10 XP once.</p>
      <p>A day counts if it earned any XP. You start with 1 streak-saver. Another is earned every 7 streak days, up to 3. A missed day uses a saver if you have one. If not, the streak rests. Points stay.</p>
    </section>
  `;
}

function readPendingFromDom() {
  if (!pending) return;
  pending.items.forEach((item, index) => {
    const label = document.querySelector(`[data-pending="${index}"][data-field="label"]`);
    const category = document.querySelector(`[data-pending="${index}"][data-field="category"]`);
    const quantity = document.querySelector(`[data-pending="${index}"][data-field="quantity"]`);
    const kcal = document.querySelector(`[data-pending="${index}"][data-field="kcal"]`);
    if (label) item.label = label.value;
    if (category) item.category = category.value;
    if (quantity) {
      const value = Number(quantity.value);
      if (item.category === "movement" || item.category === "mobility") item.minutes = value;
      else item.quantity = value;
    }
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
  recognition.interimResults = false;
  recognition.onresult = (event) => {
    const said = event.results[0][0].transcript;
    draftText = draftText ? `${draftText} ${said}` : said;
    notice = "Voice added. Check the sentence, then tap See what I understood.";
    render();
  };
  recognition.onerror = () => {
    notice = "The microphone did not catch that. You can type, or use keyboard voice typing.";
    render();
  };
  recognition.start();
  notice = "Listening…";
  render();
}

app.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const current = day();

  if (button.dataset.action === "parse") {
    draftText = document.getElementById("voice-log")?.value || "";
    const parsed = parseLog(draftText);
    pending = { parsed, items: parsed.items.map((item) => ({ ...item })) };
    notice = parsed.items.length ? "" : "I could not sort that yet. Try naming the food, minutes, or habit.";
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
    state.days[today()] = applyParsedItems(current, pending.items);
    state.days[today()].notes = [...(state.days[today()].notes || []), pending.parsed.text].slice(-20);
    pending = null;
    draftText = "";
    notice = "Saved. You can correct anything with the quick taps.";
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
  if (button.dataset.toggle) {
    const category = button.dataset.toggle;
    toggleCategory(current, category);
    persist();
    render();
    return;
  }
  if (button.dataset.action === "save-fields") {
    current.water = Number(document.getElementById("water").value) || 0;
    const sleep = document.getElementById("sleep").value;
    current.sleepHours = sleep === "" ? null : Number(sleep);
    current.movementMinutes = Number(document.getElementById("minutes").value) || 0;
    current.reflection = document.getElementById("reflection").value || "";
    persist();
    render();
    return;
  }
  if (button.dataset.action === "save-cals") {
    document.querySelectorAll("[data-food]").forEach((input) => {
      current.foods[Number(input.dataset.food)].kcal = Math.max(0, Math.round(Number(input.value) || 0));
    });
    document.querySelectorAll("[data-activity]").forEach((input) => {
      current.activities[Number(input.dataset.activity)].kcal = Math.max(0, Math.round(Number(input.value) || 0));
    });
    persist();
    render();
    return;
  }
  if (button.dataset.action === "routine") {
    current.routineDone = true;
    if (current.movementMinutes < 5) current.movementMinutes = 5;
    persist();
    render();
    return;
  }
  if (button.dataset.action === "save-weight") {
    const kg = Number(document.getElementById("weight-kg").value);
    if (!Number.isFinite(kg) || kg < 35 || kg > 180) {
      notice = "Please enter a weight in kg.";
      render();
      return;
    }
    Object.assign(state, upsertWeight(state, today(), kg));
    persist();
    render();
    return;
  }
  if (button.dataset.action === "add-reward") {
    const title = document.getElementById("reward-title").value.trim();
    const milestone = document.getElementById("reward-milestone").value;
    if (!title) return;
    state.rewards = [...(state.rewards || []), { id: `reward-${Date.now()}`, milestone, title }];
    persist();
    render();
    return;
  }
  if (button.dataset.action === "save-guide") {
    const guide = Number(document.getElementById("guide").value);
    if (guide >= 1200 && guide <= 2800) state.profile.intakeGuideKcal = Math.round(guide);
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
  if (event.target.id !== "import-file") return;
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const imported = parseImport(text);
    state.profile = imported.profile;
    state.startedOn = imported.startedOn;
    state.days = imported.days;
    state.weights = imported.weights;
    state.rewards = imported.rewards;
    persist();
    notice = "Backup imported.";
    view = "today";
    render();
  } catch (error) {
    notice = error.message || "Import failed.";
    render();
  }
});

function toggleCategory(current, category) {
  if (category === "movement") current.movementMinutes = current.movementMinutes >= 5 ? 0 : 5;
  else if (category === "food") {
    if (current.foods.length) current.foods = [];
    else current.foods.push({ id: "meal", name: "home meal", quantity: 1, unit: "meal", kcal: 400, nourishing: true, produce: false });
  } else if (category === "water") current.water = current.water > 0 ? 0 : 1;
  else if (category === "sleep") current.sleepHours = current.sleepHours == null ? 7 : null;
  else if (category === "mobility") current.stretch = !current.stretch;
  else if (category === "rest") current.recovery = !current.recovery;
  else if (category === "gratitude") current.kindness = !current.kindness;
  else if (category === "nature") current.outdoors = !current.outdoors;
  else if (category === "reflection") current.reflection = current.reflection ? "" : "Noted today";
  else if (category in current) current[category] = !current[category];
}

document.querySelector(".nav").addEventListener("click", (event) => {
  const button = event.target.closest("[data-view]");
  if (!button) return;
  view = button.dataset.view;
  render();
});

document.getElementById("voice-log")?.addEventListener("input", (event) => {
  draftText = event.target.value;
});

app.addEventListener("input", (event) => {
  if (event.target.id === "voice-log") draftText = event.target.value;
});

persist();
render();
