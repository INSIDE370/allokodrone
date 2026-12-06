import type { ReactNode } from "react";

export function QuoteBand({ children }: { children: ReactNode }) {
  return (
    <section className="univers-quote concept-reveal">
      <div className="univers-quote__inner">
        <span className="univers-quote__mark" aria-hidden="true">
          “
        </span>
        <p className="univers-quote__text">{children}</p>
      </div>
    </section>
  );
}
