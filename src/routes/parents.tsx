import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/AppHeader";
import { Storage, type SavedReport, computeStars, computeStreak } from "@/lib/storage";
import { buildReport, compareToPrevious, snapshotAndSave, tipsForWeak } from "@/lib/reports";
import { TOPIC_LABEL } from "@/data/curriculum";

export const Route = createFileRoute("/parents")({
  head: () => ({
    meta: [
      { title: "Parent dashboard — MathPop" },
      { name: "description", content: "See what your child is strong at, where they need help, and how much they improved." },
    ],
  }),
  component: ParentsPage,
});

function ParentsPage() {
  const [pin, setPin] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [confirmInput, setConfirmInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setPin(Storage.getPin());
  }, []);

  const handleSetup = () => {
    setError("");
    if (!/^\d{4}$/.test(pinInput)) { setError("PIN must be 4 digits."); return; }
    if (pinInput !== confirmInput) { setError("PINs don't match."); return; }
    Storage.setPin(pinInput);
    setPin(pinInput);
    setUnlocked(true);
    setPinInput(""); setConfirmInput("");
  };

  const handleUnlock = () => {
    setError("");
    if (pinInput === pin) { setUnlocked(true); setPinInput(""); }
    else setError("Wrong PIN. Try again.");
  };

  return (
    <div className="min-h-screen bg-background bg-sprinkle">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-6">
        <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
          <Link to="/" className="hover:underline">Home</Link> / Parents
        </div>
        <h1 className="font-display text-3xl font-black sm:text-4xl">👨‍👩‍👧 Parent area</h1>

        {!unlocked && (
          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-3xl border-2 border-foreground/10 bg-card p-6 shadow-pop"
          >
            {pin == null ? (
              <>
                <h2 className="font-display text-xl font-extrabold">Create a 4-digit PIN</h2>
                <p className="text-sm text-muted-foreground">
                  This keeps the report area private from your child. The PIN is stored only on this device.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input
                    type="password" inputMode="numeric" maxLength={4}
                    value={pinInput} onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                    placeholder="New PIN"
                    className="rounded-xl border-2 border-foreground/10 bg-background px-4 py-3 font-display text-xl tracking-[0.5em] outline-none focus:border-primary"
                  />
                  <input
                    type="password" inputMode="numeric" maxLength={4}
                    value={confirmInput} onChange={(e) => setConfirmInput(e.target.value.replace(/\D/g, ""))}
                    placeholder="Confirm PIN"
                    className="rounded-xl border-2 border-foreground/10 bg-background px-4 py-3 font-display text-xl tracking-[0.5em] outline-none focus:border-primary"
                  />
                </div>
                {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
                <button onClick={handleSetup}
                  className="mt-4 rounded-2xl bg-primary px-5 py-3 font-display font-extrabold text-primary-foreground shadow-pop-sm">
                  Set PIN & unlock
                </button>
              </>
            ) : (
              <>
                <h2 className="font-display text-xl font-extrabold">Enter your PIN</h2>
                <div className="mt-4">
                  <input
                    autoFocus type="password" inputMode="numeric" maxLength={4}
                    value={pinInput} onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                    onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
                    placeholder="• • • •"
                    className="w-48 rounded-xl border-2 border-foreground/10 bg-background px-4 py-3 text-center font-display text-2xl tracking-[0.5em] outline-none focus:border-primary"
                  />
                </div>
                {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
                <button onClick={handleUnlock}
                  className="mt-4 rounded-2xl bg-primary px-5 py-3 font-display font-extrabold text-primary-foreground shadow-pop-sm">
                  Unlock
                </button>
              </>
            )}
          </motion.div>
        )}

        {unlocked && <Dashboard />}
      </main>
    </div>
  );
}

function Dashboard() {
  const [tick, setTick] = useState(0);
  const attempts = useMemo(() => Storage.getAttempts(), [tick]);
  const profile = useMemo(() => Storage.getProfile(), [tick]);
  const prevReports = useMemo(() => Storage.getReports(), [tick]);
  const liveReport: SavedReport = useMemo(() => buildReport(attempts), [attempts]);
  const previous = prevReports[prevReports.length - 1];
  const cmp = compareToPrevious(liveReport, previous);
  const tips = tipsForWeak(liveReport.weak);
  const stars = computeStars(attempts);
  const streak = computeStreak(attempts);

  const saveSnap = () => { snapshotAndSave(); setTick((t) => t + 1); };

  if (attempts.length === 0) {
    return (
      <div className="mt-6 rounded-3xl border-2 border-foreground/10 bg-card p-6 shadow-pop">
        <p className="text-muted-foreground">
          No practice yet. Once {profile?.childName ?? "your child"} completes a worksheet, you'll see
          accuracy, weak topics, and improvement here.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-6">
      {/* Summary */}
      <section className="grid gap-3 sm:grid-cols-4">
        <Stat label="Child" value={profile?.childName ?? "—"} />
        <Stat label="Class" value={profile ? `Class ${profile.classId}` : "—"} />
        <Stat label="Accuracy" value={`${Math.round(liveReport.accuracy * 100)}%`} />
        <Stat label="Total practised" value={String(liveReport.totalAttempts)} />
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="⭐ Stars earned" value={String(stars)} />
        <Stat label="🔥 Daily streak" value={`${streak} day${streak === 1 ? "" : "s"}`} />
        <Stat label="Saved reports" value={String(prevReports.length)} />
      </section>

      {/* Improvement */}
      {cmp && (
        <section className="rounded-3xl border-2 border-foreground/10 bg-card p-5 shadow-pop-sm">
          <h2 className="font-display text-xl font-extrabold">Since the last saved report</h2>
          <p className={`mt-1 font-display text-2xl font-black ${cmp.accuracyDelta >= 0 ? "text-secondary-foreground" : "text-destructive"}`}>
            {cmp.accuracyDelta >= 0 ? "▲" : "▼"} {Math.abs(cmp.accuracyDelta).toFixed(1)}% overall accuracy
          </p>
          {cmp.improvedTopics.length > 0 && (
            <div className="mt-3">
              <div className="text-xs font-bold uppercase text-muted-foreground">Improved</div>
              <ul className="mt-1 space-y-1 text-sm">
                {cmp.improvedTopics.map((t) => (
                  <li key={t.topic}>
                    ✅ <b>{TOPIC_LABEL[t.topic]}</b>: {Math.round(t.from)}% → {Math.round(t.to)}%
                  </li>
                ))}
              </ul>
            </div>
          )}
          {cmp.declinedTopics.length > 0 && (
            <div className="mt-3">
              <div className="text-xs font-bold uppercase text-muted-foreground">Needs revisiting</div>
              <ul className="mt-1 space-y-1 text-sm">
                {cmp.declinedTopics.map((t) => (
                  <li key={t.topic}>
                    ⚠️ <b>{TOPIC_LABEL[t.topic]}</b>: {Math.round(t.from)}% → {Math.round(t.to)}%
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Per topic */}
      <section className="rounded-3xl border-2 border-foreground/10 bg-card p-5 shadow-pop-sm">
        <h2 className="font-display text-xl font-extrabold">Topic breakdown</h2>
        <div className="mt-3 space-y-2">
          {liveReport.perTopic.map((t) => {
            const pct = Math.round(t.accuracy * 100);
            const color = pct >= 80 ? "bg-secondary" : pct >= 60 ? "bg-accent" : "bg-primary";
            return (
              <div key={t.topic}>
                <div className="flex justify-between text-xs font-semibold">
                  <span>{TOPIC_LABEL[t.topic]}</span>
                  <span>{pct}% · {t.correct}/{t.total}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                  <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tips */}
      <section className="rounded-3xl border-2 border-primary/30 bg-primary/5 p-5 shadow-pop-sm">
        <h2 className="font-display text-xl font-extrabold">What to teach at home</h2>
        {tips.length === 0 ? (
          <p className="mt-1 text-muted-foreground">
            No clear weak spots yet — encourage your child to try a few more worksheets so we can spot patterns.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {tips.map((t) => (
              <li key={t.topic} className="rounded-2xl bg-card p-3">
                <div className="font-display font-extrabold">📚 {t.label}</div>
                <div className="text-sm text-muted-foreground">{t.tip}</div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Actions */}
      <section className="flex flex-wrap gap-2">
        <button onClick={saveSnap}
          className="rounded-2xl bg-foreground px-5 py-3 font-display font-extrabold text-background shadow-pop-sm hover:opacity-90">
          📌 Save this as a report
        </button>
        <button
          onClick={() => {
            if (confirm("Reset all progress and reports? This cannot be undone.")) {
              Storage.resetAll(); window.location.href = "/";
            }
          }}
          className="rounded-2xl bg-destructive/10 px-5 py-3 font-display font-extrabold text-destructive hover:bg-destructive/20">
          Reset all data
        </button>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border-2 border-foreground/10 bg-card p-4 shadow-pop-sm">
      <div className="text-xs font-bold uppercase text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl font-black">{value}</div>
    </div>
  );
}