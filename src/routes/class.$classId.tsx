import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/AppHeader";
import { getClass, WORKSHEETS_PER_CHAPTER, type Chapter } from "@/data/curriculum";
import { Storage } from "@/lib/storage";

export const Route = createFileRoute("/class/$classId")({
  head: ({ params }) => ({
    meta: [
      { title: `Class ${params.classId} Maths — MathPop` },
      { name: "description", content: `NCERT Maths chapters for Class ${params.classId} with gamified worksheets.` },
    ],
  }),
  loader: ({ params }) => {
    const cls = getClass(Number(params.classId));
    if (!cls) throw notFound();
    return { cls };
  },
  component: ClassPage,
});

function ClassPage() {
  const { cls } = Route.useLoaderData();
  const attempts = typeof window !== "undefined" ? Storage.getAttempts() : [];
  const doneByChapter = new Map<string, number>();
  for (const a of attempts) {
    if (a.classId === cls.id) {
      const key = `${a.chapterId}-${a.worksheetIndex}`;
      doneByChapter.set(key, (doneByChapter.get(key) ?? 0) + 1);
    }
  }

  return (
    <div className="min-h-screen bg-background bg-sprinkle">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-6">
        <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
          <Link to="/" className="hover:underline">Home</Link> / {cls.label}
        </div>
        <div className="mb-6 flex items-end justify-between gap-3">
          <h1 className="font-display text-3xl font-black sm:text-4xl">
            {cls.emoji} {cls.label} chapters
          </h1>
          <div className="text-sm text-muted-foreground">
            {cls.chapters.length} chapters
          </div>
        </div>

        <Link
          to="/marathon/$classId"
          params={{ classId: String(cls.id) }}
          className="mb-5 flex items-center justify-between gap-3 rounded-3xl border-2 border-foreground/10 bg-gradient-to-r from-primary/20 via-accent/30 to-secondary/30 p-5 shadow-pop-sm transition hover:-translate-y-0.5 hover:border-primary/40"
        >
          <div>
            <div className="font-display text-2xl font-extrabold">🏃 Marathon mode</div>
            <div className="text-sm text-muted-foreground">
              1-hour timer • full syllabus • pick easy → overload
            </div>
          </div>
          <div className="rounded-2xl bg-primary px-4 py-2 font-display font-extrabold text-primary-foreground shadow-pop-sm">
            Start →
          </div>
        </Link>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cls.chapters.map((ch: Chapter, i: number) => {
            const completedWorksheets = Array.from({ length: WORKSHEETS_PER_CHAPTER })
              .filter((_, idx) => doneByChapter.has(`${ch.id}-${idx}`)).length;
            return (
              <motion.div
                key={ch.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link
                  to="/chapter/$classId/$chapterId"
                  params={{ classId: String(cls.id), chapterId: ch.id }}
                  className="flex h-full flex-col rounded-3xl border-2 border-foreground/10 bg-card p-5 shadow-pop-sm transition hover:-translate-y-0.5 hover:border-primary/40"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-3xl">{ch.emoji}</div>
                    <span className="rounded-full bg-accent/40 px-2 py-0.5 text-[11px] font-bold">
                      {completedWorksheets}/{WORKSHEETS_PER_CHAPTER}
                    </span>
                  </div>
                  <div className="mt-2 font-display text-lg font-extrabold leading-tight">
                    {i + 1}. {ch.title}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {ch.topics.length} topic{ch.topics.length > 1 ? "s" : ""} • {WORKSHEETS_PER_CHAPTER} worksheets
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${(completedWorksheets / WORKSHEETS_PER_CHAPTER) * 100}%` }}
                    />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}