/**
 * Guided session timing ported from YogaBase SessionController.
 * https://github.com/SimonSchubert/YogaBase
 * Copyright 2025 Simon Schubert
 * SPDX-License-Identifier: MIT
 *
 * Intro countdown, per-pose hold, halfway side switch, 1-second gap,
 * pause, and skip-intro follow the original session flow.
 */
import { BEGINNER_MULTIPLIER, INTRO_SECONDS, holdSeconds, posesForSession } from "./yoga-data.js";

export function createYogaSession(session) {
  const poses = posesForSession(session);
  return {
    sessionId: session.id,
    name: session.name,
    poses,
    phase: poses.length ? "intro" : "finished",
    introRemaining: INTRO_SECONDS,
    poseIndex: 0,
    secondsRemaining: 0,
    totalSeconds: 0,
    sideSwitched: false,
    paused: false,
    voiceEnabled: true,
    gapRemaining: 0,
    elapsedSeconds: 0,
    totalDurationSeconds: poses.reduce((sum, pose) => sum + holdSeconds(pose, BEGINNER_MULTIPLIER), 0),
  };
}

export function currentPose(state) {
  return state?.poses?.[state.poseIndex] || null;
}

export function skipIntro(state) {
  if (!state || state.phase !== "intro") return state;
  return beginPose({ ...state, introRemaining: 0 }, 0);
}

export function togglePause(state) {
  if (!state || state.phase === "finished") return state;
  return { ...state, paused: !state.paused };
}

export function tickYogaSession(state) {
  if (!state || state.paused || state.phase === "finished" || state.phase === "idle") return state;
  if (state.phase === "intro") {
    const introRemaining = state.introRemaining - 1;
    if (introRemaining > 0) return { ...state, introRemaining };
    return beginPose({ ...state, introRemaining: 0 }, 0);
  }
  if (state.phase === "gap") {
    const gapRemaining = state.gapRemaining - 1;
    if (gapRemaining > 0) return { ...state, gapRemaining };
    const nextIndex = state.poseIndex + 1;
    if (nextIndex >= state.poses.length) {
      return { ...state, phase: "finished", gapRemaining: 0, progress: 1 };
    }
    return beginPose({ ...state, gapRemaining: 0 }, nextIndex);
  }
  if (state.phase === "holding") {
    const pose = currentPose(state);
    let secondsRemaining = state.secondsRemaining - 1;
    let sideSwitched = state.sideSwitched;
    let justSwitched = false;
    const elapsedSeconds = state.elapsedSeconds + 1;
    if (pose?.has_two_sides && !sideSwitched && secondsRemaining <= Math.floor(state.totalSeconds / 2)) {
      sideSwitched = true;
      justSwitched = true;
    }
    if (secondsRemaining > 0) {
      return {
        ...state,
        secondsRemaining,
        sideSwitched,
        justSwitched,
        elapsedSeconds,
        progress: elapsedSeconds / Math.max(1, state.totalDurationSeconds),
      };
    }
    return {
      ...state,
      phase: "gap",
      secondsRemaining: 0,
      gapRemaining: 1,
      sideSwitched,
      justSwitched: false,
      elapsedSeconds,
      progress: elapsedSeconds / Math.max(1, state.totalDurationSeconds),
    };
  }
  return state;
}

function beginPose(state, poseIndex) {
  const pose = state.poses[poseIndex];
  const total = holdSeconds(pose, BEGINNER_MULTIPLIER);
  return {
    ...state,
    phase: "holding",
    poseIndex,
    secondsRemaining: total,
    totalSeconds: total,
    sideSwitched: false,
    justSwitched: false,
    gapRemaining: 0,
    progress: state.elapsedSeconds / Math.max(1, state.totalDurationSeconds),
  };
}

export function sessionMinutes(state) {
  const seconds = state?.totalDurationSeconds || 0;
  return Math.max(1, Math.round(seconds / 60));
}
