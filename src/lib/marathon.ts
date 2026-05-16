import type { Topic } from "@/data/curriculum";
import { getClass } from "@/data/curriculum";
import { hashSeed } from "@/lib/generators";
// We reuse the same generator registries by importing the named export below.
// generators.ts exports GENERATORS/WORD_GENERATORS only internally, so re-import via generateWorksheet path:
// To keep changes minimal we duplicate the small dispatcher here using generateWorksheet for a single question.
import { generateWorksheet, type Question } from "@/lib/generators";

export type Difficulty = "easy" | "medium" | "hard" | "overload";

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; emoji: string; desc: string; delta: number; accent: string }
> = {
  easy: {
    label: "Easy",
    emoji: "🌱",
    desc: "Warm-up pace. Smaller numbers and simpler word problems.",
    delta: -1,
    accent: "bg-secondary/40",
  },
  medium: {
    label: "Medium",
    emoji: "⚡",
    desc: "Your class level. A balanced mix of all chapters.",
    delta: 0,
    accent: "bg-primary/20",
  },
  hard: {
    label: "Hard",
    emoji: "🔥",
    desc: "One class above. Bigger numbers and trickier stories.",
    delta: 2,
    accent: "bg-accent/40",
  },
  overload: {
    label: "Overload",
    emoji: "💀",
    desc: "Brain melter. Top-class numbers and multi-step word problems.",
    delta: 3,
    accent: "bg-destructive/20",
  },
};

export const MARATHON_DURATION_MS = 60 * 60 * 1000; // 1 hour

/** Pulls a single fresh question from the full class syllabus. */
export function nextMarathonQuestion(opts: {
  classId: number;
  difficulty: Difficulty;
  seen: Set<string>;
  step: number; // monotonically increasing — drives variety
}): { topic: Topic; question: Question } | null {
  const cls = getClass(opts.classId);
  if (!cls) return null;
  const allTopics: Topic[] = Array.from(
    new Set(cls.chapters.flatMap((ch) => ch.topics))
  );
  const virtualClass = Math.max(1, Math.min(8, opts.classId + DIFFICULTY_META[opts.difficulty].delta));
  const seed = hashSeed("marathon", opts.classId, opts.difficulty, opts.step, Math.random() * 1e9);

  // Use generateWorksheet to leverage existing kind-rotation + seen dedup.
  const batch = generateWorksheet({
    classId: virtualClass,
    chapterId: "marathon",
    worksheetIndex: opts.step,
    topics: allTopics,
    count: 1,
    seed,
    seen: opts.seen,
  });
  return batch[0] ?? null;
}
