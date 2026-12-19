/**
 * Approximate household portions. These are estimates for logging,
 * not laboratory measurements. Values are rounded from common
 * nutrition references for typical Indian and everyday portions
 * (cooked staples, not branded products).
 */
/** Protein grams are household estimates for logging, not lab values. */
export const FOODS = [
  { id: "roti", names: ["roti", "rotis", "chapati", "chapatis", "phulka", "phulkas"], unit: "piece", kcal: 100, protein: 3, nourishing: true },
  { id: "paratha", names: ["paratha", "parathas"], unit: "piece", kcal: 180, protein: 4, nourishing: true },
  { id: "dal", names: ["dal", "daal", "dhal", "sambar"], unit: "bowl", kcal: 150, protein: 9, nourishing: true },
  { id: "rice", names: ["rice", "chawal", "bhaat"], unit: "cup", kcal: 200, protein: 4, nourishing: true },
  { id: "sabzi", names: ["sabzi", "sabji", "bhaji", "vegetable", "vegetables", "subzi"], unit: "serving", kcal: 120, protein: 3, nourishing: true, produce: true },
  { id: "poha", names: ["poha", "pohe"], unit: "plate", kcal: 250, protein: 6, nourishing: true },
  { id: "idli", names: ["idli", "idlis"], unit: "piece", kcal: 50, protein: 2, nourishing: true },
  { id: "dosa", names: ["dosa", "dosas"], unit: "piece", kcal: 170, protein: 4, nourishing: true },
  { id: "upma", names: ["upma"], unit: "bowl", kcal: 200, protein: 5, nourishing: true },
  { id: "khichdi", names: ["khichdi", "khichadi"], unit: "bowl", kcal: 220, protein: 8, nourishing: true },
  { id: "curd", names: ["curd", "dahi", "yogurt", "yoghurt"], unit: "bowl", kcal: 100, protein: 6, nourishing: true },
  { id: "milk", names: ["milk"], unit: "glass", kcal: 120, protein: 6, nourishing: true },
  { id: "chai", names: ["chai", "tea"], unit: "cup", kcal: 90, protein: 2, nourishing: false },
  { id: "coffee", names: ["coffee"], unit: "cup", kcal: 60, protein: 1, nourishing: false },
  { id: "egg", names: ["egg", "eggs"], unit: "piece", kcal: 70, protein: 6, nourishing: true },
  { id: "banana", names: ["banana", "bananas"], unit: "piece", kcal: 105, protein: 1, nourishing: true, produce: true },
  { id: "apple", names: ["apple", "apples"], unit: "piece", kcal: 80, protein: 0, nourishing: true, produce: true },
  { id: "fruit", names: ["fruit", "fruits"], unit: "serving", kcal: 80, protein: 1, nourishing: true, produce: true },
  { id: "salad", names: ["salad"], unit: "bowl", kcal: 40, protein: 1, nourishing: true, produce: true },
  { id: "paneer", names: ["paneer"], unit: "serving", kcal: 200, protein: 12, nourishing: true },
  { id: "chicken", names: ["chicken"], unit: "serving", kcal: 220, protein: 25, nourishing: true },
  { id: "fish", names: ["fish"], unit: "serving", kcal: 180, protein: 20, nourishing: true },
  { id: "sprouts", names: ["sprouts", "sprout", "moong sprouts"], unit: "bowl", kcal: 80, protein: 8, nourishing: true, produce: true },
  { id: "chana", names: ["chana", "chickpeas", "chole", "kabuli chana"], unit: "bowl", kcal: 180, protein: 10, nourishing: true },
  { id: "biryani", names: ["biryani"], unit: "plate", kcal: 400, protein: 12, nourishing: false },
  { id: "samosa", names: ["samosa", "samosas"], unit: "piece", kcal: 250, protein: 4, nourishing: false },
  { id: "biscuit", names: ["biscuit", "biscuits", "cookie", "cookies"], unit: "piece", kcal: 50, protein: 1, nourishing: false },
  { id: "bread", names: ["bread", "toast"], unit: "slice", kcal: 70, protein: 2, nourishing: false },
  { id: "oats", names: ["oats", "oatmeal"], unit: "bowl", kcal: 160, protein: 6, nourishing: true },
];

export const ACTIVITIES = [
  { id: "walk", names: ["walk", "walked", "walking"], kcalPerMin: 4 },
  { id: "yoga", names: ["yoga"], kcalPerMin: 3 },
  { id: "run", names: ["run", "ran", "jog", "jogged"], kcalPerMin: 8 },
  { id: "cycle", names: ["cycle", "cycled", "cycling", "bike"], kcalPerMin: 6 },
  { id: "dance", names: ["dance", "danced", "dancing"], kcalPerMin: 5 },
  { id: "swim", names: ["swim", "swam", "swimming"], kcalPerMin: 7 },
  { id: "exercise", names: ["exercise", "exercised", "workout", "worked out"], kcalPerMin: 5 },
  { id: "chair", names: ["chair exercise", "chair exercises", "chair yoga", "sitting exercise"], kcalPerMin: 3 },
  { id: "bed", names: ["bed exercise", "bed exercises"], kcalPerMin: 2.5 },
  { id: "strength", names: ["strength", "resistance", "wall push", "arm exercise", "arm exercises"], kcalPerMin: 4 },
  { id: "stretch", names: ["stretch", "stretched", "stretching", "mobility"], kcalPerMin: 2.5 },
];

export function findFood(text) {
  const lower = text.toLowerCase();
  return FOODS.find((food) => food.names.some((name) => new RegExp(`\\b${name}\\b`, "i").test(lower))) || null;
}

export function findActivity(text) {
  const lower = text.toLowerCase();
  return ACTIVITIES.find((activity) => activity.names.some((name) => lower.includes(name))) || null;
}
