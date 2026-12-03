import Link from "next/link";

const FEATURES = [
  {
    href: "/problems",
    title: "Problem Solver",
    description:
      "Paste a problem link or statement to get progressive Hint 1, Hint 2, and a full optimal solution in your preferred language.",
    cta: "Open Problems",
  },
  {
    href: "/assistant",
    title: "AI DSA Assistant",
    description:
      "Chat with an interactive DSA tutor that remembers your active problem and preferred programming language.",
    cta: "Open Assistant",
  },
  {
    href: "/dashboard",
    title: "Study Dashboard",
    description:
      "Track problems practiced, mark problems as solved, monitor hints used, and jump back into recent questions.",
    cta: "View Dashboard",
  },
  {
    href: "/profile",
    title: "Profile & Preferences",
    description:
      "Set your name, target study goal, and preferred coding language (C++, Python, Java, or JavaScript).",
    cta: "Edit Profile",
  },
];

export default function Home() {
  return (
    <main className="py-8 space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          DSA Study Buddy
        </h1>
        <p className="text-neutral-400 max-w-2xl">
          Practice Data Structures &amp; Algorithms with progressive AI hints,
          full solutions, interactive tutoring, and progress tracking.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FEATURES.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block p-5 rounded-xl border border-neutral-800 bg-neutral-900/60 hover:border-blue-500/70 hover:bg-neutral-900 transition-colors"
          >
            <h2 className="text-lg font-semibold text-white">{item.title}</h2>
            <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
              {item.description}
            </p>
            <span className="inline-block mt-4 text-sm font-medium text-blue-400">
              {item.cta} &rarr;
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}
