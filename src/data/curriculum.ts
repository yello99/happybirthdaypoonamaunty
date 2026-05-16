// NCERT-aligned Maths chapters for classes 1–8.
// Each chapter maps to one or more generator topic tags; worksheets pull
// questions from those topics.

export type Topic =
  | "counting"
  | "comparison"
  | "addition"
  | "subtraction"
  | "multiplication"
  | "division"
  | "place_value"
  | "time"
  | "money"
  | "measurement"
  | "patterns"
  | "shapes"
  | "fractions"
  | "decimals"
  | "factors_multiples"
  | "area_perimeter"
  | "data_mean"
  | "integers"
  | "algebra"
  | "ratio"
  | "percentage"
  | "exponents"
  | "squares_cubes"
  | "mensuration_volume"
  | "linear_equation"
  | "profit_loss"
  | "simple_interest";

export interface Chapter {
  id: string;
  title: string;
  topics: Topic[];
  emoji: string;
}

export interface ClassDef {
  id: number;
  label: string;
  emoji: string;
  color: string;
  chapters: Chapter[];
}

const c = (id: string, title: string, emoji: string, topics: Topic[]): Chapter =>
  ({ id, title, emoji, topics });

export const CURRICULUM: ClassDef[] = [
  {
    id: 1, label: "Class 1", emoji: "🐣", color: "#FF6B9D",
    chapters: [
      c("c1-1", "Shapes and Space", "🔷", ["shapes"]),
      c("c1-2", "Numbers 1 to 9", "1️⃣", ["counting", "comparison"]),
      c("c1-3", "Addition", "➕", ["addition"]),
      c("c1-4", "Subtraction", "➖", ["subtraction"]),
      c("c1-5", "Numbers 10 to 20", "🔟", ["counting", "place_value"]),
      c("c1-6", "Time", "⏰", ["time"]),
      c("c1-7", "Measurement", "📏", ["measurement"]),
      c("c1-8", "Numbers 21 to 50", "🧮", ["counting", "comparison"]),
      c("c1-9", "Data Handling", "📊", ["data_mean"]),
      c("c1-10", "Patterns", "🌀", ["patterns"]),
      c("c1-11", "Numbers", "🔢", ["counting"]),
      c("c1-12", "Money", "💰", ["money"]),
      c("c1-13", "How Many", "🐝", ["counting", "addition"]),
    ],
  },
  {
    id: 2, label: "Class 2", emoji: "🐤", color: "#4ECDC4",
    chapters: [
      c("c2-1", "What is Long, What is Round?", "🟢", ["shapes"]),
      c("c2-2", "Counting in Groups", "👥", ["counting", "multiplication"]),
      c("c2-3", "How Much Can You Carry?", "🎒", ["measurement"]),
      c("c2-4", "Counting in Tens", "🔟", ["place_value"]),
      c("c2-5", "Patterns", "🌈", ["patterns"]),
      c("c2-6", "Footprints", "👣", ["shapes"]),
      c("c2-7", "Jugs and Mugs", "🥛", ["measurement"]),
      c("c2-8", "Tens and Ones", "🔢", ["place_value", "addition"]),
      c("c2-9", "My Funday", "📅", ["time"]),
      c("c2-10", "Add our Points", "➕", ["addition"]),
      c("c2-11", "Lines and Lines", "📐", ["shapes"]),
      c("c2-12", "Give and Take", "🔁", ["addition", "subtraction"]),
      c("c2-13", "The Longest Step", "🚶", ["measurement"]),
      c("c2-14", "Birds Come, Birds Go", "🐦", ["addition", "subtraction"]),
    ],
  },
  {
    id: 3, label: "Class 3", emoji: "🦊", color: "#FFD93D",
    chapters: [
      c("c3-1", "Where to Look From", "👀", ["shapes"]),
      c("c3-2", "Fun With Numbers", "🎲", ["counting", "place_value"]),
      c("c3-3", "Give and Take", "🔁", ["addition", "subtraction"]),
      c("c3-4", "Long and Short", "📏", ["measurement"]),
      c("c3-5", "Shapes and Designs", "🔶", ["shapes"]),
      c("c3-6", "Fun With Give and Take", "🎁", ["addition", "subtraction"]),
      c("c3-7", "Time Goes On", "⏳", ["time"]),
      c("c3-8", "Who is Heavier?", "⚖️", ["measurement", "comparison"]),
      c("c3-9", "How Many Times?", "✖️", ["multiplication"]),
      c("c3-10", "Play with Patterns", "🌀", ["patterns"]),
      c("c3-11", "Jugs and Mugs", "🥤", ["measurement"]),
      c("c3-12", "Can We Share?", "➗", ["division"]),
      c("c3-13", "Smart Charts", "📈", ["data_mean"]),
      c("c3-14", "Rupees and Paise", "💵", ["money"]),
    ],
  },
  {
    id: 4, label: "Class 4", emoji: "🐼", color: "#FF6B9D",
    chapters: [
      c("c4-1", "Building with Bricks", "🧱", ["shapes"]),
      c("c4-2", "Long and Short", "📏", ["measurement"]),
      c("c4-3", "A Trip to Bhopal", "🚌", ["addition", "subtraction", "money"]),
      c("c4-4", "Tick-Tick-Tick", "⏰", ["time"]),
      c("c4-5", "The Way The World Looks", "🌍", ["shapes"]),
      c("c4-6", "The Junk Seller", "♻️", ["multiplication", "division"]),
      c("c4-7", "Jugs and Mugs", "🥛", ["measurement"]),
      c("c4-8", "Carts and Wheels", "⭕", ["shapes"]),
      c("c4-9", "Halves and Quarters", "½", ["fractions"]),
      c("c4-10", "Play with Patterns", "🌀", ["patterns"]),
      c("c4-11", "Tables and Shares", "✖️", ["multiplication", "division"]),
      c("c4-12", "How Heavy? How Light?", "⚖️", ["measurement"]),
      c("c4-13", "Fields and Fences", "🌾", ["area_perimeter"]),
      c("c4-14", "Smart Charts", "📊", ["data_mean"]),
    ],
  },
  {
    id: 5, label: "Class 5", emoji: "🦁", color: "#4ECDC4",
    chapters: [
      c("c5-1", "The Fish Tale", "🐟", ["multiplication", "measurement"]),
      c("c5-2", "Shapes and Angles", "📐", ["shapes"]),
      c("c5-3", "How Many Squares?", "🔲", ["area_perimeter"]),
      c("c5-4", "Parts and Wholes", "🍰", ["fractions"]),
      c("c5-5", "Does it Look the Same?", "🪞", ["shapes", "patterns"]),
      c("c5-6", "Be My Multiple, I'll be Your Factor", "🔢", ["factors_multiples"]),
      c("c5-7", "Can You See the Pattern?", "🌀", ["patterns"]),
      c("c5-8", "Mapping Your Way", "🗺️", ["shapes"]),
      c("c5-9", "Boxes and Sketches", "📦", ["shapes", "mensuration_volume"]),
      c("c5-10", "Tenths and Hundredths", "💯", ["decimals"]),
      c("c5-11", "Area and its Boundary", "🧮", ["area_perimeter"]),
      c("c5-12", "Smart Charts", "📊", ["data_mean"]),
      c("c5-13", "Ways to Multiply and Divide", "✖️", ["multiplication", "division"]),
      c("c5-14", "How Big? How Heavy?", "⚖️", ["measurement", "mensuration_volume"]),
    ],
  },
  {
    id: 6, label: "Class 6", emoji: "🦉", color: "#FFD93D",
    chapters: [
      c("c6-1", "Knowing Our Numbers", "🔢", ["place_value", "comparison"]),
      c("c6-2", "Whole Numbers", "0️⃣", ["addition", "subtraction"]),
      c("c6-3", "Playing with Numbers", "🎲", ["factors_multiples"]),
      c("c6-4", "Basic Geometrical Ideas", "📐", ["shapes"]),
      c("c6-5", "Understanding Elementary Shapes", "🔷", ["shapes"]),
      c("c6-6", "Integers", "➖", ["integers"]),
      c("c6-7", "Fractions", "½", ["fractions"]),
      c("c6-8", "Decimals", "·", ["decimals"]),
      c("c6-9", "Data Handling", "📊", ["data_mean"]),
      c("c6-10", "Mensuration", "📏", ["area_perimeter"]),
      c("c6-11", "Algebra", "🅧", ["algebra"]),
      c("c6-12", "Ratio and Proportion", "⚖️", ["ratio"]),
      c("c6-13", "Symmetry", "🦋", ["shapes"]),
      c("c6-14", "Practical Geometry", "📐", ["shapes"]),
    ],
  },
  {
    id: 7, label: "Class 7", emoji: "🦄", color: "#FF6B9D",
    chapters: [
      c("c7-1", "Integers", "➖", ["integers"]),
      c("c7-2", "Fractions and Decimals", "½", ["fractions", "decimals"]),
      c("c7-3", "Data Handling", "📊", ["data_mean"]),
      c("c7-4", "Simple Equations", "🅧", ["linear_equation"]),
      c("c7-5", "Lines and Angles", "📐", ["shapes"]),
      c("c7-6", "Triangle and its Properties", "🔺", ["shapes"]),
      c("c7-7", "Comparing Quantities", "%", ["percentage", "ratio"]),
      c("c7-8", "Rational Numbers", "ℚ", ["fractions", "integers"]),
      c("c7-9", "Perimeter and Area", "🧮", ["area_perimeter"]),
      c("c7-10", "Algebraic Expressions", "🅧", ["algebra"]),
      c("c7-11", "Exponents and Powers", "ⁿ", ["exponents"]),
      c("c7-12", "Symmetry", "🦋", ["shapes"]),
      c("c7-13", "Visualising Solid Shapes", "🧊", ["mensuration_volume", "shapes"]),
    ],
  },
  {
    id: 8, label: "Class 8", emoji: "🚀", color: "#4ECDC4",
    chapters: [
      c("c8-1", "Rational Numbers", "ℚ", ["fractions", "integers"]),
      c("c8-2", "Linear Equations in One Variable", "🅧", ["linear_equation"]),
      c("c8-3", "Understanding Quadrilaterals", "▱", ["shapes"]),
      c("c8-4", "Data Handling", "📊", ["data_mean"]),
      c("c8-5", "Squares and Square Roots", "√", ["squares_cubes"]),
      c("c8-6", "Cubes and Cube Roots", "∛", ["squares_cubes"]),
      c("c8-7", "Comparing Quantities", "%", ["percentage", "profit_loss", "simple_interest"]),
      c("c8-8", "Algebraic Expressions and Identities", "🅧", ["algebra"]),
      c("c8-9", "Mensuration", "📐", ["area_perimeter", "mensuration_volume"]),
      c("c8-10", "Exponents and Powers", "ⁿ", ["exponents"]),
      c("c8-11", "Direct and Inverse Proportions", "⚖️", ["ratio"]),
      c("c8-12", "Factorisation", "🅧", ["algebra", "factors_multiples"]),
      c("c8-13", "Introduction to Graphs", "📈", ["data_mean", "algebra"]),
    ],
  },
];

export const WORKSHEETS_PER_CHAPTER = 8; // ≥100 per class
export const QUESTIONS_PER_WORKSHEET = 10;

export function getClass(id: number) {
  return CURRICULUM.find((cl) => cl.id === id);
}
export function getChapter(classId: number, chapterId: string) {
  return getClass(classId)?.chapters.find((ch) => ch.id === chapterId);
}
export function worksheetCountForClass(classId: number) {
  return (getClass(classId)?.chapters.length ?? 0) * WORKSHEETS_PER_CHAPTER;
}

export const TOPIC_LABEL: Record<Topic, string> = {
  counting: "Counting",
  comparison: "Comparing numbers",
  addition: "Addition",
  subtraction: "Subtraction",
  multiplication: "Multiplication",
  division: "Division",
  place_value: "Place value",
  time: "Telling time",
  money: "Money",
  measurement: "Measurement",
  patterns: "Patterns",
  shapes: "Shapes & geometry",
  fractions: "Fractions",
  decimals: "Decimals",
  factors_multiples: "Factors & multiples",
  area_perimeter: "Area & perimeter",
  data_mean: "Data & averages",
  integers: "Integers",
  algebra: "Algebra",
  ratio: "Ratio & proportion",
  percentage: "Percentage",
  exponents: "Exponents",
  squares_cubes: "Squares & cubes",
  mensuration_volume: "Volume",
  linear_equation: "Linear equations",
  profit_loss: "Profit & loss",
  simple_interest: "Simple interest",
};