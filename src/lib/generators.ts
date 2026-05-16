import type { Topic } from "@/data/curriculum";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashSeed(...parts: (string | number)[]) {
  let h = 2166136261 >>> 0;
  const s = parts.join("|");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface Question {
  prompt: string;
  answer: string;
  options?: string[];
  hint?: string;
}

type Gen = (rng: () => number, classId: number) => Question;

const ri = (rng: () => number, min: number, max: number) =>
  Math.floor(rng() * (max - min + 1)) + min;
const pick = <T>(rng: () => number, arr: T[]) => arr[Math.floor(rng() * arr.length)];
const mcq = (correct: string, distractors: string[], rng: () => number): string[] => {
  const opts = Array.from(new Set([correct, ...distractors]));
  while (opts.length < 4) opts.push(String(Number(correct) + opts.length + 7));
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return opts.slice(0, 4);
};
const youngClass = (classId: number) => classId <= 4;

const NAMES = ["Aarav","Diya","Kabir","Ishita","Vivaan","Anaya","Reyansh","Myra","Aditya","Saanvi","Arjun","Aanya","Vihaan","Pari","Rohan","Tara","Yash","Kiara","Dev","Riya"];
const ITEMS = ["mangoes","laddoos","pencils","marbles","chocolates","crayons","apples","stickers","books","balloons","biscuits","oranges","erasers","rupees","candies"];
const SHOPS = ["a bakery","the market","a stationery shop","a fruit stall","a sweet shop"];

// ===== Calculation generators =====
const GENERATORS: Record<Topic, Gen> = {
  counting: (rng, classId) => {
    const max = classId <= 1 ? 9 : classId <= 2 ? 50 : classId <= 3 ? 500 : 9999;
    const items = ["🍎","⭐","🐝","🎈","🌸","🍪","🍇","🚗","🐶","🌟"];
    if (classId <= 2) {
      const n = ri(rng, 2, Math.min(10, max));
      const it = pick(rng, items);
      return { prompt: `How many ${it} do you see? ${it.repeat(n)}`, answer: String(n),
        options: mcq(String(n), [String(n + 1), String(Math.max(0, n - 1)), String(n + 2)], rng) };
    }
    const a = ri(rng, Math.floor(max / 4), max);
    const b = ri(rng, 1, 9);
    return { prompt: `What comes ${b} after ${a}?`, answer: String(a + b) };
  },
  comparison: (rng, classId) => {
    const max = classId <= 2 ? 50 : classId <= 4 ? 1000 : 100000;
    const a = ri(rng, 1, max); let b = ri(rng, 1, max);
    if (a === b) b += 1;
    return { prompt: `Choose the correct sign:  ${a}  ?  ${b}`, answer: a > b ? ">" : "<", options: ["<", ">", "="] };
  },
  addition: (rng, classId) => {
    const max = classId <= 1 ? 9 : classId <= 2 ? 50 : classId <= 4 ? 999 : 9999;
    const a = ri(rng, 1, max), b = ri(rng, 1, max), ans = a + b;
    return youngClass(classId)
      ? { prompt: `${a} + ${b} = ?`, answer: String(ans), options: mcq(String(ans), [String(ans + 1), String(ans - 1), String(ans + 2)], rng) }
      : { prompt: `${a} + ${b} = ?`, answer: String(ans) };
  },
  subtraction: (rng, classId) => {
    const max = classId <= 1 ? 9 : classId <= 2 ? 50 : classId <= 4 ? 999 : 9999;
    const a = ri(rng, Math.ceil(max / 2), max), b = ri(rng, 1, a), ans = a - b;
    return youngClass(classId)
      ? { prompt: `${a} − ${b} = ?`, answer: String(ans), options: mcq(String(ans), [String(ans + 1), String(Math.max(0, ans - 1)), String(ans + 2)], rng) }
      : { prompt: `${a} − ${b} = ?`, answer: String(ans) };
  },
  multiplication: (rng, classId) => {
    const max = classId <= 3 ? 10 : classId <= 5 ? 25 : 99;
    const a = ri(rng, 2, max), b = ri(rng, 2, max), ans = a * b;
    return youngClass(classId)
      ? { prompt: `${a} × ${b} = ?`, answer: String(ans), options: mcq(String(ans), [String(ans + a), String(ans - b), String(ans + 1)], rng) }
      : { prompt: `${a} × ${b} = ?`, answer: String(ans) };
  },
  division: (rng, classId) => {
    const max = classId <= 3 ? 10 : classId <= 5 ? 20 : 50;
    const b = ri(rng, 2, max), q = ri(rng, 2, max), a = b * q;
    return youngClass(classId)
      ? { prompt: `${a} ÷ ${b} = ?`, answer: String(q), options: mcq(String(q), [String(q + 1), String(Math.max(1, q - 1)), String(q + 2)], rng) }
      : { prompt: `${a} ÷ ${b} = ?`, answer: String(q) };
  },
  place_value: (rng, classId) => {
    const digits = classId <= 2 ? 2 : classId <= 4 ? 4 : 6;
    const n = ri(rng, Math.pow(10, digits - 1), Math.pow(10, digits) - 1);
    const s = String(n);
    const idx = ri(rng, 0, s.length - 1);
    const digit = s[idx];
    const place = Math.pow(10, s.length - 1 - idx);
    const val = parseInt(digit) * place;
    return { prompt: `In the number ${n}, what is the place value of the digit ${digit}?`, answer: String(val),
      options: mcq(String(val), [String(val * 10), String(parseInt(digit)), String(Math.max(1, val / 10))], rng) };
  },
  time: (rng) => {
    const h = ri(rng, 1, 12);
    const m = pick(rng, [0, 15, 30, 45]);
    const ans = `${h}:${String(m).padStart(2, "0")}`;
    const labels = m === 0 ? `${h} o'clock` : m === 15 ? `quarter past ${h}` : m === 30 ? `half past ${h}` : `quarter to ${(h % 12) + 1}`;
    return { prompt: `Write "${labels}" as a clock time (h:mm):`, answer: ans };
  },
  money: (rng, classId) => {
    const price = ri(rng, 5, classId <= 3 ? 50 : 500);
    const paid = price + ri(rng, 1, 50);
    return { prompt: `You buy a toy for ₹${price} and pay ₹${paid}. How much change do you get?`, answer: String(paid - price) };
  },
  measurement: (rng) => {
    const cm = ri(rng, 1, 9) * 100 + ri(rng, 0, 99);
    return { prompt: `Convert ${cm} cm into metres and centimetres. (format: Xm Ycm)`, answer: `${Math.floor(cm / 100)}m ${cm % 100}cm` };
  },
  patterns: (rng) => {
    const start = ri(rng, 1, 20), step = ri(rng, 2, 9);
    const seq = [start, start + step, start + 2 * step, start + 3 * step];
    const next = start + 4 * step;
    return { prompt: `What comes next?  ${seq.join(", ")}, ?`, answer: String(next),
      options: mcq(String(next), [String(next + 1), String(next - step), String(next + step)], rng) };
  },
  shapes: (rng) => {
    const shape = pick(rng, [
      { name: "triangle", sides: 3 }, { name: "square", sides: 4 },
      { name: "pentagon", sides: 5 }, { name: "hexagon", sides: 6 },
      { name: "octagon", sides: 8 }, { name: "rectangle", sides: 4 },
    ]);
    return { prompt: `How many sides does a ${shape.name} have?`, answer: String(shape.sides),
      options: mcq(String(shape.sides), [String(shape.sides + 1), String(Math.max(3, shape.sides - 1)), String(shape.sides + 2)], rng) };
  },
  fractions: (rng, classId) => {
    const d = ri(rng, 2, 12);
    const n1 = ri(rng, 1, d - 1);
    const n2 = ri(rng, 1, Math.max(1, d - n1));
    if (classId <= 5) return { prompt: `${n1}/${d} + ${n2}/${d} = ? (in form a/b)`, answer: `${n1 + n2}/${d}` };
    const d2 = ri(rng, 2, 12);
    return { prompt: `${n1}/${d} × ${n2}/${d2} = ? (in form a/b, not simplified is ok)`, answer: `${n1 * n2}/${d * d2}` };
  },
  decimals: (rng) => {
    const a = ri(rng, 1, 99) / 10, b = ri(rng, 1, 99) / 10;
    return { prompt: `${a.toFixed(1)} + ${b.toFixed(1)} = ?`, answer: (a + b).toFixed(1) };
  },
  factors_multiples: (rng) => {
    const n = ri(rng, 12, 100);
    const factors: number[] = [];
    for (let i = 1; i <= n; i++) if (n % i === 0) factors.push(i);
    return { prompt: `How many factors does ${n} have?`, answer: String(factors.length) };
  },
  area_perimeter: (rng, classId) => {
    const l = ri(rng, 2, classId <= 5 ? 20 : 50), w = ri(rng, 2, classId <= 5 ? 20 : 50);
    return rng() > 0.5
      ? { prompt: `Area of a rectangle ${l} × ${w} = ? (sq units)`, answer: String(l * w) }
      : { prompt: `Perimeter of a rectangle ${l} × ${w} = ? (units)`, answer: String(2 * (l + w)) };
  },
  data_mean: (rng) => {
    const n = 5; const nums: number[] = []; let sum = 0;
    for (let i = 0; i < n; i++) { const x = ri(rng, 1, 20); nums.push(x); sum += x; }
    const target = Math.round(sum / n) * n;
    nums[n - 1] += target - sum;
    if (nums[n - 1] < 1) nums[n - 1] = 1;
    const finalSum = nums.reduce((a, b) => a + b, 0);
    return { prompt: `Find the mean of: ${nums.join(", ")}`, answer: (finalSum / n).toFixed(1).replace(/\.0$/, "") };
  },
  integers: (rng) => {
    const a = ri(rng, -20, 20), b = ri(rng, -20, 20);
    return { prompt: `(${a}) + (${b}) = ?`, answer: String(a + b) };
  },
  algebra: (rng) => {
    const x = ri(rng, 1, 20), a = ri(rng, 2, 9), b = ri(rng, 1, 20);
    return { prompt: `Solve for x:  ${a}x + ${b} = ${a * x + b}`, answer: String(x) };
  },
  ratio: (rng) => {
    const k = ri(rng, 2, 9), a = ri(rng, 2, 9), b = ri(rng, 2, 9);
    return { prompt: `If ${a} : ${b} = ${a * k} : ?, find the missing number.`, answer: String(b * k) };
  },
  percentage: (rng) => {
    const p = pick(rng, [5, 10, 15, 20, 25, 40, 50, 75]);
    const base = ri(rng, 2, 20) * 10;
    return { prompt: `${p}% of ${base} = ?`, answer: String((p * base) / 100) };
  },
  exponents: (rng, classId) => {
    const a = ri(rng, 2, classId <= 7 ? 6 : 9);
    const n = ri(rng, 2, classId <= 7 ? 3 : 4);
    return { prompt: `${a}^${n} = ?`, answer: String(Math.pow(a, n)) };
  },
  squares_cubes: (rng) => {
    const n = ri(rng, 2, 20);
    return rng() > 0.5
      ? { prompt: `${n}³ = ?`, answer: String(n * n * n) }
      : { prompt: `${n}² = ?`, answer: String(n * n) };
  },
  mensuration_volume: (rng) => {
    const l = ri(rng, 2, 12), w = ri(rng, 2, 12), h = ri(rng, 2, 12);
    return { prompt: `Volume of a cuboid ${l} × ${w} × ${h} = ? (cubic units)`, answer: String(l * w * h) };
  },
  linear_equation: (rng) => {
    const x = ri(rng, 1, 20), a = ri(rng, 2, 9), b = ri(rng, 1, 20);
    return { prompt: `Solve for x:  ${a}x − ${b} = ${a * x - b}`, answer: String(x) };
  },
  profit_loss: (rng) => {
    const cp = ri(rng, 100, 900);
    const profitPct = pick(rng, [10, 20, 25, 50]);
    return { prompt: `Cost price ₹${cp}, profit ${profitPct}%. What is the selling price?`, answer: String(cp + (cp * profitPct) / 100) };
  },
  simple_interest: (rng) => {
    const p = ri(rng, 1, 20) * 1000;
    const r = pick(rng, [4, 5, 6, 8, 10]);
    const t = ri(rng, 1, 5);
    return { prompt: `Find Simple Interest. Principal=₹${p}, Rate=${r}%, Time=${t} yrs`, answer: String((p * r * t) / 100) };
  },
};

// ===== Word-problem generators (one of these every 4 questions) =====
const WORD_GENERATORS: Record<Topic, Gen> = {
  counting: (rng) => {
    const name = pick(rng, NAMES), item = pick(rng, ITEMS), n = ri(rng, 3, 20);
    return { prompt: `${name} counted ${item} in the garden and found ${n - 1}, then saw 1 more. How many ${item} in total?`, answer: String(n) };
  },
  comparison: (rng) => {
    const a = pick(rng, NAMES), b = pick(rng, NAMES.filter(x => x !== a) || NAMES);
    const x = ri(rng, 10, 200), y = ri(rng, 10, 200);
    const winner = x > y ? a : y > x ? b : a;
    return { prompt: `${a} has ${x} stickers and ${b} has ${y} stickers. Who has more? (write the name)`, answer: winner };
  },
  addition: (rng, classId) => {
    const name = pick(rng, NAMES), item = pick(rng, ITEMS);
    const max = classId <= 3 ? 50 : 500;
    const a = ri(rng, 5, max), b = ri(rng, 5, max);
    return { prompt: `${name} had ${a} ${item}. Her friend gave her ${b} more. How many ${item} does she have now?`, answer: String(a + b) };
  },
  subtraction: (rng, classId) => {
    const name = pick(rng, NAMES), item = pick(rng, ITEMS);
    const max = classId <= 3 ? 50 : 500;
    const a = ri(rng, 20, max), b = ri(rng, 1, a - 1);
    return { prompt: `${name} had ${a} ${item} and gave ${b} to a friend. How many ${item} are left?`, answer: String(a - b) };
  },
  multiplication: (rng, classId) => {
    const name = pick(rng, NAMES), item = pick(rng, ITEMS);
    const max = classId <= 4 ? 10 : 20;
    const boxes = ri(rng, 2, max), per = ri(rng, 2, max);
    return { prompt: `${name} bought ${boxes} boxes of ${item}. Each box has ${per}. How many ${item} in all?`, answer: String(boxes * per) };
  },
  division: (rng) => {
    const name = pick(rng, NAMES), item = pick(rng, ITEMS);
    const per = ri(rng, 2, 12), groups = ri(rng, 2, 12);
    return { prompt: `${name} shared ${per * groups} ${item} equally among ${groups} friends. How many did each get?`, answer: String(per) };
  },
  place_value: (rng) => {
    const n = ri(rng, 1000, 99999), s = String(n);
    const idx = ri(rng, 0, s.length - 1);
    const place = Math.pow(10, s.length - 1 - idx);
    return { prompt: `In ${name_or("the number")} ${n}, what is the place value of digit ${s[idx]}?`, answer: String(parseInt(s[idx]) * place) };
  },
  time: (rng) => {
    const name = pick(rng, NAMES);
    const h = ri(rng, 1, 10);
    const dur = ri(rng, 1, 3);
    return { prompt: `${name}'s class started at ${h}:00 and ended after ${dur} hours. What time did it end? (h:mm)`, answer: `${h + dur}:00` };
  },
  money: (rng) => {
    const name = pick(rng, NAMES);
    const item = pick(rng, ["a notebook","a chocolate","a pen","a toy"]);
    const price = ri(rng, 5, 200), qty = ri(rng, 2, 6), paid = price * qty + ri(rng, 1, 50);
    return { prompt: `${name} bought ${qty} of ${item} at ₹${price} each and paid with ₹${paid}. How much change?`, answer: String(paid - price * qty) };
  },
  measurement: (rng) => {
    const name = pick(rng, NAMES);
    const m = ri(rng, 2, 9), cm = ri(rng, 10, 99);
    return { prompt: `${name}'s ribbon is ${m}m ${cm}cm long. What is its total length in cm?`, answer: String(m * 100 + cm) };
  },
  patterns: (rng) => {
    const start = ri(rng, 2, 10), step = ri(rng, 2, 8);
    const seq = [start, start + step, start + 2 * step];
    return { prompt: `A pattern goes ${seq.join(", ")}, … . What is the 6th number?`, answer: String(start + 5 * step) };
  },
  shapes: (rng) => {
    const name = pick(rng, NAMES);
    const obj = pick(rng, [
      { thing: "a stop sign", ans: "octagon" },
      { thing: "a slice of pizza", ans: "triangle" },
      { thing: "a chess board square", ans: "square" },
      { thing: "a honeycomb cell", ans: "hexagon" },
    ]);
    return { prompt: `${name} saw ${obj.thing}. What shape is it?`, answer: obj.ans };
  },
  fractions: (rng) => {
    const name = pick(rng, NAMES);
    const d = ri(rng, 3, 8), n = ri(rng, 1, d - 1);
    return { prompt: `${name} ate ${n} out of ${d} slices of a pizza. What fraction did she eat? (a/b)`, answer: `${n}/${d}` };
  },
  decimals: (rng) => {
    const a = ri(rng, 10, 99) / 10, b = ri(rng, 10, 99) / 10;
    return { prompt: `A bottle has ${a.toFixed(1)}L of juice. ${b.toFixed(1)}L more is poured in. Total litres?`, answer: (a + b).toFixed(1) };
  },
  factors_multiples: (rng) => {
    const n = ri(rng, 3, 9), k = ri(rng, 3, 6);
    return { prompt: `Find the ${k}th multiple of ${n}.`, answer: String(n * k) };
  },
  area_perimeter: (rng) => {
    const name = pick(rng, NAMES);
    const l = ri(rng, 3, 15), w = ri(rng, 3, 15);
    return { prompt: `${name}'s garden is ${l}m by ${w}m. What is its area in sq m?`, answer: String(l * w) };
  },
  data_mean: (rng) => {
    const name = pick(rng, NAMES);
    const a = ri(rng, 1, 10), b = ri(rng, 1, 10), c = ri(rng, 1, 10);
    return { prompt: `${name} scored ${a}, ${b} and ${c} in three tests. What is the average?`, answer: ((a + b + c) / 3).toFixed(2).replace(/\.?0+$/, "") };
  },
  integers: (rng) => {
    const t = ri(rng, -10, -1), rise = ri(rng, 2, 20);
    return { prompt: `Temperature was ${t}°C. It rose by ${rise}°C. New temperature?`, answer: String(t + rise) };
  },
  algebra: (rng) => {
    const name = pick(rng, NAMES);
    const x = ri(rng, 2, 15), add = ri(rng, 1, 10);
    return { prompt: `${name}'s age plus ${add} equals ${x + add}. How old is ${name}?`, answer: String(x) };
  },
  ratio: (rng) => {
    const total = ri(rng, 4, 9) * 5;
    const a = ri(rng, 1, 4), b = ri(rng, 1, 4);
    const part = total / (a + b);
    if (!Number.isInteger(part)) return GENERATORS.ratio(rng, 6);
    return { prompt: `Divide ${total} chocolates in ratio ${a}:${b}. How many does the first child get?`, answer: String(part * a) };
  },
  percentage: (rng) => {
    const total = ri(rng, 2, 10) * 50;
    const p = pick(rng, [10, 20, 25, 40, 50]);
    return { prompt: `A shirt costs ₹${total}. With ${p}% discount, how much do you save?`, answer: String((p * total) / 100) };
  },
  exponents: (rng) => {
    const a = ri(rng, 2, 5);
    return { prompt: `A square room has sides of ${a}m. Express the area as a power of ${a}. (eg ${a}^n — answer n)`, answer: "2" };
  },
  squares_cubes: (rng) => {
    const n = ri(rng, 2, 12);
    return { prompt: `A square garden has side ${n}m. What is its area?`, answer: String(n * n) };
  },
  mensuration_volume: (rng) => {
    const l = ri(rng, 2, 10), w = ri(rng, 2, 10), h = ri(rng, 2, 10);
    return { prompt: `A water tank is ${l}m × ${w}m × ${h}m. What is its volume in cubic m?`, answer: String(l * w * h) };
  },
  linear_equation: (rng) => {
    const x = ri(rng, 2, 15), a = ri(rng, 2, 6);
    return { prompt: `${a} times a number minus 5 equals ${a * x - 5}. Find the number.`, answer: String(x) };
  },
  profit_loss: (rng) => {
    const cp = ri(rng, 50, 900), sp = cp + ri(rng, 10, 200);
    return { prompt: `A shopkeeper bought a watch for ₹${cp} and sold it for ₹${sp}. What is the profit?`, answer: String(sp - cp) };
  },
  simple_interest: (rng) => {
    const p = ri(rng, 1, 10) * 1000, r = pick(rng, [4, 5, 8, 10]), t = ri(rng, 1, 4);
    return { prompt: `${pick(rng, NAMES)} deposited ₹${p} at ${r}% per year for ${t} years. Find the simple interest.`, answer: String((p * r * t) / 100) };
  },
};

function name_or(s: string) { return s; }

// ===== Estimate / reasoning generators (rounding, "about how many", closest) =====
// Generic builder: ask the student to pick the closest round number to a real answer.
function estimateFromQuestion(q: Question, rng: () => number): Question | null {
  const n = Number(q.answer);
  if (!Number.isFinite(n) || Math.abs(n) < 10) return null;
  const mag = Math.pow(10, Math.max(1, Math.floor(Math.log10(Math.abs(n)))));
  const rounded = Math.round(n / mag) * mag;
  const distractors = [rounded + mag, rounded - mag, rounded + 2 * mag].filter(x => x !== rounded);
  return {
    prompt: `Estimate: about how much is\n${q.prompt.replace(/= \?$/, "")} ?  (pick the closest)`,
    answer: String(rounded),
    options: mcq(String(rounded), distractors.map(String), rng),
  };
}

/**
 * Generates a fresh worksheet. Uses a random seed per call so questions vary
 * every time the worksheet is opened. Avoids any prompt in `seen` (a Set of
 * already-served prompt strings); if exhausted, falls back to a fresh question.
 * Question kinds rotate in a balanced 4-step cycle: solve, estimate, solve, word
 * — so over multiple openings students see a mix of practice, reasoning and
 * real-world problems instead of just one kind.
 */
export function generateWorksheet(opts: {
  classId: number;
  chapterId: string;
  worksheetIndex: number;
  topics: Topic[];
  count: number;
  seed?: number;
  seen?: Set<string>;
}): { topic: Topic; question: Question }[] {
  const { classId, topics, count } = opts;
  const baseSeed = opts.seed ?? ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
  const rng = mulberry32(baseSeed);
  const seen = opts.seen ?? new Set<string>();
  const out: { topic: Topic; question: Question }[] = [];
  const localUsed = new Set<string>();

  // Shuffle topic order per worksheet so the same topic doesn't always land on the same slot.
  const topicOrder = [...topics];
  for (let i = topicOrder.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [topicOrder[i], topicOrder[j]] = [topicOrder[j], topicOrder[i]];
  }

  // Balanced kind cycle. Offset shifts per worksheet so the same index isn't always "word".
  const KINDS: ("solve" | "estimate" | "word")[] = ["solve", "estimate", "solve", "word"];
  const kindOffset = Math.floor(rng() * KINDS.length);

  for (let i = 0; i < count; i++) {
    const topic = topicOrder[i % topicOrder.length];
    const kind = KINDS[(i + kindOffset) % KINDS.length];
    const gen = kind === "word" ? WORD_GENERATORS[topic] : GENERATORS[topic];

    let q: Question | null = null;
    for (let attempt = 0; attempt < 60; attempt++) {
      const qRng = mulberry32(hashSeed(baseSeed, i, attempt));
      let cand = gen(qRng, classId);
      if (kind === "estimate") {
        const est = estimateFromQuestion(cand, qRng);
        if (est) cand = est;
        // if estimate can't be derived, keep the plain solve question (still fine)
      }
      if (!seen.has(cand.prompt) && !localUsed.has(cand.prompt)) {
        q = cand;
        break;
      }
    }
    // last resort — accept whatever (also clears `seen` for this topic to recycle)
    if (!q) {
      const qRng = mulberry32(hashSeed(baseSeed, i, 999, rng() * 1e9));
      q = gen(qRng, classId);
    }

    localUsed.add(q.prompt);
    seen.add(q.prompt);
    out.push({ topic, question: q });
  }
  return out;
}

export function normalizeAnswer(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, "");
}
