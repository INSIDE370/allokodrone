"""Point d'entrée production : FastAPI + Uvicorn, logique métier inchangée via handle_http."""

from __future__ import annotations

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import Response as FastAPIResponse

from app.db import ROOT
from app.server import MAX_PROMO_UPLOAD_REQUEST_BYTES, Response, handle_http, prepare

SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "same-origin",
    "Content-Security-Policy": (
        "default-src 'self'; "
        "img-src 'self' data: https:; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "script-src 'self' https://plausible.io; "
        "frame-src 'self' https://www.openstreetmap.org; "
        "connect-src 'self' https://plausible.io; "
        "base-uri 'self'; "
        "form-action 'self'"
    ),
}


def _db_path() -> str | None:
    return os.environ.get("ALLOKO_DB", str(ROOT / "data" / "allokodrone.db"))


def _wants_hsts(headers: dict[str, str]) -> bool:
    forwarded = (headers.get("x-forwarded-proto") or "").split(",")[0].strip().lower()
    if forwarded == "https":
        return True
    return os.environ.get("ALLOKO_FORCE_HTTPS", "").strip().lower() in {"1", "true", "yes"}


def _to_fastapi(response: Response, request_headers: dict[str, str]) -> FastAPIResponse:
    headers = {key: value for key, value in response.headers}
    headers.update(SECURITY_HEADERS)
    if _wants_hsts(request_headers):
        headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    # Content-Type géré par FastAPIResponse ; éviter le doublon conflictuel
    headers.pop("Content-Type", None)
    headers.pop("content-type", None)
    return FastAPIResponse(
        content=response.body,
        status_code=response.status,
        media_type=response.content_type,
        headers=headers,
    )


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Initialise le schéma / seed une fois au démarrage.
    conn = prepare(_db_path())
    conn.close()
    yield


app = FastAPI(title="ALLOKODRONE", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)


@app.api_route("/{full_path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"])
@app.api_route("/", methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"])
async def gateway(request: Request, full_path: str = "") -> FastAPIResponse:
    headers = {key.lower(): value for key, value in request.headers.items()}
    length = int(headers.get("content-length") or 0)
    path_only = request.url.path

    if path_only == "/api/admin/promotions/upload" and length > MAX_PROMO_UPLOAD_REQUEST_BYTES:
        response = Response(
            413,
            '{"error": "L\'image doit faire 2 Mo maximum."}',
            content_type="application/json; charset=utf-8",
        )
        return _to_fastapi(response, headers)

    body = await request.body()
    target = path_only
    if request.url.query:
        target = f"{path_only}?{request.url.query}"

    conn = prepare(_db_path())
    try:
        response = handle_http(conn, request.method, target, headers, body)
    finally:
        conn.close()
    return _to_fastapi(response, headers)
