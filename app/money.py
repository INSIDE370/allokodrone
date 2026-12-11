import math
import os
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP


def parse_euros(text):
    if text is None:
        return None
    raw = str(text).strip().replace(" ", "").replace("€", "").replace(",", ".")
    if raw == "":
        return None
    try:
        value = Decimal(raw)
    except InvalidOperation as exc:
        raise ValueError("montant") from exc
    if value < 0 or value > Decimal("500"):
        raise ValueError("montant")
    cents = (value * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
    return int(cents)


def format_eur(cents):
    if cents is None:
        return None
    sign = "-" if cents < 0 else ""
    cents = abs(int(cents))
    return f"{sign}{cents // 100},{cents % 100:02d} \u20ac"


def stripe_fee_settings():
    """Tarif carte Stripe (FR) : 1,5 % + 0,25 €, surcharge pour que le restaurant reçoive le montant hors frais."""
    try:
        percent = float(os.environ.get("STRIPE_FEE_PERCENT", "1.5"))
    except ValueError:
        percent = 1.5
    try:
        fixed = int(os.environ.get("STRIPE_FEE_FIXED_CENTS", "25"))
    except ValueError:
        fixed = 25
    percent = max(0.0, min(percent, 10.0))
    fixed = max(0, min(fixed, 500))
    return percent, fixed


def stripe_card_fee_cents(base_cents):
    """Frais carte à ajouter au total TTC pour couvrir la commission Stripe."""
    base = max(0, int(base_cents or 0))
    if base <= 0:
        return 0
    percent, fixed = stripe_fee_settings()
    rate = percent / 100.0
    if rate >= 1:
        return fixed
    # Montant brut tel que après prélèvement Stripe ≈ base
    gross = math.ceil((base + fixed) / (1.0 - rate))
    return max(0, gross - base)


def order_card_fee_cents(order):
    keys = order.keys() if hasattr(order, "keys") else order
    if "card_fee_cents" not in keys:
        return 0
    try:
        return int(order["card_fee_cents"] or 0)
    except (TypeError, ValueError):
        return 0
