import type { Topic } from "@/data/curriculum";
import { TOPIC_LABEL } from "@/data/curriculum";
import { Storage, type Attempt, type SavedReport } from "@/lib/storage";

export function buildReport(attempts: Attempt[]): SavedReport {
  const map = new Map<Topic, { correct: number; total: number }>();
  for (const a of attempts) {
    const cur = map.get(a.topic) ?? { correct: 0, total: 0 };
    cur.total++;
    if (a.correct) cur.correct++;
    map.set(a.topic, cur);
  }
  const perTopic = [...map.entries()].map(([topic, v]) => ({
    topic,
    correct: v.correct,
    total: v.total,
    accuracy: v.total ? v.correct / v.total : 0,
  }));
  perTopic.sort((a, b) => a.accuracy - b.accuracy);
  const total = attempts.length;
  const correct = attempts.filter((a) => a.correct).length;
  return {
    ts: Date.now(),
    totalAttempts: total,
    accuracy: total ? correct / total : 0,
    perTopic,
    weak: perTopic.filter((t) => t.total >= 3 && t.accuracy < 0.6).map((t) => t.topic),
    strong: perTopic.filter((t) => t.total >= 3 && t.accuracy >= 0.85).map((t) => t.topic),
  };
}

export function snapshotAndSave(): SavedReport {
  const r = buildReport(Storage.getAttempts());
  Storage.saveReport(r);
  return r;
}

export interface TopicTip {
  topic: Topic;
  label: string;
  tip: string;
}

const TIPS: Record<Topic, string> = {
  counting: "Practise counting real objects (buttons, spoons) up to 20, then 100, going forwards and backwards.",
  comparison: "Use number cards: draw two, ask which is bigger and why. Discuss place value.",
  addition: "Use a number line or fingers for facts up to 10, then ten-frames for 11–20.",
  subtraction: "Show 'take-away' physically with snacks or coins, then move to written column subtraction.",
  multiplication: "Drill tables 2, 5 and 10 first; then 3, 4, 6. Skip-counting aloud works wonders.",
  division: "Frame as equal sharing — 'share 12 sweets among 4 friends'. Link back to times tables.",
  place_value: "Use a chart with H-T-O columns. Build numbers with ₹100, ₹10, ₹1 paper notes.",
  time: "Practise reading an analog clock daily — start with o'clock and half past.",
  money: "Play 'shopkeeper' at home — child gives change for ₹10, ₹50, ₹100 notes.",
  measurement: "Measure household items with a ruler and weighing scale; convert cm↔m, g↔kg.",
  patterns: "Spot patterns in tiles, fabrics, and number sequences. Ask 'what comes next?'.",
  shapes: "Identify shapes in the house; count sides and corners. Draw nets of cube and cuboid.",
  fractions: "Cut a roti or pizza — show ½, ¼, ¾. Practise adding fractions with the same denominator.",
  decimals: "Use ₹ and paise: ₹2.50 = 2 rupees 50 paise. Line up decimal points when adding.",
  factors_multiples: "List factors of small numbers; find LCM and HCF using prime factorisation.",
  area_perimeter: "Measure a notebook or table — calculate area and perimeter together.",
  data_mean: "Make a tally chart of family members' ages or weekly spending; compute mean and mode.",
  integers: "Use a thermometer or number line to visualise negative numbers and their addition.",
  algebra: "Treat x as a 'mystery number'. Use balance-scale analogy when solving equations.",
  ratio: "Use cooking recipes — if 2 cups serve 4, how many for 10? Discuss direct proportion.",
  percentage: "Use shop discount labels — practise 10%, 25%, 50% off mentally.",
  exponents: "Build up: 2,4,8,16,32 to show repeated multiplication. Compare 2³ vs 3².",
  squares_cubes: "Memorise squares 1–20 and cubes 1–10. Use them to estimate roots.",
  mensuration_volume: "Stack cubes (dice) to count volume; compute volume of cereal boxes at home.",
  linear_equation: "Show step-by-step 'do same on both sides'. Verify by substituting back.",
  profit_loss: "Use shop bills: discuss cost price, selling price, profit % and loss %.",
  simple_interest: "Talk about bank savings — calculate SI on small principals over 1–3 years.",
};

export function tipsForWeak(topics: Topic[]): TopicTip[] {
  return topics.map((t) => ({ topic: t, label: TOPIC_LABEL[t], tip: TIPS[t] }));
}

export function compareToPrevious(current: SavedReport, previous?: SavedReport) {
  if (!previous) return null;
  const diff = (current.accuracy - previous.accuracy) * 100;
  const improvedTopics: { topic: Topic; from: number; to: number }[] = [];
  const declinedTopics: { topic: Topic; from: number; to: number }[] = [];
  for (const t of current.perTopic) {
    const prev = previous.perTopic.find((p) => p.topic === t.topic);
    if (!prev || prev.total < 2 || t.total < 2) continue;
    const delta = (t.accuracy - prev.accuracy) * 100;
    if (delta >= 10) improvedTopics.push({ topic: t.topic, from: prev.accuracy * 100, to: t.accuracy * 100 });
    if (delta <= -10) declinedTopics.push({ topic: t.topic, from: prev.accuracy * 100, to: t.accuracy * 100 });
  }
  return { accuracyDelta: diff, improvedTopics, declinedTopics };
}