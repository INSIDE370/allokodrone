import { Link } from "react-router";
import { useTitle } from "../ui";

export function Conditions() {
  useTitle("Conditions générales de vente");
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
      <p className="text-xs uppercase tracking-[0.16em] text-terracotta">Informations légales</p>
      <h1 className="mt-3 font-display text-4xl leading-none sm:text-5xl">Conditions générales de vente</h1>
      <p className="mt-4 text-sm text-ink-soft">Dernière mise à jour : 8 décembre 2026</p>

      <div className="mt-8 space-y-6 text-[15px] leading-relaxed text-ink">
        <section>
          <h2 className="font-display text-2xl">1. Objet</h2>
          <p className="mt-2 text-ink-soft">
            Les présentes CGV régissent les commandes passées sur le site ALLOKODRONE pour un retrait au comptoir
            (Click &amp; Collect) ou une livraison lorsque ce service est ouvert. L&apos;adresse du restaurant est :
            24 rue Emmanuel Arago, 93130 Noisy-le-Sec.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">2. Produits et disponibilité</h2>
          <p className="mt-2 text-ink-soft">
            Les plats, options et prix affichés correspondent à la carte du moment. Certains articles peuvent être
            indisponibles ou soumis à validation de prix. Les photos sont non contractuelles.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">3. Commande</h2>
          <p className="mt-2 text-ink-soft">
            La commande est confirmée après validation du panier, des informations client et, le cas échéant, du
            paiement. Un numéro de commande vous est communiqué. Pour le Click &amp; Collect, présentez-vous au créneau
            choisi.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">4. Prix et paiement</h2>
          <p className="mt-2 text-ink-soft">
            Les prix sont indiqués en euros TTC. Le paiement en ligne est sécurisé via Stripe : les données de carte
            ne transitent pas par nos serveurs. Les frais de paiement par carte et, le cas échéant, les frais de
            livraison sont indiqués avant validation et ajoutés au total. En cas d&apos;échec de paiement, la commande
            n&apos;est pas validée.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">5. Retrait et livraison</h2>
          <p className="mt-2 text-ink-soft">
            Les horaires et créneaux disponibles sont ceux affichés lors de la commande. Tout retard client peut
            entraîner une attente ou l&apos;annulation selon l&apos;organisation du service. La livraison, lorsqu&apos;elle
            est proposée, est limitée aux zones actives et peut inclure des frais indiqués avant validation.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">6. Annulation et réclamations</h2>
          <p className="mt-2 text-ink-soft">
            Les denrées alimentaires préparées ne sont en principe ni reprises ni remboursées une fois la préparation
            engagée, sauf défaut avéré. Contactez-nous rapidement via{" "}
            <Link className="text-terracotta underline" to="/contact">
              Le spot
            </Link>{" "}
            en indiquant votre numéro de commande.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">7. Allergènes</h2>
          <p className="mt-2 text-ink-soft">
            Les informations allergènes non communiquées sur la carte doivent être demandées au restaurant avant
            commande. Signalez toute allergie dans les instructions ou au comptoir.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">8. Données personnelles</h2>
          <p className="mt-2 text-ink-soft">
            Le traitement de vos données est décrit dans la{" "}
            <Link className="text-terracotta underline" to="/confidentialite">
              politique de confidentialité
            </Link>
            .
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">9. Droit applicable</h2>
          <p className="mt-2 text-ink-soft">
            Les présentes conditions sont soumises au droit français. Tout litige relève des juridictions compétentes
            du ressort du restaurant, sous réserve des règles protectrices du consommateur.
          </p>
        </section>
      </div>
    </div>
  );
}
