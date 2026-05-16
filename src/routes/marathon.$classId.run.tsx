import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/AppHeader";
import { getClass, TOPIC_LABEL, type Topic } from "@/data/curriculum";
import { normalizeAnswer, type Question } from "@/lib/generators";
import { DIFFICULTY_META, MARATHON_DURATION_MS, nextMarathonQuestion, type Difficulty } from "@/lib/marathon";
import { Storage, type Attempt } from "@/lib/storage";

type Search = { d: Difficulty };
const DIFFS: Difficulty[] = ["easy", "medium", "hard", "overload"];

export const Route = createFileRoute("/marathon/$classId/run")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const d = (s.d as Difficulty) ?? "medium";
    return { d: DIFFS.includes(d) ? d : "medium" };
  },
  loader: ({ params }) => {
    const cls = getClass(Number(params.classId));
    if (!cls) throw notFound();
    return { cls };
  },
  head: ({ params }) => ({ meta: [{ title: `Marathon — Class ${params.classId}` }] }),
  component: MarathonRun,
});

function fmt(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function MarathonRun() {
  const { cls } = Route.useLoaderData();
  const { d: difficulty } = Route.useSearch() as Search;
  const meta = DIFFICULTY_META[difficulty];

  const seenRef = useRef<Set<string>>(new Set());
  const stepRef = useRef(0);
  const startTsRef = useRef<number>(Date.now());
  const attemptsRef = useRef<Attempt[]>([]);

  const [endsAt] = useState(() => Date.now() + MARATHON_DURATION_MS);
  const [remaining, setRemaining] = useState(MARATHON_DURATION_MS);
  const [current, setCurrent] = useState<{ topic: Topic; question: Question } | null>(null);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<null | { correct: boolean; correctAnswer: string }>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [done, setDone] = useState(false);

  // initial question
  useEffect(() => {
    const q = nextMarathonQuestion({ classId: cls.id, difficulty, seen: seenRef.current, step: stepRef.current++ });
    setCurrent(q);
    startTsRef.current = Date.now();
  }, [cls.id, difficulty]);

  // tick
  useEffect(() => {
    if (done) return;
    const t = setInterval(() => {
      const left = endsAt - Date.now();
      setRemaining(left);
      if (left <= 0) {
        finish();
        clearInterval(t);
      }
    }, 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endsAt, done]);

  function finish() {
    if (attemptsRef.current.length) Storage.addAttempts(attemptsRef.current);
    setDone(true);
  }

  function submit(value: string) {
    if (!current || feedback) return;
    const ok = normalizeAnswer(value) === normalizeAnswer(current.question.answer);
    const att: Attempt = {
      ts: Date.now(),
      classId: cls.id,
      chapterId: "marathon",
      worksheetIndex: -1,
      topic: current.topic,
      correct: ok,
      durationMs: Date.now() - startTsRef.current,
    };
    attemptsRef.current.push(att);
    setTotalCount((n) => n + 1);
    if (ok) setCorrectCount((n) => n + 1);
    setFeedback({ correct: ok, correctAnswer: current.question.answer });
  }

  function next() {
    if (endsAt - Date.now() <= 0) { finish(); return; }
    const q = nextMarathonQuestion({ classId: cls.id, difficulty, seen: seenRef.current, step: stepRef.current++ });
    setCurrent(q);
    setInput("");
    setFeedback(null);
    startTsRef.current = Date.now();
  }

  if (done) {
    const accuracy = totalCount ? Math.round((correctCount / totalCount) * 100) : 0;
    const medal = correctCount >= 100 ? "🏆" : correctCount >= 60 ? "🥇" : correctCount >= 30 ? "🥈" : "💪";
    return (
      <div className="min-h-screen bg-background bg-sprinkle">
        <AppHeader />
        <main className="mx-auto max-w-xl px-4 py-12">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="rounded-3xl border-2 border-foreground/10 bg-card p-8 text-center shadow-pop"
          >
            <div className="text-7xl">{medal}</div>
            <h1 className="mt-3 font-display text-3xl font-black">Marathon over!</h1>
            <p className="mt-2 text-muted-foreground">
              Difficulty: <b>{meta.label}</b> {meta.emoji}
            </p>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              <Stat label="Correct" value={correctCount} />
              <Stat label="Attempted" value={totalCount} />
              <Stat label="Accuracy" value={`${accuracy}%`} />
            </div>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Link
                to="/marathon/$classId" params={{ classId: String(cls.id) }}
                className="rounded-2xl bg-primary px-5 py-3 font-display font-extrabold text-primary-foreground shadow-pop-sm hover:opacity-90"
              >
                Run another →
              </Link>
              <Link
                to="/class/$classId" params={{ classId: String(cls.id) }}
                className="rounded-2xl bg-foreground/5 px-5 py-3 font-display font-extrabold hover:bg-foreground/10"
              >
                Back to class
              </Link>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  const item = current;
  const isMCQ = !!item?.question.options;
  const urgent = remaining < 5 * 60 * 1000;

  return (
    <div className="min-h-screen bg-background bg-sprinkle">
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 pb-20 pt-6">
        <div className="mb-3 text-xs font-semibold uppercase text-muted-foreground">
          <Link to="/class/$classId" params={{ classId: String(cls.id) }} className="hover:underline">{cls.label}</Link>{" "}
          / Marathon / {meta.label} {meta.emoji}
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-3 py-1 font-display text-lg font-extrabold tabular-nums ${urgent ? "bg-destructive/20 text-destructive" : "bg-foreground/5"}`}>
            ⏱ {fmt(remaining)}
          </span>
          <span className="rounded-full bg-accent/40 px-3 py-1 text-sm font-bold">⭐ {correctCount}</span>
          <span className="rounded-full bg-foreground/5 px-3 py-1 text-sm font-bold">Q {totalCount + (feedback ? 0 : 1)}</span>
          <button
            onClick={finish}
            className="ml-auto rounded-full bg-foreground/5 px-3 py-1 text-xs font-bold hover:bg-foreground/10"
          >
            End marathon
          </button>
        </div>

        {item && (
          <div key={totalCount} className="rounded-3xl border-2 border-foreground/10 bg-card p-6 shadow-pop animate-in fade-in slide-in-from-right-4 duration-200">
            <div className="text-xs font-semibold uppercase text-muted-foreground">{TOPIC_LABEL[item.topic]}</div>
            <div className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
              {item.question.prompt}
            </div>

            {isMCQ ? (
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {item.question.options!.map((opt) => {
                  const isPicked = input === opt;
                  const isAns = feedback && opt === item.question.answer;
                  const isWrong = feedback && isPicked && !feedback.correct;
                  return (
                    <button
                      key={opt}
                      onClick={() => { setInput(opt); submit(opt); }}
                      disabled={!!feedback}
                      className={`rounded-2xl border-2 px-4 py-4 text-left font-display text-lg font-bold transition active:translate-y-0.5
                        ${isAns ? "border-secondary bg-secondary/30" :
                          isWrong ? "border-destructive bg-destructive/15" :
                          isPicked ? "border-primary bg-primary/10" :
                          "border-foreground/10 bg-background hover:border-primary/40"}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <form
                onSubmit={(e) => { e.preventDefault(); if (input.trim()) submit(input); }}
                className="mt-5 flex flex-col gap-3 sm:flex-row"
              >
                <input
                  autoFocus
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={!!feedback}
                  placeholder="Type your answer"
                  className="flex-1 rounded-2xl border-2 border-foreground/10 bg-background px-4 py-3 font-display text-xl font-bold outline-none focus:border-primary"
                />
                {!feedback && (
                  <button type="submit" className="rounded-2xl bg-primary px-5 py-3 font-display font-extrabold text-primary-foreground shadow-pop-sm">
                    Check
                  </button>
                )}
              </form>
            )}

            {feedback && (
              <motion.div
                initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                className={`mt-5 rounded-2xl p-4 ${feedback.correct ? "bg-secondary/30" : "bg-destructive/10"}`}
              >
                <div className="font-display text-lg font-extrabold">
                  {feedback.correct ? "✅ Yes!" : `❌ Answer: ${feedback.correctAnswer}`}
                </div>
                <button
                  onClick={next}
                  className="mt-3 rounded-xl bg-foreground px-4 py-2 font-display font-extrabold text-background hover:opacity-90"
                >
                  Next question →
                </button>
              </motion.div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl bg-foreground/5 p-3">
      <div className="font-display text-2xl font-black">{value}</div>
      <div className="text-[11px] font-bold uppercase text-muted-foreground">{label}</div>
    </div>
  );
}
