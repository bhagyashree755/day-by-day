/**
 * Pose, session, and breathing data adapted from YogaBase
 * https://github.com/SimonSchubert/YogaBase
 * Copyright 2025 Simon Schubert
 * SPDX-License-Identifier: MIT
 *
 * Only gentle, beginner, chair-friendly, or lying-down items are kept.
 * Advanced, inverted, kneeling, and standing-strength poses are left out.
 */

export const YOGA_SOURCE = {
  name: "YogaBase",
  url: "https://github.com/SimonSchubert/YogaBase",
  license: "MIT",
  copyright: "Copyright 2025 Simon Schubert",
};

/** Beginner hold time is half of YogaBase base_time. */
export const BEGINNER_MULTIPLIER = 0.5;
export const INTRO_SECONDS = 10;

export const YOGA_POSES = [
  {
    id: 4,
    english_name: "Bridge",
    sanskrit_name_adapted: "Setu Bandha Sarvangasana",
    pose_description:
      "Lie on back, knees bent, feet hip-width. Inhale, lift hips only a little if that feels easy, clasp hands under back. Roll shoulders under, lift chest. Gaze up, breathe.",
    pose_benefits: "Stretches the chest, neck, and spine. Rejuvenates tired legs.",
    difficulty: "Beginner",
    base_time: 60,
    has_two_sides: false,
    setting: "bed",
    image: "./assets/yogabase/poses/pose_4.svg",
    imageCredit: "YogaBase drawing, MIT",
    audio: "./assets/yogabase/audio/4.mp3",
    caution: "Keep the lift small. Come down if the neck, back, or knees complain.",
    video: {
      title: "Bridge Pose - Yoga With Adriene",
      channel: "Yoga With Adriene",
      url: "https://www.youtube.com/watch?v=NnbvPeAIhmA",
      note: "Shows Bridge on the floor. Keep the lift small.",
    },
  },
  {
    id: 11,
    english_name: "Corpse",
    sanskrit_name_adapted: "Shavasana",
    pose_description:
      "Lie on back, legs extended, arms by sides, palms up. Close eyes, relax completely, breathe deeply.",
    pose_benefits: "Calms the brain and helps relieve stress. Relaxes the body.",
    difficulty: "Beginner",
    base_time: 60,
    has_two_sides: false,
    setting: "bed",
    image: "./assets/yogabase/poses/pose_11.svg",
    imageCredit: "YogaBase drawing, MIT",
    audio: "./assets/yogabase/audio/11.mp3",
    caution: "A pillow under the knees is fine.",
    video: {
      title: "Corpse Pose - Yoga With Adriene",
      channel: "Yoga With Adriene",
      url: "https://www.youtube.com/watch?v=eSeRjoolN2A",
      note: "Shows lying on the back for rest. A pillow under the knees is fine.",
    },
  },
  {
    id: 24,
    english_name: "Pigeon",
    sanskrit_name_adapted: "Supta Kapotasana",
    pose_description:
      "Lie on back, cross right ankle over left knee. Pull left knee gently toward the chest only as far as is comfortable. Keep back grounded, gaze up, breathe.",
    pose_benefits: "Stretches the hamstrings. A gentle hip opener when kept small.",
    difficulty: "Beginner",
    base_time: 90,
    has_two_sides: true,
    setting: "bed",
    image: "./assets/yogabase/poses/pose_24.svg",
    imageCredit: "YogaBase drawing, MIT",
    audio: "./assets/yogabase/audio/24.mp3",
    caution: "Skip this pose if a knee feels sore. Keep the shape small.",
    video: {
      title: "Intro to Yin - Yin Yoga",
      channel: "Yoga With Adriene",
      url: "https://www.youtube.com/watch?v=RQyX48NtDrQ",
      note: "Shows reclined one-legged pigeon. Keep the shape small and skip it if a knee is sore.",
    },
  },
  {
    id: 35,
    english_name: "Sphinx",
    sanskrit_name_adapted: "Salamba Bhujangasana",
    pose_description:
      "Lie on stomach, forearms on the bed or mat, elbows under shoulders. Inhale, lift chest a little, press shoulders down. Gaze forward, breathe.",
    pose_benefits: "Gently opens the chest and shoulders.",
    difficulty: "Beginner",
    base_time: 60,
    has_two_sides: false,
    setting: "bed",
    image: "./assets/yogabase/poses/pose_35.svg",
    imageCredit: "YogaBase drawing, MIT",
    audio: "./assets/yogabase/audio/35.mp3",
    caution: "Keep the lift low. Skip if lying on the stomach is uncomfortable.",
    video: {
      title: "Intro to Yin - Yin Yoga",
      channel: "Yoga With Adriene",
      url: "https://www.youtube.com/watch?v=RQyX48NtDrQ",
      note: "Shows Sphinx on the belly. Keep the lift low.",
    },
  },
  {
    id: "chair-sit",
    english_name: "Seated rest",
    sanskrit_name_adapted: "Sukhasana, chair",
    pose_description:
      "Sit toward the front of a firm chair, both feet on the floor. Rest hands on thighs. Lengthen the spine without strain. Breathe slowly.",
    pose_benefits: "A steady start for prayer, breath, or a short practice.",
    difficulty: "Beginner",
    base_time: 40,
    has_two_sides: false,
    setting: "chair",
    image: "./assets/poses/chair-sit.svg",
    imageCredit: "Drawing made for this preview",
    audio: null,
    caution: "Keep both feet supported. No deep knee bend.",
    video: {
      title: "Chair Yoga | Yoga With Adriene",
      channel: "Yoga With Adriene",
      url: "https://www.youtube.com/watch?v=-Ts01MC2mIo",
      note: "Starts seated on a chair with both feet on the floor.",
    },
  },
  {
    id: "chair-cat",
    english_name: "Seated cat and cow",
    sanskrit_name_adapted: "Marjaryasana / Bitilasana, chair",
    pose_description:
      "Sit tall. Inhale, lift the chest a little. Exhale, round the upper back gently. Move with the breath. Hands stay on thighs.",
    pose_benefits: "Eases the spine without kneeling.",
    difficulty: "Beginner",
    base_time: 50,
    has_two_sides: false,
    setting: "chair",
    image: "./assets/poses/chair-cat.svg",
    imageCredit: "Drawing made for this preview",
    audio: null,
    caution: "Keep the movement small. Do not force the neck.",
    video: {
      title: "Back care - Class 1 | NHS",
      channel: "NHS",
      url: "https://www.youtube.com/watch?v=E2VEV505574",
      note: "Seated class. The seated cat and cow starts around 4 minutes.",
    },
  },
  {
    id: "chair-side",
    english_name: "Seated side stretch",
    sanskrit_name_adapted: "Parshva stretch, chair",
    pose_description:
      "Sit tall. Inhale, lengthen. Exhale, lean a little to one side, opposite arm reaching up or resting. Return to centre and change sides.",
    pose_benefits: "Opens the side body while the knees stay quiet.",
    difficulty: "Beginner",
    base_time: 60,
    has_two_sides: true,
    setting: "chair",
    image: "./assets/poses/chair-side.svg",
    imageCredit: "Drawing made for this preview",
    audio: null,
    caution: "Stay seated. Stop if the shoulder or side feels sharp.",
    video: {
      title: "Back care - Class 1 | NHS",
      channel: "NHS",
      url: "https://www.youtube.com/watch?v=E2VEV505574",
      note: "Seated class. The side reach starts near the beginning.",
    },
  },
  {
    id: "chair-arms",
    english_name: "Seated arm circles",
    sanskrit_name_adapted: "Chair mobility",
    pose_description:
      "Sit tall. Slowly circle the shoulders back, then make small arm circles. Keep the jaw and belly soft.",
    pose_benefits: "Gentle arm and shoulder movement with no equipment.",
    difficulty: "Beginner",
    base_time: 40,
    has_two_sides: false,
    setting: "chair",
    image: "./assets/poses/chair-arms.svg",
    imageCredit: "Drawing made for this preview",
    audio: null,
    caution: "Keep circles small if the shoulders feel bulky or tired.",
    video: {
      title: "Chair Yoga | Yoga With Adriene",
      channel: "Yoga With Adriene",
      url: "https://www.youtube.com/watch?v=-Ts01MC2mIo",
      note: "Seated practice with gentle arm and shoulder circles.",
    },
  },
  {
    id: "bed-knees",
    english_name: "Lying knee sway",
    sanskrit_name_adapted: "Supine mobility",
    pose_description:
      "Lie on your back, knees bent, feet on the bed. Let both knees sway a little side to side, staying in a small, comfortable range.",
    pose_benefits: "Easy movement for the back and hips while lying down.",
    difficulty: "Beginner",
    base_time: 40,
    has_two_sides: false,
    setting: "bed",
    image: "./assets/poses/bed-knees.svg",
    imageCredit: "Drawing made for this preview",
    audio: null,
    caution: "Keep the sway small. Stop if a knee complains.",
    video: {
      title: "Morning Mobility Yoga | Wake Up and Stretch!",
      channel: "Yoga With Adriene",
      url: "https://www.youtube.com/watch?v=2IcWJobNDck",
      note: "The opening lying-down part shows gentle knee movement. Stop before any kneeling.",
    },
  },
  {
    id: "bed-ankles",
    english_name: "Ankle circles in bed",
    sanskrit_name_adapted: "Supine mobility",
    pose_description:
      "Lie down. Lift one foot a little if comfortable, or keep the heel on the bed, and circle the ankle slowly. Change sides.",
    pose_benefits: "Gentle joint movement with no standing.",
    difficulty: "Beginner",
    base_time: 40,
    has_two_sides: true,
    setting: "bed",
    image: "./assets/poses/bed-ankles.svg",
    imageCredit: "Drawing made for this preview",
    audio: null,
    caution: "No need to lift the leg high.",
    video: {
      title: "Morning Mobility Yoga | Wake Up and Stretch!",
      channel: "Yoga With Adriene",
      url: "https://www.youtube.com/watch?v=2IcWJobNDck",
      note: "The opening lying-down part shows ankle circles. Stop before any kneeling.",
    },
  },
];

export const YOGA_SESSIONS = [
  {
    id: "chair-gentle",
    name: "Chair gentle session",
    description: "A short seated practice. No kneeling, no standing strength, no jumping.",
    setting: "chair",
    difficulty: "Beginner",
    poses: ["chair-sit", "chair-cat", "chair-side", "chair-arms", "chair-sit"],
    sourceNote: "Session timing follows YogaBase. Chair poses are gentle adaptations for this app.",
    video: {
      title: "Chair Yoga | Yoga With Adriene",
      channel: "Yoga With Adriene",
      url: "https://www.youtube.com/watch?v=-Ts01MC2mIo",
      note: "A free seated chair practice.",
    },
  },
  {
    id: "bed-rest",
    name: "Bed and lying-down session",
    description: "Lying-down YogaBase poses, with small ranges and rests.",
    setting: "bed",
    difficulty: "Beginner",
    poses: [11, "bed-knees", 4, 35, 24, "bed-ankles", 11],
    sourceNote: "Uses YogaBase Corpse, Bridge, Sphinx, and supine Pigeon, plus gentle bed mobility.",
    video: {
      title: "Intro to Yin - Yin Yoga",
      channel: "Yoga With Adriene",
      url: "https://www.youtube.com/watch?v=RQyX48NtDrQ",
      note: "A free lying-down practice with reclined pigeon, Sphinx, Bridge, and rest.",
    },
  },
  {
    id: "restful-basics",
    name: "Restful basics, lying down",
    description: "A calmer YogaBase rest sequence, with kneeling Child's Pose left out.",
    setting: "bed",
    difficulty: "Beginner",
    poses: [11, 24, 11],
    sourceNote: "Adapted from YogaBase Restful Basics. Child's Pose is omitted because it kneels.",
    video: {
      title: "Intro to Yin - Yin Yoga",
      channel: "Yoga With Adriene",
      url: "https://www.youtube.com/watch?v=RQyX48NtDrQ",
      note: "A free lying-down practice with reclined pigeon and rest.",
    },
  },
];

/** Copied from YogaBase breathing_techniques.json */
export const BREATHING_TECHNIQUES = [
  {
    id: "box",
    name: "Box Breathing",
    description: "Equal counts for inhale, hold, exhale, and hold.",
    benefit: "A steady pattern for prayer, meditation, or settling the mind.",
    inhale_seconds: 4,
    hold_in_seconds: 4,
    exhale_seconds: 4,
    hold_out_seconds: 4,
    cycles: 4,
  },
  {
    id: "four_seven_eight",
    name: "4-7-8 Breath",
    description: "Inhale for 4, hold for 7, exhale for 8.",
    benefit: "A longer wind-down breath. Skip the holds if they feel strained.",
    inhale_seconds: 4,
    hold_in_seconds: 7,
    exhale_seconds: 8,
    hold_out_seconds: 0,
    cycles: 4,
  },
  {
    id: "physiological_sigh",
    name: "Physiological Sigh",
    description: "A deep inhale, a short top-off inhale, then a long exhale.",
    benefit: "A short reset when stress rises.",
    inhale_seconds: 2,
    hold_in_seconds: 1,
    exhale_seconds: 6,
    hold_out_seconds: 0,
    cycles: 5,
  },
  {
    id: "coherent",
    name: "Coherent Breathing",
    description: "Slow, even breaths at about 5 seconds each.",
    benefit: "Even breathing for meditation or quiet prayer.",
    inhale_seconds: 5,
    hold_in_seconds: 0,
    exhale_seconds: 5,
    hold_out_seconds: 0,
    cycles: 6,
  },
  {
    id: "extended_exhale",
    name: "Extended Exhale",
    description: "A longer exhale than inhale.",
    benefit: "Useful for winding down in the evening.",
    inhale_seconds: 4,
    hold_in_seconds: 0,
    exhale_seconds: 6,
    hold_out_seconds: 0,
    cycles: 5,
  },
];

export const YOGA_SAFETY =
  "Move gently. Stop at once if you feel chest pain, dizziness, or unusual breathlessness, and get medical help. Chest pain is not acidity. In India you can call 112. Skip any pose that hurts the knees.";

export function poseById(id) {
  return YOGA_POSES.find((pose) => pose.id === id) || null;
}

export function posesForSession(session) {
  return (session?.poses || []).map((id) => poseById(id)).filter(Boolean);
}

export function holdSeconds(pose, multiplier = BEGINNER_MULTIPLIER) {
  return Math.max(1, Math.round((pose?.base_time || 30) * multiplier));
}

export function breathingSteps(technique) {
  const steps = [];
  if (technique.inhale_seconds > 0) steps.push({ step: "Inhale", seconds: technique.inhale_seconds });
  if (technique.hold_in_seconds > 0) steps.push({ step: "Hold", seconds: technique.hold_in_seconds });
  if (technique.exhale_seconds > 0) steps.push({ step: "Exhale", seconds: technique.exhale_seconds });
  if (technique.hold_out_seconds > 0) steps.push({ step: "Hold", seconds: technique.hold_out_seconds });
  return steps;
}

export function excludedPoseIds() {
  return [1, 2, 3, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48];
}
