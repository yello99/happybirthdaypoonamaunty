import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/AppHeader";
import { getClass } from "@/data/curriculum";
import { DIFFICULTY_META, type Difficulty } from "@/lib/marathon";

export const Route = createFileRoute("/marathon/$classId/")({
  head: ({ params }) => ({
    meta: [
      { title: `Class ${params.classId} Marathon — MathPop` },
      { name: "description", content: "1-hour math marathon across the full class syllabus." },
    ],
  }),
  loader: ({ params }) => {
    const cls = getClass(Number(params.classId));
    if (!cls) throw notFound();
    return { cls };
  },
  component: MarathonSelect,
});

function MarathonSelect() {
  const { cls } = Route.useLoaderData();
  const navigate = useNavigate();
  const levels: Difficulty[] = ["easy", "medium", "hard", "overload"];

  return (
    <div className="min-h-screen bg-background bg-sprinkle">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-6">
        <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
          <Link to="/" className="hover:underline">Home</Link> /{" "}
          <Link to="/class/$classId" params={{ classId: String(cls.id) }} className="hover:underline">
            {cls.label}
          </Link>{" "}
          / Marathon
        </div>
        <div className="mb-6">
          <h1 className="font-display text-3xl font-black sm:text-4xl">
            🏃 {cls.label} Marathon
          </h1>
          <p className="mt-2 text-muted-foreground">
            One hour. Answer as many questions as you can from the full syllabus. Pick your difficulty:
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {levels.map((d, i) => {
            const meta = DIFFICULTY_META[d];
            return (
              <motion.button
                key={d}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() =>
                  navigate({
                    to: "/marathon/$classId/run",
                    params: { classId: String(cls.id) },
                    search: { d },
                  })
                }
                className={`flex flex-col items-start rounded-3xl border-2 border-foreground/10 ${meta.accent} p-5 text-left shadow-pop-sm transition hover:-translate-y-0.5 hover:border-primary/40`}
              >
                <div className="text-4xl">{meta.emoji}</div>
                <div className="mt-2 font-display text-2xl font-extrabold">{meta.label}</div>
                <div className="mt-1 text-sm text-muted-foreground">{meta.desc}</div>
              </motion.button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
