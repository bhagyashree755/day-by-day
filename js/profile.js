/** Private mentor notes for this app only. Nothing here is sent anywhere. */

export const PROTEIN_TARGET = {
  grams: 82,
  gramsPerKg: 1.2,
  weightKgUsed: 68,
  goalWeightKg: 55,
  rangeLow: 66,
  rangeHigh: 88,
  label: "Estimated protein target",
  summary:
    "82 g a day is an estimate: 1.2 g of protein per kg of the current weight, 68 kg. That is the lower end of a 1.2 to 1.6 g/kg range. Using the 55 kg goal, the same range is about 66 to 88 g. You can edit the target.",
  sources: [
    "Aragon AA, Campbell BI, Schoenfeld BJ, et al. International Society of Sports Nutrition position stand: diets for body weight reduction. Journal of the International Society of Sports Nutrition. 2026. doi:10.1080/15502783.2026.2740266. The stand says 1.2–1.6 g/kg body weight a day is appropriate for the general population during weight and fat loss, and that resistance training plus enough protein help limit lean-mass loss. It also says ideal or targeted body weight can be more prudent than current body weight when current weight would overestimate needs. The stand says it does not specifically address GLP-1 medicines.",
    "Grosicki GJ, Dhurandhar NV, Unick JL, et al. Sculpting Success: The Importance of Diet and Physical Activity to Support Skeletal Muscle Health during Weight Loss with New Generation Anti-Obesity Medications. Current Developments in Nutrition. 2024;8(11):104486. The review says available evidence supports aiming for at least 1.2 g/kg actual body weight per day for people using these medicines, together with resistance training, and notes that medicine-specific trials are still limited.",
  ],
  caution:
    "This is a planning estimate, not a prescription. Because diabetes care includes kidney checks, confirm the protein target with your doctor at a regular visit.",
};

export const DEFAULT_CHECKUPS = [
  "Blood sugar and HbA1c",
  "Kidney function",
  "Protein intake and muscle strength",
  "Iron",
  "Vitamin B12",
  "Vitamin D",
  "Heart symptoms, including any chest pain",
  "Semaglutide digestive side effects, if they continue",
  "Hair thinning, and whether a blood test is useful",
  "Eyesight, if it has felt weak",
];

export const MENTOR_AREAS = [
  {
    id: "protein",
    priority: 1,
    title: "Protein and muscle",
    aim: "Protect muscle while weight comes down, with food first and gentle strength 2 or 3 times a week.",
  },
  {
    id: "sugar",
    priority: 2,
    title: "Blood sugar and digestion",
    aim: "Regular meals with fibre and protein, a short walk after eating, and notes if you feel shaky or dizzy.",
  },
  {
    id: "move",
    priority: 3,
    title: "Knee-friendly movement",
    aim: "Yoga, chair or bed exercises, walking, and gentle arm and core work. No jumping.",
  },
  {
    id: "mind",
    priority: 4,
    title: "Mind, loneliness, and spirit",
    aim: "A mood check, prayer or meditation, one honest line, and a nudge to connect with someone.",
  },
  {
    id: "care",
    priority: 5,
    title: "Skin, hair, and eyes",
    aim: "Simple home care. Hair thinning can relate to rapid weight loss or low protein, iron, or other nutrients, so it is worth raising at a regular checkup.",
  },
  {
    id: "career",
    priority: 6,
    title: "Career and income",
    aim: "One small step toward better work and the longer income goal, without needing a perfect day.",
  },
];

export const SAFETY = {
  chest:
    "Stop and seek medical help now. Chest pain is not something to treat with a home remedy, acidity tip, or gas remedy. If the pain is severe, spreading, or comes with breathlessness, sweating, fainting, or pain in the arm, jaw, or back, get emergency help. In India you can call 112.",
  lowMood:
    "This sounds like a low moment. You do not have to carry it alone. Please reach out to someone you trust, or to a professional. In India, Tele-MANAS is a free, 24×7 mental health helpline on 14416.",
  sugarLow:
    "Shakiness or dizziness can have several causes, including low blood sugar. Sit down, and follow the plan your doctor has already given you. Do not change Forxiga or semaglutide doses on your own. If you feel faint, confused, or the feeling does not ease, seek medical help.",
  digestion:
    "If semaglutide leaves you with nausea, fullness, or gas, smaller meals, eating slowly, and not lying down soon after eating can be gentler. If symptoms persist, tell the doctor who prescribed it. Do not change the dose yourself.",
  medicines:
    "Forxiga and semaglutide together can sometimes lower blood sugar. This app never suggests changing a dose. Medicine decisions stay with your prescribing doctor.",
  knees: "Choose walking, yoga, chair, or bed movement. Skip jumping and high-impact moves while the knees need care.",
  hair: "Hair thinning can relate to rapid weight loss or low protein, iron, or other nutrients. Mention it at a regular checkup and ask whether a blood test is useful.",
  doctor: "Day by Day is a mentor and log. It does not diagnose, and it does not replace your doctor.",
};

export const CAREER_GOAL = {
  title: "₹1 crore annual compensation",
  by: "December 2027",
  note: "A long goal, moved by one small work step on ordinary days.",
};
