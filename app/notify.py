"""Notifications commande : webhook + e-mail de confirmation de paiement."""

import json
import os
import smtplib
import ssl
import urllib.request
from email.message import EmailMessage

from app.auth import iso, utc_now
from app.money import format_eur, order_card_fee_cents


def unseen_count(conn):
    row = conn.execute("SELECT COUNT(*) AS n FROM notifications WHERE seen = 0").fetchone()
    return int(row["n"])


def mark_seen(conn):
    conn.execute("UPDATE notifications SET seen = 1 WHERE seen = 0")


def record(conn, order_id, event):
    url = os.environ.get("NOTIFY_WEBHOOK_URL", "").strip()
    status = "skipped"
    detail = "Aucun fournisseur d'e-mail ou de SMS n'est configuré."
    if url.startswith("https://"):
        status, detail = _post(url, {"orderId": order_id, "event": event})
    conn.execute(
        """
        INSERT INTO notifications (order_id, event, channel, status, detail, created_at)
        VALUES (?, ?, 'webhook', ?, ?, ?)
        """,
        (order_id, event, status, detail, iso(utc_now())),
    )
    return status


def smtp_configured():
    host = os.environ.get("SMTP_HOST", "").strip()
    sender = (os.environ.get("SMTP_FROM") or os.environ.get("SMTP_USER") or "").strip()
    return bool(host and sender)


def record_payment(conn, order):
    """Envoie (ou journalise) la confirmation de paiement au client."""
    record(conn, order["id"], "paid")
    return send_payment_email(conn, order)


def send_payment_email(conn, order):
    already = conn.execute(
        """
        SELECT 1 FROM notifications
        WHERE order_id = ? AND event = 'paid' AND channel = 'email' AND status = 'sent'
        """,
        (order["id"],),
    ).fetchone()
    if already:
        return "sent"

    to_addr = (order["email"] or "").strip()
    if not to_addr or "@" not in to_addr:
        status, detail = "failed", "Adresse e-mail client manquante."
        _log_email(conn, order["id"], status, detail)
        return status

    if not smtp_configured():
        status, detail = "skipped", "SMTP non configuré (SMTP_HOST / SMTP_FROM)."
        _log_email(conn, order["id"], status, detail)
        return status

    try:
        message = _build_payment_message(order)
        _smtp_send(message)
        status, detail = "sent", f"Confirmation envoyée à {to_addr}."
    except Exception as exc:
        status, detail = "failed", f"Envoi e-mail impossible : {exc.__class__.__name__}."
    _log_email(conn, order["id"], status, detail)
    return status


def _log_email(conn, order_id, status, detail):
    conn.execute(
        """
        INSERT INTO notifications (order_id, event, channel, status, detail, created_at)
        VALUES (?, 'paid', 'email', ?, ?, ?)
        """,
        (order_id, status, detail, iso(utc_now())),
    )


def _build_payment_message(order):
    ref = order["public_ref"]
    brand = (os.environ.get("ALLOKO_BRAND") or "ALLOKODRONE").strip() or "ALLOKODRONE"
    sender = (os.environ.get("SMTP_FROM") or os.environ.get("SMTP_USER") or "").strip()
    reply = (os.environ.get("SMTP_REPLY_TO") or sender).strip()
    card = order_card_fee_cents(order)
    delivery = int(order["delivery_fee_cents"] or 0)
    lines = [
        f"Bonjour {order['customer_name']},",
        "",
        f"Votre paiement pour la commande {ref} est confirmé.",
        f"Montant encaissé : {format_eur(order['total_cents'])}.",
        "",
        f"Sous-total : {format_eur(order['subtotal_cents'])}",
        f"Livraison : {format_eur(delivery)}",
    ]
    if card:
        lines.append(f"Frais de carte : {format_eur(card)}")
    if int(order["discount_cents"] or 0):
        lines.append(f"Réduction : {format_eur(order['discount_cents'])}")
    lines.extend(
        [
            f"Total : {format_eur(order['total_cents'])}",
            "",
            "Merci et à bientôt,",
            brand,
        ]
    )
    body = "\n".join(lines)
    html = (
        f"<p>Bonjour { _esc(order['customer_name']) },</p>"
        f"<p>Votre paiement pour la commande <strong>{_esc(ref)}</strong> est confirmé.</p>"
        f"<p>Montant encaissé : <strong>{_esc(format_eur(order['total_cents']))}</strong>.</p>"
        "<ul>"
        f"<li>Sous-total : {_esc(format_eur(order['subtotal_cents']))}</li>"
        f"<li>Livraison : {_esc(format_eur(delivery))}</li>"
        + (f"<li>Frais de carte : {_esc(format_eur(card))}</li>" if card else "")
        + (
            f"<li>Réduction : {_esc(format_eur(order['discount_cents']))}</li>"
            if int(order["discount_cents"] or 0)
            else ""
        )
        + f"<li><strong>Total : {_esc(format_eur(order['total_cents']))}</strong></li>"
        "</ul>"
        f"<p>Merci et à bientôt,<br>{_esc(brand)}</p>"
    )
    message = EmailMessage()
    message["Subject"] = f"{brand} — paiement confirmé {ref}"
    message["From"] = sender
    message["To"] = order["email"]
    if reply:
        message["Reply-To"] = reply
    message.set_content(body)
    message.add_alternative(html, subtype="html")
    return message


def _esc(value):
    return (
        str(value or "")
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def _smtp_send(message):
    host = os.environ.get("SMTP_HOST", "").strip()
    port = int(os.environ.get("SMTP_PORT", "587") or "587")
    user = os.environ.get("SMTP_USER", "").strip()
    password = os.environ.get("SMTP_PASSWORD", "")
    use_ssl = os.environ.get("SMTP_SSL", "").strip().lower() in {"1", "true", "yes"}
    use_tls = os.environ.get("SMTP_TLS", "1").strip().lower() not in {"0", "false", "no"}
    timeout = 20
    if use_ssl or port == 465:
        context = ssl.create_default_context()
        with smtplib.SMTP_SSL(host, port, timeout=timeout, context=context) as smtp:
            if user:
                smtp.login(user, password)
            smtp.send_message(message)
        return
    with smtplib.SMTP(host, port, timeout=timeout) as smtp:
        smtp.ehlo()
        if use_tls:
            context = ssl.create_default_context()
            smtp.starttls(context=context)
            smtp.ehlo()
        if user:
            smtp.login(user, password)
        smtp.send_message(message)


def _post(url, payload):
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            if 200 <= response.status < 300:
                return "sent", "Notification remise au fournisseur."
            return "failed", f"Le fournisseur a répondu {response.status}."
    except Exception:
        return "failed", "Le fournisseur de notification est injoignable."
