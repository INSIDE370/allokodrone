# Déploiement ALLOKODRONE — socle Ubuntu LTS

Checklist pas-à-pas à cocher : **[VPS-CHECKLIST.md](./VPS-CHECKLIST.md)**

## Architecture runtime

| Sujet | Choix |
|-------|--------|
| Serveur HTTP | **FastAPI + Uvicorn** (`app/asgi_app.py`) — la logique métier reste dans `app/server.py` (`handle_http`) |
| Base de données | **SQLite local** (`ALLOKO_DB`, volume Docker `/data`) — Turso optionnel uniquement si `ALLOKO_USE_TURSO=1` |
| Auth | Sessions HttpOnly + CSRF sur POST ; mots de passe **PBKDF2-HMAC-SHA256** (200k rounds) |
| Stripe | Webhook `/api/stripe/webhook` hors CSRF ; signature `Stripe-Signature` (HMAC, fenêtre 5 min) ; idempotence `stripe_events` |
| Conteneur | `Dockerfile` multi-stage + `docker-compose.yml` / `deploy/docker-compose.prod.yml` |

Lancer en local : `docker compose up --build` → http://127.0.0.1:8100  
Hors Docker : `python run.py` (même stack FastAPI/Uvicorn).

Ce guide aligne ALLOKODRONE sur le socle d’hébergement commun :

- Ubuntu LTS
- Nginx reverse proxy
- HTTPS (Let’s Encrypt / Certbot, renouvellement auto)
- Isolation applicative (Docker dédié)
- Secrets hors Git
- Sauvegardes + restauration SQLite
- Dépôt Git sous propriété équipe + procédure documentée

## Compatibilité

| Exigence socle | Mise en œuvre ALLOKODRONE |
|----------------|---------------------------|
| Ubuntu LTS | VPS / serveur cible |
| Nginx | `deploy/nginx/allokodrone.conf` |
| HTTPS auto | Certbot `--nginx` |
| Isolation | projet Compose `allokodrone`, réseau/volume dédiés, bind `127.0.0.1:8100` |
| Secrets | fichier `/etc/allokodrone/env` (chmod 600) |
| Backups | `deploy/scripts/backup-sqlite.sh` + cron |
| Restauration | `deploy/scripts/restore-sqlite.sh` |
| Git + doc | ce dépôt + ce fichier |

**Ne pas partager les ports avec Tikerama** (8080 / 8090 / 8091). AlloKodrone utilise **8100** en local hôte.

## Prérequis serveur

- Ubuntu 22.04 ou 24.04 LTS
- Docker Engine + Compose plugin
- Nginx
- Certbot (`python3-certbot-nginx`)
- Domaine DNS pointant vers le serveur
- Accès Git au dépôt ALLOKODRONE (propriété équipe)

## 1. Cloner le dépôt

```bash
sudo mkdir -p /opt/allokodrone
sudo chown "$USER":"$USER" /opt/allokodrone
git clone <URL_DEPOT_EQUIPE> /opt/allokodrone
cd /opt/allokodrone
```

## 2. Secrets

```bash
sudo mkdir -p /etc/allokodrone
sudo cp deploy/env.production.example /etc/allokodrone/env
sudo chmod 600 /etc/allokodrone/env
sudo chown root:root /etc/allokodrone/env
sudo nano /etc/allokodrone/env
```

Renseigner au minimum :

- `ALLOKO_PUBLIC_URL`
- `ALLOKO_CORS_ORIGINS`
- `ALLOKO_ADMIN_EMAIL` / `ALLOKO_ADMIN_PASSWORD`
- `ALLOKO_DRIVER_EMAIL` / `ALLOKO_DRIVER_PASSWORD` (optionnel, bootstrap livreur)
- `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET`
- `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` / `SMTP_FROM` (e-mail de confirmation de paiement)
- `STRIPE_FEE_PERCENT` / `STRIPE_FEE_FIXED_CENTS` (frais carte, défaut 1,5 % + 0,25 €)

## 3. Lancer l’application (isolée)

```bash
cd /opt/allokodrone
docker compose -f deploy/docker-compose.prod.yml --env-file /etc/allokodrone/env up -d --build
curl -fsS http://127.0.0.1:8100/api/accueil >/dev/null && echo OK
```

## 4. Nginx + HTTPS

1. Remplacer `votredomaine.fr` dans `deploy/nginx/allokodrone.conf`
2. Installer la conf :

```bash
sudo cp deploy/nginx/allokodrone.conf /etc/nginx/sites-available/allokodrone
sudo ln -sf /etc/nginx/sites-available/allokodrone /etc/nginx/sites-enabled/allokodrone
sudo nginx -t
sudo systemctl reload nginx
```

3. Certificat :

```bash
sudo mkdir -p /var/www/certbot
sudo certbot --nginx -d votredomaine.fr -d www.votredomaine.fr
```

Le renouvellement Certbot est automatique via timer systemd (`certbot.timer`).

## 5. Stripe

Dans le Dashboard Stripe → Webhooks :

- URL : `https://votredomaine.fr/api/stripe/webhook`
- Secret → `STRIPE_WEBHOOK_SECRET` dans `/etc/allokodrone/env`
- Puis : `docker compose -f deploy/docker-compose.prod.yml --env-file /etc/allokodrone/env up -d`

## 6. Sauvegardes automatiques

```bash
sudo mkdir -p /var/backups/allokodrone
sudo chmod 700 /var/backups/allokodrone
sudo cp deploy/scripts/backup-sqlite.sh /usr/local/sbin/allokodrone-backup
sudo cp deploy/scripts/restore-sqlite.sh /usr/local/sbin/allokodrone-restore
sudo chmod 750 /usr/local/sbin/allokodrone-backup /usr/local/sbin/allokodrone-restore
```

Cron (root) :

```cron
15 3 * * * /usr/local/sbin/allokodrone-backup >> /var/log/allokodrone-backup.log 2>&1
```

### Restauration

```bash
sudo /usr/local/sbin/allokodrone-restore /var/backups/allokodrone/allokodrone-YYYYMMDDTHHMMSSZ.db
```

## 7. Mises à jour

```bash
cd /opt/allokodrone
git pull
docker compose -f deploy/docker-compose.prod.yml --env-file /etc/allokodrone/env up -d --build
```

## 8. Checklist go-live

- [ ] HTTPS vert, HTTP → HTTPS
- [ ] `/api/accueil` OK
- [ ] Admin login OK
- [ ] Commande test Stripe
- [ ] Webhook Stripe reçu
- [ ] Backup cron exécuté au moins une fois
- [ ] Test de restauration sur environnement de préprod si possible

## Isolation vs autres apps (ex. Tikerama)

| Ressource | AlloKodrone | À ne pas réutiliser |
|-----------|-------------|---------------------|
| Projet Compose | `allokodrone` | autres `name:` |
| Conteneur | `allokodrone-web` | — |
| Volume | `allokodrone_data` | volumes Tikerama |
| Réseau | `allokodrone_net` | — |
| Port hôte | `127.0.0.1:8100` | 8080 / 8090 / 8091 |
