/** Spoken pose guidance. Uses a bundled clip when present, otherwise the browser voice. */

export function poseSpeechText(pose) {
  if (!pose) return "";
  return [pose.english_name, pose.pose_description, pose.caution].filter(Boolean).join(". ");
}

export function speechAvailable(synth = globalThis.speechSynthesis) {
  return Boolean(synth && typeof synth.speak === "function");
}

export function stopSpeech(synth = globalThis.speechSynthesis) {
  try {
    synth?.cancel?.();
  } catch {
    // Text remains on screen if the browser voice cannot stop cleanly.
  }
}

export function speakPose(pose, synth = globalThis.speechSynthesis) {
  const text = poseSpeechText(pose);
  if (!text || !speechAvailable(synth)) return false;
  try {
    stopSpeech(synth);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 0.92;
    const voices = synth.getVoices?.() || [];
    const english = voices.find((voice) => /^en(-|_)/i.test(voice.lang));
    if (english) utterance.voice = english;
    // Android Chrome can drop speech that starts in the same turn as cancel().
    setTimeout(() => {
      try {
        synth.speak(utterance);
      } catch {
        // Keep the written steps visible.
      }
    }, 60);
    return true;
  } catch {
    return false;
  }
}
