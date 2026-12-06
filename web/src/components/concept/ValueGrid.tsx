import { TriangleMark } from "./icons";

export type ConceptValue = {
  title: string;
  body: string;
};

export function ValueGrid({
  values,
  accentTitles = false,
}: {
  values: readonly ConceptValue[];
  accentTitles?: boolean;
}) {
  return (
    <section className="concept-reveal mx-auto max-w-[78rem] px-4 pb-8 sm:px-6 sm:pb-10 lg:px-8 lg:pb-12">
      <ul className="divide-y divide-line border-y border-line sm:grid sm:grid-cols-3 sm:gap-7 sm:divide-y-0 sm:border-0 lg:gap-10">
        {values.map((value, index) => (
          <li key={value.title} className="flex gap-3.5 py-5 first:pt-5 last:pb-5 sm:py-0">
            <div className="flex shrink-0 flex-col items-center gap-2 pt-1">
              <TriangleMark className="h-3.5 w-3.5 text-terracotta" />
              <span className="hidden text-[10px] font-bold uppercase tracking-[0.22em] text-terracotta/70 sm:block">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="min-w-0">
              <h2
                className={`font-display text-[1.35rem] font-semibold leading-tight tracking-[-0.02em] sm:text-[1.55rem] ${
                  accentTitles && index < 2 ? "text-terracotta" : "text-ink"
                }`}
              >
                {value.title}
              </h2>
              <p className="mt-2 text-[0.95rem] leading-[1.65] text-ink-soft sm:mt-3 sm:text-[0.98rem] sm:leading-[1.7]">
                {value.body}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
