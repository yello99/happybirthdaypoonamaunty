import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/AppHeader";
import {
  getClass, getChapter, QUESTIONS_PER_WORKSHEET,
  TOPIC_LABEL, type Chapter,
} from "@/data/curriculum";
import { generateWorksheet, normalizeAnswer } from "@/lib/generators";
import {
  Storage, type Attempt,
  computeStreak, todayCount, DAILY_GOAL,
} from "@/lib/storage";
import { SFX } from "@/lib/sfx";

export const Route = createFileRoute("/play/$classId/$chapterId/$worksheet")({
  head: ({ params }) => ({
    meta: [
      { title: `Worksheet ${Number(params.worksheet) + 1} — MathPop` },
    ],
  }),
  loader: ({ params }) => {
    const cls = getClass(Number(params.classId));
    const ch = getChapter(Number(params.classId), params.chapterId);
    if (!cls || !ch) throw notFound();
    return { cls, ch: ch as Chapter, worksheetIndex: Number(params.worksheet) };
  },
  component: PlayPage,
});

function PlayPage() {
  const { cls, ch, worksheetIndex } = Route.useLoaderData();
  const navigate = useNavigate();

  const questions = useMemo(
    () => {
      const seenKey = `ncert.seen.${cls.id}.${ch.id}`;
      let seenArr: string[] = [];
      try {
        if (typeof window !== "undefined") {
          seenArr = JSON.parse(localStorage.getItem(seenKey) || "[]");
        }
      } catch { seenArr = []; }
      // cap memory so the set can't grow forever
      if (seenArr.length > 2000) seenArr = seenArr.slice(-1000);
      const seen = new Set(seenArr);
      const qs = generateWorksheet({
        classId: cls.id, chapterId: ch.id, worksheetIndex,
        topics: ch.topics, count: QUESTIONS_PER_WORKSHEET,
        seed: (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0,
        seen,
      });
      if (typeof window !== "undefined") {
        try { localStorage.setItem(seenKey, JSON.stringify(Array.from(seen))); } catch {}
      }
      return qs;
    },
    [cls.id, ch.id, worksheetIndex, ch.topics]
  );

  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<null | { correct: boolean; correctAnswer: string }>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [startTs, setStartTs] = useState(() => Date.now());
  const [done, setDone] = useState(false);
  const [streakInfo, setStreakInfo] = useState<{ prev: number; next: number } | null>(null);

  const item = questions[idx];
  const total = questions.length;
  const correctCount = attempts.filter((a) => a.correct).length;

  const submit = (value: string) => {
    if (feedback) return;
    const ok = normalizeAnswer(value) === normalizeAnswer(item.question.answer);
    if (ok) SFX.correct(); else SFX.wrong();
    const att: Attempt = {
      ts: Date.now(),
      classId: cls.id,
      chapterId: ch.id,
      worksheetIndex,
      topic: item.topic,
      correct: ok,
      durationMs: Date.now() - startTs,
    };
    setAttempts((a) => [...a, att]);
    setFeedback({ correct: ok, correctAnswer: item.question.answer });
  };

  const next = () => {
    if (idx + 1 >= total) {
      const before = Storage.getAttempts();
      const prevStreak = computeStreak(before);
      Storage.addAttempts(attempts);
      const after = Storage.getAttempts();
      const nextStreak = computeStreak(after);
      setStreakInfo({ prev: prevStreak, next: nextStreak });
      SFX.finish();
      setDone(true);
    } else {
      SFX.tap();
      setIdx(idx + 1);
      setInput("");
      setFeedback(null);
      setStartTs(Date.now());
    }
  };

  if (done) {
    const accuracy = Math.round((correctCount / total) * 100);
    const medal = accuracy >= 90 ? "🏆" : accuracy >= 70 ? "🥇" : accuracy >= 50 ? "🥈" : "💪";
    const allAtts = Storage.getAttempts();
    const tToday = todayCount(allAtts);
    const goalPct = Math.min(100, Math.round((tToday / DAILY_GOAL) * 100));
    const streakUp = streakInfo && streakInfo.next > streakInfo.prev;
    const goalHit = tToday >= DAILY_GOAL && tToday - total < DAILY_GOAL;
    return (
      <div className="min-h-screen bg-background bg-sprinkle">
        <AppHeader />
        <main className="mx-auto max-w-xl px-4 py-12">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-3xl border-2 border-foreground/10 bg-card p-8 text-center shadow-pop"
          >
            <div className="text-7xl">{medal}</div>
            <h1 className="mt-3 font-display text-3xl font-black">
              Worksheet complete!
            </h1>
            <p className="mt-2 text-muted-foreground">
              You got <b>{correctCount}</b> out of <b>{total}</b> right ({accuracy}%).
            </p>
            {streakUp && (
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="mt-4 rounded-2xl bg-primary/15 p-4"
              >
                <div className="text-4xl">🔥</div>
                <div className="font-display text-xl font-extrabold">
                  {streakInfo!.next}-day streak!
                </div>
                <div className="text-xs text-muted-foreground">Come back tomorrow to keep it alive.</div>
              </motion.div>
            )}
            {goalHit && (
              <motion.div
                initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.35 }}
                className="mt-3 rounded-2xl bg-secondary/30 p-3 font-display text-sm font-extrabold"
              >
                🎯 Daily goal reached — {DAILY_GOAL} questions today!
              </motion.div>
            )}
            <div className="mt-4">
              <div className="flex justify-between text-[11px] font-bold uppercase text-muted-foreground">
                <span>Today's goal</span><span>{tToday}/{DAILY_GOAL}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-primary" style={{ width: `${goalPct}%` }} />
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <button
                onClick={() => navigate({ to: "/play/$classId/$chapterId/$worksheet",
                  params: { classId: String(cls.id), chapterId: ch.id, worksheet: String(worksheetIndex + 1) } })}
                className="rounded-2xl bg-primary px-5 py-3 font-display font-extrabold text-primary-foreground shadow-pop-sm hover:opacity-90"
              >
                Next worksheet →
              </button>
              <Link
                to="/chapter/$classId/$chapterId"
                params={{ classId: String(cls.id), chapterId: ch.id }}
                className="rounded-2xl bg-foreground/5 px-5 py-3 font-display font-extrabold hover:bg-foreground/10"
              >
                Back to chapter
              </Link>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  const isMCQ = !!item.question.options;

  return (
    <div className="min-h-screen bg-background bg-sprinkle">
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 pb-20 pt-6">
        <div className="mb-3 text-xs font-semibold uppercase text-muted-foreground">
          <Link to="/class/$classId" params={{ classId: String(cls.id) }} className="hover:underline">
            {cls.label}
          </Link>{" "}
          /{" "}
          <Link to="/chapter/$classId/$chapterId"
            params={{ classId: String(cls.id), chapterId: ch.id }}
            className="hover:underline">
            {ch.title}
          </Link>{" "}
          / Worksheet #{worksheetIndex + 1}
        </div>

        {/* progress */}
        <div className="mb-4 flex items-center gap-3">
          <div className="flex-1 h-3 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary transition-[width] duration-300"
              style={{ width: `${((idx + (feedback ? 1 : 0)) / total) * 100}%` }}
            />
          </div>
          <span className="text-sm font-bold">{idx + 1}/{total}</span>
          <span className="rounded-full bg-accent/40 px-2 py-0.5 text-xs font-bold">⭐ {correctCount}</span>
        </div>

        <div
          key={idx}
          className="rounded-3xl border-2 border-foreground/10 bg-card p-4 shadow-pop animate-in fade-in slide-in-from-right-4 duration-200 sm:p-6"
        >
            <div className="text-xs font-semibold uppercase text-muted-foreground">
              {TOPIC_LABEL[item.topic]}
            </div>
            <div className="mt-2 font-display text-xl font-extrabold leading-tight sm:text-3xl">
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
                  inputMode={/^-?\d/.test(item.question.answer) ? "decimal" : "text"}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  placeholder="Type your answer"
                  className="flex-1 rounded-2xl border-2 border-foreground/10 bg-background px-4 py-3 font-display text-xl font-bold outline-none focus:border-primary"
                />
                {!feedback && (
                  <button
                    type="submit"
                    className="rounded-2xl bg-primary px-5 py-4 font-display text-lg font-extrabold text-primary-foreground shadow-pop-sm active:translate-y-0.5"
                  >
                    Check
                  </button>
                )}
              </form>
            )}

            {feedback && (
              <motion.div
                initial={{ y: 6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={`mt-5 rounded-2xl p-4 ${feedback.correct ? "bg-secondary/30" : "bg-destructive/10"}`}
              >
                <div className="font-display text-lg font-extrabold">
                  {feedback.correct ? "✅ Yes! That's right." : `❌ Not quite. Answer: ${feedback.correctAnswer}`}
                </div>
                <button
                  onClick={next}
                  className="mt-3 rounded-xl bg-foreground px-4 py-2 font-display font-extrabold text-background hover:opacity-90"
                >
                  {idx + 1 >= total ? "See results →" : "Next question →"}
                </button>
              </motion.div>
            )}
        </div>
      </main>
    </div>
  );
}