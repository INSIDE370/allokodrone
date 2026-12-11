import { Link } from "react-router";
import { useTitle } from "../ui";

export function Confidentialite() {
  useTitle("Politique de confidentialité");
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
      <p className="text-xs uppercase tracking-[0.16em] text-terracotta">Informations légales</p>
      <h1 className="mt-3 font-display text-4xl leading-none sm:text-5xl">Politique de confidentialité</h1>
      <p className="mt-4 text-sm text-ink-soft">Dernière mise à jour : 8 décembre 2026</p>

      <div className="prose-legal mt-8 space-y-6 text-[15px] leading-relaxed text-ink">
        <section>
          <h2 className="font-display text-2xl">1. Responsable du traitement</h2>
          <p className="mt-2 text-ink-soft">
            ALLOKODRONE — 24 rue Emmanuel Arago, 93130 Noisy-le-Sec. Les données collectées via le site de commande sont
            traitées pour gérer les commandes, le retrait / la livraison et le suivi client.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">2. Données collectées</h2>
          <p className="mt-2 text-ink-soft">
            Selon votre usage : identité et coordonnées (nom, e-mail, téléphone), détails de commande, adresse de
            livraison si applicable, préférences (avis, compte), données techniques de session (cookie de session) et,
            le cas échéant, données de paiement traitées par Stripe (nous ne stockons pas les numéros de carte).
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">3. Finalités et bases légales</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
            <li>Exécution du contrat : prise de commande, paiement, retrait ou livraison.</li>
            <li>Intérêt légitime : prévention de la fraude, sécurité du site, amélioration du service.</li>
            <li>Consentement : cookies non essentiels et mesure d&apos;audience le cas échéant.</li>
            <li>Obligation légale : conservation comptable / fiscale des commandes.</li>
          </ul>
        </section>
        <section>
          <h2 className="font-display text-2xl">4. Destinataires</h2>
          <p className="mt-2 text-ink-soft">
            Équipe restaurant, prestataires techniques (hébergement) et Stripe pour le paiement en ligne. Aucune vente
            de données à des tiers à des fins commerciales.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">5. Durées de conservation</h2>
          <p className="mt-2 text-ink-soft">
            Compte et commandes : durée nécessaire à la relation commerciale puis archivage légal. Sessions et cookies
            techniques : jusqu&apos;à 14 jours d&apos;inactivité. Avis : tant qu&apos;ils restent publiés ou jusqu&apos;à
            demande de retrait.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">6. Vos droits</h2>
          <p className="mt-2 text-ink-soft">
            Vous disposez des droits d&apos;accès, rectification, effacement, limitation, opposition et portabilité,
            dans les conditions du RGPD. Pour les exercer : contactez le restaurant via la page{" "}
            <Link className="text-terracotta underline" to="/contact">
              Le spot
            </Link>
            . Vous pouvez aussi saisir la CNIL.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">7. Cookies</h2>
          <p className="mt-2 text-ink-soft">
            Un cookie de session technique est nécessaire au panier et à la sécurité (CSRF). Les cookies de mesure
            d&apos;audience ne sont déposés qu&apos;avec votre consentement. Gérez votre choix via le bandeau cookies
            ou en effaçant les cookies de votre navigateur.
          </p>
        </section>
      </div>
    </div>
  );
}
