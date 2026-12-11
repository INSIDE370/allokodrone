import { asset } from "../base";
import { BrandCta } from "../components/concept/BrandCta";
import { ConceptHero } from "../components/concept/ConceptHero";
import { InspirationDuo } from "../components/concept/InspirationDuo";
import { QuoteBand } from "../components/concept/QuoteBand";
import { useSession } from "../session";
import { useTitle } from "../ui";

export function Concept() {
  useTitle("Notre univers");
  const { session } = useSession();
  const restaurant = session?.restaurant;
  const address = restaurant?.address || "24 rue Emmanuel Arago, 93130 Noisy-le-Sec";
  const maps =
    restaurant?.maps ||
    "https://www.google.com/maps/dir/?api=1&destination=24+rue+Emmanuel+Arago+93130+Noisy-le-Sec";

  return (
    <article className="univers-page univers-page--animated min-w-0 overflow-x-clip bg-paper text-ink">
      <ConceptHero
        eyebrow="Notre univers"
        title="Une idée, deux inspirations."
        lead="ALLOKODRONE, c'est la rencontre entre la richesse des saveurs africaines et une vision moderne de la street food."
        imageAlt="Bowl AlloKoDrone avec alloko, viande, oignons, riz et sauce"
        imageSrc={asset("images/bowl-univers-hero-opt.jpg")}
      />
      <div className="univers-anim univers-anim--section univers-anim--4">
        <InspirationDuo />
      </div>
      <div className="univers-anim univers-anim--section univers-anim--5">
        <QuoteBand>
          Parce que chez <span>ALLOKODRONE</span>, on ne vient pas simplement manger. On vient{" "}
          <span>découvrir</span>, <span>partager</span> et surtout <span>se régaler</span>.
        </QuoteBand>
      </div>
      <div className="univers-anim univers-anim--section univers-anim--6">
        <BrandCta
          slogan="Les saveurs d'Afrique, une nouvelle façon de les savourer."
          address={address}
          mapsUrl={maps}
          hoursLines={
            restaurant?.hoursLines ?? [
              "Lundi – samedi : 11h30 – 22h30",
              "Dimanche : 17h00 – 22h30",
            ]
          }
          instagram={restaurant?.instagram || "https://www.instagram.com/alloko_drone/"}
        />
      </div>
    </article>
  );
}
