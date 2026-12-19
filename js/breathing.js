/**
 * Breathing session timing from YogaBase BreathingController,
 * with the Calmness circle easing and phase scale.
 *
 * YogaBase: https://github.com/SimonSchubert/YogaBase
 * Copyright 2025 Simon Schubert — MIT
 *
 * Calmness: https://github.com/remvze/calmness
 * Copyright (c) 2024 MAZE — MIT
 *
 * Moodist breathing patterns overlap the same box, 4-7-8, and even-breath ideas:
 * https://github.com/remvze/moodist — Copyright (c) 2023 MAZE — MIT
 */
import { breathingSteps } from "./yoga-data.js";

export const TICK_MS = 50;

/** From Calmness app.tsx */
export function easeInOutSine(x) {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function circleScale(step, progress) {
  const eased = easeInOutSine(Math.max(0, Math.min(1, progress)));
  if (step === "Inhale") return 0.5 + 0.5 * eased;
  if (step === "Exhale") return 1.0 - 0.5 * eased;
  if (step === "Hold") return 1;
  return 0.5;
}

export function holdScale(stepName, previousStep) {
  if (stepName !== "Hold") return null;
  return previousStep === "Exhale" ? 0.5 : 1;
}

export function createBreathingSession(technique) {
  const steps = breathingSteps(technique);
  return {
    technique,
    steps,
    phase: steps.length ? "active" : "finished",
    paused: false,
    cycleIndex: 1,
    stepIndex: 0,
    elapsedMs: 0,
    stepProgress: 0,
    secondsRemaining: steps[0]?.seconds || 0,
    secondsTotal: steps[0]?.seconds || 0,
  };
}

export function currentBreathStep(state) {
  return state?.steps?.[state.stepIndex] || null;
}

export function tickBreathing(state, deltaMs = TICK_MS) {
  if (!state || state.paused || state.phase !== "active") return state;
  const step = currentBreathStep(state);
  if (!step) return { ...state, phase: "finished" };
  const totalMs = step.seconds * 1000;
  const elapsedMs = Math.min(totalMs, state.elapsedMs + deltaMs);
  const remainingMs = totalMs - elapsedMs;
  const secondsRemaining = Math.max(1, Math.ceil(remainingMs / 1000) || 1);
  if (elapsedMs < totalMs) {
    return {
      ...state,
      elapsedMs,
      stepProgress: elapsedMs / totalMs,
      secondsRemaining: remainingMs <= 0 ? 0 : secondsRemaining,
      secondsTotal: step.seconds,
    };
  }
  return advanceBreathing({ ...state, elapsedMs: totalMs, stepProgress: 1, secondsRemaining: 0 });
}

function advanceBreathing(state) {
  const nextStep = state.stepIndex + 1;
  if (nextStep < state.steps.length) {
    const step = state.steps[nextStep];
    return {
      ...state,
      stepIndex: nextStep,
      elapsedMs: 0,
      stepProgress: 0,
      secondsRemaining: step.seconds,
      secondsTotal: step.seconds,
    };
  }
  const nextCycle = state.cycleIndex + 1;
  if (nextCycle <= state.technique.cycles) {
    const step = state.steps[0];
    return {
      ...state,
      cycleIndex: nextCycle,
      stepIndex: 0,
      elapsedMs: 0,
      stepProgress: 0,
      secondsRemaining: step.seconds,
      secondsTotal: step.seconds,
    };
  }
  return { ...state, phase: "finished", paused: false, stepProgress: 1 };
}

export function toggleBreathPause(state) {
  if (!state || state.phase === "finished") return state;
  return { ...state, paused: !state.paused };
}

export function visualScale(state) {
  const step = currentBreathStep(state);
  if (!step) return 0.5;
  if (step.step === "Hold") {
    const previous = state.steps[state.stepIndex - 1]?.step || "Inhale";
    return previous === "Exhale" ? 0.5 : 1;
  }
  return circleScale(step.step, state.stepProgress);
}
