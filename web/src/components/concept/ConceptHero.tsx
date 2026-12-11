import { asset } from "../../base";

type ConceptHeroProps = {
  eyebrow?: string;
  title: string;
  lead: string;
  imageAlt: string;
  imageSrc?: string;
};

export function ConceptHero({
  eyebrow = "Notre univers",
  title,
  lead,
  imageAlt,
  imageSrc = asset("images/bowl-univers-hero-opt.jpg"),
}: ConceptHeroProps) {
  const titleId = "concept-title";

  return (
    <section className="univers-hero" aria-labelledby={titleId}>
      <div className="univers-hero__scene" aria-hidden="true">
        <img
          className="univers-hero__bg-img"
          src={imageSrc}
          alt="Bowl ALLOKODRONE servi dans un emballage kraft"
          decoding="async"
          fetchPriority="high"
        />
      </div>

      <div className="univers-hero__copy">
        <p className="univers-hero__eyebrow univers-anim univers-anim--1">{eyebrow}</p>
        <h1 id={titleId} className="univers-hero__title univers-anim univers-anim--2">
          {title === "Une idée, deux inspirations." ? (
            <>
              Une idée,
              <br />
              <span>deux inspirations.</span>
            </>
          ) : (
            title
          )}
        </h1>
        <p className="univers-hero__lead univers-anim univers-anim--3">{lead}</p>
        <span className="univers-hero__rule univers-anim univers-anim--3" aria-hidden="true" />
        <span className="sr-only">{imageAlt}</span>
      </div>
    </section>
  );
}
