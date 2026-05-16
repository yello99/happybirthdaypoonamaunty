import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppHeader } from "@/components/AppHeader";
import {
  getClass, getChapter, TOPIC_LABEL,
  WORKSHEETS_PER_CHAPTER, type Chapter, type Topic,
} from "@/data/curriculum";
import { Storage } from "@/lib/storage";

export const Route = createFileRoute("/chapter/$classId/$chapterId")({
  head: ({ params }) => ({
    meta: [
      { title: `Worksheets — Class ${params.classId}` },
      { name: "description", content: `Practice worksheets for Class ${params.classId} maths chapter.` },
    ],
  }),
  loader: ({ params }) => {
    const cls = getClass(Number(params.classId));
    const ch = getChapter(Number(params.classId), params.chapterId);
    if (!cls || !ch) throw notFound();
    return { cls, ch: ch as Chapter };
  },
  component: ChapterPage,
});

function ChapterPage() {
  const { cls, ch } = Route.useLoaderData();
  const attempts = typeof window !== "undefined" ? Storage.getAttempts() : [];
  const stats = new Map<number, { correct: number; total: number }>();
  for (const a of attempts) {
    if (a.classId === cls.id && a.chapterId === ch.id) {
      const s = stats.get(a.worksheetIndex) ?? { correct: 0, total: 0 };
      s.total++;
      if (a.correct) s.correct++;
      stats.set(a.worksheetIndex, s);
    }
  }

  return (
    <div className="min-h-screen bg-background bg-sprinkle">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-6">
        <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
          <Link to="/" className="hover:underline">Home</Link> /{" "}
          <Link to="/class/$classId" params={{ classId: String(cls.id) }} className="hover:underline">
            {cls.label}
          </Link>{" "}
          / {ch.title}
        </div>
        <h1 className="font-display text-3xl font-black sm:text-4xl">
          {ch.emoji} {ch.title}
        </h1>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {ch.topics.map((t: Topic) => (
            <span key={t} className="rounded-full bg-secondary/30 px-2.5 py-0.5 text-xs font-semibold">
              {TOPIC_LABEL[t]}
            </span>
          ))}
        </div>

        <h2 className="mt-8 font-display text-xl font-extrabold">Worksheets</h2>
        <p className="text-sm text-muted-foreground">Each worksheet has 10 questions. Earn ⭐ for every correct answer.</p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: WORKSHEETS_PER_CHAPTER }).map((_, idx) => {
            const s = stats.get(idx);
            const done = !!s;
            const acc = s ? Math.round((s.correct / s.total) * 100) : 0;
            return (
              <div
                key={idx}
                className="animate-in fade-in zoom-in-95 duration-200"
                style={{ animationDelay: `${idx * 30}ms` }}
              >
                <Link
                  to="/play/$classId/$chapterId/$worksheet"
                  params={{ classId: String(cls.id), chapterId: ch.id, worksheet: String(idx) }}
                  className="block rounded-2xl border-2 border-foreground/10 bg-card p-4 text-center shadow-pop-sm transition hover:-translate-y-0.5 hover:border-primary/40"
                >
                  <div className="text-2xl">{done ? (acc >= 80 ? "🏆" : acc >= 50 ? "✨" : "💪") : "🎯"}</div>
                  <div className="mt-1 font-display text-lg font-extrabold">#{idx + 1}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {done ? `${s!.correct}/${s!.total} correct` : "Not started"}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}