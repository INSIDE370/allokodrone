# Checklist VPS concrète — ALLOKODRONE

Socle : **Ubuntu LTS** · **Nginx** · **HTTPS Certbot** · **Docker isolé** · **secrets** · **backups**

Remplace partout :
- `votredomaine.fr` → ton domaine
- `deploy@vps` → ton user SSH
- `<URL_GIT>` → URL du dépôt Git (propriété équipe)

Ports réservés ailleurs (ne pas toucher) : **8080 / 8090 / 8091** (ex. Tikerama).  
AlloKodrone : **127.0.0.1:8100** seulement.

---

## A. Préparation serveur

### A1. Connexion + màj
```bash
ssh deploy@vps
sudo apt update && sudo apt upgrade -y
```
- [ ] OK

### A2. Paquets socle
```bash
sudo apt install -y ca-certificates curl git nginx certbot python3-certbot-nginx ufw
```
- [ ] OK

### A3. Docker Engine + Compose
```bash
# Si Docker n'est pas déjà installé :
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"
# déconnexion / reconnexion SSH ensuite
docker version
docker compose version
```
- [ ] OK

### A4. Pare-feu
```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable
sudo ufw status
```
- [ ] OK  
**Ne pas ouvrir 8100 en public** (Nginx proxy en local uniquement).

### A5. DNS
Chez le registrar :
- [ ] `A` `votredomaine.fr` → IP du VPS
- [ ] `A` `www.votredomaine.fr` → IP du VPS  
Vérif :
```bash
dig +short votredomaine.fr
dig +short www.votredomaine.fr
```

---

## B. Dépôt Git + secrets (.env prod)

### B1. Cloner
```bash
sudo mkdir -p /opt/allokodrone
sudo chown "$USER":"$USER" /opt/allokodrone
git clone <URL_GIT> /opt/allokodrone
cd /opt/allokodrone
```
- [ ] OK

### B2. Fichier secrets
```bash
sudo mkdir -p /etc/allokodrone
sudo cp /opt/allokodrone/deploy/env.production.example /etc/allokodrone/env
sudo chmod 600 /etc/allokodrone/env
sudo chown root:root /etc/allokodrone/env
sudo nano /etc/allokodrone/env
```

Contenu minimal à remplir :

```env
ALLOKO_PUBLIC_URL=https://votredomaine.fr
ALLOKO_CORS_ORIGINS=https://votredomaine.fr,https://www.votredomaine.fr
ALLOKO_HOST_PORT=8100
ALLOKO_USE_TURSO=0

ALLOKO_ADMIN_EMAIL=admin@votredomaine.fr
ALLOKO_ADMIN_PASSWORD=MOT_DE_PASSE_LONG_UNIQUE

STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

Contrôles :
- [ ] `chmod` = `600`
- [ ] fichier **hors Git**
- [ ] mots de passe forts
- [ ] clés Stripe **live** (ou test si préprod)

Vérif permissions :
```bash
sudo ls -l /etc/allokodrone/env
# attendu : -rw------- 1 root root ...
```

---

## C. Lancer l’app (Docker isolé)

### C1. Build + start
```bash
cd /opt/allokodrone
docker compose -f deploy/docker-compose.prod.yml --env-file /etc/allokodrone/env up -d --build
docker ps --filter name=allokodrone
```
- [ ] Conteneur `allokodrone-web` = Up
- [ ] Volume `allokodrone_data` créé
- [ ] Réseau `allokodrone_net` créé

### C2. Smoke test local
```bash
curl -fsS http://127.0.0.1:8100/api/accueil | head -c 200; echo
curl -fsS -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8100/
```
- [ ] `/api/accueil` → JSON / 200
- [ ] `/` → 200

---

## D. Nginx + HTTPS

### D1. Conf site
```bash
sudo sed "s/votredomaine.fr/VOTRE_DOMAINE_REEL/g" \
  /opt/allokodrone/deploy/nginx/allokodrone.conf \
  | sudo tee /etc/nginx/sites-available/allokodrone >/dev/null

# Exemple si domaine = allokodrone.fr :
# sudo sed 's/votredomaine\.fr/allokodrone.fr/g' \
#   /opt/allokodrone/deploy/nginx/allokodrone.conf \
#   | sudo tee /etc/nginx/sites-available/allokodrone >/dev/null

sudo ln -sf /etc/nginx/sites-available/allokodrone /etc/nginx/sites-enabled/allokodrone
sudo mkdir -p /var/www/certbot
sudo nginx -t
sudo systemctl reload nginx
```
- [ ] `nginx -t` OK

### D2. Certificat Let’s Encrypt
```bash
sudo certbot --nginx -d votredomaine.fr -d www.votredomaine.fr
```
- [ ] Certificat émis
- [ ] HTTPS accessible dans le navigateur

### D3. Renouvellement auto
```bash
sudo systemctl enable --now certbot.timer
sudo systemctl status certbot.timer --no-pager
sudo certbot renew --dry-run
```
- [ ] Timer actif
- [ ] Dry-run OK

### D4. Vérifs HTTPS
```bash
curl -fsSI https://votredomaine.fr/ | head
curl -fsS https://votredomaine.fr/api/accueil | head -c 200; echo
```
- [ ] HTTP → HTTPS
- [ ] Header `strict-transport-security` présent (après conf SSL)
- [ ] API OK en HTTPS

---

## E. Stripe webhook

1. Dashboard Stripe → Developers → Webhooks → Add endpoint  
2. URL : `https://votredomaine.fr/api/stripe/webhook`  
3. Copier le `whsec_…` dans `/etc/allokodrone/env` → `STRIPE_WEBHOOK_SECRET`  
4. Redémarrer :
```bash
cd /opt/allokodrone
docker compose -f deploy/docker-compose.prod.yml --env-file /etc/allokodrone/env up -d
```
- [ ] Endpoint créé
- [ ] Secret à jour
- [ ] Event test reçu (Dashboard)

---

## F. Backups automatiques + restore

### F1. Installer scripts
```bash
sudo mkdir -p /var/backups/allokodrone
sudo chmod 700 /var/backups/allokodrone
sudo cp /opt/allokodrone/deploy/scripts/backup-sqlite.sh /usr/local/sbin/allokodrone-backup
sudo cp /opt/allokodrone/deploy/scripts/restore-sqlite.sh /usr/local/sbin/allokodrone-restore
sudo chmod 750 /usr/local/sbin/allokodrone-backup /usr/local/sbin/allokodrone-restore
```
- [ ] OK

### F2. Cron quotidien
```bash
echo '15 3 * * * root /usr/local/sbin/allokodrone-backup >> /var/log/allokodrone-backup.log 2>&1' \
  | sudo tee /etc/cron.d/allokodrone-backup
sudo chmod 644 /etc/cron.d/allokodrone-backup
```
- [ ] Fichier cron créé

### F3. Backup manuel de test
```bash
sudo /usr/local/sbin/allokodrone-backup
sudo ls -lh /var/backups/allokodrone/
```
- [ ] Fichier `.db` créé

### F4. (Préprod) test restore
```bash
# ATTENTION : écrase la base courante
# sudo /usr/local/sbin/allokodrone-restore /var/backups/allokodrone/FICHIER.db
```
- [ ] Procédure lue / testée hors prod si possible

---

## G. Recette fonctionnelle

- [ ] Accueil + carte
- [ ] Panier / produit
- [ ] Compte (création / login)
- [ ] Admin (`ALLOKO_ADMIN_*`)
- [ ] Commande Click & Collect
- [ ] Paiement Stripe (test puis live)
- [ ] Pages `/conditions` + `/confidentialite`
- [ ] Favicon / HTTPS cadenas

---

## H. Mises à jour ultérieures

```bash
cd /opt/allokodrone
git pull
docker compose -f deploy/docker-compose.prod.yml --env-file /etc/allokodrone/env up -d --build
```
- [ ] Procédure notée dans le runbook équipe

---

## Isolation rapide (contrôle anti-collision)

```bash
docker ps --format 'table {{.Names}}\t{{.Ports}}'
```

Attendu AlloKodrone :
- `allokodrone-web` → `127.0.0.1:8100->8090/tcp`

Tikerama (exemples, ne pas modifier) :
- ports `8080`, `8090`, `8091`, etc.

- [ ] Aucun chevauchement de ports / noms / volumes
