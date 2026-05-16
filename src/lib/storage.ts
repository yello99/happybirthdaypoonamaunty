import type { Topic } from "@/data/curriculum";

const K = {
  profile: "ncert.profile", // legacy single-profile (migrated)
  profiles: "ncert.profiles",
  activeId: "ncert.activeProfileId",
  pin: "ncert.parentPin",
  attempts: "ncert.attempts", // legacy global (migrated)
  reports: "ncert.reports",   // legacy global (migrated)
};

export interface Profile {
  id: string;
  childName: string;
  classId: number;
  avatar: string;
  createdAt: number;
}

export const AVATARS = ["🦊", "🐼", "🐯", "🦁", "🐨", "🐸", "🦄", "🐵", "🐱", "🐶", "🐧", "🐙"];
export interface Attempt {
  ts: number;
  classId: number;
  chapterId: string;
  worksheetIndex: number;
  topic: Topic;
  correct: boolean;
  durationMs: number;
}
export interface SavedReport {
  ts: number;
  totalAttempts: number;
  accuracy: number;
  perTopic: { topic: Topic; correct: number; total: number; accuracy: number }[];
  weak: Topic[];
  strong: Topic[];
}

const isBrowser = () => typeof window !== "undefined";
function read<T>(k: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(k);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
function write<T>(k: string, v: T) {
  if (!isBrowser()) return;
  localStorage.setItem(k, JSON.stringify(v));
}

function uid() {
  return "p_" + Math.random().toString(36).slice(2, 9);
}

function ensureMigrated() {
  if (!isBrowser()) return;
  const hasNew = localStorage.getItem(K.profiles);
  if (hasNew) return;
  const legacyRaw = localStorage.getItem(K.profile);
  if (!legacyRaw) {
    write<Profile[]>(K.profiles, []);
    return;
  }
  try {
    const legacy = JSON.parse(legacyRaw) as { childName: string; classId: number };
    const p: Profile = {
      id: uid(),
      childName: legacy.childName,
      classId: legacy.classId,
      avatar: AVATARS[0],
      createdAt: Date.now(),
    };
    write<Profile[]>(K.profiles, [p]);
    write<string>(K.activeId, p.id);
    // migrate attempts/reports under this profile
    const atts = localStorage.getItem(K.attempts);
    if (atts) localStorage.setItem(`${K.attempts}.${p.id}`, atts);
    const reps = localStorage.getItem(K.reports);
    if (reps) localStorage.setItem(`${K.reports}.${p.id}`, reps);
    localStorage.removeItem(K.attempts);
    localStorage.removeItem(K.reports);
  } catch {
    write<Profile[]>(K.profiles, []);
  }
}

function activeId(): string | null {
  ensureMigrated();
  return read<string | null>(K.activeId, null);
}

function attemptsKey() {
  const id = activeId();
  return id ? `${K.attempts}.${id}` : `${K.attempts}.__none__`;
}
function reportsKey() {
  const id = activeId();
  return id ? `${K.reports}.${id}` : `${K.reports}.__none__`;
}

export const Storage = {
  listProfiles: (): Profile[] => {
    ensureMigrated();
    return read<Profile[]>(K.profiles, []);
  },
  getActiveId: (): string | null => activeId(),
  getProfile: (): Profile | null => {
    const id = activeId();
    if (!id) return null;
    return Storage.listProfiles().find((p) => p.id === id) ?? null;
  },
  setActiveProfile: (id: string) => write(K.activeId, id),
  setProfile: (input: { childName: string; classId: number; avatar?: string; id?: string }) => {
    ensureMigrated();
    const list = Storage.listProfiles();
    if (input.id) {
      const next = list.map((p) => p.id === input.id ? { ...p, ...input, id: p.id } : p);
      write(K.profiles, next);
      write(K.activeId, input.id);
      return list.find((p) => p.id === input.id)!;
    }
    const p: Profile = {
      id: uid(),
      childName: input.childName,
      classId: input.classId,
      avatar: input.avatar ?? AVATARS[list.length % AVATARS.length],
      createdAt: Date.now(),
    };
    write(K.profiles, [...list, p]);
    write(K.activeId, p.id);
    return p;
  },
  updateProfile: (id: string, patch: Partial<Omit<Profile, "id" | "createdAt">>) => {
    const list = Storage.listProfiles().map((p) => p.id === id ? { ...p, ...patch } : p);
    write(K.profiles, list);
  },
  deleteProfile: (id: string) => {
    if (!isBrowser()) return;
    const list = Storage.listProfiles().filter((p) => p.id !== id);
    write(K.profiles, list);
    localStorage.removeItem(`${K.attempts}.${id}`);
    localStorage.removeItem(`${K.reports}.${id}`);
    if (activeId() === id) {
      if (list.length) write(K.activeId, list[0].id);
      else localStorage.removeItem(K.activeId);
    }
  },
  clearProfile: () => isBrowser() && localStorage.removeItem(K.activeId),

  getPin: (): string | null => read<string | null>(K.pin, null),
  setPin: (pin: string) => write(K.pin, pin),

  getAttempts: (): Attempt[] => read<Attempt[]>(attemptsKey(), []),
  addAttempts: (atts: Attempt[]) => {
    const cur = Storage.getAttempts();
    write(attemptsKey(), [...cur, ...atts]);
  },

  getReports: (): SavedReport[] => read<SavedReport[]>(reportsKey(), []),
  saveReport: (r: SavedReport) => {
    const cur = Storage.getReports();
    write(reportsKey(), [...cur, r].slice(-20));
  },

  resetAll: () => {
    if (!isBrowser()) return;
    // wipe everything we own (legacy + per-profile keys)
    const toRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("ncert.")) toRemove.push(k);
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
  },
};

// gamification
export function computeStars(attempts: Attempt[]): number {
  return attempts.filter((a) => a.correct).length;
}
export function computeStreak(attempts: Attempt[]): number {
  if (!attempts.length) return 0;
  const days = new Set(
    attempts.map((a) => new Date(a.ts).toDateString())
  );
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (days.has(d.toDateString())) streak++;
    else if (i > 0) break;
  }
  return streak;
}

// Daily goal: number of questions per day to keep streak alive
export const DAILY_GOAL = 10;

export function todayCount(attempts: Attempt[]): number {
  const today = new Date().toDateString();
  return attempts.filter((a) => new Date(a.ts).toDateString() === today).length;
}

export function todayCorrect(attempts: Attempt[]): number {
  const today = new Date().toDateString();
  return attempts.filter((a) => new Date(a.ts).toDateString() === today && a.correct).length;
}

/** Best streak ever achieved */
export function bestStreak(attempts: Attempt[]): number {
  if (!attempts.length) return 0;
  const days = Array.from(new Set(attempts.map((a) => new Date(a.ts).toDateString())))
    .map((s) => new Date(s).getTime())
    .sort((a, b) => a - b);
  let best = 1, cur = 1;
  for (let i = 1; i < days.length; i++) {
    const diff = Math.round((days[i] - days[i - 1]) / 86400000);
    if (diff === 1) { cur++; best = Math.max(best, cur); }
    else if (diff > 1) cur = 1;
  }
  return best;
}

/** XP = correct * 10 + total * 2 (effort + accuracy) */
export function computeXP(attempts: Attempt[]): number {
  let xp = 0;
  for (const a of attempts) xp += a.correct ? 10 : 2;
  return xp;
}

/** Level curve: each level needs 50 more XP than the last (50, 150, 300, 500…) */
export function levelFromXP(xp: number): { level: number; into: number; needed: number } {
  let level = 1, remaining = xp, step = 50;
  while (remaining >= step) { remaining -= step; level++; step += 50; }
  return { level, into: remaining, needed: step };
}