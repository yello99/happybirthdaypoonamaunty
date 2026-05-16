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
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
        <Link to="/" className="flex items-center gap-2 min-w-0">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-pop-sm sm:h-10 sm:w-10">
            <span className="font-display text-lg font-black sm:text-xl">π</span>
          </div>
          <div className="leading-tight min-w-0">
            <div className="font-display text-base font-black sm:text-lg">MathPop</div>
            <div className="hidden text-[11px] text-muted-foreground sm:block">NCERT • Class 1–8</div>
          </div>
        </Link>
        <div className="flex items-center gap-1.5 sm:gap-2">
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
          <span className="rounded-full bg-secondary/40 px-2 py-1 text-[11px] font-bold sm:px-3 sm:text-xs">Lv {level}</span>
          <span className="rounded-full bg-accent/40 px-2 py-1 text-[11px] font-bold sm:px-3 sm:text-xs">⭐ {stars}</span>
          <span className="rounded-full bg-primary/15 px-2 py-1 text-[11px] font-bold sm:px-3 sm:text-xs">🔥 {streak}d</span>
          <button
            onClick={() => setMuted(SFX.toggle())}
            title={muted ? "Unmute sounds" : "Mute sounds"}
            className="hidden h-8 w-8 place-items-center rounded-full bg-foreground/5 text-sm hover:bg-foreground/10 sm:grid"
          >{muted ? "🔇" : "🔊"}</button>
          <Link
            to="/parents"
            title="Parents"
            className="rounded-full bg-foreground px-2.5 py-1.5 text-xs font-bold text-background hover:opacity-90 sm:px-3"
          >
            <span className="sm:hidden">👨‍👩‍👧</span>
            <span className="hidden sm:inline">Parents</span>
          </Link>
        </div>
      </div>
    </header>
  );
}