import { SAFETY } from "./profile.js";
import {
  BREATHING_TECHNIQUES,
  YOGA_SAFETY,
  YOGA_SESSIONS,
} from "./yoga-data.js";
import {
  createYogaSession,
  currentPose,
  sessionMinutes,
  skipIntro,
  tickYogaSession,
  togglePause,
} from "./yoga-session.js";
import {
  createBreathingSession,
  currentBreathStep,
  tickBreathing,
  toggleBreathPause,
  visualScale,
} from "./breathing.js";
import { CALM_SOUNDS, createSoundPlayer } from "./sounds.js";
import { JOURNAL_SAFETY, pickPrompt } from "./journal.js";
import { speakPose, stopSpeech } from "./yoga-voice.js";

const soundPlayer = createSoundPlayer();
let yogaTimer = null;
let breathTimer = null;
let yogaAudio = null;

export const practice = {
  panel: null,
  yoga: null,
  breath: null,
  techniqueId: "box",
  playing: {},
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function stopYogaTimer() {
  if (yogaTimer) {
    clearInterval(yogaTimer);
    yogaTimer = null;
  }
  stopGuide();
}

function stopGuide() {
  if (yogaAudio) {
    yogaAudio.pause();
    yogaAudio = null;
  }
  stopSpeech();
}

function stopBreathTimer() {
  if (breathTimer) {
    clearInterval(breathTimer);
    breathTimer = null;
  }
}

export function stopBreathing() {
  stopBreathTimer();
  practice.breath = null;
}

function paintBreath() {
  const breath = practice.breath;
  const circle = document.querySelector(".breath-circle");
  const label = document.querySelector(".breath-label");
  const cycle = document.querySelector("[data-breath-cycle]");
  if (!circle || !label) return false;
  const step = breath ? currentBreathStep(breath) : null;
  const scale = breath ? visualScale(breath) : 0.5;
  circle.style.transform = `scale(${scale.toFixed(3)})`;
  label.textContent = breath && breath.phase === "active"
    ? `${step?.step || ""} · ${breath.secondsRemaining}s`
    : breath?.phase === "finished" ? "Finished" : "Ready";
  if (cycle && breath && breath.phase === "active") {
    cycle.textContent = `Cycle ${breath.cycleIndex} of ${breath.technique.cycles}`;
  }
  return true;
}

function playClip(src) {
  if (!src || !practice.yoga?.voiceEnabled) return;
  try {
    stopGuide();
    yogaAudio = new Audio(src);
    yogaAudio.play().catch(() => {});
  } catch {
    // Missing audio is skipped, as in YogaBase.
  }
}

function guidePose(pose) {
  if (!pose || !practice.yoga?.voiceEnabled) return;
  if (pose.audio) playClip(pose.audio);
  else speakPose(pose);
}

function videoLink(video) {
  if (!video?.url) return "";
  return `<p class="video-link"><a href="${escapeHtml(video.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(video.title)}</a><br><span class="small">Channel: ${escapeHtml(video.channel)}. Free video. Opens only if you tap it. ${escapeHtml(video.note || "")}</span></p>`;
}

export function stopPractice() {
  stopYogaTimer();
  stopBreathTimer();
  soundPlayer.stopAll();
  practice.playing = {};
}

export function renderCarePracticeLinks() {
  return `
    <h2>Gentle practice</h2>
    <section class="card">
      <p>Chair, bed, and lying-down yoga, calming sounds, breathing for prayer or winding down, and a private journal.</p>
      <div class="stack">
        <button type="button" data-panel="yoga">Open gentle yoga</button>
        <button type="button" data-panel="calm">Open calm and breathing</button>
        <button type="button" data-panel="journal">Open journal</button>
      </div>
    </section>
  `;
}

export function renderYoga() {
  if (practice.yoga) return renderYogaSession();
  return `
    <p><button type="button" data-panel="care">Back to Care</button></p>
    <h2>Gentle yoga</h2>
    <section class="notice">
      <p>${escapeHtml(YOGA_SAFETY)}</p>
    </section>
    ${YOGA_SESSIONS.map((session) => `
      <section class="card">
        <strong>${escapeHtml(session.name)}</strong>
        <p>${escapeHtml(session.description)}</p>
        <p class="small">${escapeHtml(session.sourceNote)}</p>
        ${videoLink(session.video)}
        <button type="button" class="primary" data-start-yoga="${escapeHtml(session.id)}">Start session</button>
      </section>
    `).join("")}
    <p class="small">Pose names, descriptions, timing, drawings, and voice clips for the lying-down poses come from YogaBase. Chair and bed movement pictures were drawn for this preview. Advanced, inverted, kneeling, and standing-strength poses are left out.</p>
  `;
}

function renderYogaSession() {
  const state = practice.yoga;
  if (state.phase === "finished") {
    return `
      <h2>Session finished</h2>
      <section class="card">
        <p>${escapeHtml(state.name)} is complete. Rest if you want to.</p>
        <button type="button" class="primary" data-action="yoga-done">Save this movement</button>
        <button type="button" data-action="yoga-cancel">Close without saving</button>
      </section>
    `;
  }
  if (state.phase === "intro") {
    return `
      <h2>${escapeHtml(state.name)}</h2>
      <section class="notice"><p>${escapeHtml(YOGA_SAFETY)}</p></section>
      <section class="card timer-card">
        <p class="small">Get ready</p>
        <p class="timer">${state.introRemaining}</p>
        <p>Find a chair or a bed. Soften the jaw. You can skip the wait.</p>
        <div class="row">
          <button type="button" data-action="yoga-pause">${state.paused ? "Resume" : "Pause"}</button>
          <button type="button" data-action="yoga-skip">Skip intro</button>
        </div>
        <button type="button" data-action="yoga-cancel">Stop</button>
      </section>
    `;
  }
  const pose = currentPose(state);
  const side = pose?.has_two_sides ? (state.sideSwitched ? "Second side" : "First side") : "";
  return `
    <h2>${escapeHtml(state.name)}</h2>
    <section class="notice"><p>${escapeHtml(YOGA_SAFETY)}</p></section>
    <section class="card timer-card">
      <p class="small">Pose ${state.poseIndex + 1} of ${state.poses.length}${side ? ` · ${side}` : ""}</p>
      <strong>${escapeHtml(pose?.english_name || "Rest")}</strong>
      <p class="small">${escapeHtml(pose?.sanskrit_name_adapted || "")}</p>
      ${pose?.image ? `<img class="pose-art" src="${escapeHtml(pose.image)}" alt="${escapeHtml(pose.english_name)}" />` : ""}
      ${pose?.imageCredit ? `<p class="small">${escapeHtml(pose.imageCredit)}</p>` : ""}
      <p class="timer">${state.phase === "gap" ? "…" : state.secondsRemaining}</p>
      <p>${escapeHtml(pose?.pose_description || "")}</p>
      <p class="small">${escapeHtml(pose?.caution || "")}</p>
      ${videoLink(pose?.video)}
      <div class="bar"><span style="width:${Math.round((state.progress || 0) * 100)}%"></span></div>
      <div class="row">
        <button type="button" data-action="yoga-pause">${state.paused ? "Resume" : "Pause"}</button>
        <button type="button" data-action="yoga-voice">${state.voiceEnabled ? "Voice on" : "Voice off"}</button>
      </div>
      <button type="button" data-action="yoga-cancel">Stop</button>
    </section>
  `;
}

export function renderCalm() {
  const technique = BREATHING_TECHNIQUES.find((item) => item.id === practice.techniqueId) || BREATHING_TECHNIQUES[0];
  const breath = practice.breath;
  const step = breath ? currentBreathStep(breath) : null;
  const scale = breath ? visualScale(breath) : 0.5;
  return `
    <p><button type="button" data-panel="care">Back to Care</button></p>
    <h2>Calm and breathing</h2>
    <section class="notice">
      <p>Use this for prayer, meditation, or winding down. Stop if you feel chest pain, dizziness, or unusual breathlessness, and get medical help.</p>
    </section>
    <h2>Ambient sounds</h2>
    <section class="card">
      <p class="small">These sounds are bundled from Moodist and play on this phone. You can layer more than one.</p>
      ${CALM_SOUNDS.map((sound) => `
        <div class="habit">
          <span>${escapeHtml(sound.label)}</span>
          <button type="button" data-sound="${escapeHtml(sound.id)}">${practice.playing[sound.id] ? "Stop" : "Play"}</button>
        </div>
      `).join("")}
    </section>
    <h2>Breathing</h2>
    <section class="card">
      <label for="breath-technique">Technique</label>
      <select id="breath-technique">
        ${BREATHING_TECHNIQUES.map((item) => `<option value="${escapeHtml(item.id)}" ${item.id === technique.id ? "selected" : ""}>${escapeHtml(item.name)}</option>`).join("")}
      </select>
      <p class="small">${escapeHtml(technique.description)} ${escapeHtml(technique.benefit)}</p>
      <div class="breath-wrap">
        <div class="breath-circle" style="transform:scale(${scale.toFixed(3)})"></div>
        <p class="breath-label">${breath && breath.phase === "active" ? `${escapeHtml(step?.step || "")} · ${breath.secondsRemaining}s` : breath?.phase === "finished" ? "Finished" : "Ready"}</p>
      </div>
      ${breath && breath.phase === "active" ? `<p class="small" data-breath-cycle>Cycle ${breath.cycleIndex} of ${breath.technique.cycles}</p>` : ""}
      <div class="row">
        <button type="button" class="primary" data-action="breath-toggle">${!breath || breath.phase === "finished" ? "Start breathing" : breath.paused ? "Resume" : "Pause"}</button>
        <button type="button" data-action="breath-reset">Reset</button>
      </div>
      <p class="small">Breathing timings come from YogaBase. The growing circle follows Calmness. Box, 4-7-8, and even breathing also appear in Moodist.</p>
    </section>
  `;
}

export function renderJournal(state, today) {
  const prompt = pickPrompt(today);
  const journal = state.journal || { gratitude: [], thoughts: [] };
  return `
    <p><button type="button" data-panel="care">Back to Care</button></p>
    <h2>Journal</h2>
    <section class="notice">
      <p>${escapeHtml(JOURNAL_SAFETY)}</p>
      <p class="small">${escapeHtml(SAFETY.doctor)}</p>
    </section>
    <h2>Gratitude</h2>
    <section class="card">
      <p class="small">${escapeHtml(prompt)}</p>
      <label for="gratitude-1">Something I am grateful for</label>
      <input id="gratitude-1" maxlength="200" />
      <label for="gratitude-2">Another, if you like</label>
      <input id="gratitude-2" maxlength="200" />
      <label for="gratitude-3">One more, if you like</label>
      <input id="gratitude-3" maxlength="200" />
      <label for="why-grateful">Why these matter</label>
      <textarea id="why-grateful" maxlength="400"></textarea>
      <label for="savoring">A moment to savour</label>
      <textarea id="savoring" maxlength="400"></textarea>
      <button type="button" class="primary" data-action="save-gratitude">Save gratitude</button>
    </section>
    <h2>A light thought note</h2>
    <section class="card">
      <p class="small">A short 3-column style note: what happened, the thought, and a kinder response. This is not a diagnosis.</p>
      <label for="thought-situation">What happened?</label>
      <textarea id="thought-situation" maxlength="400"></textarea>
      <label for="thought-feeling">Feeling</label>
      <input id="thought-feeling" maxlength="80" placeholder="Lonely, low, stressed, or another word" />
      <label for="thought-auto">The thought that came with it</label>
      <textarea id="thought-auto" maxlength="400"></textarea>
      <label for="thought-kind">A kinder or more balanced line</label>
      <textarea id="thought-kind" maxlength="400"></textarea>
      <button type="button" class="primary" data-action="save-thought">Save thought note</button>
    </section>
    <h2>Recent notes</h2>
    <section class="card">
      ${journal.gratitude.slice(-3).reverse().map((entry) => `<p><strong>${escapeHtml(entry.date)}</strong> · ${escapeHtml(entry.entries.join(" · "))}</p>`).join("") || "<p class=\"small\">No gratitude notes yet.</p>"}
      ${journal.thoughts.slice(-3).reverse().map((entry) => `<p><strong>${escapeHtml(entry.date)}</strong> · ${escapeHtml(entry.feeling || "Feeling")} · ${escapeHtml(entry.automaticThought)}</p>`).join("")}
    </section>
  `;
}

export function renderCredits() {
  return `
    <h2>Credits</h2>
    <section class="card">
      <p class="small">This preview reuses open-source work. Each project keeps its MIT licence.</p>
      <div class="item"><a href="https://github.com/SimonSchubert/YogaBase" target="_blank" rel="noopener noreferrer">YogaBase</a><div class="small">Simon Schubert. MIT. Gentle poses, session timing, breathing techniques, drawings, and voice clips.</div></div>
      <div class="item"><a href="https://github.com/remvze/moodist" target="_blank" rel="noopener noreferrer">Moodist</a><div class="small">MAZE. MIT. Ambient sounds and sound playback ideas.</div></div>
      <div class="item"><a href="https://github.com/remvze/calmness" target="_blank" rel="noopener noreferrer">Calmness</a><div class="small">MAZE. MIT. Breathing circle timing and chime.</div></div>
      <div class="item"><a href="https://github.com/DavittBarry/CBTJournal" target="_blank" rel="noopener noreferrer">CBTJournal</a><div class="small">Davitt Barry. MIT. Gratitude prompts and a light thought record.</div></div>
      <div class="item"><a href="https://github.com/vincenzo-afk/habit-tracker" target="_blank" rel="noopener noreferrer">HabitFlow</a><div class="small">BHARANI KUMAR S. MIT. Calendar heatmap layout. Existing streak-savers stay in place.</div></div>
      <div class="item"><strong>Chair and bed drawings</strong><div class="small">Simple pictures drawn for this preview, showing a woman seated on a chair or lying on a bed. YogaBase drawings stay in use for Bridge, Corpse, Sphinx, and Pigeon.</div></div>
      <div class="item"><strong>Spoken steps</strong><div class="small">YogaBase voice clips play where they exist. Other poses are read aloud by the phone browser. The written steps stay on screen if speech is unavailable.</div></div>
      <div class="item"><a href="https://www.youtube.com/@yogawithadriene" target="_blank" rel="noopener noreferrer">Yoga With Adriene</a><div class="small">Free YouTube tutorials linked from the yoga sessions. Videos open only when tapped.</div></div>
      <div class="item"><a href="https://www.youtube.com/watch?v=E2VEV505574" target="_blank" rel="noopener noreferrer">NHS Back care Class 1</a><div class="small">Free NHS YouTube class used for seated cat and cow and seated side stretch.</div></div>
    </section>
  `;
}

export function startYoga(sessionId, onTick) {
  const session = YOGA_SESSIONS.find((item) => item.id === sessionId);
  if (!session) return;
  stopYogaTimer();
  practice.panel = "yoga";
  practice.yoga = createYogaSession(session);
  playClip("./assets/yogabase/audio/start_01.mp3");
  yogaTimer = setInterval(() => {
    const before = practice.yoga;
    practice.yoga = tickYogaSession(practice.yoga);
    const after = practice.yoga;
    if (before?.phase === "intro" && after.phase === "holding") {
      guidePose(currentPose(after));
    } else if (after.justSwitched) {
      playClip("./assets/yogabase/audio/switch_side.mp3");
    } else if (before?.phase !== "holding" && after.phase === "holding") {
      guidePose(currentPose(after));
    } else if (after.phase === "finished" && before?.phase !== "finished") {
      playClip("./assets/yogabase/audio/congratulations.mp3");
      stopYogaTimer();
    }
    onTick();
  }, 1000);
}

export function handlePracticeAction(action, helpers) {
  const { render, persist, state, today, day } = helpers;
  if (action === "yoga-pause" && practice.yoga) {
    practice.yoga = togglePause(practice.yoga);
    if (practice.yoga.paused) stopGuide();
    render();
    return true;
  }
  if (action === "yoga-skip" && practice.yoga) {
    practice.yoga = skipIntro(practice.yoga);
    guidePose(currentPose(practice.yoga));
    render();
    return true;
  }
  if (action === "yoga-voice" && practice.yoga) {
    practice.yoga = { ...practice.yoga, voiceEnabled: !practice.yoga.voiceEnabled };
    if (!practice.yoga.voiceEnabled) stopGuide();
    else if (practice.yoga.phase === "holding") guidePose(currentPose(practice.yoga));
    render();
    return true;
  }
  if (action === "yoga-cancel") {
    stopYogaTimer();
    practice.yoga = null;
    render();
    return true;
  }
  if (action === "yoga-done" && practice.yoga) {
    const minutes = sessionMinutes(practice.yoga);
    const current = day();
    current.movementMinutes += minutes;
    current.stretch = true;
    current.routineDone = true;
    persist();
    stopYogaTimer();
    practice.yoga = null;
    practice.panel = "care";
    render();
    return true;
  }
  if (action === "breath-toggle") {
    if (!practice.breath || practice.breath.phase === "finished") {
      const technique = BREATHING_TECHNIQUES.find((item) => item.id === practice.techniqueId) || BREATHING_TECHNIQUES[0];
      practice.breath = createBreathingSession(technique);
      stopBreathTimer();
      try {
        const chime = new Audio("./assets/calmness/chime.mp3");
        chime.play().catch(() => {});
      } catch {
        // Optional chime.
      }
      breathTimer = setInterval(() => {
        if (!practice.breath) {
          stopBreathTimer();
          return;
        }
        practice.breath = tickBreathing(practice.breath, 50);
        if (practice.breath.phase === "finished") {
          stopBreathTimer();
          const current = day();
          current.meditation = true;
          persist();
          render();
          return;
        }
        if (!paintBreath()) render();
      }, 50);
    } else {
      practice.breath = toggleBreathPause(practice.breath);
    }
    render();
    return true;
  }
  if (action === "breath-reset") {
    stopBreathing();
    render();
    return true;
  }
  return false;
}

export async function toggleSound(soundId) {
  const sound = CALM_SOUNDS.find((item) => item.id === soundId);
  if (!sound) return;
  if (practice.playing[soundId]) {
    await soundPlayer.stop(soundId);
    practice.playing[soundId] = false;
  } else {
    await soundPlayer.play(sound);
    practice.playing[soundId] = true;
  }
}
