import os
from pathlib import Path


def load_env():
    path = Path(__file__).resolve().parent / ".env"
    if not path.is_file():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


load_env()


def main():
    """Production locale : FastAPI + Uvicorn (logique métier via app.server.handle_http)."""
    import uvicorn

    host = os.environ.get("ALLOKO_HOST", "0.0.0.0")
    port = int(os.environ.get("PORT") or os.environ.get("ALLOKO_PORT", "8090"))

    print(f"ALLOKODRONE (FastAPI/Uvicorn) sur http://{host}:{port}")
    print(f"En local : http://127.0.0.1:{port}")
    uvicorn.run(
        "app.asgi_app:app",
        host=host,
        port=port,
        proxy_headers=True,
        forwarded_allow_ips="*",
        log_level=os.environ.get("ALLOKO_LOG_LEVEL", "info"),
    )


if __name__ == "__main__":
    main()
