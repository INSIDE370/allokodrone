import { useEffect, useState } from "react";
import { Link } from "react-router";

const STORAGE_KEY = "alloko_cookie_consent";

type Consent = "accepted" | "refused";

function readConsent(): Consent | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "accepted" || value === "refused") return value;
  } catch {
    /* ignore */
  }
  return null;
}

function writeConsent(value: Consent) {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent("alloko-consent", { detail: value }));
}

export function getCookieConsent(): Consent | null {
  return readConsent();
}

/** Charge un script d’audience uniquement si consentement analytics. */
export function AudienceBeacon() {
  useEffect(() => {
    const domain = String(import.meta.env.VITE_PLAUSIBLE_DOMAIN || "").trim();
    if (!domain) return;

    const apply = (consent: Consent | null) => {
      const existing = document.getElementById("alloko-plausible");
      if (consent !== "accepted") {
        existing?.remove();
        return;
      }
      if (existing) return;
      const script = document.createElement("script");
      script.id = "alloko-plausible";
      script.defer = true;
      script.dataset.domain = domain;
      script.src = "https://plausible.io/js/script.js";
      document.head.appendChild(script);
    };

    apply(readConsent());
    const onConsent = (event: Event) => apply((event as CustomEvent<Consent>).detail);
    window.addEventListener("alloko-consent", onConsent);
    return () => window.removeEventListener("alloko-consent", onConsent);
  }, []);

  return null;
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(readConsent() === null);
  }, []);

  if (!visible) return null;

  function choose(value: Consent) {
    writeConsent(value);
    setVisible(false);
  }

  return (
    <div
      className="cookie-banner"
      role="dialog"
      aria-labelledby="cookie-banner-title"
      aria-describedby="cookie-banner-text"
    >
      <div className="cookie-banner__inner">
        <div>
          <p id="cookie-banner-title" className="font-display text-xl text-cream">
            Cookies
          </p>
          <p id="cookie-banner-text" className="mt-2 max-w-2xl text-sm leading-relaxed text-paper-2/80">
            Nous utilisons un cookie technique pour le panier et la sécurité. Avec votre accord, une mesure
            d&apos;audience anonyme peut être activée. Voir la{" "}
            <Link className="underline decoration-saffron/70 underline-offset-2 hover:text-saffron" to="/confidentialite">
              politique de confidentialité
            </Link>
            .
          </p>
        </div>
        <div className="cookie-banner__actions">
          <button className="cookie-banner__btn cookie-banner__btn--ghost" type="button" onClick={() => choose("refused")}>
            Refuser
          </button>
          <button className="cookie-banner__btn cookie-banner__btn--fill" type="button" onClick={() => choose("accepted")}>
            Accepter
          </button>
        </div>
      </div>
    </div>
  );
}
