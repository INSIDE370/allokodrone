"""Contrôles de sécurité auth + webhook Stripe (régression post-migration FastAPI)."""

import hashlib
import hmac
import json
import os
import tempfile
import time
import unittest

from app.auth import hash_password, verify_password
from app.db import init_db
from app.seed import seed
from app.server import handle_http
from app.stripe_pay import handle_webhook, verify_signature


class SecurityBasicsTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.db = os.path.join(self.tmp.name, "shop.db")
        self.conn = init_db(self.db)
        seed(self.conn)
        os.environ["STRIPE_SECRET_KEY"] = "sk_test_fixture_not_a_real_key"
        os.environ["STRIPE_WEBHOOK_SECRET"] = "whsec_test_fixture_secret_value"

    def tearDown(self):
        self.conn.close()
        self.tmp.cleanup()

    def test_password_hash_is_salted_pbkdf2(self):
        stored = hash_password("MotDePasseFort1")
        self.assertIn(":", stored)
        self.assertTrue(verify_password("MotDePasseFort1", stored))
        self.assertFalse(verify_password("autre", stored))
        self.assertNotEqual(hash_password("MotDePasseFort1"), stored)

    def test_mutating_api_requires_csrf(self):
        opened = handle_http(self.conn, "GET", "/api/session", {}, b"")
        self.assertEqual(opened.status, 200)
        cookie = dict(opened.headers)["Set-Cookie"].split(";", 1)[0]
        denied = handle_http(
            self.conn,
            "POST",
            "/api/panier/code",
            {"cookie": cookie, "content-type": "application/json"},
            json.dumps({"code": "TEST"}).encode(),
        )
        self.assertEqual(denied.status, 400)
        self.assertIn("refusee", denied.body.decode("utf-8").lower())

    def test_stripe_webhook_rejects_bad_signature(self):
        payload = b'{"id":"evt_test","type":"checkout.session.completed","data":{"object":{}}}'
        status, data = handle_webhook(self.conn, payload, "t=1,v1=deadbeef")
        self.assertEqual(status, 400)
        self.assertFalse(data.get("ok"))

    def test_stripe_webhook_bypasses_csrf_via_http(self):
        """Le webhook Stripe ne passe pas par le contrôle CSRF (appel Stripe serveur à serveur)."""
        secret = os.environ["STRIPE_WEBHOOK_SECRET"]
        payload = json.dumps(
            {
                "id": "evt_security_csrf_bypass",
                "type": "checkout.session.expired",
                "data": {"object": {"id": "cs_test", "metadata": {}, "payment_status": "unpaid"}},
            }
        ).encode()
        stamp = int(time.time())
        digest = hmac.new(secret.encode(), f"{stamp}.".encode() + payload, hashlib.sha256).hexdigest()
        response = handle_http(
            self.conn,
            "POST",
            "/api/stripe/webhook",
            {"content-type": "application/json", "stripe-signature": f"t={stamp},v1={digest}"},
            payload,
        )
        self.assertEqual(response.status, 200)
        self.assertTrue(json.loads(response.body.decode()).get("ok"))

    def test_stripe_webhook_accepts_valid_signature(self):
        secret = os.environ["STRIPE_WEBHOOK_SECRET"]
        payload = json.dumps(
            {
                "id": "evt_security_ok_1",
                "type": "checkout.session.expired",
                "data": {"object": {"id": "cs_test", "metadata": {}, "payment_status": "unpaid"}},
            }
        ).encode()
        stamp = int(time.time())
        signed = f"{stamp}.".encode() + payload
        digest = hmac.new(secret.encode(), signed, hashlib.sha256).hexdigest()
        header = f"t={stamp},v1={digest}"
        self.assertTrue(verify_signature(payload, header, secret))
        status, data = handle_webhook(self.conn, payload, header)
        self.assertEqual(status, 200)
        self.assertTrue(data.get("ok"))


if __name__ == "__main__":
    unittest.main()
