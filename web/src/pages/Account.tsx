import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { api, ApiError } from "../api";
import { PinMark, SmileLine, TrackMark, UserMark } from "../components/ClientSpaceVisual";
import { useSession } from "../session";
import type { User } from "../types";
import { Alert, btn, btnLine, field, input, Pending, useTitle } from "../ui";

type AccountOrderLine = {
  name: string;
  quantity: number;
  options: string;
  lineLabel: string;
  image: string | null;
};

type AccountOrder = {
  ref: string;
  status: string;
  statusLabel: string;
  paymentLabel: string;
  totalLabel: string;
  createdAt?: string;
  coverImage: string | null;
  lines: AccountOrderLine[];
};

type AccountPayload = { user: User | null; orders: AccountOrder[] };

function EyeMark({ open, className = "" }: { open: boolean; className?: string }) {
  if (open) {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 3l18 18" strokeLinecap="round" />
        <path d="M10.6 10.6a2.2 2.2 0 0 0 3 3" />
        <path d="M9.9 5.2A10.4 10.4 0 0 1 12 5c5.2 0 8.9 3.7 10.4 5.7a1.4 1.4 0 0 1 0 1.6c-.5.7-1.5 1.9-2.9 3" />
        <path d="M6.7 6.7C4.6 8.1 3.2 9.9 2.6 10.7a1.4 1.4 0 0 0 0 1.6C4.1 14.3 7.8 18 13 18c1.1 0 2.1-.2 3-.5" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M2.6 11.3a1.4 1.4 0 0 0 0 1.4C4.1 14.7 7.8 18.5 13 18.5s8.9-3.8 10.4-5.8a1.4 1.4 0 0 0 0-1.4C21.9 9.3 18.2 5.5 13 5.5S4.1 9.3 2.6 11.3z" />
      <circle cx="13" cy="12" r="2.6" />
    </svg>
  );
}

function PasswordField({
  name = "password",
  label = "Mot de passe",
  autoComplete,
  required = false,
  minLength,
}: {
  name?: string;
  label?: string;
  autoComplete: string;
  required?: boolean;
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className={field}>
      <span>{label}</span>
      <span className="relative block">
        <input
          className={`${input} pr-12`}
          name={name}
          type={visible ? "text" : "password"}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
        />
        <button
          className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-ink-soft transition-colors hover:text-terracotta"
          type="button"
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
        >
          <EyeMark open={visible} className="h-5 w-5" />
        </button>
      </span>
    </label>
  );
}

function formatWhen(value?: string) {
  if (!value) return "";
  const date = new Date(value.endsWith("Z") ? value : `${value}Z`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function Account() {
  useTitle("Espace client");
  const { refresh } = useSession();
  const [data, setData] = useState<AccountPayload | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, setPending] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");

  function load() {
    return api<AccountPayload>("/api/compte").then((payload) => {
      setData(payload);
      return payload;
    });
  }

  useEffect(() => {
    let cancel = false;
    load().catch((error: unknown) => {
      if (!cancel) setErrors([error instanceof ApiError ? error.message : "Connexion interrompue. Réessayez."]);
    });
    return () => {
      cancel = true;
    };
  }, []);

  async function send(path: string, body: unknown, event: FormEvent) {
    event.preventDefault();
    setPending(path);
    setErrors([]);
    try {
      await api(path, { method: "POST", body });
      await refresh();
      await load();
    } catch (error: unknown) {
      setErrors(error instanceof ApiError ? error.errors : ["Connexion interrompue. Réessayez."]);
    } finally {
      setPending("");
    }
  }

  if (!data && !errors.length) return <div className="mx-auto max-w-6xl px-4"><Pending /></div>;

  // Espace client = clients uniquement (pas d’écran admin ici).
  if (data?.user?.role === "customer") {
    const heroImage = data.orders.find((order) => order.coverImage)?.coverImage || "/images/bowl.jpg";
    return (
      <div className="client-space">
        <section className="client-space__dash-hero">
          <div className="client-space__dash-copy">
            <span className="client-space__badge">Espace client</span>
            <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4rem)] leading-[0.94] text-cream">
              Bonjour {data.user.name}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/75 md:text-base">
              Suivez vos commandes et retrouvez l&apos;historique de vos plats ALLOKODRONE.
            </p>
          </div>
          <div className="client-space__dash-media" aria-hidden="true">
            <img src={heroImage} alt="" />
          </div>
        </section>

        <div className="mx-auto max-w-5xl px-4 py-10 md:py-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta">Historique</p>
              <h2 className="mt-2 font-display text-3xl md:text-4xl">Vos commandes</h2>
            </div>
            <form onSubmit={(event) => void send("/api/compte/deconnexion", {}, event)}>
              <button className={btnLine} type="submit" disabled={pending !== ""}>Se déconnecter</button>
            </form>
          </div>

          {data.orders.length ? (
            <ul className="mt-8 grid gap-5">
              {data.orders.map((order) => (
                <li key={order.ref} className="client-order">
                  <Link className="client-order__link" to={`/commande/${order.ref}`}>
                    <div className="client-order__thumbs" aria-hidden={!order.lines.some((line) => line.image)}>
                      {order.lines.slice(0, 3).map((line, index) => (
                        <div key={`${order.ref}-${line.name}-${index}`} className="client-order__thumb">
                          {line.image ? (
                            <img src={line.image} alt="" />
                          ) : (
                            <span className="client-order__thumb-fallback">{line.name.slice(0, 1)}</span>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium tracking-wide">{order.ref}</span>
                        <span className="client-order__status">{order.statusLabel}</span>
                      </div>
                      <p className="mt-2 text-sm text-ink-soft">
                        {order.lines.map((line) => `${line.quantity}× ${line.name}`).join(" · ")}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <span className="font-medium text-terracotta">{order.totalLabel}</span>
                        <span className="text-ink-soft">{order.paymentLabel}</span>
                        {order.createdAt ? <span className="text-ink-soft">{formatWhen(order.createdAt)}</span> : null}
                      </div>
                    </div>
                    <span className="client-order__chevron" aria-hidden="true">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-sm text-ink-soft">Aucune commande liée à ce compte pour le moment.</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="client-space">
      <section className="client-space__hero">
        <div className="client-space__hero-inner mx-auto grid max-w-5xl items-end gap-8 px-4 py-10 md:grid-cols-[1.15fr_0.85fr] md:py-14">
          <div>
            <p className="client-space__eyebrow">Espace client</p>
            <h1 className="mt-3 font-display text-[clamp(2.5rem,7vw,4.6rem)] leading-[0.92]">
              Suivez votre commande
              <span className="block">en vous connectant</span>
            </h1>
            <SmileLine className="mt-3 h-3 w-32" />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-soft md:text-base">
              Connectez-vous pour consulter le suivi de vos commandes. La commande sans compte reste possible.
            </p>
          </div>
          <div className="client-space__card">
            <div className="flex items-center gap-4">
              <TrackMark className="h-[4.5rem] w-[5.5rem] shrink-0" />
              <div className="min-w-0">
                <h2 className="font-display text-2xl leading-none md:text-3xl">Espace client</h2>
                <p className="mt-2 text-sm leading-snug text-ink-soft">
                  Connectez-vous pour consulter le suivi de vos commandes.
                </p>
              </div>
            </div>
            <a
              className={`${btn} mt-5 w-full justify-between`}
              href="#client-login"
              onClick={(event) => {
                event.preventDefault();
                setMode("login");
                document.getElementById("client-login")?.scrollIntoView({ behavior: "smooth", block: "start" });
                window.setTimeout(() => {
                  document.querySelector<HTMLInputElement>("#client-login input[name='email']")?.focus();
                }, 280);
              }}
            >
              <span className="inline-flex items-center gap-2">
                <UserMark className="h-4 w-4" />
                Se connecter
              </span>
              <span aria-hidden="true">›</span>
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 pb-14">
        <Alert errors={errors} />
        <div className="mt-2 grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-14">
          <section id="client-login" className="client-space__form scroll-mt-28">
            <div className="flex gap-6 border-b border-line" role="tablist" aria-label="Espace client">
              <button
                className={`client-space__tab ${mode === "login" ? "is-active" : ""}`}
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => setMode("login")}
              >
                Connexion
              </button>
              <button
                className={`client-space__tab ${mode === "register" ? "is-active" : ""}`}
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => setMode("register")}
              >
                Créer un compte
              </button>
            </div>

            {mode === "login" ? (
              <form className="mt-1" onSubmit={(event) => void send("/api/compte/connexion", formValues(event), event)}>
                <label className={field}><span>E-mail</span><input className={input} name="email" type="email" required autoComplete="email" /></label>
                <PasswordField autoComplete="current-password" required />
                <button className={`${btn} mt-6`} type="submit" disabled={pending !== ""}>
                  {pending ? "Connexion…" : "Se connecter"}
                </button>
              </form>
            ) : (
              <form className="mt-1" onSubmit={(event) => void send("/api/compte/inscription", formValues(event), event)}>
                <p className="mt-4 text-sm text-ink-soft">Créez un espace pour retrouver facilement vos commandes.</p>
                <label className={field}><span>Nom</span><input className={input} name="nom" required autoComplete="name" /></label>
                <label className={field}><span>E-mail</span><input className={input} name="email" type="email" required autoComplete="email" /></label>
                <label className={field}><span>Téléphone</span><input className={input} name="telephone" type="tel" autoComplete="tel" /></label>
                <PasswordField autoComplete="new-password" required minLength={10} />
                <label className="hp-field" aria-hidden="true">
                  <span>Site web</span>
                  <input name="website" type="text" tabIndex={-1} autoComplete="off" />
                </label>
                <button className={`${btnLine} mt-6`} type="submit" disabled={pending !== ""}>Créer le compte</button>
              </form>
            )}
          </section>

          <aside className="client-space__aside">
            <div className="client-space__tip">
              <div className="flex items-start gap-3">
                <PinMark className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
                <div>
                  <p className="text-sm font-semibold leading-snug">
                    Suivez votre commande
                    <span className="block">en vous connectant</span>
                  </p>
                  <SmileLine className="mt-2 h-2.5 w-24" />
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                    Sans compte, le suivi reste disponible sur la page de votre commande et dans le panier.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function formValues(event: FormEvent) {
  const data = new FormData(event.currentTarget as HTMLFormElement);
  return Object.fromEntries(data.entries());
}
