import { Link } from "react-router";
import { asset } from "../../base";

type Pillar = {
  index: string;
  title: string;
  headline: string;
  body: string;
  cta: string;
  to: string;
  tone: "alloko" | "drone";
  image?: string;
  imageAlt?: string;
};

const PILLARS: Pillar[] = [
  {
    index: "01",
    title: "ALLOKO",
    headline: "Nos racines, nos saveurs, notre générosité.",
    body: "Un hommage à nos racines et à ces recettes qui rassemblent. Bien plus qu'un plat : un symbole de convivialité et de gourmandise.",
    cta: "Découvrir nos plats",
    to: "/carte",
    tone: "alloko",
    image: "images/alloko.jpg",
    imageAlt: "Alloko — plantains frits",
  },
  {
    index: "02",
    title: "DRONE",
    headline: "Notre audace, notre modernité.",
    body: "Une touche de modernité : audace, dynamisme et innovation pour réinventer la restauration rapide.",
    cta: "Commander maintenant",
    to: "/carte",
    tone: "drone",
    image: "images/drone-concept.jpg",
    imageAlt: "Drone ALLOKODRONE livrant un sac de commande au-dessus de la ville",
  },
];

export function InspirationDuo() {
  return (
    <section className="univers-duo concept-reveal" aria-label="Deux inspirations">
      <div className="univers-duo__grid">
        {PILLARS.map((pillar) => (
          <article key={pillar.title} className={`univers-card univers-card--${pillar.tone}`}>
            <span className="univers-card__index" aria-hidden="true">
              {pillar.index}
            </span>
            <div className="univers-card__media">
              <img
                className={pillar.tone === "drone" ? "univers-card__media-img univers-card__media-img--drone" : "univers-card__media-img"}
                src={asset(pillar.image || "")}
                alt={pillar.imageAlt || ""}
                loading="lazy"
              />
            </div>
            <div className="univers-card__body">
              <p className="univers-card__kicker">{pillar.title}</p>
              <h2 className="univers-card__title">{pillar.headline}</h2>
              <p className="univers-card__text">{pillar.body}</p>
              <Link className="univers-card__cta" to={pillar.to}>
                {pillar.cta} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        ))}
        <span className="univers-duo__plus" aria-hidden="true">
          +
        </span>
      </div>
    </section>
  );
}
