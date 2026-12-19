/**
 * Calming sound list and fade/loop playback adapted from Moodist.
 * https://github.com/remvze/moodist
 * Copyright (c) 2023 MAZE
 * SPDX-License-Identifier: MIT
 *
 * Audio files are bundled from Moodist so playback does not need a paid service.
 */

export const CALM_SOUNDS = [
  {
    id: "singing-bowl",
    label: "Singing bowl",
    src: "./assets/moodist/singing-bowl.mp3",
    group: "Things",
  },
  {
    id: "waterfall",
    label: "Waterfall",
    src: "./assets/moodist/waterfall.mp3",
    group: "Nature",
  },
  {
    id: "rain-on-leaves",
    label: "Rain on leaves",
    src: "./assets/moodist/rain-on-leaves.mp3",
    group: "Rain",
  },
  {
    id: "rain-on-window",
    label: "Rain on window",
    src: "./assets/moodist/rain-on-window.mp3",
    group: "Rain",
  },
];

const FADE_MS = 250;

export function createSoundPlayer() {
  const players = new Map();

  function ensure(sound) {
    if (players.has(sound.id)) return players.get(sound.id);
    const audio = new Audio(sound.src);
    audio.loop = true;
    audio.preload = "none";
    audio.volume = 0.5;
    players.set(sound.id, audio);
    return audio;
  }

  function fade(audio, to, duration = FADE_MS) {
    const from = audio.volume;
    const started = Date.now();
    return new Promise((resolve) => {
      const step = () => {
        const t = Math.min(1, (Date.now() - started) / duration);
        audio.volume = from + (to - from) * t;
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      };
      step();
    });
  }

  return {
    async play(sound) {
      const audio = ensure(sound);
      audio.volume = 0;
      try {
        await audio.play();
        await fade(audio, 0.5);
      } catch {
        // Autoplay can fail until a tap; the button tap should allow it.
      }
    },
    async stop(soundId) {
      const audio = players.get(soundId);
      if (!audio) return;
      await fade(audio, 0);
      audio.pause();
      audio.currentTime = 0;
    },
    async stopAll() {
      await Promise.all([...players.keys()].map((id) => this.stop(id)));
    },
    isPlaying(soundId) {
      const audio = players.get(soundId);
      return Boolean(audio && !audio.paused);
    },
  };
}
