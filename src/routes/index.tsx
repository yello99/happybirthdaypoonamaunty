import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { CURRICULUM, worksheetCountForClass } from "@/data/curriculum";
import {
  Storage, AVATARS, type Profile,
  computeStars, computeStreak, computeXP, levelFromXP,
  todayCount, bestStreak, DAILY_GOAL,
} from "@/lib/storage";
import { SFX } from "@/lib/sfx";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MathPop — Pick your class" },
      { name: "description", content: "Pick your class (1–8) and start playful, NCERT-aligned maths practice." },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [hud, setHud] = useState({
    streak: 0, best: 0, today: 0, xp: 0, stars: 0,
    level: 1, into: 0, needed: 50,
  });

  const refresh = () => {
    const list = Storage.listProfiles();
    const p = Storage.getProfile();
    setProfiles(list);
    setProfile(p);
    const atts = Storage.getAttempts();
    const xp = computeXP(atts);
    const lv = levelFromXP(xp);
    setHud({
      streak: computeStreak(atts),
      best: bestStreak(atts),
      today: todayCount(atts),
      xp, stars: computeStars(atts),
      level: lv.level, into: lv.into, needed: lv.needed,
    });
  };

  useEffect(() => { refresh(); }, []);

  const switchTo = (id: string) => {
    SFX.tap();
    Storage.setActiveProfile(id);
    refresh();
  };
  const removeProfile = (id: string) => {
    if (!confirm("Delete this child profile and all their progress?")) return;
    SFX.pop();
    Storage.deleteProfile(id);
    refresh();
  };

  const handleCreated = (p: Profile) => {
    SFX.levelup();
    setModalOpen(false);
    refresh();
    navigate({ to: "/class/$classId", params: { classId: String(p.classId) } });
  };

  // ---------- EMPTY STATE: no profiles yet ----------
  if (profiles.length === 0) {
    return (
      <div className="min-h-screen bg-background bg-sprinkle">
        <AppHeader />
        <main className="mx-auto flex max-w-3xl flex-col items-center px-4 pb-20 pt-16 text-center">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="text-7xl">🎒</motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 font-display text-4xl font-black leading-[1.05] sm:text-5xl"
          >
            Welcome to{" "}
            <span className="rounded-2xl bg-primary px-3 text-primary-foreground">MathPop</span>
          </motion.h1>
          <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
            NCERT-aligned maths practice for Class 1–8. Create a profile to start earning ⭐ stars
            and 🔥 streaks.
          </p>
          <button
            onClick={() => { SFX.click(); setModalOpen(true); }}
            className="mt-8 rounded-2xl bg-foreground px-8 py-4 font-display text-xl font-black text-background shadow-pop transition hover:-translate-y-0.5 hover:opacity-90"
          >
            ➕ Create a profile
          </button>
        </main>
        <AnimatePresence>
          {modalOpen && <ProfileModal onClose={() => setModalOpen(false)} onCreated={handleCreated} index={0} />}
        </AnimatePresence>
      </div>
    );
  }

  // ---------- HAS PROFILES ----------
  return (
    <div className="min-h-screen bg-background bg-sprinkle">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-6">
        {/* Profile switcher */}
        <section className="mb-8">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-extrabold">👥 Who's playing?</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {profiles.map((p) => {
              const active = profile?.id === p.id;
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className={`group relative rounded-3xl border-2 p-4 shadow-pop-sm transition ${
                    active ? "border-primary bg-primary/10" : "border-foreground/10 bg-card hover:-translate-y-0.5 hover:border-primary/40"
                  }`}
                >
                  <button
                    onClick={() => {
                      switchTo(p.id);
                      navigate({ to: "/class/$classId", params: { classId: String(p.classId) } });
                    }}
                    className="flex w-full items-center gap-3 text-left"
                  >
                    <span className="text-5xl">{p.avatar}</span>
                    <span>
                      <div className="font-display text-lg font-black leading-tight">{p.childName}</div>
                      <div className="text-xs text-muted-foreground">Class {p.classId}</div>
                      {active && (
                        <div className="mt-1 inline-block rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                          ACTIVE
                        </div>
                      )}
                    </span>
                  </button>
                  <button
                    onClick={() => removeProfile(p.id)}
                    title="Delete profile"
                    className="absolute right-2 top-2 rounded-full px-2 py-0.5 text-xs text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
                  >
                    ✕
                  </button>
                </motion.div>
              );
            })}

            {/* + New profile card */}
            <button
              onClick={() => { SFX.click(); setModalOpen(true); }}
              className="flex min-h-[112px] flex-col items-center justify-center gap-1 rounded-3xl border-2 border-dashed border-foreground/20 bg-background p-4 font-display text-base font-extrabold text-muted-foreground transition hover:-translate-y-0.5 hover:border-primary hover:bg-primary/5 hover:text-foreground"
            >
              <span className="text-3xl">➕</span>
              New profile
            </button>
          </div>
        </section>

        {/* Active profile HUD */}
        {profile && (
          <>
            <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StreakCard streak={hud.streak} best={hud.best} />
              <GoalCard today={hud.today} />
              <LevelCard level={hud.level} into={hud.into} needed={hud.needed} xp={hud.xp} />
              <StatCard label="⭐ Stars" value={String(hud.stars)} tint="bg-accent/30" />
            </section>

            <section>
              <h2 className="mb-3 font-display text-2xl font-extrabold">Jump back in</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {CURRICULUM.map((cls, i) => (
                  <motion.div
                    key={cls.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * i }}
                  >
                    <Link
                      to="/class/$classId"
                      params={{ classId: String(cls.id) }}
                      onClick={() => SFX.tap()}
                      className="block h-full rounded-3xl border-2 border-foreground/10 bg-card p-4 shadow-pop-sm transition hover:-translate-y-0.5 hover:border-primary/40"
                      style={{ background: `linear-gradient(160deg, ${cls.color}22, var(--card))` }}
                    >
                      <div className="text-4xl">{cls.emoji}</div>
                      <div className="mt-2 font-display text-xl font-black">{cls.label}</div>
                      <div className="text-xs text-muted-foreground">
                        {cls.chapters.length} chapters • {worksheetCountForClass(cls.id)} worksheets
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <AnimatePresence>
        {modalOpen && (
          <ProfileModal
            onClose={() => setModalOpen(false)}
            onCreated={handleCreated}
            index={profiles.length}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ProfileModal({
  onClose, onCreated, index,
}: { onClose: () => void; onCreated: (p: Profile) => void; index: number }) {
  const [name, setName] = useState("");
  const [classId, setClassId] = useState<number | null>(null);
  const [avatar, setAvatar] = useState<string>(AVATARS[index % AVATARS.length]);

  const create = () => {
    if (!name.trim() || classId == null) return;
    const p = Storage.setProfile({ childName: name.trim(), classId, avatar });
    onCreated(p);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="w-full max-w-md overflow-hidden rounded-3xl border-2 border-foreground/10 bg-card shadow-pop"
      >
        <div className="flex items-center justify-between border-b border-foreground/10 px-5 py-4">
          <h2 className="font-display text-xl font-black">➕ New profile</h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >✕</button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-5">
          <label className="text-xs font-semibold">Child's name</label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Aarav"
            className="mt-1 w-full rounded-xl border-2 border-foreground/10 bg-background px-4 py-3 font-display text-lg font-bold outline-none focus:border-primary"
          />

          <div className="mt-4 text-xs font-semibold">Pick an avatar</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {AVATARS.map((a) => (
              <button
                key={a}
                onClick={() => { setAvatar(a); SFX.tap(); }}
                className={`grid h-10 w-10 place-items-center rounded-xl border-2 text-xl transition ${
                  avatar === a ? "border-primary bg-primary/10 scale-110" : "border-foreground/10 bg-background hover:border-primary/40"
                }`}
              >{a}</button>
            ))}
          </div>

          <div className="mt-4 text-xs font-semibold">Pick your class</div>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {CURRICULUM.map((cls) => (
              <button
                key={cls.id}
                onClick={() => { setClassId(cls.id); SFX.tap(); }}
                className={`rounded-2xl border-2 px-2 py-3 transition active:translate-y-0.5 ${
                  classId === cls.id
                    ? "border-primary bg-primary text-primary-foreground shadow-pop-sm"
                    : "border-foreground/10 bg-background hover:border-primary/40"
                }`}
              >
                <div className="text-xl">{cls.emoji}</div>
                <div className="font-display text-sm font-extrabold">Class {cls.id}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 border-t border-foreground/10 bg-background/40 p-4">
          <button
            onClick={onClose}
            className="flex-1 rounded-2xl border-2 border-foreground/10 py-3 font-display font-bold text-muted-foreground hover:bg-muted"
          >Cancel</button>
          <button
            onClick={create}
            disabled={!name.trim() || classId == null}
            className="flex-[2] rounded-2xl bg-foreground py-3 font-display text-lg font-extrabold text-background shadow-pop-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >Create & play →</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatCard({ label, value, tint }: { label: string; value: string; tint?: string }) {
  return (
    <div className={`rounded-3xl border-2 border-foreground/10 p-4 shadow-pop-sm ${tint ?? "bg-card"}`}>
      <div className="text-[11px] font-bold uppercase text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-3xl font-black">{value}</div>
    </div>
  );
}

function StreakCard({ streak, best }: { streak: number; best: number }) {
  return (
    <div className="rounded-3xl border-2 border-primary/30 bg-primary/10 p-4 shadow-pop-sm">
      <div className="text-[11px] font-bold uppercase text-muted-foreground">🔥 Streak</div>
      <div className="mt-1 font-display text-3xl font-black">{streak}d</div>
      <div className="text-[11px] text-muted-foreground">Best: {best}d</div>
    </div>
  );
}

function GoalCard({ today }: { today: number }) {
  const pct = Math.min(100, Math.round((today / DAILY_GOAL) * 100));
  return (
    <div className="rounded-3xl border-2 border-foreground/10 bg-card p-4 shadow-pop-sm">
      <div className="flex items-baseline justify-between">
        <div className="text-[11px] font-bold uppercase text-muted-foreground">🎯 Daily goal</div>
        <div className="text-[11px] font-semibold">{today}/{DAILY_GOAL}</div>
      </div>
      <div className="mt-2 font-display text-2xl font-black">
        {today >= DAILY_GOAL ? "Done! 🎉" : `${DAILY_GOAL - today} to go`}
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function LevelCard({ level, into, needed, xp }: { level: number; into: number; needed: number; xp: number }) {
  const pct = Math.min(100, Math.round((into / needed) * 100));
  return (
    <div className="rounded-3xl border-2 border-secondary/40 bg-secondary/20 p-4 shadow-pop-sm">
      <div className="text-[11px] font-bold uppercase text-muted-foreground">🏅 Level</div>
      <div className="mt-1 font-display text-3xl font-black">Lv {level}</div>
      <div className="text-[11px] text-muted-foreground">{xp} XP total</div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-secondary-foreground/70" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
