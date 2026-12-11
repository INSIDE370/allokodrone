import { Link } from "react-router";
import { asset } from "../../base";
import { CalendarMark, InstagramMark, PinMark } from "../brand/Marks";

type BrandCtaProps = {
  slogan: string;
  address: string;
  mapsUrl?: string;
  hoursLines?: string[];
  instagram?: string;
};

export function BrandCta({
  slogan,
  address,
  mapsUrl,
  hoursLines = ["Lundi – samedi : 11h30 – 22h30", "Dimanche : 17h00 – 22h30"],
  instagram = "https://www.instagram.com/alloko_drone/",
}: BrandCtaProps) {
  return (
    <section className="univers-cta concept-reveal">
      <div className="univers-cta__panel univers-cta__panel--light">
        <img
          className="univers-cta__logo"
          src={asset("images/logo-dark.png")}
          width={532}
          height={299}
          alt="ALLOKODRONE"
          decoding="async"
          loading="lazy"
        />
        <p className="univers-cta__slogan">{slogan}</p>
        <div className="univers-cta__actions">
          <Link className="univers-cta__btn univers-cta__btn--fill" to="/carte">
            Voir la carte <span aria-hidden="true">→</span>
          </Link>
          <Link className="univers-cta__btn univers-cta__btn--line" to="/contact">
            <PinMark className="h-4 w-4 shrink-0 text-terracotta" />
            Nous trouver
          </Link>
        </div>
        {mapsUrl ? (
          <a
            className="univers-cta__address"
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <PinMark className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
            <span>{address}</span>
          </a>
        ) : (
          <p className="univers-cta__address">
            <PinMark className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
            <span>{address}</span>
          </p>
        )}
      </div>

      <aside className="univers-cta__panel univers-cta__panel--dark">
        <ul className="univers-cta__facts">
          <li>
            <span className="univers-cta__icon" aria-hidden="true">
              <PinMark className="h-4 w-4 text-white" />
            </span>
            <div>
              <strong>Restaurant</strong>
              <p>{address}</p>
            </div>
          </li>
          <li>
            <span className="univers-cta__icon" aria-hidden="true">
              <CalendarMark className="h-4 w-4 text-white" />
            </span>
            <div>
              <strong>Horaires</strong>
              {hoursLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </li>
          <li>
            <span className="univers-cta__icon" aria-hidden="true">
              <InstagramMark className="h-4 w-4 text-white" />
            </span>
            <div>
              <strong>Instagram</strong>
              <a href={instagram} target="_blank" rel="noopener noreferrer">
                @alloko_drone
              </a>
            </div>
          </li>
        </ul>
      </aside>
    </section>
  );
}
