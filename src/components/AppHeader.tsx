import { Link, useRouterState } from "@tanstack/react-router";
import {
  Storage, computeStars, computeStreak,
  computeXP, levelFromXP, todayCount, DAILY_GOAL,
} from "@/lib/storage";
import { useEffect, useState } from "react";
import { SFX } from "@/lib/sfx";

export function AppHeader() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [stars, setStars] = useState(0);
  const [streak, setStreak] = useState(0);
  const [name, setName] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string>("");
  const [level, setLevel] = useState(1);
  const [today, setToday] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const atts = Storage.getAttempts();
    setStars(computeStars(atts));
    setStreak(computeStreak(atts));
    const p = Storage.getProfile();
    setName(p?.childName ?? null);
    setAvatar(p?.avatar ?? "");
    setLevel(levelFromXP(computeXP(atts)).level);
    setToday(todayCount(atts));
    setMuted(SFX.isMuted());
  }, [path]);

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-pop-sm">
            <span className="font-display text-xl font-black">π</span>
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg font-black">MathPop</div>
            <div className="text-[11px] text-muted-foreground">NCERT • Class 1–8</div>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          {name && (
            <Link
              to="/"
              title="Switch profile"
              className="hidden items-center gap-1.5 rounded-full bg-secondary/30 px-3 py-1 text-xs font-semibold hover:bg-secondary/50 sm:inline-flex"
            >
              <span className="text-base leading-none">{avatar || "👋"}</span>
              <span>{name}</span>
            </Link>
          )}
          <span className="hidden rounded-full bg-foreground/5 px-3 py-1 text-xs font-bold md:inline">
            🎯 {Math.min(today, DAILY_GOAL)}/{DAILY_GOAL}
          </span>
          <span className="rounded-full bg-secondary/40 px-3 py-1 text-xs font-bold">Lv {level}</span>
          <span className="rounded-full bg-accent/40 px-3 py-1 text-xs font-bold">⭐ {stars}</span>
          <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold">🔥 {streak}d</span>
          <button
            onClick={() => setMuted(SFX.toggle())}
            title={muted ? "Unmute sounds" : "Mute sounds"}
            className="grid h-8 w-8 place-items-center rounded-full bg-foreground/5 text-sm hover:bg-foreground/10"
          >{muted ? "🔇" : "🔊"}</button>
          <Link
            to="/parents"
            className="rounded-full bg-foreground px-3 py-1.5 text-xs font-bold text-background hover:opacity-90"
          >
            Parents
          </Link>
        </div>
      </div>
    </header>
  );
}